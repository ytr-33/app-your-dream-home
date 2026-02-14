import os
import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.models.property import PropertyImage

router = APIRouter(prefix="/api/images", tags=["images"])


@router.delete("/{image_id}", status_code=204)
def delete_image(image_id: uuid.UUID, db: Session = Depends(get_db)):
    img = db.query(PropertyImage).filter(PropertyImage.id == image_id).first()
    if not img:
        raise HTTPException(status_code=404, detail="Image not found")
    file_path = os.path.join(settings.upload_dir, img.file_name)
    if os.path.exists(file_path):
        os.remove(file_path)
    db.delete(img)
    db.commit()
