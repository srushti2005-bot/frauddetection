# 🛡️ Fortress AI – Fraud Detection & Investigation Platform

A full-stack machine learning-based fraud detection platform designed to identify suspicious financial transactions, assess transaction risk, monitor fraudulent activities, and support fraud investigation workflows.

Fortress AI combines machine learning models, transaction analytics, customer risk profiling, real-time monitoring, and investigation management into a centralized dashboard.

## 🚀 Key Features

### 1. Machine Learning-Based Fraud Detection
- Transaction-level fraud prediction.
- Ensemble-based fraud risk assessment.
- XGBoost and Random Forest classification.
- Isolation Forest-based anomaly detection.
- Transaction risk scoring.
- Feature-based risk indicators.

### 2. Real-Time Transaction Monitoring
- Transaction monitoring dashboard.
- WebSocket-based communication.
- Transaction updates and fraud alerts.
- Monitoring of suspicious activities.

### 3. Customer Risk Profiling
- Customer risk score assessment.
- Transaction history monitoring.
- Device and behavioural information.
- Customer trust score monitoring.
- Identification of potentially suspicious activities.

### 4. Fraud Investigation Workbench
- Investigation case management.
- Fraud alert tracking.
- Investigation notes and timelines.
- Evidence information management.
- Case status monitoring.
- Audit log management.

### 5. Fraud Analytics & Intelligence
- Fraud analytics dashboard.
- Fraud forecasting interface.
- Geospatial intelligence.
- Network fraud analysis.
- Threat intelligence monitoring.
- Interactive data visualizations.

### 6. Reporting & Audit Management
- Transaction reporting.
- CSV and Excel exports.
- PDF report generation.
- Audit log management.

### 7. AI Copilot
- Conversational interface for fraud-related queries.
- Predefined fraud investigation queries.
- Customer and transaction information retrieval.
- Fraud analytics assistance.

**Implementation note:** The current AI Copilot uses predefined keyword-based response logic. It does not currently integrate an external LLM or Generative AI framework.

---

## 🧠 Machine Learning Architecture

The fraud detection engine combines supervised classification models with unsupervised anomaly detection.

### Models Used

| Model | Purpose |
|---|---|
| XGBoost Classifier | Fraud probability prediction |
| Random Forest Classifier | Transaction classification |
| Isolation Forest | Anomaly detection |

### Transaction Features

The model analyses eight transaction-related features:

1. Transaction amount.
2. Transaction velocity.
3. New device indicator.
4. VPN detection.
5. Emulator detection.
6. Previous fraud history.
7. Geographical location shift.
8. Time associated with geographical shift.

### Ensemble Prediction

The application combines model outputs using a weighted scoring approach:

- XGBoost: 40%
- Random Forest: 40%
- Isolation Forest: 20%

The resulting ensemble probability is used for fraud risk assessment.

### Model Training

The current implementation generates synthetic transaction samples during application startup to train the models.

It uses 200 synthetic safe transactions and 200 synthetic fraudulent transactions.

**Note:** The current model is designed for application demonstration and has not been validated using a real-world financial fraud dataset.

---

## 🏗️ System Architecture

```text
                 React Frontend
                React + TypeScript
                       |
             REST APIs / WebSockets
                       |
                 FastAPI Backend
                       |
        +--------------+--------------+
        |              |              |
   Authentication   ML Engine     WebSocket
        |              |              |
        |         XGBoost              |
        |         Random Forest        |
        |         Isolation Forest     |
        |              |              |
        +--------------+--------------+
                       |
                  SQLAlchemy
                       |
                  Database
                       |
                SQLite / PostgreSQL
```

### Frontend
Provides an interactive interface for transaction monitoring, customer profiling, fraud investigation, analytics, and reporting.

### Backend
Manages authentication, transaction processing, fraud predictions, database operations, investigation workflows, and reporting APIs.

### Machine Learning Layer
Processes transaction features and generates fraud predictions using an ensemble of classification and anomaly detection models.

### Database Layer
Uses SQLAlchemy for database operations and persistence of application information.

---

## 🛠️ Technology Stack

### Frontend Development

| Technology | Purpose |
|---|---|
| React 19 | User interface development |
| TypeScript | Type-safe development |
| Vite | Frontend build tooling |
| Tailwind CSS | UI styling |
| Framer Motion | Interface animations |
| Recharts | Data visualization |
| Axios | API communication |
| Lucide React | Interface icons |

### Backend Development

| Technology | Purpose |
|---|---|
| Python | Backend and ML development |
| FastAPI | REST API development |
| SQLAlchemy | Database ORM |
| Pydantic | Data validation |
| JWT | Authentication |
| Uvicorn | ASGI server |
| WebSockets | Real-time communication |

### Machine Learning & Data Processing

| Technology | Purpose |
|---|---|
| XGBoost | Fraud classification |
| Scikit-learn | Machine learning algorithms |
| Random Forest | Supervised classification |
| Isolation Forest | Anomaly detection |
| Pandas | Data manipulation |
| NumPy | Numerical computation |

### Database & Development Tools

- SQLite
- PostgreSQL
- Docker
- Docker Compose
- Git
- GitHub
- Pytest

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
│   │   ├── MainDashboard.tsx
│   │   ├── NetworkFraud.tsx
│   │   ├── RealTimeMonitor.tsx
│   │   ├── ReportingCenter.tsx
│   │   ├── ThreatIntelligence.tsx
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
└── index.html
```

---

## ⚙️ Installation & Setup

### Prerequisites

- Python 3.10+
- Node.js
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/srushti2005-bot/frauddetection.git

cd frauddetection/fraudrepo
```

### 2. Frontend Setup

Install dependencies:

```bash
npm install
```

Start the frontend:

```bash
npm run dev
```

### 3. Backend Setup

Navigate to the backend directory:

```bash
cd backend
```

Create a virtual environment:

```bash
python -m venv .venv
```

Activate the environment.

**Windows:**

```bash
.venv\Scripts\activate
```

**macOS / Linux:**

```bash
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the backend:

```bash
uvicorn main:app --reload
```

### 4. API Documentation

Once the backend is running, access the interactive API documentation at:

```text
http://localhost:8000/docs
```

---

## 🔗 Backend API Modules

| Module | Endpoint Prefix |
|---|---|
| Authentication | `/api/auth` |
| Transactions | `/api/transactions` |
| Customers | `/api/customers` |
| Investigations | `/api/investigations` |
| Analytics | `/api/analytics` |
| Reports | `/api/reports` |
| AI Copilot | `/api/copilot` |
| Audit Logs | `/api/audit` |

The application also includes WebSocket-based monitoring functionality.

---

## 🧪 Testing

Backend tests are written using Pytest.

Run the backend test suite from the backend directory:

```bash
pytest
```

Build the frontend:

```bash
npm run build
```

---

## 🔮 Future Enhancements

- Integration with real-world financial transaction datasets.
- Advanced fraud model validation.
- SHAP-based model explainability.
- LLM-powered fraud investigation.
- Retrieval-Augmented Generation (RAG).
- AI agents for automated investigation workflows.
- Vector database integration.
- Advanced fraud pattern detection.
- Model monitoring and drift detection.

---

## 👩‍💻 Author

**Lalithya Srushti Bishoyi**

Computer Science and Engineering Undergraduate

GitHub: [@srushti2005-bot](https://github.com/srushti2005-bot)

---

**Fortress AI – Fraud Detection & Investigation Platform**

Machine Learning | Artificial Intelligence | Backend Development | Full-Stack Engineering
