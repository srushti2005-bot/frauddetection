from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from backend.app.database.session import get_db
from backend.app.models.models import User, Role
from backend.app.schemas.schemas import UserRegister, UserLogin, Token, UserSessionOut
from backend.app.auth.auth import (
    get_password_hash, verify_password, create_access_token, create_refresh_token, get_current_user
)
import uuid

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=UserSessionOut)
def register(user_in: UserRegister, db: Session = Depends(get_db)):
    # Check if user already exists
    existing = db.query(User).filter(User.email == user_in.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")

    # Fetch role or create if not exists
    role = db.query(Role).filter(Role.name == user_in.role_name).first()
    if not role:
        role = Role(name=user_in.role_name, description=f"Default role for {user_in.role_name}")
        db.add(role)
        db.commit()
        db.refresh(role)

    # Default avatar
    avatar = user_in.avatar or "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100"

    user = User(
        id=f"USR-{uuid.uuid4().hex[:6].upper()}",
        email=user_in.email,
        hashed_password=get_password_hash(user_in.password),
        name=user_in.name,
        role_id=role.id,
        avatar=avatar,
        mfa_enabled=True,
        device_trusted=True,
        ip_address="127.0.0.1",
        login_risk_score=5,
        login_location="New Delhi, India",
        is_active=True
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    return UserSessionOut(
        id=user.id,
        name=user.name,
        email=user.email,
        role=role.name,
        avatar=user.avatar,
        mfaEnabled=user.mfa_enabled,
        deviceTrusted=user.device_trusted,
        ipAddress=user.ip_address,
        loginRiskScore=user.login_risk_score,
        loginLocation=user.login_location
    )

@router.post("/login", response_model=Token)
def login(user_in: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == user_in.email).first()
    if not user or not verify_password(user_in.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect email or password")

    # Update login IP & location
    user.ip_address = user_in.ip_address or "127.0.0.1"
    user.login_location = user_in.login_location or "Unknown"
    db.commit()

    access_token = create_access_token(data={"sub": user.id})
    refresh_token = create_refresh_token(data={"sub": user.id})

    return Token(
        access_token=access_token,
        refresh_token=refresh_token,
        token_type="bearer"
    )

@router.get("/me", response_model=UserSessionOut)
def read_users_me(current_user: User = Depends(get_current_user)):
    role_name = current_user.role.name if current_user.role else "Fraud Analyst"
    return UserSessionOut(
        id=current_user.id,
        name=current_user.name,
        email=current_user.email,
        role=role_name,
        avatar=current_user.avatar,
        mfaEnabled=current_user.mfa_enabled,
        deviceTrusted=current_user.device_trusted,
        ipAddress=current_user.ip_address,
        loginRiskScore=current_user.login_risk_score,
        loginLocation=current_user.login_location
    )
