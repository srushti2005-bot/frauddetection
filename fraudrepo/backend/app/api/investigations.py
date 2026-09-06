from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from backend.app.database.session import get_db
from backend.app.models.models import Investigation, AuditLog
from backend.app.schemas.schemas import InvestigationOut, InvestigationUpdate
from backend.app.auth.auth import get_current_user
from backend.app.websocket.manager import manager
import datetime
import uuid

router = APIRouter(prefix="/investigations", tags=["Investigations"])

@router.get("", response_model=List[InvestigationOut])
def get_investigations(db: Session = Depends(get_db)):
    return db.query(Investigation).order_by(Investigation.created_at.desc()).all()

@router.get("/{id}", response_model=InvestigationOut)
def get_investigation(id: str, db: Session = Depends(get_db)):
    inv = db.query(Investigation).filter(Investigation.id == id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Investigation case not found")
    return inv

@router.put("/{id}", response_model=InvestigationOut)
async def update_investigation(
    id: str,
    update_data: InvestigationUpdate,
    db: Session = Depends(get_db)
):
    inv = db.query(Investigation).filter(Investigation.id == id).first()
    if not inv:
        raise HTTPException(status_code=404, detail="Investigation case not found")

    if update_data.status is not None:
        # Append status change to timeline
        old_status = inv.status
        inv.status = update_data.status
        inv.timeline = list(inv.timeline) + [{
            "timestamp": datetime.datetime.utcnow().isoformat(),
            "title": "Status Updated",
            "description": f"Case transitioned from {old_status} to {update_data.status}.",
            "type": "action"
        }]

    if update_data.assigned_to is not None:
        inv.assigned_to = update_data.assigned_to
        inv.timeline = list(inv.timeline) + [{
            "timestamp": datetime.datetime.utcnow().isoformat(),
            "title": "Case Assigned",
            "description": f"Assigned to investigator {update_data.assigned_to}.",
            "type": "action"
        }]

    if update_data.priority is not None:
        inv.priority = update_data.priority

    if update_data.notes is not None:
        # In Python/FastAPI, the user might submit notes as a list, we can overwrite or append
        # Let's support append logic or list replacements
        inv.notes = update_data.notes

    if update_data.evidence is not None:
        inv.evidence = update_data.evidence

    if update_data.timeline is not None:
        inv.timeline = update_data.timeline

    inv.updated_at = datetime.datetime.utcnow()
    
    # Audit log entry
    audit = AuditLog(
        id=f"LOG-{uuid.uuid4().hex[:3].upper()}",
        timestamp=datetime.datetime.utcnow(),
        user_id="USR-MERCER",
        user_name="Agent Alex Mercer",
        user_role="Risk Investigator",
        action="CASE_STATUS_UPDATE",
        category="INVESTIGATION",
        details=f"Modified Case {id} details. Status: {inv.status}, Priority: {inv.priority}.",
        ip_address="127.0.0.1"
    )
    db.add(audit)
    db.commit()
    db.refresh(inv)

    # Broadcast updated payload
    ws_payload = {
        "type": "INVESTIGATION_UPDATE",
        "data": {
            "id": inv.id,
            "alertId": inv.alert_id,
            "transactionId": inv.transaction_id,
            "customerId": inv.customer_id,
            "customerName": inv.customer_name,
            "assignedTo": inv.assigned_to,
            "status": inv.status,
            "notes": inv.notes,
            "timeline": inv.timeline,
            "evidence": inv.evidence,
            "priority": inv.priority,
            "created_at": inv.created_at.isoformat(),
            "updated_at": inv.updated_at.isoformat()
        }
    }
    await manager.broadcast(ws_payload)

    return inv
