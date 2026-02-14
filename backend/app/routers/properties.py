import os
import uuid

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models.property import Property, PropertyImage
from app.schemas.property import PropertyCreate, PropertyOut, PropertyUpdate

router = APIRouter(prefix="/api/properties", tags=["properties"])

ALLOWED_MIME_TYPES = {"image/jpeg", "image/png", "image/webp"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB
MAX_IMAGES_PER_PROPERTY = 10


@router.get("", response_model=list[PropertyOut])
def list_properties(status: str | None = None, db: Session = Depends(get_db)):
    q = db.query(Property)
    if status:
        q = q.filter(Property.status == status)
    return q.order_by(Property.created_at.desc()).all()


@router.get("/{property_id}", response_model=PropertyOut)
def get_property(property_id: uuid.UUID, db: Session = Depends(get_db)):
    prop = db.query(Property).filter(Property.id == property_id).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    return prop


@router.post("", response_model=PropertyOut, status_code=201)
def create_property(data: PropertyCreate, db: Session = Depends(get_db)):
    prop = Property(**data.model_dump())
    db.add(prop)
    db.commit()
    db.refresh(prop)
    return prop


@router.put("/{property_id}", response_model=PropertyOut)
def update_property(
    property_id: uuid.UUID, data: PropertyUpdate, db: Session = Depends(get_db)
):
    prop = db.query(Property).filter(Property.id == property_id).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    for key, value in data.model_dump(exclude_unset=True).items():
        setattr(prop, key, value)
    db.commit()
    db.refresh(prop)
    return prop


@router.delete("/{property_id}", status_code=204)
def delete_property(property_id: uuid.UUID, db: Session = Depends(get_db)):
    prop = db.query(Property).filter(Property.id == property_id).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    for img in prop.images:
        file_path = os.path.join(settings.upload_dir, img.file_name)
        if os.path.exists(file_path):
            os.remove(file_path)
    db.delete(prop)
    db.commit()


@router.post("/{property_id}/images", response_model=PropertyOut)
async def upload_images(
    property_id: uuid.UUID,
    files: list[UploadFile] = File(...),
    db: Session = Depends(get_db),
):
    prop = db.query(Property).filter(Property.id == property_id).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")

    current_count = (
        db.query(PropertyImage)
        .filter(PropertyImage.property_id == property_id)
        .count()
    )
    if current_count + len(files) > MAX_IMAGES_PER_PROPERTY:
        raise HTTPException(
            status_code=400,
            detail=f"Maximum {MAX_IMAGES_PER_PROPERTY} images allowed per property",
        )

    os.makedirs(settings.upload_dir, exist_ok=True)

    for i, file in enumerate(files):
        content = await file.read()

        if len(content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=400,
                detail=f"File {file.filename} exceeds 10MB limit",
            )
        if file.content_type not in ALLOWED_MIME_TYPES:
            raise HTTPException(
                status_code=400,
                detail=f"File type {file.content_type} not allowed. Use PNG, JPG, or WEBP.",
            )

        ext = (
            file.filename.rsplit(".", 1)[-1].lower()
            if file.filename and "." in file.filename
            else "bin"
        )
        saved_name = f"{uuid.uuid4()}.{ext}"
        file_path = os.path.join(settings.upload_dir, saved_name)

        with open(file_path, "wb") as f:
            f.write(content)

        img = PropertyImage(
            property_id=property_id,
            file_name=saved_name,
            original_name=file.filename or saved_name,
            file_size=len(content),
            mime_type=file.content_type,
            sort_order=current_count + i,
        )
        db.add(img)

    db.commit()
    db.refresh(prop)
    return prop
