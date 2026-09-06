import React, { useEffect, useState, useRef } from 'react';
import { 
  Play, Pause, Volume2, VolumeX, ArrowRight, ShieldAlert, Cpu
} from 'lucide-react';
import type { Transaction, Alert, Investigation } from '../types';

// Simple, self-contained generator for live simulation
const generateRandomTransaction = (indexOffset: number): Transaction => {
  const isHighRisk = Math.random() < 0.15;
  const idNum = 10583 + indexOffset;
  const amount = isHighRisk 
    ? Math.round((2000 + Math.random() * 12000) * 100) / 100 
    : Math.round((15 + Math.random() * 350) * 100) / 100;
  
  const riskScore = isHighRisk ? Math.floor(75 + Math.random() * 20) : Math.floor(2 + Math.random() * 15);
  const status = riskScore >= 85 ? 'Fraud' : riskScore >= 70 ? 'Suspicious' : riskScore >= 40 ? 'Review' : 'Safe';
  const paymentMethod = (['UPI', 'Card', 'NetBanking', 'Wallet'] as const)[Math.floor(Math.random() * 4)];
  const merchant = (['CryptoExchange OTC', 'BestBuy Online', 'Amazon Web Services', 'Binance P2P', 'Shell Retail', 'Stripe Vendor Node'] as const)[Math.floor(Math.random() * 6)];
  
  return {
    id: `TXN-${idNum}`,
    customerId: `CUST-${1000 + Math.floor(Math.random() * 100)}`,
    customerName: (['John Smith', 'Sarah Connor', 'Bruce Wayne', 'Diana Prince', 'Tony Stark', 'Clark Kent'] as const)[Math.floor(Math.random() * 6)],
    amount,
    currency: 'USD',
    timestamp: new Date().toISOString(),
    merchant,
    category: 'Finance / Investment',
    status,
    paymentMethod,
    location: {
      city: 'New York',
      state: 'NY',
      country: 'USA',
      coordinates: [40.7128, -74.0060]
    },
    deviceFingerprint: `DEV-FING-${Math.floor(10000 + Math.random() * 90000)}`,
    ipAddress: '198.51.100.42',
    velocity24h: isHighRisk ? 12 : 2,
    fraudProbability: riskScore,
    riskScore,
    classification: status === 'Fraud' ? 'CRITICAL FRAUD' : status === 'Suspicious' ? 'HIGH RISK' : 'SAFE',
    explainability: {
      factors: [
        { factor: 'Amount', impact: isHighRisk ? 25 : -5 },
        { factor: 'Device Fingerprint', impact: isHighRisk ? 30 : -10 }
      ],
      shapValues: { Amount: isHighRisk ? 25 : -5 },
      reasoning: isHighRisk 
        ? ['Anomalous transaction velocity detected.', 'VPN tunnel active from residential subnet.']
        : ['Features align with standard card profile.']
    }
  };
};

interface RealTimeMonitorProps {
  transactions: Transaction[];
  onNewTransaction: (txn: Transaction) => void;
  onNewAlert: (alert: Alert) => void;
  onNewInvestigation: (inv: Investigation) => void;
  onNavigate: (tab: string, extraData?: any) => void;
}

export const RealTimeMonitor: React.FC<RealTimeMonitorProps> = ({
  transactions,
  onNewTransaction,
  onNewAlert,
  onNewInvestigation,
  onNavigate
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [speedMs, setSpeedMs] = useState(2000); // 2s intervals default
  const [flashActive, setFlashActive] = useState(false);
  const [latestFlaggedTx, setLatestFlaggedTx] = useState<Transaction | null>(null);

  const idxOffsetRef = useRef(0);

  // Synth sound generator using Web Audio API
  const playAlertSound = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      // Dual-tone siren effect
      const osc1 = audioCtx.createOscillator();
      const osc2 = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'square';
      
      osc1.frequency.setValueAtTime(660, audioCtx.currentTime); // High pitch E5
      osc1.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15);
      osc1.frequency.exponentialRampToValueAtTime(660, audioCtx.currentTime + 0.3);

      osc2.frequency.setValueAtTime(440, audioCtx.currentTime); // Low pitch A4
      osc2.frequency.exponentialRampToValueAtTime(554, audioCtx.currentTime + 0.15);
      osc2.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.3);

      gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.35);

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      osc1.start();
      osc2.start();

      osc1.stop(audioCtx.currentTime + 0.4);
      osc2.stop(audioCtx.currentTime + 0.4);
    } catch (e) {
      console.warn("Web Audio API not supported or user gesture required", e);
    }
  };

  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      idxOffsetRef.current += 1;
      const newTx = generateRandomTransaction(idxOffsetRef.current);
      
      // Add transaction to main state
      onNewTransaction(newTx);

      // Handle suspicious/fraud transactions
      if (newTx.status === 'Fraud' || newTx.fraudProbability >= 80) {
        setLatestFlaggedTx(newTx);
        playAlertSound();
        setFlashActive(true);
        setTimeout(() => setFlashActive(false), 800);

        // Generate Alert
        const alertId = `ALT-${1004 + idxOffsetRef.current}`;
        const newAlert: Alert = {
          id: alertId,
          transactionId: newTx.id,
          customerName: newTx.customerName,
          amount: newTx.amount,
          timestamp: newTx.timestamp,
          severity: newTx.fraudProbability >= 90 ? 'CRITICAL' : 'HIGH',
          type: newTx.paymentMethod === 'UPI' ? 'UPI Fraud' : newTx.paymentMethod === 'Card' ? 'Card Fraud' : 'Account Takeover',
          status: 'NEW'
        };
        onNewAlert(newAlert);

        // Generate Automated Investigation Workbench ticket
        if (newTx.fraudProbability >= 85) {
          const invId = `INV-${1002 + idxOffsetRef.current}`;
          const newInv: Investigation = {
            id: invId,
            alertId: alertId,
            transactionId: newTx.id,
            customerId: newTx.customerId,
            customerName: newTx.customerName,
            assignedTo: 'Unassigned (Auto-Queued)',
            status: 'Open',
            notes: [
              { timestamp: newTx.timestamp, author: 'System Sentinel', note: `Ensemble core model triggered critical risk probability (${newTx.fraudProbability}%). Account flag assigned and prevention protocol launched.` }
            ],
            timeline: [
              { timestamp: newTx.timestamp, title: 'Alert Registered', description: `Ensemble prediction registered: ${newTx.classification}`, type: 'system' },
              { timestamp: newTx.timestamp, title: 'Auto-Prevention Action', description: 'Enforcing biometric block on beneficiary routes.', type: 'action' }
            ],
            evidence: [
              { type: 'Device Verification', details: `Device: ${newTx.deviceFingerprint}, IP: ${newTx.ipAddress}`, status: 'PENDING' },
              { type: 'Velocity Shift', details: `User velocity is elevated at ${newTx.velocity24h} transactions in 24 hours.`, status: 'VERIFIED' }
            ],
            priority: newTx.fraudProbability >= 90 ? 'CRITICAL' : 'HIGH',
            createdAt: newTx.timestamp,
            updatedAt: newTx.timestamp
          };
          onNewInvestigation(newInv);
        }
      }
    }, speedMs);

    return () => clearInterval(interval);
  }, [isPlaying, speedMs, soundEnabled]);

  return (
    <div className={`space-y-6 p-6 transition-colors duration-300 ${flashActive ? 'bg-rose-950/20' : ''}`}>
      {/* Title Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-100 flex items-center gap-2">
            REAL-TIME FRAUD MONITOR
          </h1>
          <p className="text-sm text-slate-400 font-mono mt-1">
            Live operations transaction feed. Automated ingestion and threat classification.
          </p>
        </div>
        
        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3 bg-slate-900/80 p-2 rounded-xl border border-indigo-500/20">
          <div className="flex items-center gap-1">
            <span className="text-xs font-mono text-slate-400 mr-2">FEED SPEED:</span>
            <button 
              onClick={() => setSpeedMs(1000)}
              className={`px-2 py-1 text-[10px] font-mono rounded ${speedMs === 1000 ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-800 text-slate-400'}`}
            >
              1s
            </button>
            <button 
              onClick={() => setSpeedMs(2000)}
              className={`px-2 py-1 text-[10px] font-mono rounded ${speedMs === 2000 ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-800 text-slate-400'}`}
            >
              2s
            </button>
            <button 
              onClick={() => setSpeedMs(4000)}
              className={`px-2 py-1 text-[10px] font-mono rounded ${speedMs === 4000 ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-800 text-slate-400'}`}
            >
              4s
            </button>
          </div>

          <div className="h-6 w-px bg-slate-800" />

          {/* Sound toggle */}
          <button 
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-1.5 rounded transition-colors ${soundEnabled ? 'text-indigo-400 hover:text-indigo-300 bg-indigo-500/10' : 'text-slate-500 hover:text-slate-400 bg-slate-800'}`}
            title={soundEnabled ? 'Mute Alert Sirens' : 'Enable Alert Sirens'}
          >
            {soundEnabled ? <Volume2 className="w-4.5 h-4.5" /> : <VolumeX className="w-4.5 h-4.5" />}
          </button>

          {/* Play/Pause */}
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className={`flex items-center gap-1 px-3 py-1 rounded text-xs font-mono font-bold ${isPlaying ? 'bg-amber-600/20 text-amber-400 border border-amber-500/30' : 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'}`}
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-amber-400" /> PAUSE FEED
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-emerald-400" /> RESUME FEED
              </>
            )}
          </button>
        </div>
      </div>

      {/* Flagged Alert Banner */}
      {latestFlaggedTx && (
        <div className="glass-panel-heavy p-4 rounded-xl border border-rose-500/40 bg-gradient-to-r from-rose-950/40 via-slate-950/90 to-rose-950/40 animate-pulse-glow flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-rose-500/20 text-rose-400 rounded-lg border border-rose-400/40">
              <ShieldAlert className="w-6 h-6 animate-bounce" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono bg-rose-500/20 text-rose-300 border border-rose-500/40 px-2 py-0.5 rounded font-bold uppercase">
                  CRITICAL FRAUD THREAT INGESTED
                </span>
                <span className="text-[10px] font-mono text-slate-400">
                  {new Date(latestFlaggedTx.timestamp).toLocaleTimeString()}
                </span>
              </div>
              <h3 className="text-base font-bold text-slate-100 mt-1">
                {latestFlaggedTx.customerName} flagged for anomalous {latestFlaggedTx.paymentMethod} transfer of {latestFlaggedTx.currency === 'INR' ? '₹' : latestFlaggedTx.currency === 'GBP' ? '£' : '$'}{latestFlaggedTx.amount.toLocaleString()} to {latestFlaggedTx.merchant}
              </h3>
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => onNavigate('verifier', { txnId: latestFlaggedTx.id })}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono font-bold rounded border border-rose-400/30 transition-all uppercase tracking-wider flex items-center gap-1"
            >
              Analyze <Cpu className="w-3.5 h-3.5" />
            </button>
            <button 
              onClick={() => onNavigate('workbench')}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-mono font-bold rounded border border-slate-700/50 transition-all uppercase tracking-wider flex items-center gap-1"
            >
              View Ticket <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Main Real-Time List */}
      <div className="glass-panel rounded-xl border border-indigo-500/10 overflow-hidden">
        {/* Table Header */}
        <div className="grid grid-cols-12 bg-slate-900/90 px-6 py-3 border-b border-indigo-500/10 text-[11px] font-mono text-slate-400 uppercase tracking-wider">
          <div className="col-span-2">TXN ID</div>
          <div className="col-span-2">Customer</div>
          <div className="col-span-2">Merchant</div>
          <div className="col-span-1 text-center">Method</div>
          <div className="col-span-2 text-right">Amount</div>
          <div className="col-span-1 text-center">Probability</div>
          <div className="col-span-1 text-center">Status</div>
          <div className="col-span-1 text-right">Action</div>
        </div>

        {/* Ingested Feeds */}
        <div className="divide-y divide-slate-800/80 max-h-[500px] overflow-y-auto">
          {transactions.map((tx, idx) => {
            // Color mapping
            let statusColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
            let bgHover = 'hover:bg-slate-900/10';
            if (tx.status === 'Fraud') {
              statusColor = 'bg-rose-500/15 text-rose-400 border-rose-500/30 font-bold';
              bgHover = 'bg-rose-950/5 hover:bg-rose-950/10';
            } else if (tx.status === 'Suspicious') {
              statusColor = 'bg-orange-500/10 text-orange-400 border-orange-500/20';
              bgHover = 'bg-orange-950/5 hover:bg-orange-950/10';
            } else if (tx.status === 'Review') {
              statusColor = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
              bgHover = 'bg-amber-950/5 hover:bg-amber-950/10';
            }

            return (
              <div 
                key={tx.id + idx} 
                className={`grid grid-cols-12 px-6 py-4 items-center transition-colors text-xs font-sans ${bgHover}`}
              >
                <div className="col-span-2 font-mono text-slate-400 flex flex-col">
                  <span className="text-slate-200 font-semibold">{tx.id}</span>
                  <span className="text-[10px] text-slate-500 mt-0.5">
                    {new Date(tx.timestamp).toLocaleTimeString()}
                  </span>
                </div>

                <div className="col-span-2 font-semibold text-slate-200 flex flex-col">
                  <span>{tx.customerName}</span>
                  <span className="text-[10px] font-mono text-slate-400 font-normal">
                    {tx.location.city}, {tx.location.country}
                  </span>
                </div>

                <div className="col-span-2 text-slate-300 font-medium truncate" title={tx.merchant}>
                  {tx.merchant}
                </div>

                <div className="col-span-1 text-center font-mono">
                  <span className="bg-slate-900 text-slate-400 px-2 py-0.5 rounded border border-slate-800 text-[10px]">
                    {tx.paymentMethod}
                  </span>
                </div>

                <div className="col-span-2 text-right font-mono font-bold text-slate-100">
                  {tx.currency === 'INR' ? '₹' : tx.currency === 'GBP' ? '£' : '$'}{tx.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </div>

                <div className="col-span-1 text-center font-mono">
                  <span className={`font-semibold ${tx.fraudProbability >= 75 ? 'text-rose-400' : tx.fraudProbability >= 40 ? 'text-orange-400' : 'text-slate-300'}`}>
                    {tx.fraudProbability}%
                  </span>
                </div>

                <div className="col-span-1 text-center">
                  <span className={`inline-flex px-2 py-0.5 rounded-full border text-[10px] uppercase font-mono tracking-wider ${statusColor}`}>
                    {tx.status}
                  </span>
                </div>

                <div className="col-span-1 text-right">
                  <button 
                    onClick={() => onNavigate('verifier', { txnId: tx.id })}
                    className="p-1 px-2.5 rounded bg-slate-900 hover:bg-indigo-500/10 text-slate-400 hover:text-indigo-400 border border-slate-800 hover:border-indigo-500/30 transition-all font-mono text-[10px] uppercase"
                  >
                    Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
