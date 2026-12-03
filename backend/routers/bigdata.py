from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import Dict, Any, List
from collections import defaultdict

import models
from database import get_db

router = APIRouter(prefix="/bigdata", tags=["Big Data Analytics"])

@router.get("/metrics")
def get_big_data_metrics(db: Session = Depends(get_db)) -> Dict[str, Any]:
    """
    Returns aggregated platform analytics derived from actual DB records,
    plus an architecture blueprint describing how SmartLearn would scale to
    a full Apache Spark / Kafka distributed pipeline.
    """
    # ── Real counts from the database ─────────────────────────────────────────
    total_resource_views = db.query(models.ResourceInteraction).count()
    total_quiz_attempts = db.query(models.QuizAttempt).count()
    total_activity_events = db.query(models.ActivityLog).count()
    total_interactions = total_resource_views + total_quiz_attempts + total_activity_events

    # Average study session length (from resource interactions with non-zero duration)
    interactions_with_time = (
        db.query(models.ResourceInteraction)
        .filter(models.ResourceInteraction.duration_seconds > 0)
        .all()
    )
    avg_minutes = (
        round(sum(i.duration_seconds for i in interactions_with_time) / len(interactions_with_time) / 60, 1)
        if interactions_with_time else 0.0
    )

    # Active learners: distinct users with at least one activity in the last 30 days
    from datetime import datetime, timedelta
    since_30d = datetime.utcnow() - timedelta(days=30)
    active_learners_30d = (
        db.query(models.ActivityLog.user_id)
        .filter(models.ActivityLog.timestamp >= since_30d)
        .distinct()
        .count()
    )

    # ── Most difficult topics: highest error rates from actual quiz data ───────
    topic_correct: Dict[str, int] = defaultdict(int)
    topic_total: Dict[str, int] = defaultdict(int)
    topic_subject: Dict[str, str] = {}

    all_attempts = db.query(models.QuizAttempt).all()
    for att in all_attempts:
        quiz = db.query(models.Quiz).filter(models.Quiz.id == att.quiz_id).first()
        if not quiz:
            continue
        answers = att.answers_json or {}
        for q in quiz.questions:
            key = str(q.id)
            topic_total[q.topic] += 1
            topic_subject[q.topic] = quiz.subject
            selected = answers.get(key) if key in answers else answers.get(q.id)
            if selected is not None and selected == q.correct_answer:
                topic_correct[q.topic] += 1

    most_difficult_topics = []
    for topic, total in topic_total.items():
        if total > 0:
            correct = topic_correct[topic]
            error_rate = round(((total - correct) / total) * 100, 1)
            most_difficult_topics.append({
                "topic": topic,
                "error_rate": error_rate,
                "attempts": total,
                "subject": topic_subject.get(topic, "General")
            })
    most_difficult_topics.sort(key=lambda x: -x["error_rate"])
    most_difficult_topics = most_difficult_topics[:5]

    # ── Hourly engagement: from actual activity_log timestamps ────────────────
    hourly_counts: Dict[int, int] = defaultdict(int)
    all_logs = db.query(models.ActivityLog).all()
    for log in all_logs:
        hour = log.timestamp.hour
        hourly_counts[hour] += 1

    hourly_engagement_distribution = [
        {"hour": f"{h:02d}:00", "events": hourly_counts.get(h, 0)}
        for h in range(0, 24, 2)
    ]

    # ── Retention funnel: from real resource and quiz interaction records ──────
    total_views = db.query(models.ResourceInteraction).filter(
        models.ResourceInteraction.interaction_type == "view"
    ).count()
    completed_views = db.query(models.ResourceInteraction).filter(
        models.ResourceInteraction.interaction_type == "complete"
    ).count()
    quiz_submitters = db.query(models.QuizAttempt.user_id).distinct().count()
    quiz_passers = sum(
        1 for a in all_attempts
        if a.score >= (db.query(models.Quiz).filter(models.Quiz.id == a.quiz_id).first() or type("Q", (), {"passing_score": 70})()).passing_score
    )

    base = max(total_views, 1)
    retention_funnel = [
        {"stage": "Resource Opened", "users": total_views, "percentage": 100},
        {
            "stage": "Completed Resource",
            "users": completed_views,
            "percentage": round((completed_views / base) * 100, 1)
        },
        {
            "stage": "Attempted Associated Quiz",
            "users": total_quiz_attempts,
            "percentage": round((total_quiz_attempts / base) * 100, 1)
        },
        {
            "stage": "Passed Assessment",
            "users": quiz_passers,
            "percentage": round((quiz_passers / base) * 100, 1)
        },
    ]
    # Cap percentages at 100
    for stage in retention_funnel:
        stage["percentage"] = min(stage["percentage"], 100.0)

    return {
        "note": "All metrics are computed from actual database records. The 'architecture_blueprint' section describes the planned Apache Spark scale-out design.",
        "summary": {
            "total_learning_activities": total_interactions,
            "total_resource_views": total_resource_views,
            "total_quiz_attempts": total_quiz_attempts,
            "average_learning_time_minutes": avg_minutes,
            "active_learners_30d": active_learners_30d,
            "data_pipeline_status": "SQLite (Development) — Architecture-ready for Spark/Kafka at scale",
            "pipeline_throughput_events_sec": None  # Not applicable in dev mode
        },
        "most_difficult_topics": most_difficult_topics,
        "hourly_engagement_distribution": hourly_engagement_distribution,
        "retention_funnel": retention_funnel,
        "architecture_blueprint": {
            "ingestion": "FastAPI REST API / Kafka Event Stream",
            "stream_processing": "Apache Spark Streaming (Structured Streaming) for Real-Time Clickstream Aggregation",
            "batch_processing": "PySpark Batch Jobs on Delta Lake / Parquet for Daily Recommendation Weight Recalculation",
            "storage_layer": "PostgreSQL / ClickHouse for OLAP analytics + HDFS / S3 for Raw Event Archival",
            "recommendation_engine": "Collaborative + Content-Based Matrix Factorization (ALS in Spark MLlib)"
        }
    }
