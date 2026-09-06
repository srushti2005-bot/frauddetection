import React, { useState, useEffect } from 'react';
import { MapPin, ShieldAlert, TrendingUp, Info, Activity, Globe } from 'lucide-react';
import { api } from '../services/api';
import type { FraudHotspot } from '../types';

export const GeospatialIntelligence: React.FC = () => {
  const [hotspots, setHotspots] = useState<FraudHotspot[]>([]);
  const [selectedHotspot, setSelectedHotspot] = useState<FraudHotspot | null>(null);
  const [densityLayer, setDensityLayer] = useState<'All' | 'HighRisk' | 'Growth'>('All');

  useEffect(() => {
    const fetchHotspots = async () => {
      try {
        const data = await api.getHotspots();
        setHotspots(data);
        if (data.length > 0) {
          setSelectedHotspot(data[0]);
        }
      } catch (err) {
        console.error("Failed to fetch hotspots:", err);
      }
    };
    fetchHotspots();
  }, []);

  const getMapCoordinates = (lat: number, lng: number) => {
    const minLat = 7;
    const maxLat = 36;
    const minLng = 68;
    const maxLng = 98;

    const x = ((lng - minLng) / (maxLng - minLng)) * 400;
    const y = 450 - ((lat - minLat) / (maxLat - minLat)) * 450;
    return { x: x + 20, y: y - 20 };
  };

  const filteredHotspots = hotspots.filter(h => {
    if (densityLayer === 'HighRisk') return h.riskIndex >= 80;
    if (densityLayer === 'Growth') return h.fraudGrowthPercent >= 20;
    return true;
  });

  const getRiskColor = (idx: number) => {
    if (idx >= 85) return 'text-rose-400 fill-rose-500';
    if (idx >= 75) return 'text-orange-400 fill-orange-500';
    return 'text-amber-400 fill-amber-500';
  };

  if (!selectedHotspot) {
    return (
      <div className="flex h-[400px] items-center justify-center text-slate-400 font-mono text-sm">
        <Activity className="w-5 h-5 animate-spin mr-2" /> Loading Geographical Fraud Intelligence...
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      {/* Title Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-100 uppercase">
            Geographical Fraud Intelligence
          </h1>
          <p className="text-sm text-slate-400 font-mono mt-1">
            Analyze regional fraud indexes, growth metrics, and localized threat vectors.
          </p>
        </div>

        {/* Layer Controls */}
        <div className="flex items-center gap-2 bg-slate-900/80 p-1 rounded-lg border border-indigo-500/20">
          <button 
            onClick={() => setDensityLayer('All')}
            className={`px-3 py-1.5 text-xs font-mono rounded ${densityLayer === 'All' ? 'bg-indigo-600 text-white font-bold' : 'bg-slate-800 text-slate-400'}`}
          >
            All Zones
          </button>
          <button 
            onClick={() => setDensityLayer('HighRisk')}
            className={`px-3 py-1.5 text-xs font-mono rounded ${densityLayer === 'HighRisk' ? 'bg-rose-600 text-white font-bold' : 'bg-slate-800 text-slate-400'}`}
          >
            Risk &gt;80
          </button>
          <button 
            onClick={() => setDensityLayer('Growth')}
            className={`px-3 py-1.5 text-xs font-mono rounded ${densityLayer === 'Growth' ? 'bg-amber-600 text-white font-bold' : 'bg-slate-800 text-slate-400'}`}
          >
            High Growth
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Interactive SVG Map */}
        <div className="glass-panel p-6 rounded-xl border border-indigo-500/10 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-indigo-400" /> Operational Radar Heatmap
            </h3>
            <span className="text-[10px] font-mono text-slate-500">CLICK NODES TO DRILL-DOWN</span>
          </div>

          <div className="bg-slate-950/80 rounded-lg border border-slate-800/60 p-4 flex items-center justify-center relative min-h-[450px]">
            {/* Grid overlay for tech look */}
            <div className="absolute inset-0 cyber-grid opacity-30 pointer-events-none" />
            
            {/* SVG India Map Outline Mock */}
            <svg 
              viewBox="0 0 440 460" 
              className="w-full max-w-[420px] h-[440px] text-indigo-950/40 relative z-10"
              fill="currentColor"
              stroke="rgba(99,102,241,0.15)"
              strokeWidth="1.5"
            >
              {/* Approximated path sketch of India border for beautiful representation */}
              <path d="M 170,40 L 220,10 L 260,35 L 290,45 L 305,80 L 290,110 L 320,120 L 340,160 L 320,180 L 360,200 L 375,190 L 360,225 L 320,220 L 290,200 L 280,220 L 295,250 L 270,270 L 245,290 L 220,330 L 205,370 L 200,430 L 192,430 L 175,370 L 155,310 L 150,260 L 125,230 L 132,210 L 105,200 L 90,230 L 75,230 L 70,210 L 90,180 L 115,180 L 120,150 L 130,120 L 160,110 Z" />
              
              {/* Radial sonar rings on selected node */}
              {selectedHotspot && (() => {
                const { x, y } = getMapCoordinates(selectedHotspot.coordinates[0], selectedHotspot.coordinates[1]);
                return (
                  <g>
                    <circle cx={x} cy={y} r="18" fill="none" stroke="rgba(244,63,94,0.15)" strokeWidth="1" className="animate-ping" />
                    <circle cx={x} cy={y} r="8" fill="none" stroke="rgba(244,63,94,0.3)" strokeWidth="2" />
                  </g>
                );
              })()}

              {/* Draw State lines (Mock) */}
              <line x1="160" y1="110" x2="290" y2="110" stroke="rgba(99,102,241,0.08)" />
              <line x1="150" y1="260" x2="280" y2="220" stroke="rgba(99,102,241,0.08)" />
              <line x1="175" y1="370" x2="220" y2="330" stroke="rgba(99,102,241,0.08)" />

              {/* Draw Hotspot Coordinates */}
              {filteredHotspots.map((hotspot) => {
                const { x, y } = getMapCoordinates(hotspot.coordinates[0], hotspot.coordinates[1]);
                const isSelected = selectedHotspot.id === hotspot.id;
                
                return (
                  <g 
                    key={hotspot.id}
                    className="cursor-pointer group"
                    onClick={() => setSelectedHotspot(hotspot)}
                  >
                    {/* Glowing outer aura */}
                    <circle 
                      cx={x} 
                      cy={y} 
                      r={isSelected ? 10 : 6} 
                      className={`transition-all duration-300 ${isSelected ? 'fill-rose-500/40' : 'fill-indigo-500/20 group-hover:fill-indigo-500/40'}`} 
                    />
                    {/* Inner core */}
                    <circle 
                      cx={x} 
                      cy={y} 
                      r={isSelected ? 5 : 3.5} 
                      className={`transition-all duration-300 ${getRiskColor(hotspot.riskIndex)}`} 
                    />
                    
                    {/* City labels */}
                    <text 
                      x={x + 10} 
                      y={y + 4} 
                      fill="#94a3b8" 
                      fontSize="9" 
                      fontFamily="monospace"
                      className="opacity-60 group-hover:opacity-100 font-bold transition-opacity"
                    >
                      {hotspot.city}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Hotspot Sidebar Inspector */}
        <div className="glass-panel p-6 rounded-xl border border-indigo-500/10 space-y-6 lg:col-span-1">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-xs font-mono text-slate-400 uppercase tracking-widest">Zone Details</h3>
            <h2 className="text-xl font-bold text-slate-100 mt-1 flex items-center gap-1.5">
              <MapPin className="w-5 h-5 text-indigo-400" /> {selectedHotspot.city}, {selectedHotspot.state}
            </h2>
          </div>

          <div className="space-y-4">
            {/* Risk Index Dial */}
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-2">
              <div className="flex justify-between text-xs font-mono">
                <span className="text-slate-400">RISK INDEX</span>
                <span className={`font-bold ${selectedHotspot.riskIndex >= 85 ? 'text-rose-400' : 'text-amber-400'}`}>
                  {selectedHotspot.riskIndex}/100
                </span>
              </div>
              <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
                <div 
                  className={`h-full rounded-full ${selectedHotspot.riskIndex >= 85 ? 'bg-rose-500' : 'bg-amber-500'}`}
                  style={{ width: `${selectedHotspot.riskIndex}%` }}
                />
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-center font-mono">
                <span className="text-[10px] text-slate-400 block uppercase">Fraud Cases</span>
                <span className="text-lg font-bold text-slate-200 mt-1 block">
                  {selectedHotspot.fraudCount.toLocaleString()}
                </span>
              </div>
              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-center font-mono">
                <span className="text-[10px] text-slate-400 block uppercase">YoY Growth</span>
                <span className="text-lg font-bold text-rose-400 mt-1 block flex items-center justify-center gap-1">
                  <TrendingUp className="w-4 h-4" /> {selectedHotspot.fraudGrowthPercent}%
                </span>
              </div>
            </div>

            {/* Top Vectors */}
            <div className="bg-slate-950/80 p-4 rounded-lg border border-slate-800 space-y-3">
              <h4 className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-indigo-400" /> Active Vector Focus
              </h4>
              <div className="text-xs font-mono text-slate-200 bg-slate-900 p-2.5 rounded border border-slate-800">
                <span className="text-[10px] text-slate-500 block">TOP FRAUD PATTERN</span>
                <span className="font-bold text-rose-300">{selectedHotspot.topPattern}</span>
              </div>
            </div>

            {/* Audit log note */}
            <div className="p-3 bg-indigo-950/20 border border-indigo-500/20 rounded-lg text-[11px] font-mono text-indigo-300/80 flex items-start gap-2">
              <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <span>State-level KYC verification enforcement is highly recommended in this grid zone.</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
