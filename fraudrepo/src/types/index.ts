export type UserRole = 
  | 'Super Admin' 
  | 'Fraud Analyst' 
  | 'Compliance Officer' 
  | 'Bank Manager' 
  | 'Risk Investigator' 
  | 'Customer Support Officer';

export interface UserSession {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  mfaEnabled: boolean;
  deviceTrusted: boolean;
  ipAddress: string;
  loginRiskScore: number;
  loginLocation: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  accountNumber: string;
  upiId: string;
  cardNumberMasked: string;
  avatar: string;
  riskScore: number; // 0-100
  trustScore: number; // 0-100
  status: 'SAFE' | 'LOW RISK' | 'MEDIUM RISK' | 'HIGH RISK' | 'CRITICAL FRAUD';
  joinedDate: string;
  location: string;
  deviceFingerprint: string;
  previousFraudHistory: boolean;
  prediction7d: 'SAFE' | 'RISKY';
  prediction30d: 'SAFE' | 'RISKY';
  prediction90d: 'SAFE' | 'RISKY';
  predictionConfidence: number;
}

export interface Transaction {
  id: string;
  customerId: string;
  customerName: string;
  amount: number;
  currency: string;
  timestamp: string;
  merchant: string;
  category: string;
  status: 'Safe' | 'Review' | 'Suspicious' | 'Fraud';
  paymentMethod: 'UPI' | 'Card' | 'NetBanking' | 'Wallet';
  location: {
    city: string;
    state: string;
    country: string;
    coordinates: [number, number]; // [lat, lng]
  };
  deviceFingerprint: string;
  ipAddress: string;
  velocity24h: number; // number of transactions in last 24h
  fraudProbability: number; // 0-100
  riskScore: number; // 0-100
  classification: 'SAFE' | 'LOW RISK' | 'MEDIUM RISK' | 'HIGH RISK' | 'CRITICAL FRAUD';
  explainability: {
    factors: { factor: string; impact: number }[]; // positive/negative SHAP values
    shapValues: { [key: string]: number };
    reasoning: string[];
  };
}

export interface FraudPrediction {
  id: string;
  transactionId: string;
  modelType: 'Random Forest' | 'XGBoost' | 'Isolation Forest' | 'LightGBM' | 'Ensemble';
  fraudProbability: number;
  confidenceScore: number;
  processingTimeMs: number;
  timestamp: string;
}

export interface Alert {
  id: string;
  transactionId: string;
  customerName: string;
  amount: number;
  timestamp: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  type: 'Card Fraud' | 'UPI Fraud' | 'Account Takeover' | 'Identity Theft' | 'Money Laundering' | 'Phishing' | 'Synthetic Identity Fraud' | 'Bot Attack' | 'Device Fraud' | 'Insider Threat';
  status: 'NEW' | 'UNDER_INVESTIGATION' | 'RESOLVED' | 'DISMISSED';
}

export interface Investigation {
  id: string;
  alertId: string;
  transactionId: string;
  customerId: string;
  customerName: string;
  assignedTo: string; // Investigator name
  status: 'Open' | 'In Progress' | 'Escalated' | 'Resolved' | 'Closed';
  notes: { timestamp: string; author: string; note: string }[];
  timeline: { timestamp: string; title: string; description: string; type: 'system' | 'action' | 'note' }[];
  evidence: { type: string; details: string; status: 'VERIFIED' | 'PENDING' }[];
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  createdAt: string;
  updatedAt: string;
}

export interface FraudHotspot {
  id: string;
  city: string;
  state: string;
  riskIndex: number; // 0-100
  fraudCount: number;
  fraudGrowthPercent: number;
  topPattern: string;
  coordinates: [number, number];
}

export interface FraudPattern {
  id: string;
  name: string;
  description: string;
  volume: number;
  severity: 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'Active' | 'Mitigated';
  detectedAt: string;
}

export interface DeviceFingerprint {
  id: string;
  customerId: string;
  deviceId: string;
  deviceModel: string;
  os: string;
  browser: string;
  ipAddress: string;
  trustScore: number;
  isNew: boolean;
  isEmulator: boolean;
  vpnDetected: boolean;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  category: 'AUTH' | 'INVESTIGATION' | 'SYSTEM' | 'SECURITY' | 'EXPORT';
  details: string;
  ipAddress: string;
}

export interface AIRecommendation {
  id: string;
  transactionId: string;
  recommendations: string[];
  autoApplied: boolean;
  timestamp: string;
}

export interface FraudForecast {
  period: string; // "7 Days", "30 Days", "90 Days", "1 Year"
  expectedCases: number;
  expectedLoss: number;
  mitigatedLoss: number;
  topThreatPattern: string;
}
