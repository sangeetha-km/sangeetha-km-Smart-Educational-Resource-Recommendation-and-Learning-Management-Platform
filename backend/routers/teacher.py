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

# ------------------------------------------------------------
# Teacher specific features
# ------------------------------------------------------------

@router.post("/quizzes")
def create_quiz(
    quiz_in: schemas.QuizCreate,
    current_user: models.User = Depends(require_roles(["teacher", "admin"])),
    db: Session = Depends(get_db)
):
    """Create a new quiz and mark it as pending approval."""
    q = models.Quiz(
        title=quiz_in.title,
        subject=quiz_in.subject,
        topic=quiz_in.topic,
        difficulty=quiz_in.difficulty,
        description=quiz_in.description,
        time_limit_minutes=quiz_in.time_limit_minutes,
        passing_score=quiz_in.passing_score,
        created_by=current_user.id,
        status="pending",
    )
    db.add(q)
    db.flush()
    for ques in quiz_in.questions:
        db.add(models.QuizQuestion(
            quiz_id=q.id,
            question_text=ques.question_text,
            topic=ques.topic,
            options=ques.options,
            correct_answer=ques.correct_answer,
            explanation=ques.explanation,
        ))
    db.commit()
    db.refresh(q)
    return q

@router.post("/quizzes/ai-generate")
@router.post("/quizzes/generate-ai")
def ai_generate_quiz(
    payload: schemas.AIQuizGenerate,
    current_user: models.User = Depends(require_roles(["teacher", "admin"])),
    db: Session = Depends(get_db)
):
    """Generate quiz questions via LLM (mock implementation)."""
    generated_questions = []
    for i in range(payload.num_questions):
        a, b = i + 1, (i + 2) * 2
        question = {
            "question_text": f"What is {a} + {b}?",
            "topic": payload.topic,
            "options": [str(a + b), str(a + b + 1), str(a + b - 1), str(a + b + 2)],
            "correct_answer": 0,
            "explanation": f"Simple addition of {a} and {b}.",
        }
        generated_questions.append(question)
    return {
        "title": f"{payload.topic} Practice Assessment",
        "topic": payload.topic,
        "difficulty": payload.difficulty or "Intermediate",
        "generated_questions": generated_questions,
        "questions": generated_questions
    }

@router.get("/my-students")
def my_students(
    current_user: models.User = Depends(require_roles(["teacher", "admin"])),
    db: Session = Depends(get_db)
):
    """List students enrolled in teacher's courses with progress & badge."""
    # Find courses taught by this teacher
    courses = db.query(models.Course).filter(models.Course.instructor_id == current_user.id).all()
    student_data = []
    for course in courses:
        enrollments = db.query(models.CourseEnrollment).filter(models.CourseEnrollment.course_id == course.id).all()
        for enrol in enrollments:
            user = db.query(models.User).filter(models.User.id == enrol.user_id).first()
            # compute avg quiz score for this user in this course
            attempts = (
                db.query(models.QuizAttempt)
                .join(models.Quiz, models.Quiz.id == models.QuizAttempt.quiz_id)
                .filter(models.QuizAttempt.user_id == user.id, models.QuizAttempt.module_id != None)
                .all()
            )
            avg_score = round(sum(a.score for a in attempts) / len(attempts), 1) if attempts else 0.0
            badge = "Needs Attention" if avg_score < 50 else "On Track"
            student_data.append({
                "student_id": user.id,
                "full_name": user.full_name,
                "email": user.email,
                "course_id": course.id,
                "course_title": course.title,
                "progress_percent": enrol.progress_percent,
                "average_score": avg_score,
                "badge": badge,
            })
    return student_data

@router.get("/quiz/{quiz_id}/results")
def quiz_results(
    quiz_id: int,
    current_user: models.User = Depends(require_roles(["teacher", "admin"])),
    db: Session = Depends(get_db)
):
    """Return attempts, average score, and most missed question stats for a quiz."""
    quiz = db.query(models.Quiz).filter(models.Quiz.id == quiz_id).first()
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    attempts = db.query(models.QuizAttempt).filter(models.QuizAttempt.quiz_id == quiz_id).all()
    avg_score = round(sum(a.score for a in attempts) / len(attempts), 1) if attempts else 0.0
    # calculate most missed question by aggregating wrong answers
    question_miss = {}
    for attempt in attempts:
        # assume attempt.answers_json stores {question_id: selected_option_index}
        for qid, selected in attempt.answers_json.items():
            q_obj = db.query(models.QuizQuestion).filter(models.QuizQuestion.id == int(qid)).first()
            if q_obj and selected != q_obj.correct_answer:
                question_miss[qid] = question_miss.get(qid, 0) + 1
    most_missed = []
    for qid, miss_cnt in sorted(question_miss.items(), key=lambda x: -x[1])[:5]:
        q_obj = db.query(models.QuizQuestion).filter(models.QuizQuestion.id == int(qid)).first()
        most_missed.append({"question_id": qid, "question_text": q_obj.question_text, "misses": miss_cnt})
    return {"quiz_id": quiz_id, "title": quiz.title, "average_score": avg_score, "attempts": len(attempts), "most_missed": most_missed}

@router.get("/quizzes-list")
def list_teacher_quizzes(
    current_user: models.User = Depends(require_roles(["teacher", "admin"])),
    db: Session = Depends(get_db)
):
    """Return quizzes created by this teacher with their approval status."""
    quizzes = (
        db.query(models.Quiz)
        .filter(models.Quiz.created_by == current_user.id)
        .order_by(desc(models.Quiz.created_at))
        .all()
    )
    return [
        {
            "id": q.id,
            "title": q.title,
            "subject": q.subject,
            "topic": q.topic,
            "difficulty": q.difficulty,
            "status": q.status,
            "rejection_reason": getattr(q, 'rejection_reason', None),
            "question_count": len(q.questions),
            "created_at": q.created_at,
        }
        for q in quizzes
    ]

@router.get("/quiz-results")
def list_all_quiz_results(
    current_user: models.User = Depends(require_roles(["teacher", "admin"])),
    db: Session = Depends(get_db)
):
    """Return summary results for all quizzes."""
    quizzes = db.query(models.Quiz).all()
    results = []
    for q in quizzes:
        attempts = db.query(models.QuizAttempt).filter(models.QuizAttempt.quiz_id == q.id).all()
        avg_score = round(sum(a.score for a in attempts) / len(attempts), 1) if attempts else 0.0
        results.append({
            "quiz_id": q.id,
            "title": q.title,
            "topic": q.topic,
            "difficulty": q.difficulty,
            "attempts_count": len(attempts),
            "average_score": avg_score
        })
    return results
