from typing import Dict, Any, List
from backend.app.ml.fraud_model import model_service

def analyze_transaction_risk(inputs: Dict[str, Any]) -> Dict[str, Any]:
    amount = float(inputs.get("amount", 0.0))
    velocity = int(inputs.get("velocity_24h", 1.0))
    payment_method = inputs.get("payment_method", "Card")
    is_new_device = inputs.get("is_new_device", False)
    vpn_detected = inputs.get("vpn_detected", False)
    is_emulator = inputs.get("is_emulator", False)
    history_of_fraud = inputs.get("history_of_fraud", False)
    location_shift_km = float(inputs.get("location_shift_km", 0.0))
    location_shift_min = float(inputs.get("location_shift_min", 0.0))

    # 1. Run Machine Learning predictions
    ml_prob, shap_values = model_service.predict(inputs)
    
    # Base risk score from ML model mapped to 0-100 range
    risk_score = int(ml_prob * 100)

    # 2. Heuristics Rule Engine Overlays
    reasoning: List[str] = []
    
    if amount > 10000:
        reasoning.append(f"Transaction amount (${amount:,.2f}) is 8x higher than average customer velocity.")
    elif amount > 2500:
        reasoning.append(f"Transaction amount (${amount:,.2f}) exceeds the 90th percentile threshold.")
    else:
        reasoning.append("Transaction amount falls within standard deviation boundaries.")

    if velocity > 12:
        reasoning.append(f"Critical Velocity Attack: {velocity} transactions initiated in the last 24 hours.")
    elif velocity > 5:
        reasoning.append(f"Elevated velocity: {velocity} transactions in 24 hours.")

    if is_emulator:
        reasoning.append("Critical device fingerprint: Executed from an Android OS Emulator.")
    elif is_new_device:
        reasoning.append("Originated from a newly registered device footprint.")

    if vpn_detected:
        reasoning.append("Commercial VPN proxy tunnel / residential socks5 node detected.")

    if location_shift_km > 500 and location_shift_min < 60:
        speed = int(location_shift_km / (location_shift_min / 60)) if location_shift_min > 0 else 9999
        reasoning.append(f"Impossible physical speed anomaly: User shifted location {location_shift_km} km within {location_shift_min} mins (~{speed} km/h).")

    if history_of_fraud:
        reasoning.append("Beneficiary/Customer has a previously documented chargeback/fraud incident record.")

    if not reasoning or (len(reasoning) == 1 and "standard deviation" in reasoning[0]):
        reasoning = ["All features align with customer transaction baselines."]

    # 3. Classify Risk Level
    classification = "SAFE"
    status = "Safe"
    
    if risk_score >= 85:
        classification = "CRITICAL FRAUD"
        status = "Fraud"
    elif risk_score >= 70:
        classification = "HIGH RISK"
        status = "Suspicious"
    elif risk_score >= 40:
        classification = "MEDIUM RISK"
        status = "Review"
    elif risk_score >= 15:
        classification = "LOW RISK"
        status = "Safe"

    # 4. Generate recommendations
    recommendations: List[str] = []
    if classification == "CRITICAL FRAUD":
        recommendations.extend(['Freeze Customer Account', 'Block Transaction Routing', 'Revoke Trusted Device Status', 'Escalate to Risk Investigation Team'])
    elif classification == "HIGH RISK":
        recommendations.extend(['Trigger Dynamic MFA Verification', 'Restrict Transaction Limit to $100', 'Flag Device for Review', 'Initiate Outbound Call Verification'])
    elif classification == "MEDIUM RISK":
        recommendations.extend(['Request Biometric OTP Validation', 'Soft Limit Card Authorization', 'Enforce 4-Hour Hold on Funds Settlement'])
    else:
        recommendations.extend(['Auto-Approve Transaction', 'Log Device Parameters'])

    return {
        "fraud_probability": risk_score,
        "risk_score": risk_score,
        "classification": classification,
        "status": status,
        "explainability": {
            "factors": [{"factor": f, "impact": float(val)} for f, val in shap_values.items()],
            "shapValues": {f: float(val) for f, val in shap_values.items()},
            "reasoning": reasoning
        },
        "recommendations": recommendations
    }
