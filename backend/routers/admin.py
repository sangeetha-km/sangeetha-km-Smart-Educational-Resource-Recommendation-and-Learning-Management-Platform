from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import desc

import models
import schemas
from database import get_db
from auth_utils import require_roles
from typing import Optional
from fastapi import Query
from utils.email import send_email, is_configured
from pydantic import BaseModel
from datetime import datetime

router = APIRouter(prefix="/admin", tags=["Admin Control Panel"])

@router.get("/system-status")
def get_system_status(
    current_user: models.User = Depends(require_roles(["admin"])),
    db: Session = Depends(get_db)
):
    users_count = db.query(models.User).count()
    resources_count = db.query(models.Resource).count()
    attempts_count = db.query(models.QuizAttempt).count()
    iot_readings_count = db.query(models.IoTSensorReading).count()

    from sqlalchemy import distinct
    active_classrooms = db.query(models.IoTSensorReading.classroom_name).distinct().count()

    return {
        "status": "Healthy",
        "api_version": "1.0.0",
        "database": "SQLite / PostgreSQL ORM (Active)",
        "ml_recommender": "TF-IDF + Cosine Similarity Engine (Running)",
        "iot_telemetry_pipeline": f"Active ({active_classrooms} classroom sensor nodes with data)",
        "big_data_pipeline": f"Development mode — {attempts_count} quiz attempts + {resources_count} resources indexed",
        "counts": {
            "users": users_count,
            "resources": resources_count,
            "quiz_attempts": attempts_count,
            "iot_readings": iot_readings_count
        }
    }

@router.get("/users")
def list_all_users(
    current_user: models.User = Depends(require_roles(["admin"])),
    db: Session = Depends(get_db)
):
    users = db.query(models.User).all()
    result = []
    for u in users:
        result.append({
            "id": u.id,
            "email": u.email,
            "full_name": u.full_name,
            "role": u.role,
            "created_at": u.created_at,
            "study_minutes": u.profile.total_study_minutes if u.profile else 0,
            "skill_level": u.profile.skill_level if u.profile else "N/A"
        })
    return result

@router.put("/users/{user_id}/role")
def update_user_role(
    user_id: int,
    new_role: str,
    current_user: models.User = Depends(require_roles(["admin"])),
    db: Session = Depends(get_db)
):
    if new_role not in ["student", "teacher", "admin"]:
        raise HTTPException(status_code=400, detail="Invalid role specified")
    
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    user.role = new_role
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"message": f"Updated {user.email} role to {new_role}"}

@router.delete("/users/{user_id}")
def delete_user(
    user_id: int,
    current_user: models.User = Depends(require_roles(["admin"])),
    db: Session = Depends(get_db)
):
    if user_id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own admin account")
    
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    db.delete(user)
    db.commit()
    return {"message": "User deleted successfully"}

@router.get("/audit-logs")
def get_audit_logs(
    current_user: models.User = Depends(require_roles(["admin"])),
    db: Session = Depends(get_db)
):
    activities = (
        db.query(models.ActivityLog)
        .order_by(desc(models.ActivityLog.timestamp))
        .limit(20)
        .all()
    )
    return [
        {
            "id": a.id,
            "user_id": a.user_id,
            "user_name": a.user.full_name if a.user else "System",
            "activity_type": a.activity_type,
            "description": a.description,
            "timestamp": a.timestamp
        }
        for a in activities
    ]

# Paginated pending quizzes
@router.get("/pending-quizzes")
def get_pending_quizzes(
    teacher_id: Optional[int] = Query(None),
    page: int = Query(1, ge=1),
    per_page: int = Query(10, ge=1, le=100),
    current_user: models.User = Depends(require_roles(["admin"])),
    db: Session = Depends(get_db)
):
    query = db.query(models.Quiz).filter(models.Quiz.status == "pending")
    if teacher_id:
        query = query.filter(models.Quiz.created_by == teacher_id)
    total = query.count()
    quizzes = query.offset((page - 1) * per_page).limit(per_page).all()

    # Fetch creator names
    creator_ids = list(set(q.created_by for q in quizzes if q.created_by))
    creators = {u.id: u.full_name for u in db.query(models.User).filter(models.User.id.in_(creator_ids)).all()}

    return {
        "total": total,
        "page": page,
        "per_page": per_page,
        "items": [
            {
                "id": q.id,
                "title": q.title,
                "subject": q.subject,
                "topic": q.topic,
                "difficulty": q.difficulty,
                "created_by": q.created_by,
                "creator_name": creators.get(q.created_by, "Unknown"),
                "question_count": len(q.questions),
                "created_at": q.created_at,
            }
            for q in quizzes
        ]
    }

# Approve / reject quiz
@router.post("/quizzes/{quiz_id}/review")
def review_quiz(
    quiz_id: int,
    payload: schemas.QuizApproveReject,
    current_user: models.User = Depends(require_roles(["admin"])),
    db: Session = Depends(get_db)
):
    quiz = db.query(models.Quiz).filter(models.Quiz.id == quiz_id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    if quiz.status != "pending":
        raise HTTPException(status_code=400, detail="Quiz already reviewed")
    quiz.status = payload.status
    if payload.status == "rejected":
        quiz.rejection_reason = payload.rejection_reason or "No reason provided"
    db.add(quiz)
    db.commit()
    # Notify teacher via email if configured
    if is_configured():
        teacher = db.query(models.User).filter(models.User.id == quiz.created_by).first()
        if teacher:
            subject = f"Your quiz '{quiz.title}' has been {quiz.status}"
            body = f"Hello {teacher.full_name},\n\nYour quiz titled '{quiz.title}' was {quiz.status}.\n"
            if quiz.status == "rejected":
                body += f"Reason: {quiz.rejection_reason}\n"
            body += "\nBest regards,\nSmartLearn Admin Team"
            send_email(to=teacher.email, subject=subject, body=body)
    return {"message": f"Quiz {quiz.status}"}

@router.post("/quizzes/{quiz_id}/approve")
def approve_quiz(
    quiz_id: int,
    current_user: models.User = Depends(require_roles(["admin"])),
    db: Session = Depends(get_db)
):
    return review_quiz(quiz_id, schemas.QuizApproveReject(status="approved"), current_user, db)

@router.post("/quizzes/{quiz_id}/reject")
def reject_quiz(
    quiz_id: int,
    rejection_reason: Optional[str] = "Rejected by administrator",
    current_user: models.User = Depends(require_roles(["admin"])),
    db: Session = Depends(get_db)
):
    return review_quiz(quiz_id, schemas.QuizApproveReject(status="rejected", rejection_reason=rejection_reason), current_user, db)

@router.get("/overview")
def get_admin_overview(
    current_user: models.User = Depends(require_roles(["admin"])),
    db: Session = Depends(get_db)
):
    total_users = db.query(models.User).count()
    total_courses = db.query(models.Course).count()
    total_quizzes = db.query(models.Quiz).count()
    pending_quizzes = db.query(models.Quiz).filter(models.Quiz.status == "pending").count()
    active_students = db.query(models.User).filter(models.User.role == "student").count()
    return {
        "total_users": total_users,
        "total_courses": total_courses,
        "total_quizzes": total_quizzes,
        "pending_quizzes": pending_quizzes,
        "active_students": active_students
    }


# ── Announcements ───────────────────────────────────────────────────────────

class AnnouncementCreate(BaseModel):
    title: str
    message: Optional[str] = None
    content: Optional[str] = None
    is_priority: Optional[bool] = False

@router.get("/announcements")
def get_announcements(
    db: Session = Depends(get_db)
):
    """Public endpoint – any user (or logged-out) can read active announcements."""
    announcements = (
        db.query(models.Announcement)
        .filter(models.Announcement.active == True)
        .order_by(desc(models.Announcement.created_at))
        .limit(10)
        .all()
    )
    return [
        {
            "id": a.id,
            "title": a.title,
            "message": a.message,
            "content": a.message,
            "created_at": a.created_at,
            "created_by_name": a.creator.full_name if a.creator else "Admin"
        }
        for a in announcements
    ]

@router.post("/announcements", status_code=status.HTTP_201_CREATED)
def create_announcement(
    payload: AnnouncementCreate,
    current_user: models.User = Depends(require_roles(["admin"])),
    db: Session = Depends(get_db)
):
    msg_text = payload.message or payload.content or ""
    ann = models.Announcement(
        title=payload.title,
        message=msg_text,
        created_by=current_user.id,
        active=True
    )
    db.add(ann)
    db.commit()
    db.refresh(ann)
    return {"id": ann.id, "title": ann.title, "message": ann.message, "content": ann.message, "created_at": ann.created_at}

@router.delete("/announcements/{ann_id}")
def delete_announcement(
    ann_id: int,
    current_user: models.User = Depends(require_roles(["admin"])),
    db: Session = Depends(get_db)
):
    ann = db.query(models.Announcement).filter(models.Announcement.id == ann_id).first()
    if not ann:
        raise HTTPException(status_code=404, detail="Announcement not found")
    ann.active = False
    db.add(ann)
    db.commit()
    return {"message": "Announcement removed"}
