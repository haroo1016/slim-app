
import React, { useState, useEffect } from 'react';
import { Trash2, LineChart } from 'lucide-react';
import { SectionTitle, Pagination } from './SharedComponents';
import { TRANSLATIONS } from '../config';
import { Language } from '../types';

const TEXT_COLOR = '#dddddd';

export const WeightTracker = ({ goalWeight, onShowGraph, lang }: { goalWeight: string, onShowGraph: () => void, lang: Language }) => {
  const [records, setRecords] = useState<{id: number, weight: number, date: string}[]>(() => {
    const saved = localStorage.getItem('slimlog-weight');
    return saved ? JSON.parse(saved) : [];
  });
  const [weightInput, setWeightInput] = useState('');
  const [isBlinking, setIsBlinking] = useState(false);
  const [isInputBlinking, setIsInputBlinking] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 7;
  const t = TRANSLATIONS[lang].weight;
  
  useEffect(() => { 
    localStorage.setItem('slimlog-weight', JSON.stringify(records)); 
  }, [records]);

  // 페이지 진입 시마다 깜빡임 트리거
  useEffect(() => {
    setIsInputBlinking(true);
    const timer = setTimeout(() => setIsInputBlinking(false), 2400); // 0.4초 * 3회 + 여유분
    return () => clearTimeout(timer);
  }, []);

  const addRecord = () => {
    const w = parseFloat(weightInput);
    if (isNaN(w) || w <= 0) return;
    setIsBlinking(true);
    setTimeout(() => {
      const newRecord = { id: Date.now(), weight: w, date: new Date().toLocaleDateString('ko-KR', {month: '2-digit', day: '2-digit'}) };
      setRecords([newRecord, ...records]);
      setWeightInput('');
      setIsBlinking(false);
      setCurrentPage(1);
    }, 400);
  };

  const totalPages = Math.ceil(records.length / ITEMS_PER_PAGE);
  const paginatedRecords = records.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  return (
    <div className="w-full h-full flex flex-col p-6 max-w-lg mx-auto animate-fade-in overflow-hidden">
      <SectionTitle rightElement={
        <button onClick={onShowGraph} className="text-emerald-500 bg-emerald-500/10 p-2 rounded-lg active:scale-90 transition-transform"><LineChart size={20} /></button>
      }>{t.title}</SectionTitle>
      
      <div className="mb-6 flex flex-col items-center bg-white/5 p-5 rounded-2xl border border-white/5 shadow-xl shrink-0">
        <div className={`flex items-baseline gap-2 mb-3 ${isBlinking ? 'animate-pulse' : ''}`}>
          <input 
            type="number" 
            step="0.1" 
            value={weightInput} 
            onChange={(e) => setWeightInput(e.target.value)} 
            placeholder={t.placeholder} 
            className={`w-36 bg-transparent text-5xl font-black text-center focus:outline-none placeholder:text-gray-800 ${isInputBlinking ? 'animate-blink-thrice' : ''}`} 
            style={{ color: TEXT_COLOR }} 
          />
          <span className="text-xl font-bold text-orange-500">kg</span>
        </div>
        <button onClick={addRecord} disabled={!weightInput} className={`w-40 py-2.5 rounded-xl font-black text-xl transition-all ${weightInput ? 'bg-orange-500 text-black shadow-lg active:scale-95' : 'bg-white/5 text-gray-800'}`}>{t.complete}</button>
      </div>
      
      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 px-1 pb-40">
        {paginatedRecords.map(r => {
          const diff = (r.weight - parseFloat(goalWeight)).toFixed(1);
          const isOver = parseFloat(diff) > 0;
          return (
            <div key={r.id} className="glass rounded-xl px-5 py-3 flex items-center justify-between border-white/5 animate-in">
              <div className="flex items-center gap-4">
                <span className="text-sm font-black text-gray-600 uppercase w-20 text-center">{r.date}</span>
                <span className="text-lg font-black text-[#dddddd]">{r.weight}kg</span>
              </div>
              <div className="flex items-center gap-6">
                <span className={`text-base font-black ${isOver ? 'text-orange-500' : 'text-emerald-500'}`}>{isOver ? t.diff_over : t.diff_under}{diff}kg</span>
                <button onClick={() => setRecords(records.filter(rec => rec.id !== r.id))} className="text-gray-800 p-1 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
              </div>
            </div>
          );
        })}
        <Pagination current={currentPage} total={totalPages} onChange={setCurrentPage} />
      </div>
    </div>
  );
};
