import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, User, Clock, CheckSquare, Plus, Send, 
  MapPin, Smartphone, AlertOctagon, CheckCircle2, XCircle
} from 'lucide-react';
import type { Investigation, Transaction } from '../types';
import { api } from '../services/api';

interface InvestigationWorkbenchProps {
  investigations: Investigation[];
  transactions: Transaction[];
  onUpdateInvestigation: (updated: Investigation) => void;
}

export const InvestigationWorkbench: React.FC<InvestigationWorkbenchProps> = ({ 
  investigations, 
  transactions,
  onUpdateInvestigation
}) => {
  const [selectedCaseId, setSelectedCaseId] = useState('');
  const [activeCase, setActiveCase] = useState<Investigation | null>(null);
  const [newNote, setNewNote] = useState('');
  const [matchingTxn, setMatchingTxn] = useState<Transaction | null>(null);

  useEffect(() => {
    if (investigations.length > 0) {
      if (!selectedCaseId) {
        setSelectedCaseId(investigations[0].id);
        setActiveCase(investigations[0]);
      } else {
        const found = investigations.find(i => i.id === selectedCaseId);
        if (found) {
          setActiveCase(found);
        }
      }
    }
  }, [selectedCaseId, investigations]);

  useEffect(() => {
    if (activeCase) {
      const txn = transactions.find(t => t.id === activeCase.transactionId) || null;
      setMatchingTxn(txn);
    }
  }, [activeCase, transactions]);

  const handleStatusChange = async (status: Investigation['status']) => {
    if (!activeCase) return;
    const updated: Investigation = {
      ...activeCase,
      status,
      updatedAt: new Date().toISOString(),
      timeline: [
        {
          timestamp: new Date().toISOString(),
          title: `Status Changed: ${status}`,
          description: `Case operational status changed manually to ${status}.`,
          type: 'action'
        },
        ...activeCase.timeline
      ]
    };
    try {
      await api.updateInvestigation(activeCase.id, updated);
      onUpdateInvestigation(updated);
    } catch (e) {
      console.error("Failed to update status on backend:", e);
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCase || !newNote.trim()) return;

    const timestamp = new Date().toISOString();
    const newNoteObj = {
      timestamp,
      author: 'Agent Operational User',
      note: newNote.trim()
    };

    const newTimelineItem = {
      timestamp,
      title: 'Investigator Note Appended',
      description: newNote.trim(),
      type: 'note' as const
    };

    const updated: Investigation = {
      ...activeCase,
      notes: [newNoteObj, ...activeCase.notes],
      timeline: [newTimelineItem, ...activeCase.timeline],
      updatedAt: timestamp
    };

    try {
      await api.updateInvestigation(activeCase.id, updated);
      onUpdateInvestigation(updated);
      setNewNote('');
    } catch (err) {
      console.error("Failed to append note on backend:", err);
    }
  };

  const handleVerifyEvidence = async (index: number) => {
    if (!activeCase) return;
    const updatedEvidence = [...activeCase.evidence];
    updatedEvidence[index] = {
      ...updatedEvidence[index],
      status: 'VERIFIED'
    };

    const updated: Investigation = {
      ...activeCase,
      evidence: updatedEvidence,
      updatedAt: new Date().toISOString(),
      timeline: [
        {
          timestamp: new Date().toISOString(),
          title: 'Evidence Verified',
          description: `Evidence artifact: "${updatedEvidence[index].type}" verified as valid.`,
          type: 'action'
        },
        ...activeCase.timeline
      ]
    };

    try {
      await api.updateInvestigation(activeCase.id, updated);
      onUpdateInvestigation(updated);
    } catch (err) {
      console.error("Failed to verify evidence on backend:", err);
    }
  };

  const getPriorityColor = (prio: string) => {
    switch (prio) {
      case 'CRITICAL': return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
      case 'HIGH': return 'bg-orange-500/10 text-orange-400 border-orange-500/30';
      case 'MEDIUM': return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      default: return 'bg-slate-800 text-slate-400 border-slate-700/50';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Open': return <AlertOctagon className="w-4 h-4 text-rose-400" />;
      case 'In Progress': return <Clock className="w-4 h-4 text-amber-400" />;
      case 'Escalated': return <ShieldAlert className="w-4 h-4 text-purple-400" />;
      case 'Resolved': return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
      default: return <XCircle className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-6 p-6">
      {/* Title Bar */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-100 uppercase">
          Fraud Investigation Workbench
        </h1>
        <p className="text-sm text-slate-400 font-mono mt-1">
          Review threat queues, analyze customer timelines, document findings, and assign dispositions.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Panel: Ticket Queue */}
        <div className="glass-panel p-5 rounded-xl border border-indigo-500/10 space-y-4 lg:col-span-1">
          <h3 className="text-xs font-mono text-slate-400 uppercase tracking-widest">Case Queues</h3>
          
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {investigations.map((inv) => (
              <div 
                key={inv.id}
                onClick={() => setSelectedCaseId(inv.id)}
                className={`p-4 rounded-lg border cursor-pointer transition-all ${selectedCaseId === inv.id ? 'bg-indigo-500/10 border-indigo-500/50 shadow-md' : 'bg-slate-900/50 border-slate-800/80 hover:bg-slate-800/30'}`}
              >
                <div className="flex justify-between items-start">
                  <span className="font-mono text-xs font-bold text-slate-200">{inv.id}</span>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold border ${getPriorityColor(inv.priority)}`}>
                    {inv.priority}
                  </span>
                </div>
                
                <h4 className="text-sm font-semibold text-slate-200 mt-2">{inv.customerName}</h4>
                
                <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1 font-mono">
                  <span>Alert: {inv.alertId}</span>
                </div>

                <div className="flex justify-between items-center mt-3 pt-2.5 border-t border-slate-800/80">
                  <div className="flex items-center gap-1 text-[11px] font-mono text-slate-400">
                    {getStatusIcon(inv.status)}
                    <span>{inv.status}</span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-500">
                    {new Date(inv.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Middle/Right: Detailed Case Explorer */}
        {activeCase ? (
          <div className="lg:col-span-2 space-y-6">
            
            {/* Case Actions Bar */}
            <div className="glass-panel p-4 rounded-xl border border-indigo-500/10 flex flex-wrap justify-between items-center gap-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-slate-400">ASSIGNED TO:</span>
                <span className="text-xs font-mono font-bold text-slate-200 bg-slate-900 border border-slate-700 px-3 py-1 rounded">
                  {activeCase.assignedTo}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-slate-400">STATUS:</span>
                <select
                  value={activeCase.status}
                  onChange={(e) => handleStatusChange(e.target.value as Investigation['status'])}
                  className="bg-slate-900 border border-indigo-500/20 text-xs text-slate-200 rounded px-2.5 py-1 font-sans focus:outline-none focus:border-indigo-500"
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Escalated">Escalated</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>
            </div>

            {/* Geolocation & Device Tracking */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Geolocation shift */}
              <div className="glass-panel p-5 rounded-xl border border-indigo-500/10 space-y-3">
                <h3 className="text-xs font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-rose-400" /> Geography Tracking
                </h3>
                {matchingTxn ? (
                  <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-2 text-xs font-mono">
                    <div className="flex justify-between">
                      <span className="text-slate-500">CITY/COUNTRY</span>
                      <span className="text-slate-200">{matchingTxn.location.city}, {matchingTxn.location.country}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">COORDINATES</span>
                      <span className="text-slate-200">[{matchingTxn.location.coordinates.join(', ')}]</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">IP ADDRESS</span>
                      <span className="text-slate-200">{matchingTxn.ipAddress}</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 py-3">No location metrics logged.</p>
                )}
              </div>

              {/* Device signature */}
              <div className="glass-panel p-5 rounded-xl border border-indigo-500/10 space-y-3">
                <h3 className="text-xs font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  <Smartphone className="w-4 h-4 text-purple-400" /> Device Fingerprint
                </h3>
                {matchingTxn ? (
                  <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-2 text-xs font-mono">
                    <div className="flex justify-between">
                      <span className="text-slate-500">FINGERPRINT ID</span>
                      <span className="text-slate-200 font-bold truncate max-w-[120px]">{matchingTxn.deviceFingerprint}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">DEVICE TYPE</span>
                      <span className="text-slate-200">Apple iPhone / Webkit</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">INTEGRITY STATE</span>
                      <span className="text-rose-400 font-bold">EMULATOR SUSPECTED</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 py-3">No device logs available.</p>
                )}
              </div>

            </div>

            {/* Evidence Checklist */}
            <div className="glass-panel p-5 rounded-xl border border-indigo-500/10 space-y-4">
              <h3 className="text-xs font-mono text-slate-400 uppercase tracking-widest">Evidence Checklist</h3>
              <div className="space-y-3">
                {activeCase.evidence.map((ev, idx) => (
                  <div key={idx} className="p-3 bg-slate-900/50 rounded-lg border border-slate-800 flex justify-between items-center text-xs">
                    <div className="space-y-0.5">
                      <span className="font-mono font-bold text-slate-200 block uppercase">{ev.type}</span>
                      <p className="text-slate-400">{ev.details}</p>
                    </div>
                    <div>
                      {ev.status === 'VERIFIED' ? (
                        <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded font-mono text-[9px] uppercase font-bold flex items-center gap-1">
                          Verified <CheckSquare className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <button
                          onClick={() => handleVerifyEvidence(idx)}
                          className="px-2 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded font-mono text-[9px] uppercase font-bold transition-colors"
                        >
                          Verify Evidence
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Timeline view */}
            <div className="glass-panel p-5 rounded-xl border border-indigo-500/10 space-y-4">
              <h3 className="text-xs font-mono text-slate-400 uppercase tracking-widest">Event Timeline</h3>
              
              <div className="relative border-l border-slate-800 ml-3.5 pl-6 space-y-6">
                {activeCase.timeline.map((evt, idx) => (
                  <div key={idx} className="relative">
                    {/* Circle Node */}
                    <div className={`absolute -left-[31px] top-0.5 w-3 h-3 rounded-full border-2 bg-slate-950 ${evt.type === 'note' ? 'border-amber-400' : evt.type === 'action' ? 'border-indigo-400' : 'border-rose-400'}`} />
                    
                    <div className="text-xs font-mono text-slate-500">
                      {new Date(evt.timestamp).toLocaleString()}
                    </div>
                    <h4 className="text-sm font-bold text-slate-200 mt-1">{evt.title}</h4>
                    <p className="text-xs text-slate-400 mt-0.5">{evt.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Case Notes & Adding Notes */}
            <div className="glass-panel p-5 rounded-xl border border-indigo-500/10 space-y-4">
              <h3 className="text-xs font-mono text-slate-400 uppercase tracking-widest">Case Notes</h3>
              
              <form onSubmit={handleAddNote} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Append investigator logs or notes here..."
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  className="flex-1 px-4 py-2.5 bg-slate-950 border border-indigo-500/20 rounded-lg text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs font-bold rounded-lg border border-indigo-400/20 uppercase tracking-wider flex items-center gap-1 transition-colors"
                >
                  Log <Send className="w-3.5 h-3.5" />
                </button>
              </form>

              <div className="space-y-3 max-h-[200px] overflow-y-auto pr-1 mt-2">
                {activeCase.notes.map((n, idx) => (
                  <div key={idx} className="p-3.5 bg-slate-900/60 rounded-lg border border-slate-800 space-y-1">
                    <div className="flex justify-between items-center text-[10px] font-mono text-slate-500">
                      <span className="font-bold text-indigo-400">{n.author}</span>
                      <span>{new Date(n.timestamp).toLocaleString()}</span>
                    </div>
                    <p className="text-xs text-slate-300 font-sans leading-relaxed">{n.note}</p>
                  </div>
                ))}
              </div>
            </div>

          </div>
        ) : (
          <div className="glass-panel p-12 text-center text-slate-400 rounded-xl border border-indigo-500/10 lg:col-span-2">
            No active investigation cases loaded in dashboard.
          </div>
        )}
      </div>
    </div>
  );
};
