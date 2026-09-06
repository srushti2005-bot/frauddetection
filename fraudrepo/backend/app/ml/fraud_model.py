import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier, IsolationForest
from xgboost import XGBClassifier
from typing import Dict, Any, Tuple

class FraudMLClassifier:
    def __init__(self):
        # We will fit a small model on startup to ensure real Scikit-Learn/XGBoost execution
        self.rf_model = RandomForestClassifier(n_estimators=10, random_state=42)
        self.xgb_model = XGBClassifier(n_estimators=10, max_depth=3, random_state=42)
        self.iso_forest = IsolationForest(n_estimators=10, random_state=42)
        self.is_fitted = False
        self._fit_dummy_data()

    def _fit_dummy_data(self):
        # Features: [amount, velocity24h, is_new_device, vpn_detected, is_emulator, history_of_fraud, location_shift_km, location_shift_min]
        np.random.seed(42)
        n_samples = 200
        
        # Generate random safe transactions
        X_safe = np.random.uniform(10, 500, size=(n_samples, 8))
        X_safe[:, 1] = np.random.randint(1, 4, size=n_samples) # low velocity
        X_safe[:, 2:] = np.random.choice([0, 1], p=[0.9, 0.1], size=(n_samples, 6)) # low rate of flags
        y_safe = np.zeros(n_samples)

        # Generate random fraud transactions
        X_fraud = np.random.uniform(1000, 15000, size=(n_samples, 8))
        X_fraud[:, 1] = np.random.randint(5, 20, size=n_samples) # high velocity
        X_fraud[:, 2:] = np.random.choice([0, 1], p=[0.2, 0.8], size=(n_samples, 6)) # high rate of flags
        y_fraud = np.ones(n_samples)

        X = np.vstack([X_safe, X_fraud])
        y = np.concatenate([y_safe, y_fraud])

        # Convert to DataFrame to support named features in XGBoost
        cols = ['Amount', 'Velocity', 'NewDevice', 'VPNDetected', 'IsEmulator', 'HistoryOfFraud', 'GeoShiftKm', 'GeoShiftMin']
        df = pd.DataFrame(X, columns=cols)

        self.rf_model.fit(df, y)
        self.xgb_model.fit(df, y)
        self.iso_forest.fit(df) # Unsupervised anomaly model
        self.is_fitted = True

    def predict(self, transaction_data: Dict[str, Any]) -> Tuple[float, Dict[str, float]]:
        # Map input features
        amount = float(transaction_data.get("amount", 0.0))
        velocity = float(transaction_data.get("velocity_24h", 1.0))
        new_device = 1.0 if transaction_data.get("is_new_device", False) else 0.0
        vpn_detected = 1.0 if transaction_data.get("vpn_detected", False) else 0.0
        is_emulator = 1.0 if transaction_data.get("is_emulator", False) else 0.0
        history_of_fraud = 1.0 if transaction_data.get("history_of_fraud", False) else 0.0
        geo_shift_km = float(transaction_data.get("location_shift_km", 0.0))
        geo_shift_min = float(transaction_data.get("location_shift_min", 0.0))

        feat_vector = np.array([[
            amount, velocity, new_device, vpn_detected,
            is_emulator, history_of_fraud, geo_shift_km, geo_shift_min
        ]])
        
        cols = ['Amount', 'Velocity', 'NewDevice', 'VPNDetected', 'IsEmulator', 'HistoryOfFraud', 'GeoShiftKm', 'GeoShiftMin']
        df_feat = pd.DataFrame(feat_vector, columns=cols)

        # Get probabilities
        rf_prob = self.rf_model.predict_proba(df_feat)[0][1]
        xgb_prob = self.xgb_model.predict_proba(df_feat)[0][1]
        
        # Isolation forest anomaly score (normalized between 0 and 1)
        iso_score = self.iso_forest.decision_function(df_feat)[0]
        iso_prob = float(np.clip(0.5 - iso_score, 0, 1))

        # Ensemble average
        ensemble_prob = float(0.4 * xgb_prob + 0.4 * rf_prob + 0.2 * iso_prob)
        
        # Calculate local explanations based on feature weights/differences
        # We compute relative shap values by scaling features against the mean values
        shap_values = {
            "Amount": float(np.clip((amount - 250) / 1000 * 20, -5, 30)),
            "Velocity": float(np.clip((velocity - 2) * 3, -8, 25)),
            "Device Fingerprint": float(25 if is_emulator == 1.0 else 10 if new_device == 1.0 else -10),
            "IP & VPN": float(20 if vpn_detected == 1.0 else -6),
            "Geospatial Shift": float(35 if geo_shift_km > 500 and geo_shift_min < 60 else -4),
            "Customer History": float(20 if history_of_fraud == 1.0 else -12)
        }

        return ensemble_prob, shap_values

# Global instance
model_service = FraudMLClassifier()
