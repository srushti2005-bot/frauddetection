import { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Activity, Search, User, FileText, Map, 
  ShieldAlert, Network, TrendingUp, Cpu, FileCheck, Bot, 
  LogOut, Shield, Lock, Bell
} from 'lucide-react';
import './App.css';

// Component imports
import { LoginSystem } from './components/LoginSystem';
import { MainDashboard } from './components/MainDashboard';
import { RealTimeMonitor } from './components/RealTimeMonitor';
import { TransactionVerifier } from './components/TransactionVerifier';
import { CustomerProfiler } from './components/CustomerProfiler';
import { InvestigationWorkbench } from './components/InvestigationWorkbench';
import { GeospatialIntelligence } from './components/GeospatialIntelligence';
import { ThreatIntelligence } from './components/ThreatIntelligence';
import { NetworkFraud } from './components/NetworkFraud';
import { FraudForecasting } from './components/FraudForecasting';
import { MachineLearningDashboard } from './components/MachineLearningDashboard';
import { ReportingCenter } from './components/ReportingCenter';
import { AICopilot } from './components/AICopilot';

import type { UserSession, Transaction, Alert, Investigation } from './types';
import { api } from './services/api';

function App() {
  const [session, setSession] = useState<UserSession | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [investigations, setInvestigations] = useState<Investigation[]>([]);
  
  // Navigation extra payloads
  const [navExtra, setNavExtra] = useState<any>(null);

  // Sync clock helper
  const [timeStr, setTimeStr] = useState('');
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeStr(now.toLocaleTimeString());
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Fetch initial datasets and hook WebSockets
  useEffect(() => {
    if (!session) return;

    const fetchInitialData = async () => {
      try {
        const txns = await api.getTransactions(100);
        setTransactions(txns);
        
        const invs = await api.getInvestigations();
        setInvestigations(invs);
        
        const activeAlerts: Alert[] = txns
          .filter(t => t.riskScore >= 70)
          .map(t => ({
            id: `ALT-${t.id.split('-')[1] || 'XYZ'}`,
            transactionId: t.id,
            customerName: t.customerName,
            amount: t.amount,
            timestamp: t.timestamp.toString(),
            severity: t.riskScore >= 85 ? 'CRITICAL' : 'HIGH',
            type: t.explainability?.reasoning?.some((r: string) => r.includes("Emulator")) ? 'Account Takeover' : 'Card Fraud',
            status: t.status === 'Fraud' ? 'RESOLVED' : 'NEW'
          }));
        setAlerts(activeAlerts);
      } catch (err) {
        console.error("Failed to fetch initial operational datasets from backend:", err);
      }
    };
    fetchInitialData();

    // Setup live WebSocket stream
    const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws/monitor';
    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      console.log("Fortress WebSocket Telemetry Channel Connected.");
    };

    socket.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.type === 'TRANSACTION_NEW') {
          handleNewTransaction(payload.data);
          if (payload.alert) {
            handleNewAlert(payload.alert);
          }
          if (payload.investigation) {
            handleNewInvestigation(payload.investigation);
          }
        } else if (payload.type === 'INVESTIGATION_UPDATE') {
          handleUpdateInvestigation(payload.data);
        }
      } catch (e) {
        console.error("Error parsing socket frame:", e);
      }
    };

    socket.onclose = () => {
      console.log("Fortress WebSocket Telemetry Channel Closed.");
    };

    return () => {
      socket.close();
    };
  }, [session]);

  const handleLoginSuccess = (userSession: UserSession) => {
    setSession(userSession);
  };

  const handleLogOut = () => {
    api.logout();
    setSession(null);
  };

  const handleNavigate = (tab: string, extraData?: any) => {
    setActiveTab(tab);
    if (extraData) {
      setNavExtra(extraData);
    }
  };

  // State-modifier append tools
  const handleNewTransaction = (txn: Transaction) => {
    setTransactions(prev => [txn, ...prev].slice(0, 100)); // Cap at last 100 in-memory
  };

  const handleNewAlert = (alert: Alert) => {
    setAlerts(prev => [alert, ...prev]);
  };

  const handleNewInvestigation = (inv: Investigation) => {
    setInvestigations(prev => [inv, ...prev]);
  };

  const handleUpdateInvestigation = (updated: Investigation) => {
    setInvestigations(prev => prev.map(i => i.id === updated.id ? updated : i));
  };

  if (!session) {
    return <LoginSystem onLoginSuccess={handleLoginSuccess} />;
  }

  // Sidebar Menu Config
  const menuItems = [
    { id: 'dashboard', label: 'Executive Command', icon: LayoutDashboard },
    { id: 'monitor', label: 'Real-Time Monitor', icon: Activity },
    { id: 'verifier', label: 'Verification Center', icon: Search },
    { id: 'profiler', label: 'Customer Risk Profiler', icon: User },
    { id: 'workbench', label: 'Investigation Workbench', icon: FileText },
    { id: 'geointelligence', label: 'Geospatial Intel', icon: Map },
    { id: 'threats', label: 'Threat Intelligence', icon: ShieldAlert },
    { id: 'network', label: 'Network Relation Rings', icon: Network },
    { id: 'forecasting', label: 'Fraud Forecasting', icon: TrendingUp },
    { id: 'ml', label: 'ML Model Insights', icon: Cpu },
    { id: 'reporting', label: 'Reporting & SARs', icon: FileCheck },
    { id: 'copilot', label: 'AI Assistant Copilot', icon: Bot },
  ];

  return (
    <div className="flex h-screen bg-[#020617] text-slate-100 overflow-hidden font-sans">
      
      {/* SIDEBAR NAVIGATION */}
      <aside className="w-64 bg-[#090d1f] border-r border-indigo-500/10 flex flex-col justify-between shrink-0">
        <div>
          {/* Platform Title */}
          <div className="p-6 border-b border-indigo-500/10">
            <span className="text-[10px] font-mono text-indigo-400 tracking-widest font-bold uppercase block">
              BANK SHIELD v4.2
            </span>
            <h1 className="text-sm font-extrabold tracking-tight text-slate-100 uppercase mt-1">
              RISK INTELLIGENCE
            </h1>
          </div>

          {/* User Session Profile display */}
          <div className="p-4 mx-4 my-3 bg-slate-950/60 rounded-xl border border-indigo-500/10 flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-full bg-slate-800 border border-indigo-500/20 overflow-hidden">
                <img src={session.avatar} alt={session.name} className="w-full h-full object-cover" />
              </div>
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#090d1f]" />
            </div>
            <div className="truncate">
              <span className="text-xs font-bold text-slate-200 block truncate">{session.name}</span>
              <span className="text-[9px] font-mono text-indigo-300 block truncate">{session.role}</span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="px-4 py-2 space-y-1 overflow-y-auto max-h-[calc(100vh-220px)]">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-all ${activeTab === item.id ? 'bg-indigo-600 text-white font-bold' : 'text-slate-400 hover:bg-slate-900/60 hover:text-slate-200'}`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Logout bottom trigger */}
        <div className="p-4 border-t border-indigo-500/10">
          <button 
            onClick={handleLogOut}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-950 hover:bg-rose-950/20 text-slate-400 hover:text-rose-400 border border-slate-800 hover:border-rose-500/30 rounded-lg text-xs font-mono transition-all uppercase"
          >
            <LogOut className="w-3.5 h-3.5" /> Close Session
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 flex flex-col overflow-hidden">
        
        {/* TOP PLATFORM BAR */}
        <header className="h-16 bg-[#090d1f]/90 border-b border-indigo-500/10 px-8 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
            <span className="flex items-center gap-1"><Lock className="w-3.5 h-3.5 text-emerald-400" /> SECURE CONTEXT</span>
            <span className="h-4 w-px bg-slate-800" />
            <span className="text-slate-500">IP: {session.ipAddress}</span>
            <span className="h-4 w-px bg-slate-800" />
            <span className="text-slate-400">TIME: {timeStr}</span>
          </div>

          <div className="flex items-center gap-4">
            {/* System Status Indicators */}
            <div className="flex items-center gap-1 px-3 py-1 bg-rose-500/10 text-rose-400 text-[10px] font-mono font-bold rounded border border-rose-500/20 animate-pulse">
              <Shield className="w-3.5 h-3.5" /> THREAT STATE: HIGH
            </div>

            {/* Notification alert counter */}
            <div className="relative p-2 text-slate-400 hover:text-slate-200 cursor-pointer">
              <Bell className="w-4.5 h-4.5" />
              <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500" />
            </div>
          </div>
        </header>

        {/* TAB WORKSPACE */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === 'dashboard' && (
            <MainDashboard 
              transactions={transactions} 
              alerts={alerts} 
              onNavigate={handleNavigate} 
            />
          )}
          {activeTab === 'monitor' && (
            <RealTimeMonitor 
              transactions={transactions}
              onNewTransaction={handleNewTransaction}
              onNewAlert={handleNewAlert}
              onNewInvestigation={handleNewInvestigation}
              onNavigate={handleNavigate}
            />
          )}
          {activeTab === 'verifier' && (
            <TransactionVerifier 
              transactions={transactions} 
              initialSearchId={navExtra?.txnId || ''}
              onNavigate={handleNavigate} 
            />
          )}
          {activeTab === 'profiler' && (
            <CustomerProfiler 
              initialCustomerId={navExtra?.customerId || ''}
              transactions={transactions} 
            />
          )}
          {activeTab === 'workbench' && (
            <InvestigationWorkbench 
              investigations={investigations}
              transactions={transactions}
              onUpdateInvestigation={handleUpdateInvestigation}
            />
          )}
          {activeTab === 'geointelligence' && <GeospatialIntelligence />}
          {activeTab === 'threats' && <ThreatIntelligence />}
          {activeTab === 'network' && <NetworkFraud />}
          {activeTab === 'forecasting' && <FraudForecasting />}
          {activeTab === 'ml' && <MachineLearningDashboard />}
          {activeTab === 'reporting' && <ReportingCenter transactions={transactions} />}
          {activeTab === 'copilot' && (
            <AICopilot 
              transactions={transactions} 
              onNavigate={handleNavigate} 
            />
          )}
        </div>
      </main>

    </div>
  );
}

export default App;
