import React, { useState, useEffect } from 'react';
import { 
  Search, ShieldAlert, Cpu, ArrowRight, Ban, CheckCircle, 
  RotateCcw, Info, User, Smartphone, Landmark, Mail, Hash
} from 'lucide-react';
import type { Transaction, Customer } from '../types';
import { api } from '../services/api';

interface TransactionVerifierProps {
  transactions: Transaction[];
  initialSearchId?: string;
  onNavigate: (tab: string, extraData?: any) => void;
}

export const TransactionVerifier: React.FC<TransactionVerifierProps> = ({ 
  transactions, 
  initialSearchId = '',
  onNavigate
}) => {
  const [searchQuery, setSearchQuery] = useState(initialSearchId);
  const [searchType, setSearchType] = useState<'ID' | 'NAME' | 'PHONE' | 'ACCOUNT' | 'CARD'>('ID');
  const [selectedTxn, setSelectedTxn] = useState<Transaction | null>(null);
  const [actionApplied, setActionApplied] = useState<{ [key: string]: boolean }>({});
  const [customers, setCustomers] = useState<Customer[]>([]);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const data = await api.getCustomers();
        setCustomers(data);
      } catch (err) {
        console.error("Failed to load customers for verifier:", err);
      }
    };
    fetchCustomers();
  }, []);

  useEffect(() => {
    if (initialSearchId) {
      setSearchQuery(initialSearchId);
      const match = transactions.find(t => t.id === initialSearchId);
      if (match) {
        setSelectedTxn(match);
      }
    } else if (transactions.length > 0 && !selectedTxn) {
      setSelectedTxn(transactions[0]);
    }
  }, [initialSearchId, transactions]);

  const handleSearch = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;

    const query = searchQuery.trim().toLowerCase();
    let match: Transaction | undefined;

    if (searchType === 'ID') {
      match = transactions.find(t => t.id.toLowerCase() === query);
    } else if (searchType === 'NAME') {
      match = transactions.find(t => t.customerName.toLowerCase().includes(query));
    } else if (searchType === 'PHONE') {
      const cust = customers.find(c => c.phone.includes(query));
      if (cust) {
        match = transactions.find(t => t.customerId === cust.id);
      }
    } else if (searchType === 'ACCOUNT') {
      const cust = customers.find(c => c.accountNumber.toLowerCase().includes(query));
      if (cust) {
        match = transactions.find(t => t.customerId === cust.id);
      }
    } else if (searchType === 'CARD') {
      const cust = customers.find(c => c.cardNumberMasked.includes(query));
      if (cust) {
        match = transactions.find(t => t.customerId === cust.id);
      }
    }

    if (match) {
      setSelectedTxn(match);
    } else {
      alert(`No transactions matching "${searchQuery}" in our system records.`);
    }
  };

  const applyAction = (action: string) => {
    setActionApplied(prev => ({ ...prev, [action]: true }));
    setTimeout(() => {
      setActionApplied(prev => ({ ...prev, [action]: false }));
      alert(`Automated Mitigation Policy Enforced: "${action}" successfully deployed for Customer.`);
    }, 800);
  };

  // Status badge mappings
  const getRiskClassificationStyle = (riskClass: string) => {
    switch (riskClass) {
      case 'SAFE':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
      case 'LOW RISK':
        return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/30';
      case 'MEDIUM RISK':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/30';
      case 'HIGH RISK':
        return 'text-orange-400 bg-orange-500/10 border-orange-500/30';
      case 'CRITICAL FRAUD':
        return 'text-rose-400 bg-rose-500/10 border-rose-500/30';
      default:
        return 'text-slate-400 bg-slate-500/10 border-slate-500/30';
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Title Bar */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-100 uppercase">
          Transaction Verification Center
        </h1>
        <p className="text-sm text-slate-400 font-mono mt-1">
          Trace transactions, perform automated fraud scoring overrides, and enforce mitigations.
        </p>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="glass-panel p-5 rounded-xl border border-indigo-500/10 flex flex-col md:flex-row items-center gap-4">
        <div className="flex gap-2 w-full md:w-auto">
          <button 
            type="button"
            onClick={() => setSearchType('ID')}
            className={`px-3 py-1.5 text-xs font-mono rounded ${searchType === 'ID' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-900 text-slate-400'}`}
          >
            TXN ID
          </button>
          <button 
            type="button"
            onClick={() => setSearchType('NAME')}
            className={`px-3 py-1.5 text-xs font-mono rounded ${searchType === 'NAME' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-900 text-slate-400'}`}
          >
            Name
          </button>
          <button 
            type="button"
            onClick={() => setSearchType('PHONE')}
            className={`px-3 py-1.5 text-xs font-mono rounded ${searchType === 'PHONE' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-900 text-slate-400'}`}
          >
            Phone
          </button>
          <button 
            type="button"
            onClick={() => setSearchType('ACCOUNT')}
            className={`px-3 py-1.5 text-xs font-mono rounded ${searchType === 'ACCOUNT' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-900 text-slate-400'}`}
          >
            Account
          </button>
        </div>

        <div className="relative flex-1 w-full">
          <input
            type="text"
            placeholder={
              searchType === 'ID' ? 'Enter Transaction ID (e.g. TXN-10582)' :
              searchType === 'NAME' ? 'Enter Customer Full Name (e.g. John Doe)' :
              searchType === 'PHONE' ? 'Enter Phone Number (e.g. +1 (555) 019-2834)' :
              'Enter Bank Account Number (e.g. ACC-8829-1029)'
            }
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-indigo-500/20 rounded-lg text-slate-100 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
          <Search className="w-4.5 h-4.5 text-slate-500 absolute left-3.5 top-3" />
        </div>

        <button 
          type="submit"
          className="w-full md:w-auto px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold rounded-lg border border-indigo-400/20 uppercase tracking-wider transition-colors"
        >
          Verify ID
        </button>
      </form>

      {/* Main Analysis Display */}
      {selectedTxn ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Risk Dial & Details */}
          <div className="glass-panel p-6 rounded-xl border border-indigo-500/10 space-y-6 lg:col-span-1">
            <div className="text-center">
              <span className="text-[11px] font-mono tracking-widest text-slate-400 uppercase">
                AI Threat Probability
              </span>
              
              {/* Dial Meter */}
              <div className="relative w-40 h-40 mx-auto mt-4">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="80"
                    cy="80"
                    r="70"
                    fill="none"
                    stroke="#1e293b"
                    strokeWidth="10"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r="70"
                    fill="none"
                    stroke={
                      selectedTxn.fraudProbability >= 80 ? '#ef4444' : // red
                      selectedTxn.fraudProbability >= 40 ? '#f97316' : // orange
                      '#10b981' // green
                    }
                    strokeWidth="10"
                    strokeDasharray={440}
                    strokeDashoffset={440 - (440 * selectedTxn.fraudProbability) / 100}
                    className="transition-all duration-1000 ease-out"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-extrabold text-slate-100 font-mono">
                    {selectedTxn.fraudProbability}%
                  </span>
                  <span className={`text-[10px] font-mono font-bold mt-1 px-2.5 py-0.5 rounded-full border ${getRiskClassificationStyle(selectedTxn.classification)}`}>
                    {selectedTxn.classification}
                  </span>
                </div>
              </div>
            </div>

            {/* Basic Transaction Details */}
            <div className="space-y-3 pt-4 border-t border-slate-800">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">TRANSACTION ID</span>
                <span className="text-slate-200 font-bold">{selectedTxn.id}</span>
              </div>
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">PAYMENT METHOD</span>
                <span className="text-indigo-400 font-bold">{selectedTxn.paymentMethod}</span>
              </div>
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">AMOUNT</span>
                <span className="text-slate-200 font-bold">
                  {selectedTxn.currency === 'INR' ? '₹' : selectedTxn.currency === 'GBP' ? '£' : '$'}{selectedTxn.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">MERCHANT</span>
                <span className="text-slate-200 text-right truncate max-w-[150px]">{selectedTxn.merchant}</span>
              </div>
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">VELOCITY (24H)</span>
                <span className="text-amber-400 font-bold">{selectedTxn.velocity24h} txns</span>
              </div>
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">TIMESTAMP</span>
                <span className="text-slate-200">{new Date(selectedTxn.timestamp).toLocaleString()}</span>
              </div>
            </div>

            {/* Customer Quick Profile Link */}
            <button 
              onClick={() => onNavigate('profiler', { customerId: selectedTxn.customerId })}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-mono rounded-lg border border-slate-800 transition-colors flex items-center justify-center gap-1.5"
            >
              <User className="w-3.5 h-3.5" /> Inspect Customer Risk Profiler
            </button>
          </div>

          {/* Reasoning Engine & SHAP */}
          <div className="glass-panel p-6 rounded-xl border border-indigo-500/10 space-y-6 lg:col-span-2">
            
            {/* AI Decision Reasoning */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-indigo-400" /> AI Explanatory Reasoning Engine
              </h3>
              
              <div className="bg-slate-950/90 rounded-lg p-4 border border-indigo-500/10 space-y-2.5">
                {selectedTxn.explainability.reasoning.map((reason, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-300">
                    <ShieldAlert className={`w-4 h-4 mt-0.5 shrink-0 ${selectedTxn.fraudProbability >= 70 ? 'text-rose-400' : 'text-amber-400'}`} />
                    <span>{reason}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Feature Impact Chart (SHAP values) */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <Info className="w-4 h-4 text-indigo-400" /> Feature Importance Breakdown (SHAP Impact)
              </h3>
              
              <div className="space-y-3 bg-slate-950/60 p-4 rounded-lg border border-slate-800">
                {selectedTxn.explainability.factors.map((factor, idx) => {
                  const maxImpact = 40;
                  const percent = Math.min((Math.abs(factor.impact) / maxImpact) * 100, 100);
                  const isPositive = factor.impact > 0;
                  
                  return (
                    <div key={idx} className="space-y-1">
                      <div className="flex justify-between text-[11px] font-mono">
                        <span className="text-slate-400">{factor.factor}</span>
                        <span className={isPositive ? 'text-rose-400' : 'text-emerald-400'}>
                          {isPositive ? '+' : ''}{factor.impact} SHAP
                        </span>
                      </div>
                      <div className="h-2 bg-slate-900 rounded-full overflow-hidden flex">
                        {/* Empty space for alignment */}
                        {!isPositive && <div className="h-full bg-transparent" style={{ width: `${50 - percent/2}%` }} />}
                        
                        {/* Impact Bar */}
                        <div 
                          className={`h-full rounded-full ${isPositive ? 'bg-gradient-to-r from-rose-500 to-rose-400' : 'bg-gradient-to-r from-emerald-500 to-emerald-400'}`}
                          style={{ 
                            width: `${percent / 2}%`,
                            marginLeft: isPositive ? '50%' : '0' 
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Prevention Policies Applied */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
                Automated Prevention Enforcements
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  disabled={actionApplied['Freeze Account']}
                  onClick={() => applyAction('Freeze Account')}
                  className="p-3 bg-rose-950/20 border border-rose-500/20 hover:border-rose-500/40 rounded-lg flex items-center justify-between text-left group transition-all"
                >
                  <div className="font-mono text-xs text-rose-300">
                    <span className="font-bold uppercase block">Freeze Account</span>
                    Lock beneficiary and root accounts.
                  </div>
                  {actionApplied['Freeze Account'] ? (
                    <RotateCcw className="w-4 h-4 text-rose-400 animate-spin" />
                  ) : (
                    <Ban className="w-4 h-4 text-rose-400 group-hover:scale-110 transition-transform" />
                  )}
                </button>

                <button
                  disabled={actionApplied['Request MFA']}
                  onClick={() => applyAction('Request MFA')}
                  className="p-3 bg-amber-950/20 border border-amber-500/20 hover:border-amber-500/40 rounded-lg flex items-center justify-between text-left group transition-all"
                >
                  <div className="font-mono text-xs text-amber-300">
                    <span className="font-bold uppercase block">Enforce MFA Push</span>
                    Send push notification request.
                  </div>
                  {actionApplied['Request MFA'] ? (
                    <RotateCcw className="w-4 h-4 text-amber-400 animate-spin" />
                  ) : (
                    <Smartphone className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
                  )}
                </button>
              </div>
            </div>

          </div>

        </div>
      ) : (
        <div className="glass-panel p-12 text-center text-slate-400 rounded-xl border border-indigo-500/10">
          No transactions currently loaded. Please run the live simulator or ingest records.
        </div>
      )}
    </div>
  );
};
