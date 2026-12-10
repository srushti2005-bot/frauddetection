import uvicorn
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, Depends
from fastapi.middleware.cors import CORSMiddleware
from backend.app.database.session import engine, Base, SessionLocal
from backend.app.models.models import Role, User, Customer, Transaction, FraudAlert, Investigation, Device
from backend.app.auth.auth import get_password_hash
from backend.app.websocket.manager import manager
from backend.app.api import auth, transactions, investigations, analytics, reports, copilot, customers, audit
import datetime
import json

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
   title="Fortress AI - Fraud Detection API",
    description="Backend API for machine learning-based fraud detection, transaction monitoring, and investigation management.",
    version="1.0.0"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routers
app.include_router(auth.router, prefix="/api")
app.include_router(transactions.router, prefix="/api")
app.include_router(investigations.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")
app.include_router(reports.router, prefix="/api")
app.include_router(copilot.router, prefix="/api")
app.include_router(customers.router, prefix="/api")
app.include_router(audit.router, prefix="/api")

# Real-Time WebSocket Channel
@app.websocket("/ws/monitor")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            # Keep connection open and await heartbeats/commands
            data = await websocket.receive_text()
            # Respond to client ping/pongs
            await websocket.send_text(f"pong: {data}")
    except WebSocketDisconnect:
        manager.disconnect(websocket)

@app.get("/")
def health_check():
    return {"status": "HEALTHY", "service": "Fortress Fraud Prevention API"}

# Seed initial database
def seed_database():
    db = SessionLocal()
    try:
        # 1. Seed Roles
        role_names = ["Super Admin", "Fraud Analyst", "Compliance Officer", "Risk Investigator"]
        roles = {}
        for r_name in role_names:
            role = db.query(Role).filter(Role.name == r_name).first()
            if not role:
                role = Role(name=r_name, description=f"Access scope for {r_name}")
                db.add(role)
                db.commit()
                db.refresh(role)
            roles[r_name] = role

        # 2. Seed Default User (Analyst)
        analyst_user = db.query(User).filter(User.email == "analyst@fortress.com").first()
        if not analyst_user:
            analyst_user = User(
                id="USR-1002",
                email="analyst@fortress.com",
                hashed_password=get_password_hash("password123"),
                name="Agent Alex Mercer",
                role_id=roles["Fraud Analyst"].id,
                avatar="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100",
                mfa_enabled=True,
                device_trusted=True,
                ip_address="192.168.1.42",
                login_risk_score=2,
                login_location="Hyderabad, India",
                is_active=True
            )
            db.add(analyst_user)
            db.commit()

        # 3. Seed Customers
        mock_customers = [
            {
                "id": "CUST-1001",
                "name": "John Doe",
                "email": "john.doe@enterprisebank.com",
                "phone": "+1 (555) 019-2834",
                "account_number": "ACC-8829-1029",
                "upi_id": "johndoe@ybl",
                "card_number_masked": "4111 **** **** 8829",
                "avatar": "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100",
                "risk_score": 94,
                "trust_score": 12,
                "status": "CRITICAL FRAUD",
                "joined_date": "2023-01-15",
                "location": "Hyderabad, India",
                "device_fingerprint": "DEV-FING-99281",
                "previous_fraud_history": True,
                "prediction_7d": "RISKY",
                "prediction_30d": "RISKY",
                "prediction_90d": "RISKY",
                "prediction_confidence": 96
            },
            {
                "id": "CUST-1002",
                "name": "Alice Smith",
                "email": "alice.smith@gmail.com",
                "phone": "+1 (555) 012-9843",
                "account_number": "ACC-1902-8831",
                "upi_id": "alicesmith@okaxis",
                "card_number_masked": "4532 **** **** 9912",
                "avatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100",
                "risk_score": 8,
                "trust_score": 98,
                "status": "SAFE",
                "joined_date": "2022-06-20",
                "location": "New York, USA",
                "device_fingerprint": "DEV-FING-10928",
                "previous_fraud_history": False,
                "prediction_7d": "SAFE",
                "prediction_30d": "SAFE",
                "prediction_90d": "SAFE",
                "prediction_confidence": 99
            },
            {
                "id": "CUST-1003",
                "name": "Bob Johnson",
                "email": "bjohnson.risk@outlook.com",
                "phone": "+1 (555) 991-0283",
                "account_number": "ACC-4492-9901",
                "upi_id": "bobjohnson@paytm",
                "card_number_masked": "5412 **** **** 2291",
                "avatar": "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100",
                "risk_score": 48,
                "trust_score": 65,
                "status": "MEDIUM RISK",
                "joined_date": "2024-03-10",
                "location": "London, UK",
                "device_fingerprint": "DEV-FING-48821",
                "previous_fraud_history": False,
                "prediction_7d": "SAFE",
                "prediction_30d": "RISKY",
                "prediction_90d": "RISKY",
                "prediction_confidence": 74
            },
            {
                "id": "CUST-1004",
                "name": "Sarah Jenkins",
                "email": "sjenkins@techcorp.io",
                "phone": "+1 (555) 332-9012",
                "account_number": "ACC-7728-1102",
                "upi_id": "sjenkins@okicici",
                "card_number_masked": "4000 **** **** 3349",
                "avatar": "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=100",
                "risk_score": 78,
                "trust_score": 32,
                "status": "HIGH RISK",
                "joined_date": "2023-11-02",
                "location": "San Francisco, USA",
                "device_fingerprint": "DEV-FING-77281",
                "previous_fraud_history": True,
                "prediction_7d": "RISKY",
                "prediction_30d": "RISKY",
                "prediction_90d": "RISKY",
                "prediction_confidence": 89
            },
            {
                "id": "CUST-1005",
                "name": "Priya Patel",
                "email": "priya.patel@fintech.in",
                "phone": "+91 98765 43210",
                "account_number": "ACC-9901-2283",
                "upi_id": "priyapatel@oksbi",
                "card_number_masked": "5224 **** **** 7712",
                "avatar": "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=100",
                "risk_score": 82,
                "trust_score": 28,
                "status": "HIGH RISK",
                "joined_date": "2024-01-08",
                "location": "Mumbai, India",
                "device_fingerprint": "DEV-FING-33291",
                "previous_fraud_history": False,
                "prediction_7d": "RISKY",
                "prediction_30d": "RISKY",
                "prediction_90d": "RISKY",
                "prediction_confidence": 85
            }
        ]
        
        for c_data in mock_customers:
            cust = db.query(Customer).filter(Customer.id == c_data["id"]).first()
            if not cust:
                cust = Customer(**c_data)
                db.add(cust)
        db.commit()

        # 4. Seed Devices
        mock_devices = [
            {
                "id": "DEV-FING-99281",
                "customer_id": "CUST-1001",
                "device_id": "Apple-iPhone15ProMax",
                "device_model": "iPhone 15 Pro Max",
                "os": "iOS 17.2",
                "browser": "Safari Mobile",
                "ip_address": "103.241.12.89",
                "trust_score": 15,
                "is_new": True,
                "is_emulator": False,
                "vpn_detected": True
            },
            {
                "id": "DEV-FING-10928",
                "customer_id": "CUST-1002",
                "device_id": "MacBookPro-M3Max",
                "device_model": "MacBook Pro 16\" M3 Max",
                "os": "macOS Sonoma 14.1",
                "browser": "Chrome 120.0",
                "ip_address": "198.51.100.42",
                "trust_score": 98,
                "is_new": False,
                "is_emulator": False,
                "vpn_detected": False
            }
        ]
        for d_data in mock_devices:
            dev = db.query(Device).filter(Device.id == d_data["id"]).first()
            if not dev:
                dev = Device(**d_data)
                db.add(dev)
        db.commit()

        # 5. Seed initial Transactions
        txn_count = db.query(Transaction).count()
        if txn_count == 0:
            mock_txns = [
                {
                    "id": "TXN-10582",
                    "customer_id": "CUST-1001",
                    "customer_name": "John Doe",
                    "amount": 15400.00,
                    "currency": "USD",
                    "timestamp": datetime.datetime.utcnow() - datetime.timedelta(minutes=10),
                    "merchant": "CryptoExchange OTC London",
                    "category": "Finance / Investment",
                    "status": "Fraud",
                    "payment_method": "NetBanking",
                    "location_city": "Delhi",
                    "location_state": "NCR",
                    "location_country": "India",
                    "location_lat": 28.6139,
                    "location_lng": 77.2090,
                    "device_fingerprint": "DEV-FING-77281",
                    "ip_address": "185.220.101.44",
                    "velocity_24h": 15,
                    "fraud_probability": 94,
                    "risk_score": 94,
                    "classification": "CRITICAL FRAUD",
                    "explainability": {
                        "factors": [
                            {"factor": "Amount", "impact": 30.0},
                            {"factor": "Velocity", "impact": 25.0},
                            {"factor": "Device Fingerprint", "impact": 35.0},
                            {"factor": "IP & VPN", "impact": 20.0},
                            {"factor": "Geospatial Shift", "impact": 35.0},
                            {"factor": "Customer History", "impact": 20.0}
                        ],
                        "shapValues": {
                            "Amount": 30.0,
                            "Velocity": 25.0,
                            "Device Fingerprint": 35.0,
                            "IP & VPN": 20.0,
                            "Geospatial Shift": 35.0,
                            "Customer History": 20.0
                        },
                        "reasoning": [
                            "Transaction amount ($15,400) is 8x higher than average customer velocity.",
                            "Critical Velocity Attack: 15 transactions initiated in the last 24 hours.",
                            "Critical device fingerprint: Executed from an Android OS Emulator.",
                            "Commercial VPN proxy tunnel / residential socks5 node detected.",
                            "Impossible physical speed anomaly: User shifted location from Hyderabad to Delhi within 20 minutes.",
                            "Beneficiary/Customer has a previously documented chargeback/fraud incident record."
                        ]
                    }
                },
                {
                    "id": "TXN-10581",
                    "customer_id": "CUST-1002",
                    "customer_name": "Alice Smith",
                    "amount": 125.50,
                    "currency": "USD",
                    "timestamp": datetime.datetime.utcnow() - datetime.timedelta(minutes=30),
                    "merchant": "Amazon Inc.",
                    "category": "Shopping",
                    "status": "Safe",
                    "payment_method": "Card",
                    "location_city": "New York",
                    "location_state": "NY",
                    "location_country": "USA",
                    "location_lat": 40.7128,
                    "location_lng": -74.0060,
                    "device_fingerprint": "DEV-FING-10928",
                    "ip_address": "198.51.100.42",
                    "velocity_24h": 1,
                    "fraud_probability": 6,
                    "risk_score": 6,
                    "classification": "SAFE",
                    "explainability": {
                        "factors": [
                            {"factor": "Amount", "impact": -5.0},
                            {"factor": "Velocity", "impact": -8.0},
                            {"factor": "Device Fingerprint", "impact": -10.0},
                            {"factor": "IP & VPN", "impact": -6.0},
                            {"factor": "Geospatial Shift", "impact": -4.0},
                            {"factor": "Customer History", "impact": -12.0}
                        ],
                        "shapValues": {
                            "Amount": -5.0,
                            "Velocity": -8.0,
                            "Device Fingerprint": -10.0,
                            "IP & VPN": -6.0,
                            "Geospatial Shift": -4.0,
                            "Customer History": -12.0
                        },
                        "reasoning": ["All features align with customer transaction baselines."]
                    }
                }
            ]
            for t_data in mock_txns:
                db.add(Transaction(**t_data))
            db.commit()

        # 6. Seed Alerts
        alert_count = db.query(FraudAlert).count()
        if alert_count == 0:
            db.add(FraudAlert(
                id="ALT-1001",
                transaction_id="TXN-10582",
                customer_name="John Doe",
                amount=15400.00,
                timestamp=datetime.datetime.utcnow() - datetime.timedelta(minutes=10),
                severity="CRITICAL",
                type="Account Takeover",
                status="NEW"
            ))
            db.commit()

        # 7. Seed Investigations
        inv_count = db.query(Investigation).count()
        if inv_count == 0:
            db.add(Investigation(
                id="INV-1001",
                alert_id="ALT-1001",
                transaction_id="TXN-10582",
                customer_id="CUST-1001",
                customer_name="John Doe",
                assigned_to="Agent Alex Mercer",
                status="In Progress",
                notes=[
                    {
                        "timestamp": (datetime.datetime.utcnow() - datetime.timedelta(minutes=5)).isoformat(),
                        "author": "Agent Alex Mercer",
                        "note": "Case opened. Critical velocity attack and emulator device fingerprint detected. Immediate account freeze applied."
                    }
                ],
                timeline=[
                    {
                        "timestamp": (datetime.datetime.utcnow() - datetime.timedelta(minutes=10)).isoformat(),
                        "title": "Alert Created",
                        "description": "High-risk transaction flagged by AI Fraud Engine.",
                        "type": "system"
                    }
                ],
                evidence=[
                    {"type": "Device Fingerprint Audit", "details": "Android OS Emulator spoofing.", "status": "VERIFIED"},
                    {"type": "VPN Node Detection", "details": "Residential proxy node in service.", "status": "VERIFIED"}
                ],
                priority="CRITICAL"
            ))
            db.commit()

    finally:
        db.close()

seed_database()

if __name__ == "__main__":
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
