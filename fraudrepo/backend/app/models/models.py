import datetime
from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, ForeignKey, Table, JSON
from sqlalchemy.orm import relationship
from backend.app.database.session import Base

# Association table for many-to-many roles and permissions
role_permissions = Table(
    "role_permissions",
    Base.metadata,
    Column("role_id", Integer, ForeignKey("roles.id", ondelete="CASCADE"), primary_key=True),
    Column("permission_id", Integer, ForeignKey("permissions.id", ondelete="CASCADE"), primary_key=True)
)

class Role(Base):
    __tablename__ = "roles"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False) # e.g. "Super Admin", "Fraud Analyst"
    description = Column(String, nullable=True)

    users = relationship("User", back_populates="role")
    permissions = relationship("Permission", secondary=role_permissions, back_populates="roles")

class Permission(Base):
    __tablename__ = "permissions"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False) # e.g. "read:dashboard", "write:investigation"
    description = Column(String, nullable=True)

    roles = relationship("Role", secondary=role_permissions, back_populates="permissions")

class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, index=True) # UUID or string ID
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    name = Column(String, nullable=False)
    role_id = Column(Integer, ForeignKey("roles.id"), nullable=False)
    avatar = Column(String, nullable=True)
    mfa_enabled = Column(Boolean, default=True)
    device_trusted = Column(Boolean, default=True)
    ip_address = Column(String, nullable=True)
    login_risk_score = Column(Integer, default=5)
    login_location = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)

    role = relationship("Role", back_populates="users")

class Customer(Base):
    __tablename__ = "customers"
    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    email = Column(String, nullable=False)
    phone = Column(String, nullable=False)
    account_number = Column(String, nullable=False)
    upi_id = Column(String, nullable=True)
    card_number_masked = Column(String, nullable=False)
    avatar = Column(String, nullable=True)
    risk_score = Column(Integer, default=0)
    trust_score = Column(Integer, default=100)
    status = Column(String, default="SAFE") # SAFE, LOW RISK, MEDIUM RISK, HIGH RISK, CRITICAL FRAUD
    joined_date = Column(String, nullable=False)
    location = Column(String, nullable=False)
    device_fingerprint = Column(String, nullable=True)
    previous_fraud_history = Column(Boolean, default=False)
    prediction_7d = Column(String, default="SAFE")
    prediction_30d = Column(String, default="SAFE")
    prediction_90d = Column(String, default="SAFE")
    prediction_confidence = Column(Integer, default=100)

class Transaction(Base):
    __tablename__ = "transactions"
    id = Column(String, primary_key=True, index=True)
    customer_id = Column(String, ForeignKey("customers.id"), nullable=False)
    customer_name = Column(String, nullable=False)
    amount = Column(Float, nullable=False)
    currency = Column(String, nullable=False)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow, index=True)
    merchant = Column(String, nullable=False)
    category = Column(String, nullable=False)
    status = Column(String, nullable=False) # Safe, Review, Suspicious, Fraud
    payment_method = Column(String, nullable=False) # UPI, Card, NetBanking, Wallet
    location_city = Column(String, nullable=False)
    location_state = Column(String, nullable=False)
    location_country = Column(String, nullable=False)
    location_lat = Column(Float, nullable=False)
    location_lng = Column(Float, nullable=False)
    device_fingerprint = Column(String, nullable=False)
    ip_address = Column(String, nullable=False)
    velocity_24h = Column(Integer, nullable=False)
    fraud_probability = Column(Integer, nullable=False)
    risk_score = Column(Integer, nullable=False)
    classification = Column(String, nullable=False) # SAFE, LOW RISK, MEDIUM RISK, HIGH RISK, CRITICAL FRAUD
    explainability = Column(JSON, nullable=False) # { factors: [], shapValues: {}, reasoning: [] }

    @property
    def location(self):
        return {
            "city": self.location_city,
            "state": self.location_state,
            "country": self.location_country,
            "coordinates": [self.location_lat, self.location_lng]
        }

class FraudAlert(Base):
    __tablename__ = "fraud_alerts"
    id = Column(String, primary_key=True, index=True)
    transaction_id = Column(String, ForeignKey("transactions.id"), nullable=False)
    customer_name = Column(String, nullable=False)
    amount = Column(Float, nullable=False)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow, index=True)
    severity = Column(String, nullable=False) # LOW, MEDIUM, HIGH, CRITICAL
    type = Column(String, nullable=False) # Card Fraud, UPI Fraud, etc.
    status = Column(String, default="NEW") # NEW, UNDER_INVESTIGATION, RESOLVED, DISMISSED

class Investigation(Base):
    __tablename__ = "investigations"
    id = Column(String, primary_key=True, index=True)
    alert_id = Column(String, ForeignKey("fraud_alerts.id"), nullable=False)
    transaction_id = Column(String, ForeignKey("transactions.id"), nullable=False)
    customer_id = Column(String, ForeignKey("customers.id"), nullable=False)
    customer_name = Column(String, nullable=False)
    assigned_to = Column(String, nullable=True) # Investigator name
    status = Column(String, default="Open") # Open, In Progress, Escalated, Resolved, Closed
    notes = Column(JSON, default=list) # [{timestamp, author, note}]
    timeline = Column(JSON, default=list) # [{timestamp, title, description, type}]
    evidence = Column(JSON, default=list) # [{type, details, status}]
    priority = Column(String, default="MEDIUM") # LOW, MEDIUM, HIGH, CRITICAL
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

class Device(Base):
    __tablename__ = "devices"
    id = Column(String, primary_key=True, index=True)
    customer_id = Column(String, ForeignKey("customers.id"), nullable=False)
    device_id = Column(String, nullable=False)
    device_model = Column(String, nullable=False)
    os = Column(String, nullable=False)
    browser = Column(String, nullable=False)
    ip_address = Column(String, nullable=False)
    trust_score = Column(Integer, default=100)
    is_new = Column(Boolean, default=False)
    is_emulator = Column(Boolean, default=False)
    vpn_detected = Column(Boolean, default=False)

class Location(Base):
    __tablename__ = "locations"
    id = Column(Integer, primary_key=True, index=True)
    customer_id = Column(String, ForeignKey("customers.id"), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    city = Column(String, nullable=False)
    state = Column(String, nullable=False)
    country = Column(String, nullable=False)
    last_seen = Column(DateTime, default=datetime.datetime.utcnow)

class RiskScore(Base):
    __tablename__ = "risk_scores"
    id = Column(Integer, primary_key=True, index=True)
    transaction_id = Column(String, ForeignKey("transactions.id"), nullable=False)
    model_name = Column(String, nullable=False) # Random Forest, XGBoost, etc.
    probability = Column(Float, nullable=False)
    confidence = Column(Float, nullable=False)
    processing_time_ms = Column(Integer, nullable=False)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(String, primary_key=True, index=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow, index=True)
    user_id = Column(String, nullable=True)
    user_name = Column(String, nullable=True)
    user_role = Column(String, nullable=True)
    action = Column(String, nullable=False)
    category = Column(String, nullable=False) # AUTH, INVESTIGATION, SYSTEM, SECURITY, EXPORT
    details = Column(String, nullable=False)
    ip_address = Column(String, nullable=True)

class Report(Base):
    __tablename__ = "reports"
    id = Column(String, primary_key=True, index=True)
    title = Column(String, nullable=False)
    type = Column(String, nullable=False) # e.g. "SAR", "Weekly Summary"
    status = Column(String, default="PENDING") # PENDING, GENERATED, FAILED
    url = Column(String, nullable=True)
    file_size = Column(Integer, nullable=True)
    created_by = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

class Notification(Base):
    __tablename__ = "notifications"
    id = Column(String, primary_key=True, index=True)
    title = Column(String, nullable=False)
    message = Column(String, nullable=False)
    type = Column(String, nullable=False) # e.g. "CRITICAL_ALERT", "ASSIGNMENT"
    read = Column(Boolean, default=False)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow, index=True)
