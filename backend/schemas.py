from typing import List, Optional, Dict, Any, Literal
from datetime import datetime
from pydantic import BaseModel, EmailStr

# Auth & User Schemas
class Token(BaseModel):
    access_token: str
    token_type: str
    role: str
    full_name: str
    email: str
    user_id: int

class TokenPayload(BaseModel):
    sub: Optional[str] = None
    role: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str
    role: Optional[str] = "student"
    interests: Optional[List[str]] = []
    skill_level: Optional[str] = "Beginner"

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    bio: Optional[str] = None
    avatar: Optional[str] = None
    interests: Optional[List[str]] = None
    skill_level: Optional[str] = None

class StudentProfileOut(BaseModel):
    id: int
    user_id: int
    interests: List[str]
    skill_level: str
    weak_topics: List[str]
    strong_topics: List[str]
    total_study_minutes: int
    learning_streak_days: int

    class Config:
        from_attributes = True

class UserOut(BaseModel):
    id: int
    email: str
    full_name: str
    role: str
    avatar: Optional[str]
    bio: Optional[str]
    created_at: datetime
    profile: Optional[StudentProfileOut] = None

    class Config:
        from_attributes = True

# Resource Schemas
class ResourceBase(BaseModel):
    title: str
    subject: str
    topic: str
    difficulty: str
    resource_type: str
    description: str
    estimated_time_minutes: int
    rating: Optional[float] = 0.0
    url: Optional[str] = None
    content_text: Optional[str] = None
    tags: Optional[List[str]] = []

class ResourceCreate(ResourceBase):
    pass

class ResourceOut(ResourceBase):
    id: int
    views_count: int
    created_by: Optional[int]
    created_at: datetime

    class Config:
        from_attributes = True

class RecommendationItem(BaseModel):
    resource: ResourceOut
    explanation: str
    match_score: float
    trigger_factor: str  # "weak_topic", "interest", "course_alignment", "popular"

# Quiz Schemas
class QuizQuestionOut(BaseModel):
    id: int
    question_text: str
    topic: str
    options: List[str]
    # correct_answer and explanation hidden during quiz taking, shown in results
    
    class Config:
        from_attributes = True

class QuizQuestionReviewOut(QuizQuestionOut):
    correct_answer: int
    explanation: str

class QuizListOut(BaseModel):
    id: int
    title: str
    subject: str
    topic: str
    difficulty: str
    description: str
    time_limit_minutes: int
    passing_score: float
    question_count: int
    created_at: datetime

    class Config:
        from_attributes = True

class QuizDetailOut(QuizListOut):
    questions: List[QuizQuestionOut]

class QuizSubmit(BaseModel):
    quiz_id: int
    answers: Dict[str, int]  # question_id (str from JSON) -> selected_option_index
    module_id: Optional[int] = None  # if taken as module quiz

class QuizAttemptOut(BaseModel):
    id: int
    quiz_id: int
    quiz_title: str
    score: float
    total_questions: int
    correct_count: int
    passed: bool
    weak_topics_identified: List[str]
    completed_at: datetime
    review: List[Dict[str, Any]]
    recommendations: Optional[List[RecommendationItem]] = []

    class Config:
        from_attributes = True

# Admin review schema for approving/rejecting quizzes
class QuizApproveReject(BaseModel):
    status: Literal["approved", "rejected"]
    rejection_reason: Optional[str] = None

    class Config:
        from_attributes = True

# Teacher quiz creation schemas
class QuizQuestionCreate(BaseModel):
    question_text: str
    topic: str
    options: List[str]
    correct_answer: int
    explanation: str

class QuizCreate(BaseModel):
    title: str
    subject: str
    topic: str
    difficulty: str
    description: str
    time_limit_minutes: int
    passing_score: float
    questions: List[QuizQuestionCreate]

# AI quiz generation request schema
class AIQuizGenerate(BaseModel):
    topic: str
    num_questions: int
    difficulty: Optional[str] = None


# Course Schemas
class CourseOut(BaseModel):
    id: int
    title: str
    description: str
    category: str
    difficulty: str
    thumbnail: Optional[str]
    estimated_hours: float
    modules_count: int
    created_at: datetime
    enrolled: Optional[bool] = False
    progress_percent: Optional[float] = 0.0

    class Config:
        from_attributes = True

# IoT Schemas
class IoTSensorCreate(BaseModel):
    classroom_name: str
    temperature: float
    humidity: float
    light_lux: float
    noise_db: float
    occupancy_count: int
    co2_ppm: Optional[float] = 450.0

class IoTSensorOut(BaseModel):
    id: int
    classroom_name: str
    temperature: float
    humidity: float
    light_lux: float
    noise_db: float
    occupancy_count: int
    co2_ppm: float
    status: str
    timestamp: datetime

    class Config:
        from_attributes = True

# AI Assistant Schemas
class AIQueryRequest(BaseModel):
    message: str
    context_topic: Optional[str] = None
    mode: Optional[str] = "chat"  # chat, explanation, practice, summary, study_plan

class AIQueryResponse(BaseModel):
    response: str
    suggested_questions: List[str]
    related_resources: List[ResourceOut] = []
