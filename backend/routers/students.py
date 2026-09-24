from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc

import models
import schemas
from database import get_db
from auth_utils import get_current_user

router = APIRouter(prefix="/students", tags=["Student Portal"])

@router.get("/dashboard")
def get_student_dashboard(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(models.StudentProfile).filter(models.StudentProfile.user_id == current_user.id).first()
    if not profile:
        profile = models.StudentProfile(
            user_id=current_user.id,
            interests=["Machine Learning", "Artificial Intelligence"],
            skill_level="Beginner",
            weak_topics=["Python Arrays"],
            strong_topics=["Big Data Basics"],
            total_study_minutes=180,
            learning_streak_days=5
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)

    # Enrolled courses
    enrollments = (
        db.query(models.CourseEnrollment)
        .filter(models.CourseEnrollment.user_id == current_user.id)
        .all()
    )
    courses_data = []
    total_progress = 0.0
    for enr in enrollments:
        c = enr.course
        courses_data.append({
            "id": c.id,
            "title": c.title,
            "category": c.category,
            "difficulty": c.difficulty,
            "progress_percent": enr.progress_percent,
            "status": enr.status,
            "estimated_hours": c.estimated_hours,
            "modules_count": c.modules_count,
            "thumbnail": c.thumbnail
        })
        total_progress += enr.progress_percent
    
    avg_progress = round(total_progress / len(enrollments), 1) if enrollments else 0.0

    # Quiz performance summary
    attempts = (
        db.query(models.QuizAttempt)
        .filter(models.QuizAttempt.user_id == current_user.id)
        .order_by(desc(models.QuizAttempt.completed_at))
        .all()
    )
    avg_quiz_score = round(sum(a.score for a in attempts) / len(attempts), 1) if attempts else 0.0

    # Recent activities
    activities = (
        db.query(models.ActivityLog)
        .filter(models.ActivityLog.user_id == current_user.id)
        .order_by(desc(models.ActivityLog.timestamp))
        .limit(8)
        .all()
    )
    activities_data = [
        {
            "id": act.id,
            "activity_type": act.activity_type,
            "description": act.description,
            "timestamp": act.timestamp
        }
        for act in activities
    ]

    # Weekly learning time trend (simulated aggregation)
    study_hours_breakdown = [
        {"day": "Mon", "hours": 1.5},
        {"day": "Tue", "hours": 2.2},
        {"day": "Wed", "hours": 1.0},
        {"day": "Thu", "hours": 2.8},
        {"day": "Fri", "hours": 3.0},
        {"day": "Sat", "hours": 2.5},
        {"day": "Sun", "hours": round(profile.total_study_minutes / 60.0 % 4 + 1.2, 1)}
    ]

    return {
        "student": {
            "id": current_user.id,
            "full_name": current_user.full_name,
            "email": current_user.email,
            "avatar": current_user.avatar,
            "skill_level": profile.skill_level,
            "interests": profile.interests or [],
            "weak_topics": profile.weak_topics or [],
            "strong_topics": profile.strong_topics or [],
            "total_study_minutes": profile.total_study_minutes,
            "learning_streak_days": profile.learning_streak_days,
            "overall_progress": avg_progress,
            "avg_quiz_score": avg_quiz_score,
            "completed_quizzes_count": len(attempts)
        },
        "courses": courses_data,
        "recent_activities": activities_data,
        "study_time_trend": study_hours_breakdown
    }

@router.get("/courses")
def get_all_courses(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    courses = db.query(models.Course).all()
    user_enrolled_ids = {
        enr.course_id: enr.progress_percent 
        for enr in db.query(models.CourseEnrollment).filter(models.CourseEnrollment.user_id == current_user.id).all()
    }

    result = []
    for c in courses:
        is_enrolled = c.id in user_enrolled_ids
        result.append({
            "id": c.id,
            "title": c.title,
            "description": c.description,
            "category": c.category,
            "difficulty": c.difficulty,
            "thumbnail": c.thumbnail,
            "estimated_hours": c.estimated_hours,
            "modules_count": c.modules_count,
            "enrolled": is_enrolled,
            "progress_percent": user_enrolled_ids.get(c.id, 0.0)
        })
    return result

@router.post("/courses/{course_id}/enroll")
def enroll_course(
    course_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    
    existing = db.query(models.CourseEnrollment).filter(
        models.CourseEnrollment.user_id == current_user.id,
        models.CourseEnrollment.course_id == course_id
    ).first()

    if existing:
        return {"message": "Already enrolled", "enrollment_id": existing.id}

    enrollment = models.CourseEnrollment(
        user_id=current_user.id,
        course_id=course.id,
        progress_percent=15.0,
        status="in_progress"
    )
    db.add(enrollment)

    # Activity log
    activity = models.ActivityLog(
        user_id=current_user.id,
        activity_type="course_enrolled",
        description=f"Enrolled in course '{course.title}'"
    )
    db.add(activity)

    db.commit()
    db.refresh(enrollment)
    return {"message": "Enrolled successfully", "enrollment_id": enrollment.id}
