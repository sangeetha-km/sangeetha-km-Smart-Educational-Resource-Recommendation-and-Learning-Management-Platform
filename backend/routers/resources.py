from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from sqlalchemy import or_, desc

import models
import schemas
from database import get_db
from auth_utils import get_current_user, require_roles

router = APIRouter(prefix="/resources", tags=["Educational Resources"])

@router.get("", response_model=List[schemas.ResourceOut])
def get_resources(
    subject: Optional[str] = Query(None, description="Filter by subject"),
    topic: Optional[str] = Query(None, description="Filter by topic"),
    difficulty: Optional[str] = Query(None, description="Filter by difficulty"),
    resource_type: Optional[str] = Query(None, description="Filter by resource type"),
    search: Optional[str] = Query(None, description="Search keyword in title/description"),
    sort_by: Optional[str] = Query("popular", description="popular, rating, newest"),
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db)
):
    query = db.query(models.Resource)

    if subject and subject != "All":
        query = query.filter(models.Resource.subject == subject)
    if topic and topic != "All":
        query = query.filter(models.Resource.topic == topic)
    if difficulty and difficulty != "All":
        query = query.filter(models.Resource.difficulty == difficulty)
    if resource_type and resource_type != "All":
        query = query.filter(models.Resource.resource_type == resource_type)
    if search:
        search_fmt = f"%{search}%"
        query = query.filter(
            or_(
                models.Resource.title.ilike(search_fmt),
                models.Resource.description.ilike(search_fmt),
                models.Resource.topic.ilike(search_fmt)
            )
        )

    if sort_by == "rating":
        query = query.order_by(desc(models.Resource.rating))
    elif sort_by == "newest":
        query = query.order_by(desc(models.Resource.created_at))
    else:  # popular
        query = query.order_by(desc(models.Resource.views_count))

    return query.offset(skip).limit(limit).all()

@router.get("/subjects-and-topics")
def get_metadata(db: Session = Depends(get_db)):
    resources = db.query(models.Resource).all()
    subjects = sorted(list(set(r.subject for r in resources)))
    topics = sorted(list(set(r.topic for r in resources)))
    types = sorted(list(set(r.resource_type for r in resources)))
    difficulties = ["Beginner", "Intermediate", "Advanced"]
    return {
        "subjects": subjects,
        "topics": topics,
        "types": types,
        "difficulties": difficulties
    }

@router.get("/{resource_id}", response_model=schemas.ResourceOut)
def get_resource_detail(
    resource_id: int,
    current_user: Optional[models.User] = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    resource = db.query(models.Resource).filter(models.Resource.id == resource_id).first()
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    
    # Increment view count
    resource.views_count += 1
    db.add(resource)

    # Log interaction
    if current_user:
        interaction = models.ResourceInteraction(
            user_id=current_user.id,
            resource_id=resource.id,
            interaction_type="view",
            duration_seconds=resource.estimated_time_minutes * 60
        )
        db.add(interaction)

        # Update student study minutes
        profile = db.query(models.StudentProfile).filter(models.StudentProfile.user_id == current_user.id).first()
        if profile:
            profile.total_study_minutes += resource.estimated_time_minutes
            db.add(profile)

        # Log activity
        activity = models.ActivityLog(
            user_id=current_user.id,
            activity_type="resource_viewed",
            description=f"Studied '{resource.title}' ({resource.topic})"
        )
        db.add(activity)

    db.commit()
    db.refresh(resource)
    return resource

@router.post("", response_model=schemas.ResourceOut, status_code=status.HTTP_201_CREATED)
def create_resource(
    res_in: schemas.ResourceCreate,
    current_user: models.User = Depends(require_roles(["teacher", "admin"])),
    db: Session = Depends(get_db)
):
    resource = models.Resource(
        **res_in.dict(),
        created_by=current_user.id
    )
    db.add(resource)
    db.commit()
    db.refresh(resource)
    return resource

@router.put("/{resource_id}", response_model=schemas.ResourceOut)
def update_resource(
    resource_id: int,
    res_in: schemas.ResourceCreate,
    current_user: models.User = Depends(require_roles(["teacher", "admin"])),
    db: Session = Depends(get_db)
):
    resource = db.query(models.Resource).filter(models.Resource.id == resource_id).first()
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    
    for field, value in res_in.dict().items():
        setattr(resource, field, value)
    
    db.add(resource)
    db.commit()
    db.refresh(resource)
    return resource

@router.delete("/{resource_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_resource(
    resource_id: int,
    current_user: models.User = Depends(require_roles(["teacher", "admin"])),
    db: Session = Depends(get_db)
):
    resource = db.query(models.Resource).filter(models.Resource.id == resource_id).first()
    if not resource:
        raise HTTPException(status_code=404, detail="Resource not found")
    db.delete(resource)
    db.commit()
    return None
