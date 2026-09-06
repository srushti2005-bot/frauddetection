from pydantic import BaseModel, EmailStr, Field
from typing import List, Dict, Any, Optional
from datetime import datetime

class RoleBase(BaseModel):
    name: str
    description: Optional[str] = None

class RoleOut(RoleBase):
    id: int
    class Config:
        from_attributes = True

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: str
    role_name: str # e.g. "Fraud Analyst"
    avatar: Optional[str] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str
    ip_address: Optional[str] = "127.0.0.1"
    login_location: Optional[str] = "Unknown"

class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str

class UserSessionOut(BaseModel):
    id: str
    name: str
    email: str
    role: str
    avatar: Optional[str] = None
    mfaEnabled: bool
    deviceTrusted: bool
    ipAddress: str
    loginRiskScore: int
    loginLocation: str

    class Config:
        from_attributes = True

class CustomerBase(BaseModel):
    id: str
    name: str
    email: str
    phone: str
    account_number: str
    upi_id: Optional[str] = None
    card_number_masked: str
    avatar: Optional[str] = None
    risk_score: int
    trust_score: int
    status: str
    joined_date: str
    location: str
    device_fingerprint: Optional[str] = None
    previous_fraud_history: bool
    prediction_7d: str
    prediction_30d: str
    prediction_90d: str
    prediction_confidence: int

class CustomerOut(BaseModel):
    id: str
    name: str
    email: str
    phone: str
    accountNumber: str = Field(..., validation_alias="account_number", serialization_alias="accountNumber")
    upiId: Optional[str] = Field(None, validation_alias="upi_id", serialization_alias="upiId")
    cardNumberMasked: str = Field(..., validation_alias="card_number_masked", serialization_alias="cardNumberMasked")
    avatar: Optional[str] = None
    riskScore: int = Field(..., validation_alias="risk_score", serialization_alias="riskScore")
    trustScore: int = Field(..., validation_alias="trust_score", serialization_alias="trustScore")
    status: str
    joinedDate: str = Field(..., validation_alias="joined_date", serialization_alias="joinedDate")
    location: str
    deviceFingerprint: Optional[str] = Field(None, validation_alias="device_fingerprint", serialization_alias="deviceFingerprint")
    previousFraudHistory: bool = Field(..., validation_alias="previous_fraud_history", serialization_alias="previousFraudHistory")
    prediction7d: str = Field(..., validation_alias="prediction_7d", serialization_alias="prediction7d")
    prediction30d: str = Field(..., validation_alias="prediction_30d", serialization_alias="prediction30d")
    prediction90d: str = Field(..., validation_alias="prediction_90d", serialization_alias="prediction90d")
    predictionConfidence: int = Field(..., validation_alias="prediction_confidence", serialization_alias="predictionConfidence")

    class Config:
        from_attributes = True
        populate_by_name = True

class LocationSchema(BaseModel):
    city: str
    state: str
    country: str
    coordinates: List[float]

class TransactionCreate(BaseModel):
    id: Optional[str] = None
    customer_id: str
    amount: float
    currency: str
    merchant: str
    category: str
    payment_method: str
    location: LocationSchema
    device_fingerprint: str
    ip_address: str
    velocity_24h: int

class TransactionOut(BaseModel):
    id: str
    customerId: str = Field(..., alias="customer_id")
    customerName: str = Field(..., alias="customer_name")
    amount: float
    currency: str
    timestamp: datetime
    merchant: str
    category: str
    status: str
    paymentMethod: str = Field(..., alias="payment_method")
    location: Dict[str, Any]
    deviceFingerprint: str = Field(..., alias="device_fingerprint")
    ipAddress: str = Field(..., alias="ip_address")
    velocity24h: int = Field(..., alias="velocity_24h")
    fraudProbability: int = Field(..., alias="fraud_probability")
    riskScore: int = Field(..., alias="risk_score")
    classification: str
    explainability: Dict[str, Any]

    class Config:
        from_attributes = True
        populate_by_name = True

class FraudAlertOut(BaseModel):
    id: str
    transactionId: str = Field(..., alias="transaction_id")
    customerName: str = Field(..., alias="customer_name")
    amount: float
    timestamp: datetime
    severity: str
    type: str
    status: str

    class Config:
        from_attributes = True
        populate_by_name = True

class InvestigationNote(BaseModel):
    timestamp: datetime
    author: str
    note: str

class InvestigationTimeline(BaseModel):
    timestamp: datetime
    title: str
    description: str
    type: str

class InvestigationEvidence(BaseModel):
    type: str
    details: str
    status: str

class InvestigationOut(BaseModel):
    id: str
    alertId: str = Field(..., alias="alert_id")
    transactionId: str = Field(..., alias="transaction_id")
    customerId: str = Field(..., alias="customer_id")
    customerName: str = Field(..., alias="customer_name")
    assignedTo: Optional[str] = Field(None, alias="assigned_to")
    status: str
    notes: List[Dict[str, Any]]
    timeline: List[Dict[str, Any]]
    evidence: List[Dict[str, Any]]
    priority: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
        populate_by_name = True

class InvestigationUpdate(BaseModel):
    status: Optional[str] = None
    assigned_to: Optional[str] = None
    priority: Optional[str] = None
    notes: Optional[List[Dict[str, Any]]] = None
    timeline: Optional[List[Dict[str, Any]]] = None
    evidence: Optional[List[Dict[str, Any]]] = None

class DeviceOut(BaseModel):
    id: str
    customerId: str = Field(..., alias="customer_id")
    deviceId: str = Field(..., alias="device_id")
    deviceModel: str = Field(..., alias="device_model")
    os: str
    browser: str
    ipAddress: str = Field(..., alias="ip_address")
    trustScore: int = Field(..., alias="trust_score")
    isNew: bool = Field(..., alias="is_new")
    isEmulator: bool = Field(..., alias="is_emulator")
    vpnDetected: bool = Field(..., alias="vpn_detected")

    class Config:
        from_attributes = True
        populate_by_name = True

class AuditLogOut(BaseModel):
    id: str
    timestamp: datetime
    userId: Optional[str] = Field(None, alias="user_id")
    userName: Optional[str] = Field(None, alias="user_name")
    userRole: Optional[str] = Field(None, alias="user_role")
    action: str
    category: str
    details: str
    ipAddress: Optional[str] = Field(None, alias="ip_address")

    class Config:
        from_attributes = True
        populate_by_name = True

class ReportOut(BaseModel):
    id: str
    title: str
    type: str
    status: str
    url: Optional[str] = None
    file_size: Optional[int] = None
    created_by: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class NotificationOut(BaseModel):
    id: str
    title: str
    message: str
    type: str
    read: bool
    timestamp: datetime

    class Config:
        from_attributes = True

class CopilotRequest(BaseModel):
    question: str

class CopilotResponse(BaseModel):
    sender: str
    text: str
