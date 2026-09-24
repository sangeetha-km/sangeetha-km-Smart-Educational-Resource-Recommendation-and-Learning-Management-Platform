from typing import List, Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

import models
import schemas
from database import get_db
from auth_utils import get_current_user
from ml.recommender import recommender

router = APIRouter(prefix="/recommendations", tags=["ML Recommendations"])

@router.get("", response_model=List[schemas.RecommendationItem])
def get_recommendations(
    limit: int = Query(6, ge=1, le=20),
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(models.StudentProfile).filter(models.StudentProfile.user_id == current_user.id).first()
    if not profile:
        # Fallback profile
        profile = models.StudentProfile(
            user_id=current_user.id,
            interests=["Machine Learning", "Artificial Intelligence"],
            skill_level="Beginner",
            weak_topics=[],
            strong_topics=[]
        )

    all_resources = db.query(models.Resource).all()

    # Get enrolled courses categories
    enrollments = db.query(models.CourseEnrollment).filter(models.CourseEnrollment.user_id == current_user.id).all()
    enrolled_categories = []
    for enr in enrollments:
        if enr.course:
            enrolled_categories.append(enr.course.category)

    # Get interacted resource ids
    interactions = db.query(models.ResourceInteraction).filter(models.ResourceInteraction.user_id == current_user.id).all()
    viewed_ids = [inter.resource_id for inter in interactions]

    recommendation_results = recommender.recommend(
        student_profile=profile,
        all_resources=all_resources,
        enrolled_course_categories=enrolled_categories,
        viewed_resource_ids=viewed_ids,
        limit=limit
    )

    formatted = []
    for item in recommendation_results:
        formatted.append(
            schemas.RecommendationItem(
                resource=schemas.ResourceOut.from_orm(item["resource"]),
                explanation=item["explanation"],
                match_score=item["score"],
                trigger_factor=item["trigger_factor"]
            )
        )
    return formatted

@router.get("/diagnostics")
def get_recommendation_diagnostics(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(models.StudentProfile).filter(models.StudentProfile.user_id == current_user.id).first()
    return {
        "engine": recommender.engine_name,
        "algorithm": "Content-Based Filtering (TF-IDF Vector Space + Cosine Similarity)",
        "features_utilized": ["Resource Subject", "Topic", "Difficulty", "Description", "Tags"],
        "student_signals": {
            "weak_topics": profile.weak_topics if profile else [],
            "strong_topics": profile.strong_topics if profile else [],
            "declared_interests": profile.interests if profile else [],
            "skill_level": profile.skill_level if profile else "Beginner"
        },
        "explainability_enabled": True
    }
