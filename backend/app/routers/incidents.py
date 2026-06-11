from fastapi import APIRouter, Depends, HTTPException

from ..database import get_db
from ..models import Incident
from ..schemas import IncidentCreate, IncidentUpdate, IncidentOut
from ..auth import get_current_user

router = APIRouter(prefix="/api/incidents", tags=["incidents"])


@router.get("")
def list_incidents(status: str | None = None, severity: str | None = None,
                   q: str | None = None, page: int = 1, size: int = 10,
                   db=Depends(get_db)):
    query = db.query(Incident)
    if status:   query = query.filter(Incident.status == status)
    if severity: query = query.filter(Incident.severity == severity)
    if q:        query = query.filter(Incident.title.ilike(f"%{q}%"))
    total = query.count()
    items = (query.order_by(Incident.created_at.desc())
                  .offset((page - 1) * size).limit(size).all())
    return {"items": items, "total": total, "page": page, "size": size}


@router.post("", status_code=201, response_model=IncidentOut)
def create_incident(data: IncidentCreate, user=Depends(get_current_user),
                    db=Depends(get_db)):
    inc = Incident(**data.model_dump(), author_id=user.id)
    db.add(inc); db.commit(); db.refresh(inc)
    return inc


@router.get("/{incident_id}", response_model=IncidentOut)
def get_incident(incident_id: int, db=Depends(get_db)):
    inc = db.get(Incident, incident_id)
    if not inc:
        raise HTTPException(404, "Инцидент не найден")
    return inc


@router.put("/{incident_id}", response_model=IncidentOut)
def update_incident(incident_id: int, data: IncidentUpdate,
                    user=Depends(get_current_user), db=Depends(get_db)):
    inc = db.get(Incident, incident_id)
    if not inc:
        raise HTTPException(404, "Инцидент не найден")
    if inc.author_id != user.id and user.role != "admin":
        raise HTTPException(403, "Недостаточно прав")
    for k, v in data.model_dump(exclude_unset=True).items():
        setattr(inc, k, v)
    db.commit(); db.refresh(inc)
    return inc


@router.delete("/{incident_id}", status_code=204)
def delete_incident(incident_id: int, user=Depends(get_current_user),
                    db=Depends(get_db)):
    inc = db.get(Incident, incident_id)
    if not inc:
        raise HTTPException(404, "Инцидент не найден")
    if inc.author_id != user.id and user.role != "admin":
        raise HTTPException(403, "Недостаточно прав")
    db.delete(inc); db.commit()
