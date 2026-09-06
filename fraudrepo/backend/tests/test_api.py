import os
import sys
import pytest
from fastapi.testclient import TestClient

# Add workspace root to python path to prevent import issues
sys.path.append(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))

from backend.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json() == {"status": "HEALTHY", "service": "Fortress Fraud Prevention API"}

def test_auth_registration():
    # Attempt user registration
    payload = {
        "email": "test_analyst@fortress.com",
        "password": "strongPassword123",
        "name": "Test Analyst",
        "role_name": "Fraud Analyst"
    }
    # Clear existing if any
    response = client.post("/api/auth/register", json=payload)
    if response.status_code == 400:
        assert response.json()["detail"] == "Email already registered"
    else:
        assert response.status_code == 200
        data = response.json()
        assert data["email"] == "test_analyst@fortress.com"
        assert data["name"] == "Test Analyst"
        assert data["role"] == "Fraud Analyst"

def test_auth_login():
    # Login payload
    payload = {
        "email": "analyst@fortress.com",
        "password": "password123"
    }
    response = client.post("/api/auth/login", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert "refresh_token" in data
    assert data["token_type"] == "bearer"

def test_copilot_chat():
    payload = {
        "question": "Why was transaction TXN-10582 flagged?"
    }
    response = client.post("/api/copilot/chat", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["sender"] == "ai"
    assert "TXN-10582" in data["text"]
