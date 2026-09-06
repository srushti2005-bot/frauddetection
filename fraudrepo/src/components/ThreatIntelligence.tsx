import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, Radio, AlertOctagon, ShieldX, Terminal, 
  Layers, CheckCircle, Info 
} from 'lucide-react';
import { api } from '../services/api';
import type { FraudPattern } from '../types';

export const ThreatIntelligence: React.FC = () => {
  const [patterns, setPatterns] = useState<FraudPattern[]>([]);

  useEffect(() => {
    const fetchPatterns = async () => {
      try {
        const data = await api.getPatterns();
        setPatterns(data);
      } catch (err) {
        console.error("Failed to fetch patterns:", err);
      }
    };
    fetchPatterns();
  }, []);
  const threats = [
    { name: 'Card Fraud', severityScore: 92, status: 'HIGH RISK', volume: '1,240 cases', color: 'text-rose-400 border-rose-500/20 bg-rose-500/5' },
    { name: 'UPI Fraud & Refund Scams', severityScore: 96, status: 'CRITICAL', volume: '4,500 cases', color: 'text-rose-400 border-rose-500/20 bg-rose-500/5 animate-pulse' },
    { name: 'Account Takeover (ATO)', severityScore: 88, status: 'HIGH RISK', volume: '1,100 cases', color: 'text-orange-400 border-orange-500/20 bg-orange-500/5' },
    { name: 'Identity Theft & Sim Swaps', severityScore: 84, status: 'HIGH RISK', volume: '750 cases', color: 'text-orange-400 border-orange-500/20 bg-orange-500/5' },
    { name: 'Money Laundering', severityScore: 78, status: 'MEDIUM', volume: '580 cases', color: 'text-amber-400 border-amber-500/20 bg-amber-500/5' },
    { name: 'Phishing refund scripts', severityScore: 75, status: 'MEDIUM', volume: '3,200 cases', color: 'text-amber-400 border-amber-500/20 bg-amber-500/5' },
    { name: 'Synthetic Identity Fraud', severityScore: 68, status: 'MEDIUM', volume: '420 cases', color: 'text-amber-400 border-amber-500/20 bg-amber-500/5' },
    { name: 'Emulator Bot Attacks', severityScore: 90, status: 'CRITICAL', volume: '2,100 cases', color: 'text-rose-400 border-rose-500/20 bg-rose-500/5' },
    { name: 'Device Fingerprint Spoofing', severityScore: 82, status: 'HIGH RISK', volume: '1,500 cases', color: 'text-orange-400 border-orange-500/20 bg-orange-500/5' },
    { name: 'Insider Threat Leakage', severityScore: 94, status: 'CRITICAL', volume: '14 cases', color: 'text-rose-400 border-rose-500/20 bg-rose-500/5' }
  ];

  return (
    <div className="space-y-6 p-6">
      {/* Title Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-100 uppercase">
            Threat Intelligence Center
          </h1>
          <p className="text-sm text-slate-400 font-mono mt-1">
            Real-time vulnerability feeds, policy rules, and multi-channel threat severity metrics.
          </p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1 bg-rose-500/10 text-rose-400 text-xs font-mono rounded border border-rose-500/30">
          <Radio className="w-4 h-4 animate-pulse" /> LIVE CYBER VULNERABILITY RADAR
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Severity Metrics Panel */}
        <div className="glass-panel p-6 rounded-xl border border-indigo-500/10 lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-base font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldAlert className="w-5 h-5 text-indigo-400" /> Vector Severity Assessment Matrix
            </h3>
            <span className="text-xs font-mono text-slate-400">Total Patterns Active: {threats.length}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {threats.map((threat, idx) => (
              <div 
                key={idx} 
                className={`p-4 rounded-xl border flex flex-col justify-between h-28 ${threat.color}`}
              >
                <div className="flex justify-between items-start">
                  <span className="font-semibold text-slate-100 text-sm leading-tight max-w-[150px]">{threat.name}</span>
                  <span className="font-mono text-xs text-slate-400">{threat.volume}</span>
                </div>
                <div className="mt-2 space-y-1">
                  <div className="flex justify-between text-[10px] font-mono">
                    <span className="text-slate-500">SEVERITY LEVEL</span>
                    <span className="font-bold">{threat.severityScore}% ({threat.status})</span>
                  </div>
                  <div className="h-1.5 bg-slate-950/60 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${threat.severityScore >= 90 ? 'bg-rose-500' : threat.severityScore >= 80 ? 'bg-orange-500' : 'bg-amber-500'}`}
                      style={{ width: `${threat.severityScore}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Global Patterns Tracker */}
        <div className="glass-panel p-6 rounded-xl border border-indigo-500/10 space-y-6 lg:col-span-1">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-base font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-4.5 h-4.5 text-indigo-400" /> Known Fingerprint Hashes
            </h3>
            <p className="text-xs text-slate-400">Threat signatures updated in the global sandbox.</p>
          </div>

          <div className="space-y-4">
            {patterns.map((pat) => (
              <div key={pat.id} className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1.5">
                <div className="flex justify-between items-center text-[10px] font-mono">
                  <span className="font-bold text-indigo-400">{pat.id}</span>
                  <span className={`px-1.5 py-0.5 rounded text-[8px] border font-bold ${pat.severity === 'CRITICAL' ? 'text-rose-400 border-rose-500/30 bg-rose-500/15' : 'text-orange-400 border-orange-500/30 bg-orange-500/15'}`}>
                    {pat.severity}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-200">{pat.name}</h4>
                <p className="text-[11px] text-slate-400 leading-normal">{pat.description}</p>
                <div className="flex justify-between items-center text-[9px] font-mono text-slate-500 pt-1 border-t border-slate-900">
                  <span>MITIGATION: {pat.status}</span>
                  <span>{pat.detectedAt}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
