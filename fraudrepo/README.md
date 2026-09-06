# 🛡️ Fortress AI Fraud Detection Platform

> **An AI-powered financial fraud detection and investigation platform for identifying suspicious transactions, assessing fraud risk, and supporting analysts with real-time intelligence.**

Fortress is a full-stack fraud intelligence platform designed to help financial institutions detect, investigate, and analyze potentially fraudulent activity.

The system combines **machine learning, transaction analytics, customer risk profiling, network analysis, geospatial intelligence, and real-time monitoring** into a centralized fraud operations platform.

---

## 🚀 Key Capabilities

### 🤖 AI & Machine Learning

* Machine-learning-based fraud risk scoring
* Transaction-level fraud analysis
* Fraud forecasting and trend analysis
* Explainable fraud-risk insights
* Automated fraud-risk assessment

### 🔎 Fraud Investigation

* Real-time transaction monitoring
* Fraud alert management
* Investigation workbench
* Customer risk profiling
* Transaction verification
* Network and relationship analysis
* Threat intelligence

### 📊 Intelligence & Analytics

* Fraud analytics dashboard
* Fraud forecasting
* Geospatial risk intelligence
* Customer behavior analysis
* Interactive visualizations
* Reporting and audit workflows

### ⚡ Real-Time Operations

* WebSocket-based monitoring
* Real-time transaction intelligence
* Live fraud alerts
* AI-assisted investigation through an AI Copilot

---

## 🧠 Machine Learning Pipeline

The platform follows a fraud detection workflow:

```text
Financial Transactions
        │
        ▼
Data Preprocessing
        │
        ▼
Feature Analysis
        │
        ▼
Machine Learning Model
        │
        ▼
Fraud Risk Prediction
        │
        ▼
Risk Scoring & Alert Generation
        │
        ▼
Fraud Investigation
        │
        ▼
Analyst Decision & Reporting
```

The ML layer is designed to analyze transaction characteristics and identify patterns associated with potentially fraudulent behavior.

---

## 🏗️ System Architecture

```text
                    ┌───────────────────────┐
                    │      React Frontend   │
                    │   TypeScript + Vite   │
                    └───────────┬───────────┘
                                │
                           REST / WebSocket
                                │
                                ▼
                    ┌───────────────────────┐
                    │     FastAPI Backend   │
                    │                       │
                    │ Authentication        │
                    │ Transaction APIs      │
                    │ Investigation APIs    │
                    │ Analytics APIs        │
                    │ Reporting APIs        │
                    └───────────┬───────────┘
                                │
                ┌───────────────┼────────────────┐
                │               │                │
                ▼               ▼                ▼
          ┌──────────┐   ┌────────────┐   ┌─────────────┐
          │ Database │   │ ML Engine  │   │ WebSockets  │
          │ SQLite   │   │ Fraud      │   │ Real-Time   │
          │          │   │ Detection  │   │ Monitoring  │
          └──────────┘   └────────────┘   └─────────────┘
```

---

## 🛠️ Technology Stack

### Frontend

| Technology    | Purpose                |
| ------------- | ---------------------- |
| React 19      | UI development         |
| TypeScript    | Type-safe development  |
| Vite          | Frontend build tooling |
| Tailwind CSS  | UI styling             |
| Framer Motion | Animations             |
| Recharts      | Data visualization     |
| Axios         | API communication      |
| Lucide React  | Interface icons        |

### Backend

| Technology | Purpose                    |
| ---------- | -------------------------- |
| Python     | Backend & ML development   |
| FastAPI    | REST API framework         |
| SQLAlchemy | Database ORM               |
| SQLite     | Local development database |
| JWT        | Authentication             |
| WebSockets | Real-time communication    |
| Pytest     | Backend testing            |

---

## 📁 Project Structure

```text
fraudrepo/
│
├── backend/
│   ├── app/
│   │   ├── api/
│   │   │   ├── analytics.py
│   │   │   ├── audit.py
│   │   │   ├── auth.py
│   │   │   ├── copilot.py
│   │   │   ├── customers.py
│   │   │   ├── investigations.py
│   │   │   ├── reports.py
│   │   │   └── transactions.py
│   │   │
│   │   ├── auth/
│   │   ├── database/
│   │   ├── ml/
│   │   ├── models/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── websocket/
│   │
│   ├── tests/
│   ├── main.py
│   └── requirements.txt
│
├── src/
│   ├── components/
│   │   ├── AICopilot.tsx
│   │   ├── CustomerProfiler.tsx
│   │   ├── FraudForecasting.tsx
│   │   ├── GeospatialIntelligence.tsx
│   │   ├── InvestigationWorkbench.tsx
│   │   ├── MachineLearningDashboard.tsx
│   │   ├── NetworkFraud.tsx
│   │   ├── RealTimeMonitor.tsx
│   │   └── TransactionVerifier.tsx
│   │
│   ├── services/
│   ├── types/
│   ├── App.tsx
│   └── main.tsx
│
├── Dockerfile
├── docker-compose.yml
├── package.json
├── render.yaml
└── vercel.json
```

---

## ⚙️ Running Locally

### 1. Clone the repository

```bash
git clone https://github.com/srushti2005-bot/frauddetection.git
cd frauddetection/fraudrepo
```

### 2. Install frontend dependencies

```bash
npm install
```

### 3. Start the frontend

```bash
npm run dev
```

### 4. Set up the backend

```bash
cd backend
python -m venv .venv
```

#### Windows

```bash
.venv\Scripts\activate
```

#### macOS / Linux

```bash
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server:

```bash
uvicorn main:app --reload
```

---

## 🧪 Testing

Run the backend test suite:

```bash
cd backend
pytest
```

---

## 🔐 Security

The repository excludes sensitive and machine-specific files such as:

* Environment variables
* Local databases
* Python virtual environments
* Python caches
* Build artifacts
* Secrets and credentials

Production credentials should be provided through environment variables or the deployment platform's secret-management system.

---

## 🔮 Future Improvements

Potential extensions include:

* Graph Neural Networks for fraud-ring detection
* Temporal transaction modeling
* Advanced anomaly detection
* Explainable AI using SHAP
* Automated fraud investigation workflows
* Advanced graph-based transaction analysis
* Streaming fraud detection at scale
* Model monitoring and drift detection

---

## 👩‍💻 Author

**Srushti**

AI/ML • Machine Learning • Data Analytics • Full-Stack Development

GitHub: **[@srushti2005-bot](https://github.com/srushti2005-bot)**

---

## ⭐ Project

If you find this project interesting, consider giving the repository a ⭐ on GitHub.
