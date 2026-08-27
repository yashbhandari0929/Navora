import { Activity, Brain, Clock, Ship, TrendingDown, Anchor } from 'lucide-react';
import { useState, useEffect } from 'react';

export const AIRecommendationCard = () => {
  const [isScanning, setIsScanning] = useState(true);

  useEffect(() => {
    // Simulate AI analysis delay
    const timer = setTimeout(() => setIsScanning(false), 2500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative overflow-hidden rounded-xl bg-slate-900/90 backdrop-blur-md border border-cyan-500/30 p-6 shadow-[0_0_15px_rgba(6,182,212,0.15)] h-full flex flex-col group">
      {/* Animated glowing border/background effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-blue-600/10 z-0 pointer-events-none" />
      
      {/* Scanning beam animation */}
      {isScanning && (
        <div className="absolute left-0 right-0 h-1 bg-cyan-400/50 blur-[2px] animate-[scan_2s_ease-in-out_infinite] z-0" 
             style={{ top: 0, animation: 'scan 2s ease-in-out infinite alternate' }} 
        />
      )}

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-full bg-cyan-950 border border-cyan-500/50">
              <Brain className={`h-5 w-5 text-cyan-400 ${isScanning ? 'animate-pulse' : ''}`} />
              <div className="absolute inset-0 rounded-full border border-cyan-400/30 animate-ping" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">AI Insight</h3>
              <p className="text-xs text-cyan-400/80">Freight Intelligence (Placeholder)</p>
            </div>
          </div>
          {!isScanning && (
            <div className="flex items-center gap-2 bg-cyan-950/50 px-2 py-1 rounded-full border border-cyan-500/20">
              <Activity className="h-3 w-3 text-cyan-400" />
              <span className="text-xs font-semibold text-cyan-300">92% Confidence</span>
            </div>
          )}
        </div>

        {isScanning ? (
          <div className="space-y-4 py-4">
            <div className="flex items-center gap-3 text-cyan-200/60 animate-pulse text-sm">
              <div className="h-4 w-4 rounded-full border-2 border-cyan-500/50 border-t-cyan-400 animate-spin" />
              Analyzing historical freight trends...
            </div>
            <div className="h-12 bg-slate-800/50 rounded-lg animate-pulse" />
            <div className="h-12 bg-slate-800/50 rounded-lg animate-pulse" />
            <div className="h-12 bg-slate-800/50 rounded-lg animate-pulse" />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-3 hover:bg-slate-800/60 transition-colors">
                <div className="flex items-center gap-2 text-slate-400 mb-1">
                  <Ship className="h-4 w-4 text-cyan-500" />
                  <span className="text-xs font-medium">Vessel Class</span>
                </div>
                <div className="text-sm font-semibold text-white">Panamax (70k DWT)</div>
              </div>
              
              <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-3 hover:bg-slate-800/60 transition-colors">
                <div className="flex items-center gap-2 text-slate-400 mb-1">
                  <TrendingDown className="h-4 w-4 text-emerald-400" />
                  <span className="text-xs font-medium">Est. Freight Rate</span>
                </div>
                <div className="text-sm font-semibold text-white">$14.50 / MT</div>
              </div>
              
              <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-3 hover:bg-slate-800/60 transition-colors">
                <div className="flex items-center gap-2 text-slate-400 mb-1">
                  <Clock className="h-4 w-4 text-amber-400" />
                  <span className="text-xs font-medium">Transit Days</span>
                </div>
                <div className="text-sm font-semibold text-white">18 - 21 Days</div>
              </div>

              <div className="bg-slate-800/40 border border-slate-700/50 rounded-lg p-3 hover:bg-slate-800/60 transition-colors">
                <div className="flex items-center gap-2 text-slate-400 mb-1">
                  <Anchor className="h-4 w-4 text-blue-400" />
                  <span className="text-xs font-medium">Strategy</span>
                </div>
                <div className="text-sm font-semibold text-white">SPOT Market</div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-slate-700/50">
              <p className="text-xs text-slate-400 leading-relaxed">
                <strong className="text-cyan-300">Recommendation:</strong> Wait 48 hours before publishing RFQ. Models predict a minor correction in Panamax rates in the Indian Ocean basin due to incoming ballast tonnage.
              </p>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes scan {
          0% { transform: translateY(0); }
          100% { transform: translateY(200px); }
        }
      `}</style>
    </div>
  );
};
