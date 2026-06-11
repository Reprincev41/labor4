from fastapi import APIRouter, Depends, HTTPException

from ..database import get_db
from ..models import Incident, Comment
from ..schemas import CommentCreate, CommentOut
from ..auth import get_current_user

router = APIRouter(prefix="/api/incidents", tags=["comments"])


@router.get("/{incident_id}/comments", response_model=list[CommentOut])
def list_comments(incident_id: int, db=Depends(get_db)):
    if not db.get(Incident, incident_id):
        raise HTTPException(404, "Инцидент не найден")
    return (db.query(Comment)
              .filter_by(incident_id=incident_id)
              .order_by(Comment.created_at).all())


@router.post("/{incident_id}/comments", status_code=201,
             response_model=CommentOut)
def add_comment(incident_id: int, data: CommentCreate,
                user=Depends(get_current_user), db=Depends(get_db)):
    if not db.get(Incident, incident_id):
        raise HTTPException(404, "Инцидент не найден")
    c = Comment(incident_id=incident_id, author_id=user.id, body=data.body)
    db.add(c); db.commit(); db.refresh(c)
    return c
