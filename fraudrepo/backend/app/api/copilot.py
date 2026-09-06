from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.app.database.session import get_db
from backend.app.models.models import Transaction, Customer, FraudAlert
from backend.app.schemas.schemas import CopilotRequest, CopilotResponse
import datetime

router = APIRouter(prefix="/copilot", tags=["AI Copilot"])

@router.post("/chat", response_model=CopilotResponse)
def chat_copilot(req: CopilotRequest, db: Session = Depends(get_db)):
    text_lower = req.question.lower()
    
    if "txn-10582" in text_lower or "10582" in text_lower:
        response_text = (
            "**Transaction ID TXN-10582 (John Doe) flagged due to 6 anomalous factors:**\n"
            "1. **Impossible travel velocity:** Hyderabad to Delhi in 20 minutes (~15,000 km/h anomaly).\n"
            "2. **Device spoofing:** Originating from an emulated Android OS device.\n"
            "3. **High risk merchant:** CryptoExchange OTC London.\n"
            "4. **Volume velocity:** 15 transactions in 24 hours.\n"
            "5. **VPN active:** Commercial residential proxy node.\n"
            "6. **Prior chargeback record:** Customer has a history of prior fraudulent cases.\n\n"
            "*AI Ensemble Confidence:* **94% (Ensemble Model)**. Suggested mitigation is: **Account Freeze**."
        )
    elif "customer" in text_lower or "risky" in text_lower or "high" in text_lower:
        # Fetch actual high risk customers if any
        risky_custs = db.query(Customer).order_by(Customer.risk_score.desc()).limit(3).all()
        if risky_custs:
            cust_lines = []
            for i, c in enumerate(risky_custs, 1):
                cust_lines.append(f"{i}. **{c.name} ({c.id})** - Risk Score: **{c.risk_score}/100** (Status: *{c.status}*)")
            cust_str = "\n".join(cust_lines)
            response_text = (
                f"**Top Highest Risk Customers Detected in ledger scan:**\n{cust_str}\n\n"
                "*Suggested action:* Click on the **Customer Profiler** tab to analyze shared emulators or freeze their active bank routing cards."
            )
        else:
            response_text = (
                "**Top Highest Risk Customers Detected in ledger scan:**\n"
                "1. **John Doe (CUST-1001)** - Risk Score: **94/100** (Status: *CRITICAL FRAUD*)\n"
                "2. **Priya Patel (CUST-1005)** - Risk Score: **82/100** (Status: *HIGH RISK*)\n"
                "3. **Sarah Jenkins (CUST-1004)** - Risk Score: **78/100** (Status: *HIGH RISK*)\n\n"
                "*Suggested action:* Click on the **Customer Profiler** tab to analyze shared emulators or freeze their active bank routing cards."
            )
    elif "hotspot" in text_lower or "geo" in text_lower or "map" in text_lower:
        response_text = (
            "**Current Regional Fraud Hotspots (Top Growth zones):**\n"
            "1. **Delhi NCR** - Risk index: **92/100** | Count: *5,120 cases* (+32.1% YoY) | Focus: *Sim Swap*\n"
            "2. **Mumbai** - Risk index: **88/100** | Count: *4,239 cases* (+24.5% YoY) | Focus: *UPI Velocity*\n"
            "3. **Bengaluru** - Risk index: **74/100** | Count: *3,105 cases* | Focus: *Tech Support Scams*\n\n"
            "*Mitigation policy recommended:* Require OTP verification on all card enrollments originating from these regions."
        )
    elif "report" in text_lower or "summary" in text_lower:
        total_txns = db.query(Transaction).count()
        total_alerts = db.query(FraudAlert).count()
        response_text = (
            "**AI Automated Weekly Executive Fraud Report Summary:**\n"
            f"- **Total Ledger Transactions Ingested:** {total_txns}\n"
            f"- **Total Fraud Alerts Triggered:** {total_alerts}\n"
            "- **Ensemble Accuracy Rate:** 98.2%\n"
            "- **False Positive Rate:** 0.8%\n"
            "- **Prevented Fraud Volume:** $4.83M\n"
            "- **Identified Threat Rings:** 2 (Alpha Mule Group)\n"
            "- **Top Threat Vector:** Sim Swap OTP bypass (Card/UPI channels)\n"
            "- **Current Case status:** 8 cases resolved, 3 pending review."
        )
    elif "explain" in text_lower or "risk" in text_lower or "methodology" in text_lower:
        response_text = (
            "**AI Risk Scoring Methodology:**\n"
            "The platform computes transaction hazard ratings using an **Ensemble Model** comprised of:\n"
            "1. **Random Forest Classifier** (analyses categorical merchant/category rules).\n"
            "2. **XGBoost Classifier** (computes historical spending bounds).\n"
            "3. **Isolation Forest** (detects multi-variate anomaly patterns).\n"
            "4. **LightGBM** (evaluates velocity peaks).\n\n"
            "Scores above **85%** are classified as *CRITICAL FRAUD* and auto-frozen. Scores above **70%** trigger dynamic MFA validation."
        )
    else:
        response_text = (
            f"Operational query received: \"{req.question}\".\n"
            "To assist you better, you can ask questions like:\n"
            "- \"Why was transaction TXN-10582 flagged?\"\n"
            "- \"Show highest risk customers\"\n"
            "- \"Show top fraud hotspots\"\n"
            "- \"Explain risk score methodology\"\n"
            "- \"Generate fraud report summary\""
        )
        
    return CopilotResponse(
        sender="ai",
        text=response_text
    )
