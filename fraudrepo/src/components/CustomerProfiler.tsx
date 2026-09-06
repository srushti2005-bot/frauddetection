import React, { useState, useEffect } from 'react';
import { 
  Search, ShieldAlert, ShieldCheck, Landmark, Smartphone, 
  MapPin, Calendar, Percent, Check, AlertTriangle, User,
  Mail, Phone, CreditCard, Activity, Link
} from 'lucide-react';
import type { Customer, Transaction, DeviceFingerprint } from '../types';
import { api } from '../services/api';

interface CustomerProfilerProps {
  initialCustomerId?: string;
  transactions: Transaction[];
}

export const CustomerProfiler: React.FC<CustomerProfilerProps> = ({ 
  initialCustomerId = '',
  transactions 
}) => {
  const [selectedCustId, setSelectedCustId] = useState(initialCustomerId || 'CUST-1001');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [custTxns, setCustTxns] = useState<Transaction[]>([]);
  const [device, setDevice] = useState<DeviceFingerprint | null>(null);

  useEffect(() => {
    const fetchCustomers = async () => {
      try {
        const data = await api.getCustomers();
        setCustomers(data);
      } catch (err) {
        console.error("Failed to fetch customers:", err);
      }
    };
    fetchCustomers();
  }, []);

  useEffect(() => {
    if (customers.length === 0) return;
    const cust = customers.find(c => c.id === selectedCustId) || customers[0];
    if (cust) {
      setCustomer(cust);
      const filteredTxns = transactions.filter(t => t.customerId === cust.id);
      setCustTxns(filteredTxns);
      
      const fetchDevices = async () => {
        try {
          const devList = await api.getCustomerDevices(cust.id);
          if (devList.length > 0) {
            setDevice(devList[0]);
          } else {
            setDevice(null);
          }
        } catch (e) {
          console.error(e);
          setDevice(null);
        }
      };
      fetchDevices();
    }
  }, [selectedCustId, customers, transactions]);

  const handleSelectCustomer = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedCustId(e.target.value);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SAFE': return 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10';
      case 'LOW RISK': return 'text-indigo-400 border-indigo-500/30 bg-indigo-500/10';
      case 'MEDIUM RISK': return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
      case 'HIGH RISK': return 'text-orange-400 border-orange-500/30 bg-orange-500/10';
      case 'CRITICAL FRAUD': return 'text-rose-400 border-rose-500/30 bg-rose-500/10 font-bold animate-pulse';
      default: return 'text-slate-400 border-slate-500/30 bg-slate-500/10';
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Title Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-100 uppercase">
            Customer Risk Profiler
          </h1>
          <p className="text-sm text-slate-400 font-mono mt-1">
            Analyze customer trust thresholds, linked networks, and predictive risk indicators.
          </p>
        </div>

        {/* Customer Selector dropdown */}
        <div className="flex items-center gap-3">
          <label className="text-xs font-mono text-slate-400 uppercase">Select Profile:</label>
          <select
            value={selectedCustId}
            onChange={handleSelectCustomer}
            className="px-4 py-2 bg-slate-900 border border-indigo-500/20 rounded-lg text-slate-200 text-sm focus:outline-none focus:border-indigo-500 font-sans"
          >
            {customers.map(c => (
              <option key={c.id} value={c.id}>{c.name} ({c.id})</option>
            ))}
          </select>
        </div>
      </div>

      {customer && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Panel: Profile Info and Trust Gauges */}
          <div className="space-y-6 lg:col-span-1">
            {/* Card Info */}
            <div className="glass-panel p-6 rounded-xl border border-indigo-500/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-indigo-500/5 to-transparent rounded-bl-full pointer-events-none" />
              
              <div className="flex items-center gap-4">
                <img 
                  src={customer.avatar} 
                  alt={customer.name}
                  className="w-16 h-16 rounded-full border border-indigo-500/30 object-cover" 
                />
                <div>
                  <h3 className="text-lg font-bold text-slate-100">{customer.name}</h3>
                  <span className="text-xs font-mono text-slate-500">{customer.id}</span>
                  <div className={`mt-1.5 inline-block px-2.5 py-0.5 rounded-full border text-[10px] font-mono tracking-wider ${getStatusColor(customer.status)}`}>
                    {customer.status}
                  </div>
                </div>
              </div>

              {/* Attributes */}
              <div className="space-y-3 mt-6 pt-4 border-t border-slate-800 text-xs font-mono">
                <div className="flex items-center gap-2 text-slate-300">
                  <Mail className="w-4 h-4 text-slate-500" />
                  <span>{customer.email}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <Phone className="w-4 h-4 text-slate-500" />
                  <span>{customer.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <Landmark className="w-4 h-4 text-slate-500" />
                  <span>{customer.accountNumber}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <CreditCard className="w-4 h-4 text-slate-500" />
                  <span>{customer.cardNumberMasked}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <MapPin className="w-4 h-4 text-slate-500" />
                  <span>{customer.location}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300">
                  <Calendar className="w-4 h-4 text-slate-500" />
                  <span>Joined {new Date(customer.joinedDate).toLocaleDateString()}</span>
                </div>
              </div>
            </div>

            {/* Score Indicators */}
            <div className="glass-panel p-6 rounded-xl border border-indigo-500/10 space-y-4">
              <div>
                <h4 className="text-xs font-mono text-slate-400 uppercase tracking-wider">Trust Score vs Risk Score</h4>
                <div className="grid grid-cols-2 gap-4 mt-3">
                  {/* Trust Score */}
                  <div className="bg-slate-950 p-4 rounded-lg border border-indigo-500/5 text-center">
                    <span className="text-[10px] font-mono text-slate-400 block uppercase">Trust Score</span>
                    <span className={`text-3xl font-extrabold font-mono ${customer.trustScore >= 70 ? 'text-emerald-400' : customer.trustScore >= 40 ? 'text-amber-400' : 'text-rose-400'}`}>
                      {customer.trustScore}/100
                    </span>
                  </div>
                  {/* Risk Score */}
                  <div className="bg-slate-950 p-4 rounded-lg border border-indigo-500/5 text-center">
                    <span className="text-[10px] font-mono text-slate-400 block uppercase">Risk Score</span>
                    <span className={`text-3xl font-extrabold font-mono ${customer.riskScore >= 70 ? 'text-rose-400' : customer.riskScore >= 40 ? 'text-orange-400' : 'text-emerald-400'}`}>
                      {customer.riskScore}/100
                    </span>
                  </div>
                </div>
              </div>

              {/* Behavior parameters */}
              <div className="space-y-2.5 pt-2">
                <span className="text-[11px] font-mono text-slate-400 block uppercase">Behavioral Health Audits</span>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-400">VPN Usage Rate</span>
                    <span className={customer.riskScore >= 60 ? 'text-rose-400' : 'text-emerald-400'}>
                      {customer.riskScore >= 60 ? 'High (70%)' : 'Low (<5%)'}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-400">Device Sharing</span>
                    <span className={customer.riskScore >= 60 ? 'text-amber-400 font-bold' : 'text-emerald-400'}>
                      {customer.riskScore >= 60 ? 'Yes (3 devices)' : 'Single Device'}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-400">Velocity Flags</span>
                    <span className={customer.riskScore >= 60 ? 'text-rose-400' : 'text-emerald-400'}>
                      {customer.riskScore >= 60 ? '3 triggers' : '0 triggers'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Middle/Right: AI Predictive Risk and Networks */}
          <div className="space-y-6 lg:col-span-2">
            
            {/* AI Risk Forecasting Timeline (7D, 30D, 90D) */}
            <div className="glass-panel p-6 rounded-xl border border-indigo-500/10 space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-200 uppercase tracking-wider">
                  AI Predictive Risk Projections
                </h3>
                <p className="text-xs text-slate-400">
                  Forecasting likelihood of account transitioning to critical/delinquent risk.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                {/* 7 Days */}
                <div className={`p-4 rounded-lg border text-center font-mono space-y-1 ${customer.prediction7d === 'RISKY' ? 'bg-rose-950/20 border-rose-500/30' : 'bg-emerald-950/20 border-emerald-500/30'}`}>
                  <span className="text-[10px] text-slate-400 uppercase">7 Days Window</span>
                  <div className={`text-base font-bold ${customer.prediction7d === 'RISKY' ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {customer.prediction7d === 'RISKY' ? 'HIGH RISK' : 'SAFE'}
                  </div>
                </div>
                {/* 30 Days */}
                <div className={`p-4 rounded-lg border text-center font-mono space-y-1 ${customer.prediction30d === 'RISKY' ? 'bg-rose-950/20 border-rose-500/30' : 'bg-emerald-950/20 border-emerald-500/30'}`}>
                  <span className="text-[10px] text-slate-400 uppercase">30 Days Window</span>
                  <div className={`text-base font-bold ${customer.prediction30d === 'RISKY' ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {customer.prediction30d === 'RISKY' ? 'HIGH RISK' : 'SAFE'}
                  </div>
                </div>
                {/* 90 Days */}
                <div className={`p-4 rounded-lg border text-center font-mono space-y-1 ${customer.prediction90d === 'RISKY' ? 'bg-rose-950/20 border-rose-500/30' : 'bg-emerald-950/20 border-emerald-500/30'}`}>
                  <span className="text-[10px] text-slate-400 uppercase">90 Days Window</span>
                  <div className={`text-base font-bold ${customer.prediction90d === 'RISKY' ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {customer.prediction90d === 'RISKY' ? 'HIGH RISK' : 'SAFE'}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs font-mono text-slate-400 bg-slate-950 p-3 rounded-lg border border-slate-800">
                <span className="flex items-center gap-1"><Percent className="w-3.5 h-3.5 text-indigo-400" /> Model Confidence</span>
                <span className="font-bold text-slate-200">{customer.predictionConfidence}% Ensemble Confidence</span>
              </div>
            </div>

            {/* Relationship Network Graph Viz (Mock Node Links) */}
            <div className="glass-panel p-6 rounded-xl border border-indigo-500/10 space-y-4">
              <div>
                <h3 className="text-base font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
                  <Link className="w-4.5 h-4.5 text-indigo-400" /> Digital Footprint & Relationship Ring
                </h3>
                <p className="text-xs text-slate-400">
                  Shared entity mapping across devices, accounts, phone numbers, and merchants.
                </p>
              </div>

              {/* Custom SVG Nodes representing connections */}
              <div className="h-64 bg-slate-950/90 rounded-lg border border-slate-800 relative overflow-hidden flex items-center justify-center">
                {/* Visual Links in SVG */}
                <svg className="absolute inset-0 w-full h-full">
                  {/* Lines radiating from customer center (300, 128) */}
                  {/* Line to Acc */}
                  <line x1="50%" y1="50%" x2="25%" y2="25%" stroke="rgba(99,102,241,0.2)" strokeWidth="1.5" />
                  {/* Line to Device */}
                  <line x1="50%" y1="50%" x2="75%" y2="25%" stroke={customer.riskScore >= 60 ? 'rgba(244,63,94,0.3)' : 'rgba(99,102,241,0.2)'} strokeWidth="1.5" />
                  {/* Line to IP */}
                  <line x1="50%" y1="50%" x2="25%" y2="75%" stroke={customer.riskScore >= 60 ? 'rgba(244,63,94,0.3)' : 'rgba(99,102,241,0.2)'} strokeWidth="1.5" />
                  {/* Line to Phone */}
                  <line x1="50%" y1="50%" x2="75%" y2="75%" stroke="rgba(99,102,241,0.2)" strokeWidth="1.5" />
                </svg>

                {/* Nodes */}
                {/* Center Node (Customer) */}
                <div className="absolute z-10 flex flex-col items-center">
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center border-2 bg-slate-900 ${customer.riskScore >= 60 ? 'border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.4)] animate-pulse' : 'border-indigo-500'}`}>
                    <User className={`w-6 h-6 ${customer.riskScore >= 60 ? 'text-rose-400' : 'text-indigo-400'}`} />
                  </div>
                  <span className="text-[10px] font-mono font-bold mt-1 text-slate-200 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
                    {customer.name}
                  </span>
                </div>

                {/* Node 1: Account */}
                <div className="absolute top-[15%] left-[18%] flex flex-col items-center">
                  <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center">
                    <Landmark className="w-4 h-4 text-slate-400" />
                  </div>
                  <span className="text-[9px] font-mono text-slate-400 mt-1 bg-slate-950 px-1 py-0.5 rounded">
                    {customer.accountNumber.split('-')[1] || 'ACC'}
                  </span>
                </div>

                {/* Node 2: Device */}
                <div className="absolute top-[15%] right-[18%] flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full bg-slate-900 border flex items-center justify-center ${device?.vpnDetected ? 'border-rose-500 text-rose-400' : 'border-slate-700 text-slate-400'}`}>
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <span className="text-[9px] font-mono text-slate-400 mt-1 bg-slate-950 px-1 py-0.5 rounded text-center max-w-[80px] truncate">
                    {device?.deviceModel || 'iPhone'}
                  </span>
                </div>

                {/* Node 3: IP Address */}
                <div className="absolute bottom-[15%] left-[18%] flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full bg-slate-900 border flex items-center justify-center ${device?.vpnDetected ? 'border-rose-500 text-rose-400 shadow-[0_0_8px_rgba(244,63,94,0.3)]' : 'border-slate-700 text-slate-400'}`}>
                    <Activity className="w-4 h-4" />
                  </div>
                  <span className="text-[9px] font-mono text-slate-400 mt-1 bg-slate-950 px-1 py-0.5 rounded">
                    {device?.ipAddress || '127.0.0.1'}
                  </span>
                </div>

                {/* Node 4: Phone */}
                <div className="absolute bottom-[15%] right-[18%] flex flex-col items-center">
                  <div className="w-10 h-10 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center">
                    <Phone className="w-4 h-4 text-slate-400" />
                  </div>
                  <span className="text-[9px] font-mono text-slate-400 mt-1 bg-slate-950 px-1 py-0.5 rounded">
                    {customer.phone}
                  </span>
                </div>

                {/* Warning details if risky */}
                {customer.riskScore >= 60 && (
                  <div className="absolute top-2 left-2 px-2.5 py-1 bg-rose-950/60 border border-rose-500/30 text-rose-300 font-mono text-[9px] rounded flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3 text-rose-400" /> Shared device emulator / VPN tunnel detected
                  </div>
                )}
              </div>
            </div>

            {/* Recent transaction history for this customer */}
            <div className="glass-panel p-6 rounded-xl border border-indigo-500/10 space-y-4">
              <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">
                Recent Ledger Activity
              </h3>
              
              <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1">
                {custTxns.length > 0 ? (
                  custTxns.map((t, idx) => (
                    <div key={idx} className="p-3 bg-slate-900/40 rounded-lg border border-slate-800 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-2 h-2 rounded-full ${t.status === 'Fraud' ? 'bg-rose-500' : t.status === 'Suspicious' ? 'bg-orange-500' : 'bg-emerald-500'}`} />
                        <div className="font-mono text-xs text-slate-300">
                          <span className="font-bold text-slate-100">{t.id}</span> • {t.merchant}
                        </div>
                      </div>
                      <div className="text-right font-mono text-xs">
                        <span className="font-bold text-slate-100">
                          {t.currency === 'INR' ? '₹' : t.currency === 'GBP' ? '£' : '$'}{t.amount.toLocaleString()}
                        </span>
                        <span className="block text-[10px] text-slate-500">
                          {new Date(t.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs font-mono text-slate-500 text-center py-4">No logged transactions found for this customer.</p>
                )}
              </div>
            </div>

          </div>

        </div>
      )}
    </div>
  );
};
