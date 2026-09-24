from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import timedelta

import models
import schemas
from database import get_db
from auth_utils import (
    verify_password,
    get_password_hash,
    create_access_token,
    get_current_user
)
from config import settings

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=schemas.Token)
def register(user_data: schemas.UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(models.User).filter(models.User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email already exists"
        )
    
    hashed_pwd = get_password_hash(user_data.password)
    user = models.User(
        email=user_data.email,
        hashed_password=hashed_pwd,
        full_name=user_data.full_name,
        role=user_data.role or "student",
        avatar=f"https://api.dicebear.com/7.x/avataaars/svg?seed={user_data.full_name.replace(' ', '')}"
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # If student, create profile
    if user.role == "student":
        profile = models.StudentProfile(
            user_id=user.id,
            interests=user_data.interests or ["Machine Learning", "Artificial Intelligence"],
            skill_level=user_data.skill_level or "Beginner",
            weak_topics=[],
            strong_topics=[]
        )
        db.add(profile)
        db.commit()

    # Log initial activity
    activity = models.ActivityLog(
        user_id=user.id,
        activity_type="account_created",
        description="Joined SmartLearn Platform"
    )
    db.add(activity)
    db.commit()

    access_token = create_access_token(
        data={"sub": user.email, "role": user.role}
    )
    return schemas.Token(
        access_token=access_token,
        token_type="bearer",
        role=user.role,
        full_name=user.full_name,
        email=user.email,
        user_id=user.id
    )

@router.post("/login", response_model=schemas.Token)
def login(login_data: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == login_data.email).first()
    if not user or not verify_password(login_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token = create_access_token(
        data={"sub": user.email, "role": user.role}
    )
    return schemas.Token(
        access_token=access_token,
        token_type="bearer",
        role=user.role,
        full_name=user.full_name,
        email=user.email,
        user_id=user.id
    )

@router.get("/me", response_model=schemas.UserOut)
def get_current_user_profile(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    profile = db.query(models.StudentProfile).filter(models.StudentProfile.user_id == current_user.id).first()
    return schemas.UserOut(
        id=current_user.id,
        email=current_user.email,
        full_name=current_user.full_name,
        role=current_user.role,
        avatar=current_user.avatar,
        bio=current_user.bio,
        created_at=current_user.created_at,
        profile=profile
    )

@router.put("/me", response_model=schemas.UserOut)
def update_profile(
    updates: schemas.UserUpdate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if updates.full_name is not None:
        current_user.full_name = updates.full_name
    if updates.bio is not None:
        current_user.bio = updates.bio
    if updates.avatar is not None:
        current_user.avatar = updates.avatar

    profile = db.query(models.StudentProfile).filter(models.StudentProfile.user_id == current_user.id).first()
    if profile:
        if updates.interests is not None:
            profile.interests = updates.interests
        if updates.skill_level is not None:
            profile.skill_level = updates.skill_level
        db.add(profile)

    db.add(current_user)
    db.commit()
    db.refresh(current_user)

    return schemas.UserOut(
        id=current_user.id,
        email=current_user.email,
        full_name=current_user.full_name,
        role=current_user.role,
        avatar=current_user.avatar,
        bio=current_user.bio,
        created_at=current_user.created_at,
        profile=profile
    )
