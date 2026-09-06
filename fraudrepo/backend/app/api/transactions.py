from fastapi import APIRouter, Depends, HTTPException, status
from typing import List
from sqlalchemy.orm import Session
from backend.app.database.session import get_db
from backend.app.models.models import Transaction, Customer, FraudAlert, Investigation, AuditLog
from backend.app.schemas.schemas import TransactionCreate, TransactionOut
from backend.app.services.fraud_engine import analyze_transaction_risk
from backend.app.auth.auth import get_current_user
from backend.app.websocket.manager import manager
import uuid
import datetime

router = APIRouter(prefix="/transactions", tags=["Transactions"])

@router.post("", response_model=TransactionOut)
async def create_transaction(txn_in: TransactionCreate, db: Session = Depends(get_db)):
    # Fetch customer or create default
    customer = db.query(Customer).filter(Customer.id == txn_in.customer_id).first()
    if not customer:
        customer = Customer(
            id=txn_in.customer_id,
            name="Anonymous Customer",
            email="anon@example.com",
            phone="+91 99999 99999",
            account_number="ACC-0000-0000",
            card_number_masked="4111 **** **** 0000",
            risk_score=10,
            trust_score=90,
            status="SAFE",
            joined_date=str(datetime.date.today()),
            location="Unknown",
            previous_fraud_history=False
        )
        db.add(customer)
        db.commit()
        db.refresh(customer)

    # 1. Prepare risk engine inputs
    engine_inputs = {
        "amount": txn_in.amount,
        "velocity_24h": txn_in.velocity_24h,
        "payment_method": txn_in.payment_method,
        "is_new_device": True if txn_in.device_fingerprint == "new" else False,
        "vpn_detected": True if "vpn" in txn_in.ip_address or txn_in.ip_address.startswith("185.") else False,
        "is_emulator": True if "emulator" in txn_in.device_fingerprint else False,
        "history_of_fraud": customer.previous_fraud_history,
        "location_shift_km": 0.0,
        "location_shift_min": 0.0
    }

    # 2. Run risk assessment
    risk_results = analyze_transaction_risk(engine_inputs)

    # Generate transaction ID if not provided
    txn_id = txn_in.id or f"TXN-{uuid.uuid4().hex[:5].upper()}"

    # 3. Create Transaction database record
    db_txn = Transaction(
        id=txn_id,
        customer_id=customer.id,
        customer_name=customer.name,
        amount=txn_in.amount,
        currency=txn_in.currency,
        merchant=txn_in.merchant,
        category=txn_in.category,
        status=risk_results["status"],
        payment_method=txn_in.payment_method,
        location_city=txn_in.location.city,
        location_state=txn_in.location.state,
        location_country=txn_in.location.country,
        location_lat=txn_in.location.coordinates[0],
        location_lng=txn_in.location.coordinates[1],
        device_fingerprint=txn_in.device_fingerprint,
        ip_address=txn_in.ip_address,
        velocity_24h=txn_in.velocity_24h,
        fraud_probability=risk_results["fraud_probability"],
        risk_score=risk_results["risk_score"],
        classification=risk_results["classification"],
        explainability=risk_results["explainability"]
    )
    db.add(db_txn)

    # Update customer overall risk parameters
    customer.risk_score = max(customer.risk_score, risk_results["risk_score"])
    customer.trust_score = max(100 - customer.risk_score, 0)
    if risk_results["classification"] in ["HIGH RISK", "CRITICAL FRAUD"]:
        customer.status = risk_results["classification"]
        customer.previous_fraud_history = True

    # 4. Generate Alert & Investigation workflow if high-risk or critical
    alert_obj = None
    investigation_obj = None
    if risk_results["classification"] in ["HIGH RISK", "CRITICAL FRAUD"]:
        alert_id = f"ALT-{uuid.uuid4().hex[:4].upper()}"
        alert_obj = FraudAlert(
            id=alert_id,
            transaction_id=txn_id,
            customer_name=customer.name,
            amount=txn_in.amount,
            severity="CRITICAL" if risk_results["classification"] == "CRITICAL FRAUD" else "HIGH",
            type="Account Takeover" if "Emulator" in str(risk_results["explainability"]) else "Card Fraud",
            status="NEW"
        )
        db.add(alert_obj)

        # Trigger active investigation case ticket
        inv_id = f"INV-{uuid.uuid4().hex[:4].upper()}"
        investigation_obj = Investigation(
            id=inv_id,
            alert_id=alert_id,
            transaction_id=txn_id,
            customer_id=customer.id,
            customer_name=customer.name,
            assigned_to="Agent Alex Mercer",
            status="Open",
            notes=[
                {
                    "timestamp": datetime.datetime.utcnow().isoformat(),
                    "author": "System Bot",
                    "note": f"Automatic Case Creation. High-risk transaction of {txn_in.amount} {txn_in.currency} at {txn_in.merchant} triggered critical risk index: {risk_results['risk_score']}/100."
                }
            ],
            timeline=[
                {
                    "timestamp": datetime.datetime.utcnow().isoformat(),
                    "title": "Alert Created",
                    "description": "High-risk transaction flagged by AI Fraud Engine.",
                    "type": "system"
                }
            ],
            evidence=[
                {
                    "type": "Device Fingerprint Audit",
                    "details": f"Device fingerprint: {txn_in.device_fingerprint}. Emulator status check.",
                    "status": "VERIFIED" if "emulator" in txn_in.device_fingerprint else "PENDING"
                },
                {
                    "type": "IP Address Verification",
                    "details": f"IP Address: {txn_in.ip_address}. VPN check.",
                    "status": "VERIFIED" if "vpn" in txn_in.ip_address or txn_in.ip_address.startswith("185.") else "PENDING"
                }
            ],
            priority="CRITICAL" if risk_results["classification"] == "CRITICAL FRAUD" else "HIGH"
        )
        db.add(investigation_obj)

        # Append auto action compliance audit logs
        audit_log = AuditLog(
            id=f"LOG-{uuid.uuid4().hex[:3].upper()}",
            timestamp=datetime.datetime.utcnow(),
            user_id="SYSTEM_AUTO",
            user_name="Ensemble AI Engine",
            user_role="Super Admin",
            action="AUTO_PREVENTION_EXECUTE",
            category="SECURITY",
            details=f"Flagged transaction {txn_id} as {risk_results['classification']}. Auto-generated Alert {alert_id} & Case {inv_id}.",
            ip_address="127.0.0.1"
        )
        db.add(audit_log)

    db.commit()
    db.refresh(db_txn)

    # 5. Broadcast payload via WebSockets
    ws_txn = {
        "id": db_txn.id,
        "customerId": db_txn.customer_id,
        "customerName": db_txn.customer_name,
        "amount": db_txn.amount,
        "currency": db_txn.currency,
        "timestamp": db_txn.timestamp.isoformat(),
        "merchant": db_txn.merchant,
        "category": db_txn.category,
        "status": db_txn.status,
        "paymentMethod": db_txn.payment_method,
        "location": {
            "city": db_txn.location_city,
            "state": db_txn.location_state,
            "country": db_txn.location_country,
            "coordinates": [db_txn.location_lat, db_txn.location_lng]
        },
        "deviceFingerprint": db_txn.device_fingerprint,
        "ipAddress": db_txn.ip_address,
        "velocity24h": db_txn.velocity_24h,
        "fraudProbability": db_txn.fraud_probability,
        "riskScore": db_txn.risk_score,
        "classification": db_txn.classification,
        "explainability": db_txn.explainability
    }

    ws_payload = {
        "type": "TRANSACTION_NEW",
        "data": ws_txn
    }
    
    if alert_obj:
        ws_payload["alert"] = {
            "id": alert_obj.id,
            "transactionId": alert_obj.transaction_id,
            "customerName": alert_obj.customer_name,
            "amount": alert_obj.amount,
            "timestamp": alert_obj.timestamp.isoformat(),
            "severity": alert_obj.severity,
            "type": alert_obj.type,
            "status": alert_obj.status
        }
    
    if investigation_obj:
        ws_payload["investigation"] = {
            "id": investigation_obj.id,
            "alertId": investigation_obj.alert_id,
            "transactionId": investigation_obj.transaction_id,
            "customerId": investigation_obj.customer_id,
            "customerName": investigation_obj.customer_name,
            "assignedTo": investigation_obj.assigned_to,
            "status": investigation_obj.status,
            "notes": investigation_obj.notes,
            "timeline": investigation_obj.timeline,
            "evidence": investigation_obj.evidence,
            "priority": investigation_obj.priority,
            "created_at": investigation_obj.created_at.isoformat(),
            "updated_at": investigation_obj.updated_at.isoformat()
        }

    await manager.broadcast(ws_payload)

    return db_txn

@router.get("", response_model=List[TransactionOut])
def get_transactions(skip: int = 0, limit: int = 50, db: Session = Depends(get_db)):
    txns = db.query(Transaction).order_by(Transaction.timestamp.desc()).offset(skip).limit(limit).all()
    return txns

@router.get("/search", response_model=List[TransactionOut])
def search_transactions(
    customer_name: str = None,
    status: str = None,
    merchant: str = None,
    min_score: int = 0,
    db: Session = Depends(get_db)
):
    query = db.query(Transaction)
    if customer_name:
        query = query.filter(Transaction.customer_name.ilike(f"%{customer_name}%"))
    if status:
        query = query.filter(Transaction.status == status)
    if merchant:
        query = query.filter(Transaction.merchant.ilike(f"%{merchant}%"))
    if min_score > 0:
        query = query.filter(Transaction.risk_score >= min_score)
    
    return query.order_by(Transaction.timestamp.desc()).all()

@router.get("/{id}", response_model=TransactionOut)
def get_transaction(id: str, db: Session = Depends(get_db)):
    txn = db.query(Transaction).filter(Transaction.id == id).first()
    if not txn:
        raise HTTPException(status_code=404, detail="Transaction not found")
    return txn
