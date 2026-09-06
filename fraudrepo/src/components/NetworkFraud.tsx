import React, { useState } from 'react';
import { Network, ShieldAlert, Users, Info } from 'lucide-react';

export const NetworkFraud: React.FC = () => {
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  // Nodes for the graph viz
  const nodes = [
    { id: 'CUST-1001', label: 'John Doe', type: 'Customer', risk: 'CRITICAL', x: 200, y: 150 },
    { id: 'CUST-1005', label: 'Priya Patel', type: 'Customer', risk: 'HIGH', x: 400, y: 150 },
    { id: 'DEV-FING-77281', label: 'Android Emulator X9', type: 'Device', risk: 'CRITICAL', x: 300, y: 250 },
    { id: 'IP-185.220.101.44', label: 'VPN IP 185.220...', type: 'IP', risk: 'HIGH', x: 300, y: 80 },
    { id: 'ACC-8829-1029', label: 'Mule Account A', type: 'Account', risk: 'CRITICAL', x: 100, y: 250 },
    { id: 'ACC-9901-2283', label: 'Mule Account B', type: 'Account', risk: 'HIGH', x: 500, y: 250 }
  ];

  // Links connecting the nodes
  const links = [
    { source: 'CUST-1001', target: 'DEV-FING-77281', type: 'Used Device' },
    { source: 'CUST-1005', target: 'DEV-FING-77281', type: 'Used Device' }, // Shared device indicates fraud ring
    { source: 'CUST-1001', target: 'IP-185.220.101.44', type: 'Logged IP' },
    { source: 'CUST-1005', target: 'IP-185.220.101.44', type: 'Logged IP' }, // Shared IP
    { source: 'CUST-1001', target: 'ACC-8829-1029', type: 'Controls Acc' },
    { source: 'CUST-1005', target: 'ACC-9901-2283', type: 'Controls Acc' }
  ];

  const getNodeColor = (node: typeof nodes[0]) => {
    if (selectedNode === node.id) return 'stroke-indigo-400 fill-slate-900 border-indigo-400 shadow-[0_0_15px_rgba(99,102,241,0.6)]';
    if (node.risk === 'CRITICAL') return 'stroke-rose-500 fill-slate-950';
    if (node.risk === 'HIGH') return 'stroke-orange-500 fill-slate-950';
    return 'stroke-indigo-500 fill-slate-950';
  };

  return (
    <div className="space-y-6 p-6">
      {/* Title Bar */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-100 uppercase">
          Network Fraud Detection
        </h1>
        <p className="text-sm text-slate-400 font-mono mt-1">
          Trace structural fraud rings, automated device pools, and money mule clusters.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Graph Render Container */}
        <div className="glass-panel p-6 rounded-xl border border-indigo-500/10 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-base font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Network className="w-5 h-5 text-indigo-400" /> Interactive Fraud Ring Mapper
            </h3>
            <span className="text-xs font-mono text-slate-500">HOVER OR CLICK ON NODES</span>
          </div>

          <div className="bg-slate-950/80 rounded-lg border border-slate-800 p-4 relative flex items-center justify-center min-h-[420px]">
            <div className="absolute inset-0 cyber-grid opacity-30 pointer-events-none" />

            {/* SVG Relationship Graph */}
            <svg viewBox="0 0 600 350" className="w-full h-full relative z-10">
              
              {/* Lines first (so they render behind circles) */}
              {links.map((link, idx) => {
                const sNode = nodes.find(n => n.id === link.source);
                const tNode = nodes.find(n => n.id === link.target);
                if (!sNode || !tNode) return null;

                const isHighlight = selectedNode === link.source || selectedNode === link.target;
                
                return (
                  <g key={idx}>
                    <line 
                      x1={sNode.x} 
                      y1={sNode.y} 
                      x2={tNode.x} 
                      y2={tNode.y} 
                      stroke={isHighlight ? '#818cf8' : 'rgba(99,102,241,0.2)'} 
                      strokeWidth={isHighlight ? 2.5 : 1.5}
                      className="transition-all duration-300"
                    />
                    {/* Link label in center of connection line */}
                    {isHighlight && (
                      <text
                        x={(sNode.x + tNode.x) / 2}
                        y={(sNode.y + tNode.y) / 2 - 5}
                        fill="#a5b4fc"
                        fontSize="8"
                        fontFamily="monospace"
                        textAnchor="middle"
                      >
                        {link.type}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Circles/Nodes */}
              {nodes.map((node) => {
                const isSelected = selectedNode === node.id;
                return (
                  <g 
                    key={node.id} 
                    className="cursor-pointer"
                    onClick={() => setSelectedNode(node.id === selectedNode ? null : node.id)}
                  >
                    <circle 
                      cx={node.x} 
                      cy={node.y} 
                      r={isSelected ? 16 : 12} 
                      className={`transition-all duration-300 stroke-2 ${getNodeColor(node)}`}
                    />
                    
                    {/* Icons/Indicators */}
                    <text 
                      x={node.x} 
                      y={node.y + 4} 
                      textAnchor="middle" 
                      fill="#94a3b8" 
                      fontSize="9"
                      fontFamily="sans-serif"
                    >
                      {node.type === 'Customer' ? '👤' : node.type === 'Device' ? '📱' : '💳'}
                    </text>

                    {/* Labels */}
                    <text 
                      x={node.x} 
                      y={node.y + 26} 
                      fill={isSelected ? '#c7d2fe' : '#94a3b8'} 
                      fontSize="9" 
                      fontFamily="monospace"
                      textAnchor="middle"
                      fontWeight={isSelected ? 'bold' : 'normal'}
                      className="transition-colors"
                    >
                      {node.label}
                    </text>
                  </g>
                );
              })}

            </svg>
          </div>
        </div>

        {/* Ring Analysis Inspector */}
        <div className="glass-panel p-6 rounded-xl border border-indigo-500/10 space-y-6 lg:col-span-1">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-xs font-mono text-slate-400 uppercase tracking-widest">Network Auditor</h3>
            <h2 className="text-xl font-bold text-slate-100 mt-1 flex items-center gap-1.5">
              <ShieldAlert className="w-5 h-5 text-rose-400" /> Fraud Cluster Alpha
            </h2>
          </div>

          <div className="space-y-4">
            <div className="p-4 bg-rose-950/20 border border-rose-500/20 rounded-lg text-xs font-mono space-y-2">
              <span className="font-bold text-rose-300 uppercase block flex items-center gap-1">
                <Users className="w-4 h-4" /> Coordinated Botnet Ring
              </span>
              <p className="text-slate-300 leading-normal">
                John Doe and Priya Patel share the identical VPN IP address pool (185.220.101.44) and log in using the same hardware device emulator footprint. This matches catalogued patterns for organized bank fraud rings.
              </p>
            </div>

            <div className="space-y-3 bg-slate-950 p-4 rounded-lg border border-slate-800">
              <h4 className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1">
                <Info className="w-4 h-4 text-indigo-400" /> Ring Details
              </h4>
              <div className="space-y-2.5 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-slate-500">Mule Accounts</span>
                  <span className="text-slate-200">2 accounts</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Active Devices</span>
                  <span className="text-slate-200">1 Emulator Farm</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Total Ring Value</span>
                  <span className="text-rose-400 font-bold">$22,200</span>
                </div>
              </div>
            </div>

            <button 
              onClick={() => alert('Coordinated freeze payload transmitted to settlement clearing.')}
              className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono font-bold rounded-lg border border-rose-500/30 transition-all uppercase tracking-wider"
            >
              Freeze Entire Ring Entities
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
