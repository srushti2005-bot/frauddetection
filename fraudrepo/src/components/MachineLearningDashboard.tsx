import React from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts';
import { Cpu, Award, Zap, Activity, Info, BarChart3 } from 'lucide-react';

export const MachineLearningDashboard: React.FC = () => {
  const modelComparisons = [
    { name: 'Accuracy', 'Random Forest': 94.2, XGBoost: 97.5, 'Isolation Forest': 89.1, Ensemble: 98.2 },
    { name: 'Precision', 'Random Forest': 92.5, XGBoost: 96.8, 'Isolation Forest': 84.5, Ensemble: 97.4 },
    { name: 'Recall', 'Random Forest': 91.0, XGBoost: 95.2, 'Isolation Forest': 88.0, Ensemble: 96.8 },
    { name: 'F1 Score', 'Random Forest': 91.7, XGBoost: 96.0, 'Isolation Forest': 86.2, Ensemble: 97.1 },
    { name: 'ROC-AUC', 'Random Forest': 95.8, XGBoost: 98.4, 'Isolation Forest': 90.2, Ensemble: 99.1 }
  ];

  const featureImportance = [
    { name: 'Device Fingerprint', score: 94 },
    { name: 'Geospatial Velocity', score: 88 },
    { name: 'Transaction Amount', score: 85 },
    { name: 'IP VPN Tunneling', score: 79 },
    { name: 'Time of Day velocity', score: 62 },
    { name: 'Beneficiary Age Match', score: 48 }
  ];

  return (
    <div className="space-y-6 p-6">
      {/* Title Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-100 uppercase">
            Machine Learning Dashboard
          </h1>
          <p className="text-sm text-slate-400 font-mono mt-1">
            Analyze ensemble model statistics, evaluation parameters, and feature importances.
          </p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 text-indigo-400 text-xs font-mono rounded border border-indigo-500/30">
          <Cpu className="w-4 h-4 animate-spin" /> MODEL VERSION: V4.1.2-STABLE
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { title: 'Ensemble ROC-AUC', value: '99.1%', sub: 'Target baseline 95.0%', icon: Award, color: 'text-emerald-400 border-emerald-500/20' },
          { title: 'Overall Accuracy', value: '98.2%', sub: 'Ensemble model prediction', icon: Zap, color: 'text-indigo-400 border-indigo-500/20' },
          { title: 'Feature Weights Ingested', value: '142 features', sub: 'Calculated per ledger pass', icon: Activity, color: 'text-purple-400 border-purple-500/20' },
          { title: 'Prediction Latency', value: '18ms', sub: 'Sub-second API response', icon: Info, color: 'text-cyan-400 border-cyan-500/20' }
        ].map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <div key={idx} className={`glass-panel p-5 rounded-xl border ${stat.color} flex justify-between items-center`}>
              <div>
                <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase">{stat.title}</span>
                <h3 className="text-2xl font-bold text-slate-100 mt-1">{stat.value}</h3>
                <span className="text-[10px] font-mono text-slate-500 block mt-0.5">{stat.sub}</span>
              </div>
              <div className="p-2 bg-slate-900 rounded-lg">
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Model comparisons bar chart */}
        <div className="glass-panel p-6 rounded-xl border border-indigo-500/10 lg:col-span-2 space-y-4">
          <h3 className="text-base font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
            <BarChart3 className="w-5 h-5 text-indigo-400" /> Classifier Model Evaluation Benchmarks
          </h3>

          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={modelComparisons} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="#64748b" style={{ fontSize: 10, fontFamily: 'monospace' }} />
                <YAxis stroke="#64748b" style={{ fontSize: 10, fontFamily: 'monospace' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(99,102,241,0.2)', color: '#f3f4f6' }}
                  labelStyle={{ fontFamily: 'monospace', color: '#6366f1' }}
                />
                <Legend style={{ fontSize: 10, fontFamily: 'monospace' }} />
                <Bar dataKey="Random Forest" fill="#818cf8" />
                <Bar dataKey="XGBoost" fill="#6366f1" />
                <Bar dataKey="Isolation Forest" fill="#a855f7" />
                <Bar dataKey="Ensemble" fill="#10b981" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Feature Importance Scorebar */}
        <div className="glass-panel p-6 rounded-xl border border-indigo-500/10 space-y-4 lg:col-span-1">
          <div>
            <h3 className="text-base font-bold text-slate-200 uppercase tracking-wider">
              Feature Gini-Importance Weights
            </h3>
            <p className="text-xs text-slate-400">Global relative significance of signals.</p>
          </div>

          <div className="space-y-3 pt-2">
            {featureImportance.map((feat, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300">{feat.name}</span>
                  <span className="text-indigo-400 font-bold">{feat.score}%</span>
                </div>
                <div className="h-2 bg-slate-950 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-indigo-500 to-indigo-400 rounded-full"
                    style={{ width: `${feat.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Confusion Matrix */}
      <div className="glass-panel p-6 rounded-xl border border-indigo-500/10 space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-200 uppercase tracking-wider">
            Ensemble Confusion Matrix (Normalized)
          </h3>
          <p className="text-xs text-slate-400">Evaluating True Positives vs False Positives on Q1 ledger test splits.</p>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-center gap-12 pt-4">
          
          {/* Matrix Grid */}
          <div className="grid grid-cols-3 gap-2 w-full max-w-[280px] text-center font-mono">
            {/* Header label */}
            <div />
            <div className="text-[10px] text-slate-400 uppercase font-bold">Predicted Safe</div>
            <div className="text-[10px] text-slate-400 uppercase font-bold">Predicted Fraud</div>

            <div className="text-[10px] text-slate-400 uppercase font-bold text-right pr-2 flex items-center justify-end">Actual Safe</div>
            <div className="p-4 bg-emerald-950/40 border border-emerald-500/30 rounded-lg text-emerald-400 font-bold">
              99.2%
              <span className="block text-[8px] text-slate-500 font-normal">True Neg</span>
            </div>
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-lg text-slate-500">
              0.8%
              <span className="block text-[8px] text-slate-500 font-normal">False Pos</span>
            </div>

            <div className="text-[10px] text-slate-400 uppercase font-bold text-right pr-2 flex items-center justify-end">Actual Fraud</div>
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-lg text-slate-500">
              3.2%
              <span className="block text-[8px] text-slate-500 font-normal">False Neg</span>
            </div>
            <div className="p-4 bg-rose-950/40 border border-rose-500/30 rounded-lg text-rose-400 font-bold">
              96.8%
              <span className="block text-[8px] text-slate-500 font-normal">True Pos</span>
            </div>
          </div>

          <div className="max-w-md text-xs font-mono text-slate-400 space-y-2">
            <span className="text-slate-200 font-bold uppercase block">Core takeaways:</span>
            <p className="leading-relaxed">
              1. The ensemble achieves a <b>False Positive Rate of 0.8%</b>, minimizing operational friction for safe banking customers.
            </p>
            <p className="leading-relaxed">
              2. <b>True Positive Rate (Recall) is 96.8%</b>, meaning the AI captures 96.8% of all fraud attempts automatically at checkout.
            </p>
          </div>
        </div>
      </div>

    </div>
  );
};
