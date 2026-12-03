from typing import List, Dict, Any, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime

import models
import schemas
from database import get_db
from auth_utils import get_current_user, require_roles
from ml.recommender import recommender

router = APIRouter(prefix="/quizzes", tags=["Quizzes & Assessments"])

@router.get("", response_model=List[schemas.QuizListOut])
def list_quizzes(
    subject: Optional[str] = None,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(models.Quiz)
    # Students and teachers see only approved quizzes
    if current_user.role != "admin":
        query = query.filter(models.Quiz.status == "approved")
    if subject and subject != "All":
        query = query.filter(models.Quiz.subject == subject)
    quizzes = query.all()

    result = []
    for q in quizzes:
        result.append(
            schemas.QuizListOut(
                id=q.id,
                title=q.title,
                subject=q.subject,
                topic=q.topic,
                difficulty=q.difficulty,
                description=q.description,
                time_limit_minutes=q.time_limit_minutes,
                passing_score=q.passing_score,
                question_count=len(q.questions),
                created_at=q.created_at
            )
        )
    return result

@router.get("/{quiz_id}", response_model=schemas.QuizDetailOut)
def get_quiz_detail(quiz_id: int, db: Session = Depends(get_db)):
    quiz = db.query(models.Quiz).filter(models.Quiz.id == quiz_id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    
    questions_out = [
        schemas.QuizQuestionOut(
            id=q.id,
            question_text=q.question_text,
            topic=q.topic,
            options=q.options
        )
        for q in quiz.questions
    ]

    return schemas.QuizDetailOut(
        id=quiz.id,
        title=quiz.title,
        subject=quiz.subject,
        topic=quiz.topic,
        difficulty=quiz.difficulty,
        description=quiz.description,
        time_limit_minutes=quiz.time_limit_minutes,
        passing_score=quiz.passing_score,
        question_count=len(quiz.questions),
        created_at=quiz.created_at,
        questions=questions_out
    )

@router.post("/submit", response_model=schemas.QuizAttemptOut)
def submit_quiz(
    submission: schemas.QuizSubmit,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    quiz = db.query(models.Quiz).filter(models.Quiz.id == submission.quiz_id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    
    questions = quiz.questions
    total_questions = len(questions)
    if total_questions == 0:
        raise HTTPException(status_code=400, detail="Quiz has no questions")

    correct_count = 0
    topic_performance: Dict[str, Dict[str, int]] = {}
    review = []

    for q in questions:
        selected_option = submission.answers.get(str(q.id))
        is_correct = (selected_option is not None and selected_option == q.correct_answer)
        if is_correct:
            correct_count += 1

        topic = q.topic
        if topic not in topic_performance:
            topic_performance[topic] = {"correct": 0, "total": 0}
        topic_performance[topic]["total"] += 1
        if is_correct:
            topic_performance[topic]["correct"] += 1

        review.append({
            "question_id": q.id,
            "question_text": q.question_text,
            "topic": q.topic,
            "options": q.options,
            "selected_option": selected_option,
            "correct_option": q.correct_answer,
            "is_correct": is_correct,
            "explanation": q.explanation
        })

    score = round((correct_count / total_questions) * 100, 1)
    passed = score >= quiz.passing_score

    # Identify weak topics (< 65% accuracy) and strong topics (>= 80% accuracy)
    weak_topics = []
    strong_topics = []
    for topic, stats in topic_performance.items():
        accuracy = (stats["correct"] / stats["total"]) * 100
        if accuracy < 65:
            weak_topics.append(topic)
        elif accuracy >= 80:
            strong_topics.append(topic)

    # Save attempt
    attempt = models.QuizAttempt(
        user_id=current_user.id,
        quiz_id=quiz.id,
        module_id=submission.module_id,
        score=score,
        total_questions=total_questions,
        correct_count=correct_count,
        answers_json={str(k): v for k, v in submission.answers.items()},
        weak_topics_identified=weak_topics,
        completed_at=datetime.utcnow()
    )
    db.add(attempt)

    # Update Student Profile with new weak/strong signals
    profile = db.query(models.StudentProfile).filter(models.StudentProfile.user_id == current_user.id).first()
    if profile:
        current_weaks = set(profile.weak_topics or [])
        current_strongs = set(profile.strong_topics or [])

        for wt in weak_topics:
            current_weaks.add(wt)
            current_strongs.discard(wt)
        for st in strong_topics:
            current_strongs.add(st)
            current_weaks.discard(st)

        profile.weak_topics = list(current_weaks)
        profile.strong_topics = list(current_strongs)
        profile.total_study_minutes += quiz.time_limit_minutes
        db.add(profile)

    # Log LearningEvent for analytics
    db.add(models.LearningEvent(
        user_id=current_user.id,
        event_type="quiz_attempt",
        value=score,
        metadata_json={"topic": quiz.topic, "passed": passed, "quiz_id": quiz.id}
    ))

    # Log Activity
    activity = models.ActivityLog(
        user_id=current_user.id,
        activity_type="quiz_completed",
        description=f"Scored {score}% on '{quiz.title}'"
    )
    db.add(activity)

    db.commit()
    db.refresh(attempt)

    # Immediately fetch fresh ML recommendations tailored for the weak topics discovered!
    all_resources = db.query(models.Resource).all()
    recommendation_results = recommender.recommend(
        student_profile=profile if profile else current_user,
        all_resources=all_resources,
        limit=3
    )

    recs_out = [
        schemas.RecommendationItem(
            resource=schemas.ResourceOut.from_orm(item["resource"]),
            explanation=item["explanation"],
            match_score=item["score"],
            trigger_factor=item["trigger_factor"]
        )
        for item in recommendation_results
    ]

    return schemas.QuizAttemptOut(
        id=attempt.id,
        quiz_id=quiz.id,
        quiz_title=quiz.title,
        score=score,
        total_questions=total_questions,
        correct_count=correct_count,
        passed=passed,
        weak_topics_identified=weak_topics,
        completed_at=attempt.completed_at,
        review=review,
        recommendations=recs_out
    )

@router.get("/attempts/history", response_model=List[Dict[str, Any]])
def get_user_quiz_attempts(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    attempts = (
        db.query(models.QuizAttempt)
        .filter(models.QuizAttempt.user_id == current_user.id)
        .order_by(models.QuizAttempt.completed_at.desc())
        .all()
    )

    result = []
    for att in attempts:
        quiz = db.query(models.Quiz).filter(models.Quiz.id == att.quiz_id).first()
        result.append({
            "id": att.id,
            "quiz_id": att.quiz_id,
            "quiz_title": quiz.title if quiz else "Quiz",
            "subject": quiz.subject if quiz else "General",
            "score": att.score,
            "total_questions": att.total_questions,
            "correct_count": att.correct_count,
            "passed": att.score >= (quiz.passing_score if quiz else 70),
            "weak_topics_identified": att.weak_topics_identified or [],
            "completed_at": att.completed_at
        })
    return result
