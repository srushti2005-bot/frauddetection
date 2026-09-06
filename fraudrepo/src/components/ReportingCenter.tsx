import React, { useState } from 'react';
import { FileText, Download, Layers } from 'lucide-react';
import type { Transaction } from '../types';

interface ReportingCenterProps {
  transactions: Transaction[];
}

export const ReportingCenter: React.FC<ReportingCenterProps> = ({ transactions }) => {
  const [downloading, setDownloading] = useState<{ [key: string]: boolean }>({});

  const handleDownloadReport = (reportName: string) => {
    setDownloading(prev => ({ ...prev, [reportName]: true }));

    setTimeout(() => {
      const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
      let downloadUrl = "";
      
      if (reportName.includes('Ledger')) {
        downloadUrl = `${baseUrl}/reports/csv`;
      } else if (reportName.includes('SAR')) {
        downloadUrl = `${baseUrl}/reports/excel`;
      } else {
        downloadUrl = `${baseUrl}/reports/pdf`;
      }

      const token = localStorage.getItem('fortress_access_token');
      const authUrl = `${downloadUrl}?token=${token || ''}`;

      const link = document.createElement("a");
      link.setAttribute("href", authUrl);
      link.setAttribute("target", "_blank");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setDownloading(prev => ({ ...prev, [reportName]: false }));
    }, 1000);
  };

  const reports = [
    { name: 'Executive Fraud Incident Report', desc: 'Summary of critical chargebacks, blocked volume, and automated ROI saves.', format: 'CSV' as const },
    { name: 'Compliance Regulatory SAR Report', desc: 'Suspicious Activity Report file formatted for regulatory filing structures.', format: 'CSV' as const },
    { name: 'Full Ledger Audit Trail', desc: 'Complete sequence log of all transaction probabilities and feature payloads.', format: 'CSV' as const },
    { name: 'AI Model Performance Matrix', desc: 'F1, recall, precision, and Gini parameter importances per classifier.', format: 'TXT' as const }
  ];

  return (
    <div className="space-y-6 p-6">
      {/* Title Bar */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-100 uppercase">
          Reporting & Audit Center
        </h1>
        <p className="text-sm text-slate-400 font-mono mt-1">
          Compile institutional audits, export full transaction ledgers, and download compliance filings.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Reports Grid */}
        <div className="glass-panel p-6 rounded-xl border border-indigo-500/10 lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-base font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-5 h-5 text-indigo-400" /> Exportable Reporting Packages
            </h3>
            <span className="text-xs font-mono text-slate-500">Active Transactions: {transactions.length}</span>
          </div>

          <div className="space-y-4">
            {reports.map((report, idx) => (
              <div 
                key={idx} 
                className="p-4 bg-slate-900/50 hover:bg-slate-800/20 border border-slate-800 rounded-xl flex items-center justify-between gap-4 transition-all"
              >
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-slate-200">{report.name}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed max-w-lg">{report.desc}</p>
                </div>
                
                <button
                  disabled={downloading[report.name]}
                  onClick={() => handleDownloadReport(report.name)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-mono font-bold rounded-lg border border-indigo-400/20 uppercase tracking-wider flex items-center gap-1.5 transition-colors shrink-0"
                >
                  {downloading[report.name] ? 'Compiling...' : <>Export {report.format} <Download className="w-3.5 h-3.5" /></>}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Audit Log Timeline */}
        <div className="glass-panel p-6 rounded-xl border border-indigo-500/10 space-y-4 lg:col-span-1">
          <div>
            <h3 className="text-base font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Layers className="w-4.5 h-4.5 text-indigo-400" /> Compliance Export Log
            </h3>
            <p className="text-xs text-slate-400">Archived exports and regulatory download tokens.</p>
          </div>

          <div className="space-y-3 pt-2">
            {[
              { token: 'EXP-SAR-992', date: '2026-06-13 14:45', size: '12 KB', user: 'Compliance Officer' },
              { token: 'EXP-LDG-102', date: '2026-06-12 11:20', size: '1.2 MB', user: 'Super Admin' },
              { token: 'EXP-EXC-449', date: '2026-06-10 09:15', size: '42 KB', user: 'Bank Manager' }
            ].map((log, idx) => (
              <div key={idx} className="p-3 bg-slate-950 rounded-lg border border-slate-800 space-y-1 font-mono text-[11px]">
                <div className="flex justify-between font-bold text-slate-200">
                  <span>{log.token}</span>
                  <span className="text-indigo-400">{log.size}</span>
                </div>
                <div className="flex justify-between text-slate-500">
                  <span>{log.date}</span>
                  <span>{log.user}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
