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
    role = Column(String(50), default="student", nullable=False)  # student, teacher, admin
    avatar = Column(String(500), nullable=True)
    bio = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    profile = relationship("StudentProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")
    enrollments = relationship("CourseEnrollment", back_populates="user", cascade="all, delete-orphan")
    quiz_attempts = relationship("QuizAttempt", back_populates="user", cascade="all, delete-orphan")
    interactions = relationship("ResourceInteraction", back_populates="user", cascade="all, delete-orphan")
    activities = relationship("ActivityLog", back_populates="user", cascade="all, delete-orphan")


class StudentProfile(Base):
    __tablename__ = "student_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)
    interests = Column(JSON, default=list)  # e.g. ["Machine Learning", "Python Arrays", "IoT"]
    skill_level = Column(String(50), default="Beginner")  # Beginner, Intermediate, Advanced
    weak_topics = Column(JSON, default=list)  # Identified through quiz mistakes e.g. ["Python Arrays"]
    strong_topics = Column(JSON, default=list)  # Topics with >= 80% accuracy
    total_study_minutes = Column(Integer, default=120)
    learning_streak_days = Column(Integer, default=4)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="profile")


class Course(Base):
    __tablename__ = "courses"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String(100), nullable=False)  # AI, ML, Big Data, IoT, Cloud Computing, SDG 4
    difficulty = Column(String(50), default="Beginner")
    thumbnail = Column(String(500), nullable=True)
    instructor_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    estimated_hours = Column(Float, default=10.0)
    modules_count = Column(Integer, default=5)
    created_at = Column(DateTime, default=datetime.utcnow)

    enrollments = relationship("CourseEnrollment", back_populates="course", cascade="all, delete-orphan")


class CourseEnrollment(Base):
    __tablename__ = "course_enrollments"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    course_id = Column(Integer, ForeignKey("courses.id", ondelete="CASCADE"), nullable=False)
    progress_percent = Column(Float, default=0.0)
    status = Column(String(50), default="in_progress")  # enrolled, in_progress, completed
    enrolled_at = Column(DateTime, default=datetime.utcnow)
    last_accessed = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="enrollments")
    course = relationship("Course", back_populates="enrollments")


class Resource(Base):
    __tablename__ = "resources"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)
    subject = Column(String(100), nullable=False)  # Machine Learning, Artificial Intelligence, Big Data, IoT, Cloud Computing, SDG 4
    topic = Column(String(100), nullable=False)  # e.g., Python Arrays, Neural Networks, Hadoop Ecosystem, MQTT Sensors
    difficulty = Column(String(50), default="Beginner")  # Beginner, Intermediate, Advanced
    resource_type = Column(String(50), nullable=False)  # Video, PDF, Article, Note, Quiz, Practice Question, Course
    description = Column(Text, nullable=False)
    estimated_time_minutes = Column(Integer, default=15)
    rating = Column(Float, default=4.8)
    url = Column(String(500), nullable=True)
    content_text = Column(Text, nullable=True)
    tags = Column(JSON, default=list)  # ["python", "data structures", "arrays", "beginner"]
    views_count = Column(Integer, default=0)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    interactions = relationship("ResourceInteraction", back_populates="resource", cascade="all, delete-orphan")


class ResourceInteraction(Base):
    __tablename__ = "resource_interactions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    resource_id = Column(Integer, ForeignKey("resources.id", ondelete="CASCADE"), nullable=False)
    interaction_type = Column(String(50), default="view")  # view, bookmark, complete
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
    passing_score = Column(Float, default=70.0)
    created_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    questions = relationship("QuizQuestion", back_populates="quiz", cascade="all, delete-orphan")
    attempts = relationship("QuizAttempt", back_populates="quiz", cascade="all, delete-orphan")


class QuizQuestion(Base):
    __tablename__ = "quiz_questions"

    id = Column(Integer, primary_key=True, index=True)
    quiz_id = Column(Integer, ForeignKey("quizzes.id", ondelete="CASCADE"), nullable=False)
    question_text = Column(Text, nullable=False)
    topic = Column(String(100), nullable=False)  # specific sub-topic for weak point diagnosis
    options = Column(JSON, nullable=False)  # list of strings: ["Option A", "Option B", ...]
    correct_answer = Column(Integer, nullable=False)  # index of correct option (0, 1, 2, 3)
    explanation = Column(Text, nullable=False)

    quiz = relationship("Quiz", back_populates="questions")


class QuizAttempt(Base):
    __tablename__ = "quiz_attempts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    quiz_id = Column(Integer, ForeignKey("quizzes.id", ondelete="CASCADE"), nullable=False)
    score = Column(Float, nullable=False)  # e.g. 60.0
    total_questions = Column(Integer, nullable=False)
    correct_count = Column(Integer, nullable=False)
    answers_json = Column(JSON, default=dict)  # {question_id: selected_index}
    weak_topics_identified = Column(JSON, default=list)  # ["Python Arrays"]
    completed_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="quiz_attempts")
    quiz = relationship("Quiz", back_populates="attempts")


class IoTSensorReading(Base):
    __tablename__ = "iot_sensor_readings"

    id = Column(Integer, primary_key=True, index=True)
    classroom_name = Column(String(100), nullable=False)
    temperature = Column(Float, nullable=False)  # Celsius (e.g. 23.5)
    humidity = Column(Float, nullable=False)     # % (e.g. 45.2)
    light_lux = Column(Float, nullable=False)    # Lux (e.g. 480)
    noise_db = Column(Float, nullable=False)     # Decibels (e.g. 42)
    occupancy_count = Column(Integer, nullable=False) # Number of persons
    co2_ppm = Column(Float, default=450.0)      # CO2 levels in ppm
    status = Column(String(50), default="Normal") # Normal, Warning, Critical
    timestamp = Column(DateTime, default=datetime.utcnow)


class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    activity_type = Column(String(50), nullable=False) # quiz_completed, resource_viewed, course_enrolled
    description = Column(String(255), nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="activities")
