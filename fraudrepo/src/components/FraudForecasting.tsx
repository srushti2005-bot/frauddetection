import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, ShieldCheck, DollarSign, Calendar, Cpu, Activity, Play } from 'lucide-react';
import type { FraudForecast } from '../types';

const mockForecasts: FraudForecast[] = [
  { period: '7 Days', expectedCases: 145, expectedLoss: 289000, mitigatedLoss: 1420000, topThreatPattern: 'Sim Swap & OTP Bypass' },
  { period: '30 Days', expectedCases: 680, expectedLoss: 1120000, mitigatedLoss: 5890000, topThreatPattern: 'Mule Ring Accounts' },
  { period: '90 Days', expectedCases: 1980, expectedLoss: 3890000, mitigatedLoss: 18450000, topThreatPattern: 'Mule Ring Accounts' },
  { period: '1 Year', expectedCases: 7420, expectedLoss: 14900000, mitigatedLoss: 72900000, topThreatPattern: 'UPI Refund Trap (Phishing)' }
];

export const FraudForecasting: React.FC = () => {
  const [forecastPeriod, setForecastPeriod] = useState<'7 Days' | '30 Days' | '90 Days' | '1 Year'>('30 Days');
  const [scenarioMode, setScenarioMode] = useState<'Standard' | 'Strict Policies' | 'Relaxed Policies'>('Standard');

  // Multipliers based on selected scenario mode
  const getMultipliers = () => {
    switch (scenarioMode) {
      case 'Strict Policies':
        return { loss: 0.45, cases: 0.8, mitigated: 1.3 };
      case 'Relaxed Policies':
        return { loss: 1.8, cases: 1.5, mitigated: 0.6 };
      default:
        return { loss: 1.0, cases: 1.0, mitigated: 1.0 };
    }
  };

  const { loss, cases, mitigated } = getMultipliers();
  const currentForecast = mockForecasts.find(f => f.period === forecastPeriod) || mockForecasts[1];

  // Adjust numbers based on scenario
  const adjCases = Math.round(currentForecast.expectedCases * cases);
  const adjLoss = Math.round(currentForecast.expectedLoss * loss);
  const adjMitigated = Math.round(currentForecast.mitigatedLoss * mitigated);

  // Generate chart data representing future weeks/months
  const generateChartData = () => {
    const pointsCount = forecastPeriod === '7 Days' ? 7 : forecastPeriod === '30 Days' ? 4 : forecastPeriod === '90 Days' ? 3 : 12;
    const labelPrefix = forecastPeriod === '7 Days' ? 'Day' : forecastPeriod === '30 Days' ? 'Week' : forecastPeriod === '90 Days' ? 'Month' : 'Month';
    
    const baseCases = currentForecast.expectedCases / pointsCount;
    const baseLoss = currentForecast.expectedLoss / pointsCount;
    
    return Array.from({ length: pointsCount }).map((_, idx) => {
      const stepCases = Math.round(baseCases * (idx + 1) * cases + (Math.random() * 5 - 2.5));
      const stepLoss = Math.round(baseLoss * (idx + 1) * loss + (Math.random() * 10000 - 5000));
      const stepMitigated = Math.round(stepLoss * 4 * mitigated);
      
      return {
        name: `${labelPrefix} ${idx + 1}`,
        Cases: stepCases,
        Loss: stepLoss,
        Prevented: stepMitigated
      };
    });
  };

  const chartData = generateChartData();

  return (
    <div className="space-y-6 p-6">
      {/* Title Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-100 uppercase">
            Predictive Fraud Forecasting
          </h1>
          <p className="text-sm text-slate-400 font-mono mt-1">
            Simulate risk horizons, project financial liability limits, and verify mitigated trends.
          </p>
        </div>

        {/* Period toggle */}
        <div className="flex items-center gap-2 bg-slate-900/80 p-1 rounded-lg border border-indigo-500/20">
          {(['7 Days', '30 Days', '90 Days', '1 Year'] as const).map((period) => (
            <button
              key={period}
              onClick={() => setForecastPeriod(period)}
              className={`px-3 py-1.5 text-xs font-mono rounded ${forecastPeriod === period ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-800 text-slate-400'}`}
            >
              {period}
            </button>
          ))}
        </div>
      </div>

      {/* Scenario Sandbox Selector */}
      <div className="glass-panel p-5 rounded-xl border border-indigo-500/10 space-y-4">
        <div className="flex items-center gap-1 text-xs font-mono text-indigo-400 uppercase tracking-widest">
          <Cpu className="w-4.5 h-4.5" /> Enforced Policy Scenario Simulator
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { mode: 'Standard', desc: 'Baseline core engine threshold configuration.' },
            { mode: 'Strict Policies', desc: 'Auto-freeze risk scores >70, enforce multi-factor triggers.' },
            { mode: 'Relaxed Policies', desc: 'Auto-approve friction thresholds for card transactions.' }
          ].map((scen) => (
            <div
              key={scen.mode}
              onClick={() => setScenarioMode(scen.mode as any)}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${scenarioMode === scen.mode ? 'bg-indigo-500/15 border-indigo-500/50' : 'bg-slate-900/50 border-slate-800 hover:bg-slate-800/20'}`}
            >
              <div className="flex justify-between items-center">
                <span className="font-mono font-bold text-slate-200 text-sm">{scen.mode}</span>
                <span className={`w-2.5 h-2.5 rounded-full ${scen.mode === 'Strict Policies' ? 'bg-emerald-400' : scen.mode === 'Relaxed Policies' ? 'bg-rose-400' : 'bg-indigo-400'}`} />
              </div>
              <p className="text-xs text-slate-400 mt-1.5 leading-normal">{scen.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Predictions Dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart Panel */}
        <div className="glass-panel p-6 rounded-xl border border-indigo-500/10 lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-800 pb-3">
            <h3 className="text-base font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="w-5 h-5 text-indigo-400" /> Projected Financial Exposure Curve
            </h3>
            <span className="text-xs font-mono text-slate-500">SCENARIO: {scenarioMode.toUpperCase()}</span>
          </div>

          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorLoss" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorPrev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="#64748b" style={{ fontSize: 10, fontFamily: 'monospace' }} />
                <YAxis stroke="#64748b" style={{ fontSize: 10, fontFamily: 'monospace' }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: 'rgba(99,102,241,0.2)', color: '#f3f4f6' }}
                  labelStyle={{ fontFamily: 'monospace', color: '#6366f1' }}
                  formatter={(value: any, name: any) => [
                    name === 'Loss' || name === 'Prevented' ? `$${value.toLocaleString()}` : value,
                    name
                  ]}
                />
                <Area type="monotone" dataKey="Prevented" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorPrev)" name="Prevented" />
                <Area type="monotone" dataKey="Loss" stroke="#f43f5e" strokeWidth={2} fillOpacity={1} fill="url(#colorLoss)" name="Loss" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Forecast Sidebar Details */}
        <div className="glass-panel p-6 rounded-xl border border-indigo-500/10 space-y-5 lg:col-span-1">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-xs font-mono text-slate-400 uppercase tracking-widest">Model Horizon</h3>
            <h2 className="text-xl font-bold text-slate-100 mt-1 flex items-center gap-1.5">
              <Calendar className="w-5 h-5 text-indigo-400" /> {forecastPeriod} Prediction
            </h2>
          </div>

          <div className="space-y-4">
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-1 text-center font-mono">
              <span className="text-[10px] text-slate-400 block uppercase">Projected Net Cases</span>
              <span className="text-2xl font-extrabold text-slate-100 mt-1">
                {adjCases.toLocaleString()} cases
              </span>
            </div>

            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-center font-mono flex flex-col gap-1">
              <span className="text-[10px] text-slate-400 uppercase">Projected Loss Exposure</span>
              <span className="text-xl font-bold text-rose-400">
                ${adjLoss.toLocaleString()}
              </span>
              <span className="text-[9px] text-slate-500 mt-0.5">UNMITIGATED LEAKAGE</span>
            </div>

            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-center font-mono flex flex-col gap-1">
              <span className="text-[10px] text-slate-400 uppercase">Projected Loss Prevented</span>
              <span className="text-xl font-bold text-emerald-400">
                ${adjMitigated.toLocaleString()}
              </span>
              <span className="text-[9px] text-slate-500 mt-0.5">SAVED BY SHIELD ENVELOPE</span>
            </div>

            <div className="p-3 bg-indigo-950/20 border border-indigo-500/20 rounded-lg text-xs font-mono text-indigo-300">
              <span className="font-bold uppercase block text-[10px] text-indigo-400 mb-1">Top Emerging Threat</span>
              {currentForecast.topThreatPattern}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
