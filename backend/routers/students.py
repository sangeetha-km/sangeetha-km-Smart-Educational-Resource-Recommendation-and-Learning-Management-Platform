from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import desc, func
from datetime import datetime, timedelta

import models
import schemas
from database import get_db
from auth_utils import get_current_user
from routers.events import _check_module_completion

router = APIRouter(prefix="/students", tags=["Student Portal"])


@router.get("/dashboard")
def get_student_dashboard(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(models.StudentProfile).filter(
        models.StudentProfile.user_id == current_user.id
    ).first()
    if not profile:
        profile = models.StudentProfile(
            user_id=current_user.id, interests=[], skill_level="Beginner",
            weak_topics=[], strong_topics=[], total_study_minutes=0, learning_streak_days=0
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)

    # ── Enrolled courses ────────────────────────────────────────────────────
    enrollments = db.query(models.CourseEnrollment).filter(
        models.CourseEnrollment.user_id == current_user.id
    ).all()
    courses_data = []
    for enr in enrollments:
        c = enr.course
        if not c:
            continue
        courses_data.append({
            "id": c.id, "title": c.title, "category": c.category,
            "difficulty": c.difficulty, "progress_percent": enr.progress_percent,
            "status": enr.status, "estimated_hours": c.estimated_hours,
            "modules_count": c.modules_count, "thumbnail": c.thumbnail
        })
    total_progress = sum(e.progress_percent for e in enrollments)
    avg_progress = round(total_progress / len(enrollments), 1) if enrollments else 0.0

    # ── Quiz stats ──────────────────────────────────────────────────────────
    attempts = db.query(models.QuizAttempt).filter(
        models.QuizAttempt.user_id == current_user.id
    ).order_by(desc(models.QuizAttempt.completed_at)).all()
    avg_quiz_score = round(sum(a.score for a in attempts) / len(attempts), 1) if attempts else 0.0

    # ── Study time from LearningEvent heartbeats ────────────────────────────
    heartbeat_total = db.query(func.sum(models.LearningEvent.value)).filter(
        models.LearningEvent.user_id == current_user.id,
        models.LearningEvent.event_type == "video_heartbeat"
    ).scalar() or 0.0
    total_study_minutes = int(heartbeat_total // 60)
    if profile.total_study_minutes != total_study_minutes:
        profile.total_study_minutes = total_study_minutes
        db.add(profile)

    # ── Streak from event days ──────────────────────────────────────────────
    event_days_rows = db.query(
        func.date(models.LearningEvent.timestamp)
    ).filter(
        models.LearningEvent.user_id == current_user.id
    ).distinct().order_by(func.date(models.LearningEvent.timestamp).desc()).all()
    today = datetime.utcnow().date()
    streak = 0
    check = today
    event_day_set = set()
    for (d,) in event_days_rows:
        if isinstance(d, str):
            from datetime import date as date_cls
            d = date_cls.fromisoformat(d)
        event_day_set.add(d)
    while check in event_day_set:
        streak += 1
        check -= timedelta(days=1)
    if profile.learning_streak_days != streak:
        profile.learning_streak_days = streak
        db.add(profile)

    # ── Weak/strong topics from LearningEvents ──────────────────────────────
    quiz_events = db.query(models.LearningEvent).filter(
        models.LearningEvent.user_id == current_user.id,
        models.LearningEvent.event_type == "quiz_attempt",
        models.LearningEvent.metadata_json != None
    ).all()
    # Best score per topic from events
    topic_scores: Dict[str, list] = {}
    for ev in quiz_events:
        topic = ev.metadata_json.get("topic", "") if ev.metadata_json else ""
        if topic and ev.value is not None:
            topic_scores.setdefault(topic, []).append(ev.value)
    weak_topics = [t for t, scores in topic_scores.items() if max(scores) < 65.0]
    strong_topics = [t for t, scores in topic_scores.items() if max(scores) >= 80.0]
    if profile.weak_topics != weak_topics:
        profile.weak_topics = weak_topics
        db.add(profile)
    if profile.strong_topics != strong_topics:
        profile.strong_topics = strong_topics
        db.add(profile)

    db.commit()

    # ── Recent activities ───────────────────────────────────────────────────
    activities = db.query(models.ActivityLog).filter(
        models.ActivityLog.user_id == current_user.id
    ).order_by(desc(models.ActivityLog.timestamp)).limit(8).all()
    activities_data = [
        {"id": a.id, "activity_type": a.activity_type,
         "description": a.description, "timestamp": a.timestamp}
        for a in activities
    ]

    # ── Weekly study time from LearningEvent heartbeats ─────────────────────
    week_start = datetime.utcnow() - timedelta(days=datetime.utcnow().weekday())
    week_start = week_start.replace(hour=0, minute=0, second=0, microsecond=0)
    day_labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    day_seconds = {d: 0.0 for d in day_labels}
    week_heartbeats = db.query(models.LearningEvent).filter(
        models.LearningEvent.user_id == current_user.id,
        models.LearningEvent.event_type == "video_heartbeat",
        models.LearningEvent.timestamp >= week_start
    ).all()
    for ev in week_heartbeats:
        idx = ev.timestamp.weekday()
        if 0 <= idx < 7:
            day_seconds[day_labels[idx]] += (ev.value or 10.0)
    study_time_trend = [
        {"day": d, "hours": round(day_seconds[d] / 3600, 2)} for d in day_labels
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
            "total_study_minutes": total_study_minutes,
            "learning_streak_days": streak,
            "overall_progress": avg_progress,
            "avg_quiz_score": avg_quiz_score,
            "completed_quizzes_count": len(attempts)
        },
        "courses": courses_data,
        "recent_activities": activities_data,
        "study_time_trend": study_time_trend
    }


@router.get("/courses")
def get_all_courses(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    courses = db.query(models.Course).all()
    user_enrollments = {
        enr.course_id: enr
        for enr in db.query(models.CourseEnrollment).filter(
            models.CourseEnrollment.user_id == current_user.id
        ).all()
    }
    result = []
    for c in courses:
        enr = user_enrollments.get(c.id)
        result.append({
            "id": c.id, "title": c.title, "description": c.description,
            "category": c.category, "difficulty": c.difficulty,
            "thumbnail": c.thumbnail, "estimated_hours": c.estimated_hours,
            "modules_count": c.modules_count,
            "enrolled": enr is not None,
            "progress_percent": enr.progress_percent if enr else 0.0,
            "status": enr.status if enr else None
        })
    return result


@router.get("/courses/{course_id}/modules")
def get_course_modules(
    course_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Return all modules for a course with per-user progress and lock state."""
    course = db.query(models.Course).filter(models.Course.id == course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")

    # Check enrollment
    enrollment = db.query(models.CourseEnrollment).filter(
        models.CourseEnrollment.user_id == current_user.id,
        models.CourseEnrollment.course_id == course_id
    ).first()
    if not enrollment:
        raise HTTPException(status_code=403, detail="Not enrolled in this course")

    modules = db.query(models.CourseModule).filter(
        models.CourseModule.course_id == course_id
    ).order_by(models.CourseModule.order_index).all()

    # Per-module progress map
    progress_map = {
        mp.module_id: mp
        for mp in db.query(models.ModuleProgress).filter(
            models.ModuleProgress.user_id == current_user.id,
            models.ModuleProgress.course_id == course_id
        ).all()
    }

    result = []
    for i, mod in enumerate(modules):
        mp = progress_map.get(mod.id)

        # Determine lock state:
        # Module 0 is always unlocked for enrolled users.
        # Module N is unlocked if module N-1 is completed.
        is_unlocked = (i == 0) or (mp is not None and mp.unlocked_at is not None)
        if i > 0:
            prev_mod = modules[i - 1]
            prev_mp = progress_map.get(prev_mod.id)
            is_unlocked = prev_mp is not None and prev_mp.completed

        # Get quiz info if any
        quiz_info = None
        if mod.quiz_id:
            quiz = db.query(models.Quiz).filter(models.Quiz.id == mod.quiz_id).first()
            if quiz:
                quiz_info = {
                    "id": quiz.id,
                    "title": quiz.title,
                    "question_count": len(quiz.questions),
                    "passing_score": quiz.passing_score,
                    "time_limit_minutes": quiz.time_limit_minutes
                }

        result.append({
            "id": mod.id,
            "course_id": mod.course_id,
            "order_index": mod.order_index,
            "title": mod.title,
            "description": mod.description,
            "youtube_video_id": mod.youtube_video_id,
            "duration_seconds": mod.duration_seconds,
            "quiz": quiz_info,
            # Progress state
            "unlocked": is_unlocked,
            "watch_seconds": mp.watch_seconds if mp else 0,
            "video_completed": mp.video_completed if mp else False,
            "quiz_passed": mp.quiz_passed if mp else False,
            "quiz_score": mp.quiz_score if mp else None,
            "completed": mp.completed if mp else False,
            "completed_at": mp.completed_at.isoformat() if (mp and mp.completed_at) else None,
            "threshold_seconds": int(mod.duration_seconds * 0.90)
        })

    return {"course": {"id": course.id, "title": course.title}, "modules": result}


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
        user_id=current_user.id, course_id=course.id,
        progress_percent=0.0, status="in_progress"
    )
    db.add(enrollment)

    # Log event + activity
    db.add(models.LearningEvent(
        user_id=current_user.id, event_type="course_enroll",
        course_id=course_id, value=1.0
    ))
    db.add(models.ActivityLog(
        user_id=current_user.id, activity_type="course_enrolled",
        description=f"Enrolled in '{course.title}'"
    ))

    # Create ModuleProgress for first module (it starts unlocked)
    first_module = db.query(models.CourseModule).filter(
        models.CourseModule.course_id == course_id,
        models.CourseModule.order_index == 0
    ).first()
    if first_module:
        existing_mp = db.query(models.ModuleProgress).filter(
            models.ModuleProgress.user_id == current_user.id,
            models.ModuleProgress.module_id == first_module.id
        ).first()
        if not existing_mp:
            db.add(models.ModuleProgress(
                user_id=current_user.id,
                module_id=first_module.id,
                course_id=course_id,
                unlocked_at=datetime.utcnow()
            ))

    db.commit()
    db.refresh(enrollment)
    return {"message": "Enrolled successfully", "enrollment_id": enrollment.id}


@router.post("/courses/{course_id}/modules/{module_id}/quiz-passed")
def record_module_quiz_passed(
    course_id: int,
    module_id: int,
    payload: dict,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Called after quiz submit when the quiz is a module-level quiz.
    Records quiz result on ModuleProgress and re-checks completion gate.
    """
    score = float(payload.get("score", 0))
    passed = score >= 60.0

    module = db.query(models.CourseModule).filter(
        models.CourseModule.id == module_id,
        models.CourseModule.course_id == course_id
    ).first()
    if not module:
        raise HTTPException(status_code=404, detail="Module not found")

    mp = db.query(models.ModuleProgress).filter(
        models.ModuleProgress.user_id == current_user.id,
        models.ModuleProgress.module_id == module_id
    ).first()
    if not mp:
        mp = models.ModuleProgress(
            user_id=current_user.id, module_id=module_id,
            course_id=course_id, unlocked_at=datetime.utcnow()
        )
        db.add(mp)
        db.flush()

    # Only update if score improved
    if mp.quiz_score is None or score > mp.quiz_score:
        mp.quiz_score = score
    if passed and not mp.quiz_passed:
        mp.quiz_passed = True

    # Log event
    db.add(models.LearningEvent(
        user_id=current_user.id,
        event_type="quiz_attempt",
        course_id=course_id,
        module_id=module_id,
        value=score,
        metadata_json={"topic": module.title, "passed": passed, "quiz_id": module.quiz_id}
    ))

    db.commit()

    # Check gate
    _check_module_completion(current_user.id, module, mp, db)

    mp = db.query(models.ModuleProgress).filter(
        models.ModuleProgress.user_id == current_user.id,
        models.ModuleProgress.module_id == module_id
    ).first()

    return {
        "quiz_passed": mp.quiz_passed if mp else passed,
        "module_completed": mp.completed if mp else False,
        "score": score
    }

@router.get("/announcements")
def get_student_announcements(
    db: Session = Depends(get_db)
):
    """Return active announcements for students."""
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
