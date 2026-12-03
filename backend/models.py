from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Float, Text, Boolean, DateTime, ForeignKey, JSON
)
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    full_name = Column(String(255), nullable=False)
    role = Column(String(50), default="student", nullable=False)
    avatar = Column(String(500), nullable=True)
    bio = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    profile = relationship("StudentProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    enrollments = relationship("CourseEnrollment", back_populates="user", cascade="all, delete-orphan")
    quiz_attempts = relationship("QuizAttempt", back_populates="user", cascade="all, delete-orphan")
    interactions = relationship("ResourceInteraction", back_populates="user", cascade="all, delete-orphan")
    activities = relationship("ActivityLog", back_populates="user", cascade="all, delete-orphan")
    learning_events = relationship("LearningEvent", back_populates="user", cascade="all, delete-orphan")
    module_progress = relationship("ModuleProgress", back_populates="user", cascade="all, delete-orphan")
    # Courses taught by a teacher (role teacher or admin)
    courses_taught = relationship("Course", back_populates="teacher")


class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    interests = Column(JSON, default=list)
    skill_level = Column(String(50), default="Beginner")
    weak_topics = Column(JSON, default=list)
    strong_topics = Column(JSON, default=list)
    total_study_minutes = Column(Integer, default=0)
    learning_streak_days = Column(Integer, default=0)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="profile")


class Course(Base):
    __tablename__ = "courses"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String(100), nullable=False)
    difficulty = Column(String(50), default="Beginner")
    thumbnail = Column(String(500), nullable=True)
    instructor_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    estimated_hours = Column(Float, default=10.0)
    modules_count = Column(Integer, default=5)
    created_at = Column(DateTime, default=datetime.utcnow)

    enrollments = relationship("CourseEnrollment", back_populates="course", cascade="all, delete-orphan")
    modules = relationship("CourseModule", back_populates="course", cascade="all, delete-orphan", order_by="CourseModule.order_index")
    teacher = relationship("User", back_populates="courses_taught", foreign_keys=[instructor_id])


class CourseModule(Base):
    """Each video lesson within a course. Gated by sequential unlock."""
    __tablename__ = "course_modules"

    id = Column(Integer, primary_key=True, index=True)
    course_id = Column(Integer, ForeignKey("courses.id", ondelete="CASCADE"), nullable=False)
    order_index = Column(Integer, nullable=False)          # 0-based ordering
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=True)
    youtube_video_id = Column(String(20), nullable=False)  # e.g. "NWONeJKn6kc"
    duration_seconds = Column(Integer, default=600)        # video length in seconds
    quiz_id = Column(Integer, ForeignKey("quizzes.id"), nullable=True)  # module-level quiz

    course = relationship("Course", back_populates="modules")
    quiz = relationship("Quiz", foreign_keys=[quiz_id])
    progress_records = relationship("ModuleProgress", back_populates="module", cascade="all, delete-orphan")


class ModuleProgress(Base):
    """Per-user, per-module completion state. Drives gated unlocking."""
    __tablename__ = "module_progress"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    module_id = Column(Integer, ForeignKey("course_modules.id", ondelete="CASCADE"), nullable=False)
    course_id = Column(Integer, ForeignKey("courses.id", ondelete="CASCADE"), nullable=False)

    # Video tracking
    watch_seconds = Column(Integer, default=0)       # total seconds watched (heartbeat sum)
    video_completed = Column(Boolean, default=False) # True when watch_seconds >= 90% of duration

    # Quiz tracking
    quiz_passed = Column(Boolean, default=False)     # True when quiz score >= 60%
    quiz_score = Column(Float, nullable=True)        # best score on module quiz

    # Module completion gate: video_completed AND quiz_passed (or no quiz on module)
    completed = Column(Boolean, default=False)
    completed_at = Column(DateTime, nullable=True)
    unlocked_at = Column(DateTime, default=datetime.utcnow)  # when this module was unlocked

    user = relationship("User", back_populates="module_progress")
    module = relationship("CourseModule", back_populates="progress_records")


class LearningEvent(Base):
    """Granular event log — single source of truth for all analytics."""
    __tablename__ = "learning_events"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    event_type = Column(String(50), nullable=False)
    # Types:
    #   video_play        – user started playing a video
    #   video_heartbeat   – 10-second heartbeat while video is playing + tab visible
    #   video_complete    – video reached 90% watch threshold
    #   module_complete   – module fully completed (video + quiz gate passed)
    #   quiz_attempt      – quiz submitted (value = score)
    #   resource_view     – resource opened
    #   course_enroll     – enrolled in course
    #   course_complete   – course 100% completed

    course_id = Column(Integer, ForeignKey("courses.id"), nullable=True)
    module_id = Column(Integer, ForeignKey("course_modules.id"), nullable=True)
    resource_id = Column(Integer, ForeignKey("resources.id"), nullable=True)
    value = Column(Float, nullable=True)         # seconds for heartbeat, score for quiz, etc.
    metadata_json = Column(JSON, nullable=True)  # extra info like quiz_id, topic, etc.
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

    user = relationship("User", back_populates="learning_events")


class CourseEnrollment(Base):
    __tablename__ = "course_enrollments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    course_id = Column(Integer, ForeignKey("courses.id", ondelete="CASCADE"), nullable=False)
    progress_percent = Column(Float, default=0.0)
    status = Column(String(50), default="in_progress")
    enrolled_at = Column(DateTime, default=datetime.utcnow)
    last_accessed = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="enrollments")
    course = relationship("Course", back_populates="enrollments")


class Resource(Base):
    __tablename__ = "resources"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    subject = Column(String(100), nullable=False)
    topic = Column(String(100), nullable=False)
    difficulty = Column(String(50), default="Beginner")
    resource_type = Column(String(50), nullable=False)
    description = Column(Text, nullable=False)
    estimated_time_minutes = Column(Integer, default=15)
    rating = Column(Float, default=0.0)
    url = Column(String(500), nullable=True)
    content_text = Column(Text, nullable=True)
    tags = Column(JSON, default=list)
    views_count = Column(Integer, default=0)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    interactions = relationship("ResourceInteraction", back_populates="resource", cascade="all, delete-orphan")


class ResourceInteraction(Base):
    __tablename__ = "resource_interactions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    resource_id = Column(Integer, ForeignKey("resources.id", ondelete="CASCADE"), nullable=False)
    interaction_type = Column(String(50), default="view")
    duration_seconds = Column(Integer, default=0)
    timestamp = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="interactions")
    resource = relationship("Resource", back_populates="interactions")


class Quiz(Base):
    __tablename__ = "quizzes"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    subject = Column(String(100), nullable=False)
    topic = Column(String(100), nullable=False)
    difficulty = Column(String(50), default="Beginner")
    description = Column(Text, nullable=False)
    time_limit_minutes = Column(Integer, default=15)
    passing_score = Column(Float, default=60.0)
    # status for admin approval workflow
    status = Column(String(20), default='pending', nullable=False)  # pending, approved, rejected
    rejection_reason = Column(Text, nullable=True)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    questions = relationship("QuizQuestion", back_populates="quiz", cascade="all, delete-orphan")
    attempts = relationship("QuizAttempt", back_populates="quiz", cascade="all, delete-orphan")


class QuizQuestion(Base):
    __tablename__ = "quiz_questions"

    id = Column(Integer, primary_key=True, index=True)
    quiz_id = Column(Integer, ForeignKey("quizzes.id", ondelete="CASCADE"), nullable=False)
    question_text = Column(Text, nullable=False)
    topic = Column(String(100), nullable=False)
    options = Column(JSON, nullable=False)
    correct_answer = Column(Integer, nullable=False)
    explanation = Column(Text, nullable=False)

    quiz = relationship("Quiz", back_populates="questions")


class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    quiz_id = Column(Integer, ForeignKey("quizzes.id", ondelete="CASCADE"), nullable=False)
    module_id = Column(Integer, ForeignKey("course_modules.id"), nullable=True)  # if module quiz
    score = Column(Float, nullable=False)
    total_questions = Column(Integer, nullable=False)
    correct_count = Column(Integer, nullable=False)
    answers_json = Column(JSON, default=dict)
    weak_topics_identified = Column(JSON, default=list)
    completed_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="quiz_attempts")
    quiz = relationship("Quiz", back_populates="attempts")


class IoTSensorReading(Base):
    __tablename__ = "iot_sensor_readings"

    id = Column(Integer, primary_key=True, index=True)
    classroom_name = Column(String(100), nullable=False)
    temperature = Column(Float, nullable=False)
    humidity = Column(Float, nullable=False)
    light_lux = Column(Float, nullable=False)
    noise_db = Column(Float, nullable=False)
    occupancy_count = Column(Integer, nullable=False)
    co2_ppm = Column(Float, default=450.0)
    status = Column(String(50), default="Normal")
    timestamp = Column(DateTime, default=datetime.utcnow)


class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    activity_type = Column(String(50), nullable=False)
    description = Column(String(255), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="activities")

class Announcement(Base):
    __tablename__ = "announcements"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    message = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    created_by = Column(Integer, ForeignKey('users.id'), nullable=False)
    active = Column(Boolean, default=True, nullable=False)

    creator = relationship('User')
