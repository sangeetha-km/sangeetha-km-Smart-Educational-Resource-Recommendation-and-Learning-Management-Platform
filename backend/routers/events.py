"""
Learning Events Router
Handles:
  - POST /events/heartbeat  – video watch heartbeat (10s intervals)
  - POST /events/log        – generic event (video_play, resource_view, etc.)
  - GET  /events/module/{module_id}/progress – current user's progress on a module
"""
from datetime import datetime
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

import models
from database import get_db
from auth_utils import get_current_user

router = APIRouter(prefix="/events", tags=["Learning Events"])


class HeartbeatPayload(BaseModel):
    course_id: int
    module_id: int
    seconds: float = 10.0   # seconds elapsed since last heartbeat


class LogEventPayload(BaseModel):
    event_type: str
    course_id: Optional[int] = None
    module_id: Optional[int] = None
    resource_id: Optional[int] = None
    value: Optional[float] = None
    metadata_json: Optional[dict] = None


@router.post("/heartbeat")
def video_heartbeat(
    payload: HeartbeatPayload,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Called every 10 seconds while video is playing and browser tab is visible.
    Accumulates watch_seconds on ModuleProgress and checks 90% completion gate.
    """
    module = db.query(models.CourseModule).filter(
        models.CourseModule.id == payload.module_id,
        models.CourseModule.course_id == payload.course_id
    ).first()
    if not module:
        raise HTTPException(status_code=404, detail="Module not found")

    # Get or create ModuleProgress
    mp = db.query(models.ModuleProgress).filter(
        models.ModuleProgress.user_id == current_user.id,
        models.ModuleProgress.module_id == payload.module_id
    ).first()

    if not mp:
        # Create it (module must be unlocked – validated client-side but verify here)
        mp = models.ModuleProgress(
            user_id=current_user.id,
            module_id=module.id,
            course_id=module.course_id,
            watch_seconds=0,
            video_completed=False,
            quiz_passed=False,
            completed=False
        )
        db.add(mp)
        db.flush()

    # Accumulate watch time
    mp.watch_seconds = int(mp.watch_seconds + payload.seconds)

    # Log the heartbeat event
    db.add(models.LearningEvent(
        user_id=current_user.id,
        event_type="video_heartbeat",
        course_id=payload.course_id,
        module_id=payload.module_id,
        value=payload.seconds,
        timestamp=datetime.utcnow()
    ))

    # Check 90% completion threshold
    threshold = module.duration_seconds * 0.90
    was_complete = mp.video_completed
    if not was_complete and mp.watch_seconds >= threshold:
        mp.video_completed = True
        db.add(models.LearningEvent(
            user_id=current_user.id,
            event_type="video_complete",
            course_id=payload.course_id,
            module_id=payload.module_id,
            value=1.0,
            timestamp=datetime.utcnow()
        ))
        db.add(models.ActivityLog(
            user_id=current_user.id,
            activity_type="video_completed",
            description=f"Completed video: '{module.title}'"
        ))

    # Update profile study time
    profile = db.query(models.StudentProfile).filter(
        models.StudentProfile.user_id == current_user.id
    ).first()
    if profile:
        profile.total_study_minutes = max(
            0,
            int(profile.total_study_minutes + (payload.seconds / 60))
        )
        db.add(profile)

    db.commit()

    # Check if module is now completable (video + quiz gate)
    _check_module_completion(current_user.id, module, mp, db)

    return {
        "watch_seconds": mp.watch_seconds,
        "video_completed": mp.video_completed,
        "module_completed": mp.completed,
        "threshold_seconds": int(threshold)
    }


@router.post("/log")
def log_event(
    payload: LogEventPayload,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Generic event logger for video_play, resource_view, etc."""
    db.add(models.LearningEvent(
        user_id=current_user.id,
        event_type=payload.event_type,
        course_id=payload.course_id,
        module_id=payload.module_id,
        resource_id=payload.resource_id,
        value=payload.value,
        metadata_json=payload.metadata_json,
        timestamp=datetime.utcnow()
    ))
    db.commit()
    return {"logged": True}


@router.get("/module/{module_id}/progress")
def get_module_progress(
    module_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    mp = db.query(models.ModuleProgress).filter(
        models.ModuleProgress.user_id == current_user.id,
        models.ModuleProgress.module_id == module_id
    ).first()
    if not mp:
        module = db.query(models.CourseModule).filter(models.CourseModule.id == module_id).first()
        if not module:
            raise HTTPException(status_code=404, detail="Module not found")
        return {
            "watch_seconds": 0,
            "video_completed": False,
            "quiz_passed": False,
            "completed": False,
            "quiz_score": None,
            "threshold_seconds": int(module.duration_seconds * 0.90)
        }
    module = db.query(models.CourseModule).filter(models.CourseModule.id == module_id).first()
    return {
        "watch_seconds": mp.watch_seconds,
        "video_completed": mp.video_completed,
        "quiz_passed": mp.quiz_passed,
        "completed": mp.completed,
        "quiz_score": mp.quiz_score,
        "threshold_seconds": int(module.duration_seconds * 0.90) if module else 0
    }


def _check_module_completion(user_id: int, module: models.CourseModule,
                              mp: models.ModuleProgress, db: Session):
    """
    Gate: module.completed = video_completed AND (quiz_passed OR no quiz on module).
    On completion: unlock next module, recompute course progress %.
    """
    if mp.completed:
        return

    has_quiz = module.quiz_id is not None
    gate_passed = mp.video_completed and (mp.quiz_passed or not has_quiz)

    if gate_passed:
        mp.completed = True
        mp.completed_at = datetime.utcnow()
        db.add(mp)

        # Log module_complete event
        db.add(models.LearningEvent(
            user_id=user_id,
            event_type="module_complete",
            course_id=module.course_id,
            module_id=module.id,
            value=1.0,
            timestamp=datetime.utcnow()
        ))
        db.add(models.ActivityLog(
            user_id=user_id,
            activity_type="module_completed",
            description=f"Completed module: '{module.title}'"
        ))

        # Unlock the next module
        next_module = db.query(models.CourseModule).filter(
            models.CourseModule.course_id == module.course_id,
            models.CourseModule.order_index == module.order_index + 1
        ).first()

        if next_module:
            existing_next_mp = db.query(models.ModuleProgress).filter(
                models.ModuleProgress.user_id == user_id,
                models.ModuleProgress.module_id == next_module.id
            ).first()
            if not existing_next_mp:
                db.add(models.ModuleProgress(
                    user_id=user_id,
                    module_id=next_module.id,
                    course_id=module.course_id,
                    unlocked_at=datetime.utcnow()
                ))

        # Recompute course progress
        all_modules = db.query(models.CourseModule).filter(
            models.CourseModule.course_id == module.course_id
        ).all()
        completed_ids = {mod.id for mod in all_modules}
        completed_count = db.query(models.ModuleProgress).filter(
            models.ModuleProgress.user_id == user_id,
            models.ModuleProgress.module_id.in_(completed_ids),
            models.ModuleProgress.completed == True
        ).count()

        total = len(all_modules)
        pct = round((completed_count / total) * 100, 1) if total > 0 else 0.0

        enrollment = db.query(models.CourseEnrollment).filter(
            models.CourseEnrollment.user_id == user_id,
            models.CourseEnrollment.course_id == module.course_id
        ).first()
        if enrollment:
            enrollment.progress_percent = pct
            enrollment.last_accessed = datetime.utcnow()
            if pct >= 100.0:
                enrollment.status = "completed"
                db.add(models.LearningEvent(
                    user_id=user_id,
                    event_type="course_complete",
                    course_id=module.course_id,
                    value=1.0,
                    timestamp=datetime.utcnow()
                ))
                db.add(models.ActivityLog(
                    user_id=user_id,
                    activity_type="course_completed",
                    description=f"Completed course!"
                ))
            db.add(enrollment)

        db.commit()
