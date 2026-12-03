from typing import Dict, Any, List
from datetime import datetime, timedelta
from collections import defaultdict
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, desc

import models
from database import get_db
from auth_utils import get_current_user, require_roles

router = APIRouter(prefix="/analytics", tags=["Learning Analytics"])

@router.get("/student/summary")
def get_student_analytics(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(models.StudentProfile).filter(models.StudentProfile.user_id == current_user.id).first()
    enrollments = db.query(models.CourseEnrollment).filter(models.CourseEnrollment.user_id == current_user.id).all()

    # ── Study time from LearningEvent heartbeats ─────────────────────────
    heartbeat_total = db.query(func.sum(models.LearningEvent.value)).filter(
        models.LearningEvent.user_id == current_user.id,
        models.LearningEvent.event_type == "video_heartbeat"
    ).scalar() or 0.0
    total_study_minutes = int(heartbeat_total // 60)

    # ── Streak from LearningEvent dates ──────────────────────────────────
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

    # ── Quiz events → score trend + topic mastery ─────────────────────────
    quiz_events = db.query(models.LearningEvent).filter(
        models.LearningEvent.user_id == current_user.id,
        models.LearningEvent.event_type == "quiz_attempt",
        models.LearningEvent.metadata_json != None
    ).order_by(models.LearningEvent.timestamp.asc()).all()

    quiz_trend = []
    topic_scores: Dict[str, list] = defaultdict(list)
    for ev in quiz_events:
        topic = ev.metadata_json.get("topic", "") if ev.metadata_json else ""
        if ev.value is not None:
            quiz_trend.append({
                "date": ev.timestamp.strftime("%b %d"),
                "score": ev.value,
                "topic": topic
            })
            if topic:
                topic_scores[topic].append(ev.value)

    topic_mastery = []
    for topic, scores in topic_scores.items():
        avg = round(sum(scores) / len(scores), 1) if scores else 0
        topic_mastery.append({"topic": topic, "mastery": avg})

    # ── Subject time distribution from heartbeats per course category ─────
    # Map course_id → category
    course_categories = {}
    all_courses = db.query(models.Course).all()
    for c in all_courses:
        course_categories[c.id] = c.category

    subject_seconds: Dict[str, float] = defaultdict(float)
    heartbeats = db.query(models.LearningEvent).filter(
        models.LearningEvent.user_id == current_user.id,
        models.LearningEvent.event_type == "video_heartbeat"
    ).all()
    for ev in heartbeats:
        cat = course_categories.get(ev.course_id, "Other")
        subject_seconds[cat] += (ev.value or 10.0)

    total_seconds = sum(subject_seconds.values()) or 1
    subject_distribution = [
        {
            "subject": subj,
            "hours": round(secs / 3600, 1),
            "percentage": round((secs / total_seconds) * 100, 1)
        }
        for subj, secs in sorted(subject_seconds.items(), key=lambda x: -x[1])
    ]

    # ── Weekly hours from heartbeats — rolling 4-week breakdown ───────────
    now = datetime.utcnow()
    weekly_hours = []
    for week_offset in range(3, -1, -1):
        week_end = now - timedelta(weeks=week_offset)
        week_start = week_end - timedelta(weeks=1)
        week_label = f"Week {4 - week_offset}" if week_offset > 0 else "This Week"
        week_hbs = [e for e in heartbeats if week_start <= e.timestamp <= week_end]
        week_qe = [e for e in quiz_events if week_start <= e.timestamp <= week_end]
        hours = round(sum(e.value or 10.0 for e in week_hbs) / 3600, 1)
        quiz_avg = round(sum(e.value for e in week_qe if e.value) / len(week_qe), 1) if week_qe else None
        weekly_hours.append({
            "week": week_label,
            "study_hours": hours,
            "quiz_avg": quiz_avg
        })

    # Weak/strong topics
    weak_topics = [t for t, scores in topic_scores.items() if max(scores) < 65.0]
    strong_topics = [t for t, scores in topic_scores.items() if max(scores) >= 80.0]

    return {
        "total_study_minutes": total_study_minutes,
        "courses_enrolled": len(enrollments),
        "quizzes_taken": len(quiz_events),
        "resources_viewed": db.query(models.LearningEvent).filter(
            models.LearningEvent.user_id == current_user.id,
            models.LearningEvent.event_type == "resource_view"
        ).count(),
        "learning_streak_days": streak,
        "weak_topics": weak_topics,
        "strong_topics": strong_topics,
        "quiz_score_trend": quiz_trend,
        "topic_mastery": topic_mastery,
        "subject_distribution": subject_distribution,
        "weekly_hours": weekly_hours
    }

@router.get("/institution/overview")
def get_institution_analytics(
    current_user: models.User = Depends(require_roles(["teacher", "admin"])),
    db: Session = Depends(get_db)
):
    total_students = db.query(models.User).filter(models.User.role == "student").count()
    total_teachers = db.query(models.User).filter(models.User.role == "teacher").count()
    total_courses = db.query(models.Course).count()
    total_resources = db.query(models.Resource).count()
    total_quizzes = db.query(models.Quiz).count()

    all_attempts = db.query(models.QuizAttempt).all()
    avg_performance = round(sum(a.score for a in all_attempts) / len(all_attempts), 1) if all_attempts else 0.0

    all_enrollments = db.query(models.CourseEnrollment).all()
    avg_completion = round(sum(e.progress_percent for e in all_enrollments) / len(all_enrollments), 1) if all_enrollments else 0.0

    popular_resources = (
        db.query(models.Resource)
        .order_by(desc(models.Resource.views_count))
        .limit(5)
        .all()
    )
    popular_list = [
        {"id": r.id, "title": r.title, "subject": r.subject, "views": r.views_count, "rating": r.rating}
        for r in popular_resources
    ]

    all_profiles = db.query(models.StudentProfile).all()
    at_risk_students = []
    for prof in all_profiles:
        u = prof.user
        if not u:
            continue
        user_attempts = [a.score for a in all_attempts if a.user_id == u.id]
        user_avg = round(sum(user_attempts) / len(user_attempts), 1) if user_attempts else 0.0
        if len(prof.weak_topics or []) >= 1 or (user_attempts and user_avg < 70):
            at_risk_students.append({
                "id": u.id, "name": u.full_name, "email": u.email,
                "avg_score": user_avg, "weak_topics": prof.weak_topics or [],
                "streak": prof.learning_streak_days,
                "status": "Needs Remediation" if len(prof.weak_topics or []) > 1 else "Attention"
            })

    all_subjects = list(set(q.subject for q in db.query(models.Quiz).all()))
    subject_performance = []
    for subj in sorted(all_subjects):
        subj_quizzes = db.query(models.Quiz).filter(models.Quiz.subject == subj).all()
        subj_quiz_ids = {q.id for q in subj_quizzes}
        subj_attempts = [a for a in all_attempts if a.quiz_id in subj_quiz_ids]
        subj_avg = round(sum(a.score for a in subj_attempts) / len(subj_attempts), 1) if subj_attempts else 0.0
        subj_student_ids = list(set(a.user_id for a in subj_attempts))
        subj_courses = db.query(models.Course).filter(models.Course.category == subj).all()
        subj_course_ids = {c.id for c in subj_courses}
        subj_enrollments = [e for e in all_enrollments if e.course_id in subj_course_ids]
        subj_completion = round(sum(e.progress_percent for e in subj_enrollments) / len(subj_enrollments), 1) if subj_enrollments else 0.0
        subject_performance.append({
            "subject": subj, "students": len(subj_student_ids),
            "avg_score": subj_avg, "completion": subj_completion
        })

    return {
        "total_students": total_students,
        "total_teachers": total_teachers,
        "total_courses": total_courses,
        "total_resources": total_resources,
        "total_quizzes": total_quizzes,
        "average_performance": avg_performance,
        "average_completion_rate": avg_completion,
        "popular_resources": popular_list,
        "at_risk_students": at_risk_students,
        "subject_performance": subject_performance
    }
