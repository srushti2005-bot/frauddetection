from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from backend.app.database.session import get_db
from backend.app.models.models import Customer, Device
from backend.app.schemas.schemas import CustomerOut, DeviceOut

router = APIRouter(prefix="/customers", tags=["Customers"])

@router.get("", response_model=List[CustomerOut])
def get_customers(db: Session = Depends(get_db)):
    return db.query(Customer).order_by(Customer.risk_score.desc()).all()

@router.get("/{id}", response_model=CustomerOut)
def get_customer(id: str, db: Session = Depends(get_db)):
    c = db.query(Customer).filter(Customer.id == id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Customer not found")
    return c

@router.get("/{id}/devices", response_model=List[DeviceOut])
def get_customer_devices(id: str, db: Session = Depends(get_db)):
    devices = db.query(Device).filter(Device.customer_id == id).all()
    return devices
