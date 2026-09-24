from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import desc

import models
import schemas
from database import get_db
from auth_utils import require_roles

router = APIRouter(prefix="/teacher", tags=["Teacher Management"])

@router.get("/summary")
def get_teacher_summary(
    current_user: models.User = Depends(require_roles(["teacher", "admin"])),
    db: Session = Depends(get_db)
):
    total_resources = db.query(models.Resource).count()
    total_courses = db.query(models.Course).count()
    total_quizzes = db.query(models.Quiz).count()
    total_students = db.query(models.User).filter(models.User.role == "student").count()

    # Most common weak topics across all students
    all_profiles = db.query(models.StudentProfile).all()
    weak_counter = {}
    for p in all_profiles:
        for wt in (p.weak_topics or []):
            weak_counter[wt] = weak_counter.get(wt, 0) + 1
    
    top_weak_topics = sorted(
        [{"topic": k, "students_affected": v} for k, v in weak_counter.items()],
        key=lambda x: x["students_affected"],
        reverse=True
    )

    return {
        "teacher_name": current_user.full_name,
        "total_resources": total_resources,
        "total_courses": total_courses,
        "total_quizzes": total_quizzes,
        "total_students": total_students,
        "top_weak_topics": top_weak_topics[:5]
    }

@router.post("/courses", status_code=status.HTTP_201_CREATED)
def create_course(
    course_in: schemas.CourseOut,
    current_user: models.User = Depends(require_roles(["teacher", "admin"])),
    db: Session = Depends(get_db)
):
    course = models.Course(
        title=course_in.title,
        description=course_in.description,
        category=course_in.category,
        difficulty=course_in.difficulty,
        thumbnail=course_in.thumbnail or "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800",
        instructor_id=current_user.id,
        estimated_hours=course_in.estimated_hours or 12.0,
        modules_count=course_in.modules_count or 6
    )
    db.add(course)
    db.commit()
    db.refresh(course)
    return course

@router.get("/students-performance")
def get_students_performance(
    current_user: models.User = Depends(require_roles(["teacher", "admin"])),
    db: Session = Depends(get_db)
):
    students = db.query(models.User).filter(models.User.role == "student").all()
    results = []

    for s in students:
        attempts = db.query(models.QuizAttempt).filter(models.QuizAttempt.user_id == s.id).all()
        avg_score = round(sum(a.score for a in attempts) / len(attempts), 1) if attempts else 0.0
        prof = s.profile
        results.append({
            "id": s.id,
            "full_name": s.full_name,
            "email": s.email,
            "avatar": s.avatar,
            "skill_level": prof.skill_level if prof else "Beginner",
            "study_minutes": prof.total_study_minutes if prof else 0,
            "quizzes_taken": len(attempts),
            "average_score": avg_score,
            "weak_topics": prof.weak_topics if prof else [],
            "strong_topics": prof.strong_topics if prof else [],
            "status": "Needs Help" if (prof and len(prof.weak_topics) > 1) or (attempts and avg_score < 70) else "On Track"
        })

    return results
