
import React, { useMemo, useState } from 'react';
import { X, TrendingUp } from 'lucide-react';
import { AdBanner } from './SharedComponents';
import { TRANSLATIONS } from '../config';
import { Language } from '../types';

type FilterMode = '10' | '30' | 'all';

export const WeightGraphView = ({ records, goalWeight, onBack, lang }: { records: any[], goalWeight: string, onBack: () => void, lang: Language }) => {
  const [filterMode, setFilterMode] = useState<FilterMode>('10');
  
  const points = useMemo(() => {
    const sorted = [...records].reverse();
    if (filterMode === '10') return sorted.slice(-10);
    if (filterMode === '30') return sorted.slice(-30);
    return sorted;
  }, [records, filterMode]);

  const goalVal = parseFloat(goalWeight) || 0;
  
  const maxW = useMemo(() => {
    if (points.length === 0) return goalVal + 5;
    return Math.max(...points.map(p => p.weight), goalVal) + 3;
  }, [points, goalVal]);

  const minW = useMemo(() => {
    if (points.length === 0) return Math.max(goalVal - 5, 0);
    return Math.max(Math.min(...points.map(p => p.weight), goalVal) - 3, 0);
  }, [points, goalVal]);

  const range = maxW - minW || 1;
  const width = 300;
  const height = 180; 
  
  const getX = (i: number) => (i / (points.length - 1 || 1)) * width;
  const getY = (w: number) => height - ((w - minW) / range) * height;
  
  const pathData = useMemo(() => {
    if (points.length < 2) return "";
    return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(p.weight)}`).join(' ');
  }, [points, minW, range]);
  
  const goalY = getY(goalVal);

  const isDense = points.length > 15;
  const isVeryDense = points.length > 35 || filterMode === 'all';

  return (
    <div className="fixed inset-0 z-[150] bg-black/98 backdrop-blur-3xl flex flex-col animate-fade-in p-6">
      <header className="relative flex items-center justify-center mb-8 shrink-0">
        <h3 className="text-xl font-black text-gray-700 uppercase tracking-[0.4em] text-center">ANALYTICS</h3>
        <button 
          onClick={onBack} 
          className="absolute right-0 p-2 bg-white/5 rounded-full text-gray-500 active:scale-75 active:rotate-90 transition-all duration-300 hover:text-orange-500"
        >
          <X size={24} />
        </button>
      </header>

      <div className="flex justify-center gap-2 mb-8 shrink-0">
        {[
          { id: '10', label: lang === 'ko' ? '최근 10회' : 'Last 10' },
          { id: '30', label: lang === 'ko' ? '최근 30회' : 'Last 30' },
          { id: 'all', label: lang === 'ko' ? '전체 내역' : 'All Time' },
        ].map((btn) => (
          <button
            key={btn.id}
            onClick={() => setFilterMode(btn.id as FilterMode)}
            className={`px-4 py-2 rounded-full text-[11px] font-black uppercase tracking-tighter transition-all ${
              filterMode === btn.id 
                ? 'bg-orange-500 text-black shadow-lg shadow-orange-500/20 scale-105' 
                : 'bg-white/5 text-gray-600 border border-white/5'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col gap-10 pb-32">
        <div className="glass rounded-[2.5rem] p-8 border-white/5 flex flex-col items-center justify-center relative min-h-[400px] shadow-2xl overflow-hidden">
          {points.length < 2 ? (
            <div className="flex flex-col items-center gap-4 opacity-40 py-10">
              <TrendingUp size={64} className="text-emerald-500" />
              <p className="text-lg font-bold text-gray-600">
                {lang === 'ko' ? '데이터를 더 쌓아주세요!' : 'Need more data to analyze.'}
              </p>
            </div>
          ) : (
            <div className="w-full h-full flex flex-col">
              <div className="flex-1 relative">
                  <svg viewBox={`0 -20 ${width} ${height + 20}`} className="w-full h-full overflow-visible">
                    {!isDense && points.map((_, i) => (
                      <line key={`v-${i}`} x1={getX(i)} y1="0" x2={getX(i)} y2={height} stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                    ))}
                    
                    <g className="animate-goal-in">
                      <line x1="-10" y1={goalY} x2={width + 10} y2={goalY} stroke="#f97316" strokeWidth="1.2" strokeDasharray="4 4" opacity="0.4">
                         <animate attributeName="stroke-dashoffset" from="100" to="0" dur="6s" repeatCount="indefinite" />
                      </line>
                      <text x={width} y={goalY - 8} textAnchor="end" className="fill-orange-500/50 text-[8px] font-black uppercase tracking-widest">
                        GOAL {goalVal}kg
                      </text>
                    </g>
                    
                    <path 
                      key={filterMode} 
                      d={pathData} 
                      fill="none" 
                      stroke="#10b981" 
                      strokeWidth={isVeryDense ? "1.2" : isDense ? "2.2" : "3.5"} 
                      strokeLinecap="round" 
                      strokeLinejoin="round"
                      className="graph-path-main"
                    />
                    
                    {points.map((p, i) => {
                      const isMax = p.weight === Math.max(...points.map(x => x.weight));
                      const isMin = p.weight === Math.min(...points.map(x => x.weight));
                      const isEdge = i === 0 || i === points.length - 1;
                      const shouldShowLabel = !isDense || (isDense && (isMax || isMin || isEdge)) || (points.length < 50 && i % 10 === 0);
                      const shouldShowDot = !isVeryDense;

                      return (
                        <g key={`${filterMode}-${i}`}>
                          {shouldShowDot && (
                            <circle 
                              cx={getX(i)} 
                              cy={getY(p.weight)} 
                              r={isDense ? "3" : "5"} 
                              fill="#10b981" 
                              className="graph-dot"
                              style={{ animationDelay: `${0.3 + (i * (1.5 / points.length))}s` }}
                            />
                          )}
                          {shouldShowLabel && (
                            <text 
                              x={getX(i)} 
                              y={getY(p.weight) - (isDense ? 10 : 15)} 
                              textAnchor="middle" 
                              className={`graph-text fill-white font-black ${isDense ? 'text-[7px] opacity-40' : 'text-[11px]'}`}
                              style={{ animationDelay: `${1.0 + (i * (0.8 / points.length))}s` }}
                            >
                               {p.weight}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </svg>
                  
                  <style>{`
                    .graph-path-main {
                      stroke-dasharray: 4000;
                      stroke-dashoffset: 4000;
                      animation: drawPathAnim 2s cubic-bezier(0.4, 0, 0.2, 1) forwards;
                      animation-delay: 0.1s;
                    }
                    .graph-dot {
                      opacity: 0;
                      transform-box: fill-box;
                      transform-origin: center;
                      animation: popInAnim 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
                    }
                    .graph-text {
                      opacity: 0;
                      animation: fadeInAnim 0.5s ease-out forwards;
                    }
                    @keyframes drawPathAnim { to { stroke-dashoffset: 0; } }
                    @keyframes popInAnim { from { transform: scale(0); opacity: 0; } to { transform: scale(1); opacity: 1; } }
                    @keyframes fadeInAnim { from { opacity: 0; transform: translateY(3px); } to { opacity: 1; transform: translateY(0); } }
                    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
                  `}</style>
              </div>
              
              <div className="flex justify-between mt-12 border-t border-white/5 pt-6 overflow-hidden">
                  {points.map((p, i) => {
                    const shouldShowDate = !isDense || (i % Math.ceil(points.length / 5) === 0) || i === points.length - 1;
                    if (!shouldShowDate) return <div key={i} className="w-0" />;
                    return (
                      <span key={i} className="text-[8px] font-black text-gray-800 uppercase tracking-tighter transform -rotate-45 origin-top-left whitespace-nowrap">
                        {p.date}
                      </span>
                    );
                  })}
              </div>
            </div>
          )}
        </div>

        <AdBanner noMargin={true} />
        
        <div className="pt-10 text-center opacity-10 select-none">
          <p className="text-[9px] font-black text-gray-800 uppercase tracking-[0.6em]">Ultra-Slim Visualization Engine</p>
          <p className="text-[7px] font-bold text-gray-800 mt-1 uppercase">Dynamic Scaling v2.2</p>
        </div>
      </div>
    </div>
  );
};
