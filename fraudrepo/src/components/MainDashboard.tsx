import React from 'react';
import { 
  DollarSign, ShieldAlert, Ban, ShieldCheck, Activity, Users, 
  TrendingUp, HelpCircle, AlertTriangle, FileText, ChevronRight,
  Percent
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Cell, PieChart, Pie
} from 'recharts';
import type { Transaction, Alert } from '../types';

interface MainDashboardProps {
  transactions: Transaction[];
  alerts: Alert[];
  onNavigate: (tab: string, extraData?: any) => void;
}

export const MainDashboard: React.FC<MainDashboardProps> = ({ transactions, alerts, onNavigate }) => {
  // Calculations
  const totalTxnCount = transactions.length + 1420;
  const totalVolume = transactions.reduce((acc, t) => acc + t.amount, 0) + 1248000;
  
  const fraudTxns = transactions.filter(t => t.status === 'Fraud');
  const fraudCount = fraudTxns.length + 42;
  const fraudVolume = fraudTxns.reduce((acc, t) => acc + t.amount, 0) + 389000;
  
  const blockedCount = fraudCount + 18;
  const activeThreatsCount = alerts.filter(a => a.status === 'NEW').length;
  
  const averageTxnValue = totalVolume / totalTxnCount;
  
  // Custom mock values to fit enterprise requirements
  const fraudLossPrevented = 4829100;
  const moneySaved = 14209500;
  const pendingInvestigations = alerts.filter(a => a.status !== 'RESOLVED' && a.status !== 'DISMISSED').length + 8;
  const aiConfidenceScore = 96.8;
  const newFraudPatterns = 5;

  // Mini sparkline data generators
  const generateSparkline = (points: number[]) => {
    const width = 100;
    const height = 30;
    const max = Math.max(...points);
    const min = Math.min(...points);
    const range = max - min || 1;
    const coordinates = points.map((p, idx) => {
      const x = (idx / (points.length - 1)) * width;
      const y = height - ((p - min) / range) * height;
      return `${x},${y}`;
    }).join(' ');
    return coordinates;
  };

  const kpis = [
    {
      title: 'Total Transactions',
      value: `$${totalVolume.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
      subtitle: `${totalTxnCount.toLocaleString()} Volume`,
      icon: DollarSign,
      color: 'border-indigo-500/30 text-indigo-400',
      sparkData: [40, 42, 45, 48, 52, 58, 62],
      trend: '+12.5%',
      trendUp: true,
      tab: 'monitor'
    },
    {
      title: 'Fraud Transactions',
      value: `$${fraudVolume.toLocaleString(undefined, { maximumFractionDigits: 0 })}`,
      subtitle: `${fraudCount} Confirmed Cases`,
      icon: ShieldAlert,
      color: 'border-rose-500/30 text-rose-400',
      sparkData: [5, 6, 8, 4, 3, 7, 5],
      trend: '-18.2%',
      trendUp: false,
      tab: 'monitor'
    },
    {
      title: 'Blocked Transactions',
      value: blockedCount.toString(),
      subtitle: '99.4% Automated Block',
      icon: Ban,
      color: 'border-amber-500/30 text-amber-400',
      sparkData: [12, 14, 18, 15, 21, 24, 20],
      trend: '+24.1%',
      trendUp: true,
      tab: 'recommendations'
    },
    {
      title: 'Active Threats',
      value: activeThreatsCount.toString(),
      subtitle: `${alerts.length} Ingested Today`,
      icon: Activity,
      color: 'border-purple-500/30 text-purple-400',
      sparkData: [4, 6, 3, 7, 5, 8, activeThreatsCount],
      trend: 'CRITICAL',
      trendUp: true,
      tab: 'threats'
    },
    {
      title: 'AI Confidence Score',
      value: `${aiConfidenceScore}%`,
      subtitle: 'Ensemble Threshold 85%',
      icon: ShieldCheck,
      color: 'border-emerald-500/30 text-emerald-400',
      sparkData: [95.2, 95.8, 96.1, 96.0, 96.4, 96.8, 96.8],
      trend: '+0.4%',
      trendUp: true,
      tab: 'ml'
    },
    {
      title: 'High Risk Customers',
      value: '28',
      subtitle: 'Score Threshold >70',
      icon: Users,
      color: 'border-orange-500/30 text-orange-400',
      sparkData: [24, 25, 27, 26, 28, 29, 28],
      trend: '+4.2%',
      trendUp: true,
      tab: 'profiler'
    },
    {
      title: 'Fraud Loss Prevented',
      value: `$${(fraudLossPrevented / 1000000).toFixed(2)}M`,
      subtitle: 'Active Guard Mitigations',
      icon: TrendingUp,
      color: 'border-cyan-500/30 text-cyan-400',
      sparkData: [3.8, 4.0, 4.2, 4.4, 4.6, 4.8, 4.8],
      trend: 'EXCELLENT',
      trendUp: true,
      tab: 'forecasting'
    },
    {
      title: 'Money Saved',
      value: `$${(moneySaved / 1000000).toFixed(1)}M`,
      subtitle: 'Chargeback Avoidance',
      icon: DollarSign,
      color: 'border-indigo-400/30 text-indigo-300',
      sparkData: [12.1, 12.8, 13.2, 13.5, 13.9, 14.2, 14.2],
      trend: '+8.3%',
      trendUp: true,
      tab: 'forecasting'
    },
    {
      title: 'Pending Cases',
      value: pendingInvestigations.toString(),
      subtitle: 'Assigned to Agents',
      icon: FileText,
      color: 'border-blue-500/30 text-blue-400',
      sparkData: [14, 12, 10, 11, 9, 8, pendingInvestigations],
      trend: '-22.5%',
      trendUp: false,
      tab: 'workbench'
    },
    {
      title: 'Avg Transaction Value',
      value: `$${averageTxnValue.toLocaleString(undefined, { maximumFractionDigits: 2 })}`,
      subtitle: 'Baseline Target $180',
      icon: HelpCircle,
      color: 'border-slate-500/30 text-slate-400',
      sparkData: [175, 178, 182, 185, 179, 184, averageTxnValue],
      trend: '+2.1%',
      trendUp: true,
      tab: 'monitor'
    },
    {
      title: 'New Fraud Patterns',
      value: newFraudPatterns.toString(),
      subtitle: 'Detected in last 7 days',
      icon: AlertTriangle,
      color: 'border-rose-400/30 text-rose-300',
      sparkData: [2, 3, 3, 4, 4, 5, 5],
      trend: 'WARNING',
      trendUp: true,
      tab: 'threats'
    },
    {
      title: 'Ensemble Risk Index',
      value: '72/100',
      subtitle: 'Average Threat Risk',
      icon: Percent,
      color: 'border-purple-400/30 text-purple-300',
      sparkData: [68, 70, 71, 74, 72, 73, 72],
      trend: 'MODERATE',
      trendUp: false,
      tab: 'ml'
    }
  ];

  // Recharts Trends (Monthly Volume vs Fraud)
  const chartData = [
    { name: '08:00', Transactions: 4200, Fraud: 120, Blocked: 95 },
    { name: '10:00', Transactions: 5800, Fraud: 180, Blocked: 160 },
    { name: '12:00', Transactions: 8500, Fraud: 340, Blocked: 310 },
    { name: '14:00', Transactions: 7900, Fraud: 280, Blocked: 240 },
    { name: '16:00', Transactions: 9200, Fraud: 420, Blocked: 380 },
    { name: '18:00', Transactions: 11000, Fraud: 510, Blocked: 490 },
    { name: '20:00', Transactions: 12500, Fraud: 630, Blocked: 610 },
    { name: '22:00', Transactions: 9400, Fraud: 390, Blocked: 360 }
  ];

  // Category Pie Data
  const pieData = [
    { name: 'Card Fraud', value: 380000, color: '#6366f1' },
    { name: 'UPI Phishing', value: 450000, color: '#a855f7' },
    { name: 'Account Takeover', value: 290000, color: '#f43f5e' },
    { name: 'Money Laundering', value: 520000, color: '#06b6d4' },
    { name: 'Synthetic Identity', value: 180000, color: '#f59e0b' }
  ];

  return (
    <div className="space-y-8 animate-fade-in p-6">
      {/* Top Welcome Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-100 flex items-center gap-2">
            EXECUTIVE COMMAND CENTER
          </h1>
          <p className="text-sm text-slate-400 font-mono mt-1">
            Real-time banking security & AI risk analysis parameters.
          </p>
        </div>
        <div className="flex gap-3 bg-slate-900/60 p-1.5 rounded-lg border border-indigo-500/20">
          <span className="flex items-center gap-1.5 px-3 py-1 bg-indigo-500/10 text-indigo-400 text-xs font-mono rounded border border-indigo-500/30">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
            AI RUNNING
          </span>
          <span className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-400 text-xs font-mono rounded border border-emerald-500/30">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            DB CONNECTED
          </span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div 
              key={idx}
              onClick={() => onNavigate(kpi.tab)}
              className={`glass-panel p-5 rounded-xl border ${kpi.color} cursor-pointer hover:scale-[1.02] hover:bg-slate-800/40 hover:-translate-y-1 hover:shadow-lg transition-all duration-200 group flex flex-col justify-between h-36`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-mono tracking-widest text-slate-400 uppercase">
                    {kpi.title}
                  </span>
                  <h3 className="text-2xl font-bold text-slate-100 mt-1 tracking-tight">
                    {kpi.value}
                  </h3>
                </div>
                <div className="p-2 bg-slate-900/80 rounded-lg group-hover:bg-indigo-500/10 border border-slate-700/50 transition-colors">
                  <Icon className="w-5 h-5" />
                </div>
              </div>

              <div className="flex items-end justify-between mt-4">
                <div className="flex flex-col">
                  <span className="text-xs text-slate-400 font-mono">
                    {kpi.subtitle}
                  </span>
                  <span className={`text-[10px] font-mono font-bold mt-0.5 ${kpi.trendUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {kpi.trend}
                  </span>
                </div>
                {/* Mini SVG Sparkline */}
                <div className="w-[100px] h-[30px] opacity-80 group-hover:opacity-100 transition-opacity">
                  <svg className="w-full h-full">
                    <polyline
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      points={generateSparkline(kpi.sparkData)}
                    />
                  </svg>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart Area */}
        <div className="glass-panel p-6 rounded-xl border border-indigo-500/10 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-slate-200 uppercase tracking-wider">
                Transaction Volume & Threat Mitigations
              </h3>
              <p className="text-xs text-slate-400">
                Hourly tracking of automated prevention blocks against logged transactions.
              </p>
            </div>
            <select className="bg-slate-900 border border-indigo-500/20 rounded px-2 py-1 text-xs text-slate-300">
              <option>Today (Hourly)</option>
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>

          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTx" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorFraud" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="#64748b" style={{ fontSize: 10, fontFamily: 'monospace' }} />
                <YAxis stroke="#64748b" style={{ fontSize: 10, fontFamily: 'monospace' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(99,102,241,0.2)', color: '#f3f4f6' }}
                  labelStyle={{ fontFamily: 'monospace', color: '#6366f1' }}
                />
                <Area type="monotone" dataKey="Transactions" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorTx)" />
                <Area type="monotone" dataKey="Blocked" stroke="#f59e0b" strokeWidth={2} fill="none" />
                <Area type="monotone" dataKey="Fraud" stroke="#f43f5e" strokeWidth={2} fillOpacity={1} fill="url(#colorFraud)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Breakdown */}
        <div className="glass-panel p-6 rounded-xl border border-indigo-500/10 space-y-4">
          <div>
            <h3 className="text-lg font-bold text-slate-200 uppercase tracking-wider">
              Loss Category Breakdown
            </h3>
            <p className="text-xs text-slate-400">
              Distribution of compromised assets by threat type.
            </p>
          </div>

          <div className="h-[200px] relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: any) => `$${value.toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute text-center">
              <span className="text-xs text-slate-400 font-mono">Total Blocked</span>
              <p className="text-xl font-bold text-slate-100 font-mono">$1.82M</p>
            </div>
          </div>

          <div className="space-y-2 mt-2">
            {pieData.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-slate-300">{item.name}</span>
                </div>
                <span className="text-slate-400">${(item.value / 1000).toFixed(0)}k</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Section: Active Alerts and Live Threat Ingestion Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Critical Alerts Ingestion */}
        <div className="glass-panel p-6 rounded-xl border border-rose-500/20 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              <h3 className="text-lg font-bold text-slate-200 uppercase tracking-wider">
                Critical Threats Requiring Review
              </h3>
            </div>
            <button 
              onClick={() => onNavigate('workbench')}
              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center font-mono"
            >
              Open Workbench <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-800/80">
            {alerts.slice(0, 3).map((alert, idx) => (
              <div key={idx} className="py-3.5 flex items-center justify-between hover:bg-slate-900/20 transition-all px-2 rounded">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded ${alert.severity === 'CRITICAL' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-orange-500/10 text-orange-400 border border-orange-500/20'}`}>
                    <ShieldAlert className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-200">{alert.customerName}</span>
                      <span className="text-[10px] font-mono bg-slate-900 border border-slate-700 text-slate-400 px-1.5 py-0.5 rounded">
                        {alert.type}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 font-mono">
                      TXN: {alert.transactionId} • {new Date(alert.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-bold text-slate-100 font-mono">
                    ${alert.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                  <span className={`block text-[10px] font-mono font-bold ${alert.severity === 'CRITICAL' ? 'text-rose-400' : 'text-orange-400'}`}>
                    {alert.severity}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Audit / Prevention Action log */}
        <div className="glass-panel p-6 rounded-xl border border-indigo-500/10 space-y-4">
          <div>
            <h3 className="text-lg font-bold text-slate-200 uppercase tracking-wider">
              Enforced Policy Audits
            </h3>
            <p className="text-xs text-slate-400">
              Automation steps applied in last 12 hours.
            </p>
          </div>

          <div className="space-y-3">
            <div className="p-3 bg-rose-950/20 border border-rose-500/20 rounded-lg text-xs font-mono text-rose-300">
              <p className="font-bold uppercase mb-1 flex items-center gap-1">
                <Ban className="w-3.5 h-3.5" /> Frozen Account ACC-8829
              </p>
              John Doe account frozen. Impossible travel velocity Hyderabad to Delhi in 20m.
              <span className="block text-[10px] text-rose-400/80 mt-1">22:15:35 UTC</span>
            </div>
            <div className="p-3 bg-amber-950/20 border border-amber-500/20 rounded-lg text-xs font-mono text-amber-300">
              <p className="font-bold uppercase mb-1 flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" /> Enforced MFA verification
              </p>
              Sarah Jenkins (BestBuy SF). Triggered dynamic biometric push.
              <span className="block text-[10px] text-amber-400/80 mt-1">20:10:00 UTC</span>
            </div>
            <div className="p-3 bg-indigo-950/20 border border-indigo-500/20 rounded-lg text-xs font-mono text-indigo-300">
              <p className="font-bold uppercase mb-1 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Route Approved
              </p>
              Alice Smith (Amazon). Device trusted matching MAC fingerprint.
              <span className="block text-[10px] text-indigo-400/80 mt-1">22:12:00 UTC</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
