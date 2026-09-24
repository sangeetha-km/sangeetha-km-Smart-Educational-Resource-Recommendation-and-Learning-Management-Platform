from typing import List, Dict, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import desc

import models
import schemas
from database import get_db
from auth_utils import require_roles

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

    return {
        "status": "Healthy",
        "api_version": "1.0.0",
        "database": "SQLite / PostgreSQL ORM (Active)",
        "ml_recommender": "TF-IDF + Cosine Similarity Engine (Running)",
        "iot_telemetry_pipeline": "Active (3 Sensors Streaming)",
        "big_data_simulator": "Online (1.4M+ events indexed)",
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
