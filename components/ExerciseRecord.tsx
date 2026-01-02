
import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Trash2, Zap, Timer, Move, Bike, Dumbbell, Waves, Flower2, Footprints, Activity, Trophy, Mountain, Music, Swords, Users, Wind, MonitorPlay, Ghost, HeartPulse } from 'lucide-react';
import { SectionTitle, Pagination } from './SharedComponents';
import { TRANSLATIONS } from '../config';
import { Language, ExerciseEntry } from '../types';

const TEXT_COLOR = '#dddddd';

const EXERCISE_LIST = [
  { name: '걷기', en: 'Walking', icon: Footprints, met: 3.5, unit: 'km' },
  { name: '달리기', en: 'Running', icon: Activity, met: 8.0, unit: 'km' },
  { name: '사이클', en: 'Cycling', icon: Bike, met: 7.5, unit: 'km' },
  { name: '수영', en: 'Swimming', icon: Waves, met: 8.0, unit: 'min' },
  { name: '요가', en: 'Yoga', icon: Flower2, met: 2.5, unit: 'min' },
  { name: '필라테스', en: 'Pilates', icon: HeartPulse, met: 3.0, unit: 'min' },
  { name: '웨이트', en: 'Weight', icon: Dumbbell, met: 5.0, unit: 'min' },
  { name: '플랭크', en: 'Plank', icon: Timer, met: 3.0, unit: 'min' },
  { name: '스쿼트', en: 'Squat', icon: Zap, met: 5.0, unit: 'min' },
  { name: '줄넘기', en: 'Rope Jump', icon: Trophy, met: 10.0, unit: 'min' },
  { name: '등산', en: 'Hiking', icon: Mountain, met: 6.0, unit: 'min' },
  { name: '계단', en: 'Stairs', icon: Move, met: 8.0, unit: 'min' },
  { name: '댄스', en: 'Dance', icon: Music, met: 4.5, unit: 'min' },
  { name: '축구', en: 'Soccer', icon: Swords, met: 7.0, unit: 'min' },
  { name: '농구', en: 'Basketball', icon: Users, met: 6.5, unit: 'min' },
  { name: '테니스', en: 'Tennis', icon: Swords, met: 7.0, unit: 'min' },
  { name: '배드민턴', en: 'Badminton', icon: Wind, met: 4.5, unit: 'min' },
  { name: '스트레칭', en: 'Stretch', icon: Flower2, met: 2.0, unit: 'min' },
  { name: '홈트', en: 'Home Gym', icon: MonitorPlay, met: 4.0, unit: 'min' },
  { name: '격투기', en: 'Martial Arts', icon: Ghost, met: 8.0, unit: 'min' }
];

export const ExerciseRecord = ({ lang }: { lang: Language }) => {
  const [entries, setEntries] = useState<ExerciseEntry[]>(() => {
    const saved = localStorage.getItem('slimlog-exercise');
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedEx, setSelectedEx] = useState(EXERCISE_LIST[0]);
  const [valInput, setValInput] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 7;
  const t = TRANSLATIONS[lang].exercise;

  const weight = useMemo(() => {
    const saved = localStorage.getItem('slimlog-weight');
    if (saved) {
      const records = JSON.parse(saved);
      if (records.length > 0) return records[0].weight;
    }
    return 70;
  }, []);

  useEffect(() => { localStorage.setItem('slimlog-exercise', JSON.stringify(entries)); }, [entries]);

  const addEntry = () => {
    const v = parseFloat(valInput);
    if (isNaN(v) || v <= 0) return;
    let cal = selectedEx.unit === 'min' ? Math.round(selectedEx.met * weight * (v / 60)) : Math.round(v * weight * (selectedEx.name === '달리기' ? 1.0 : 0.5));
    const newEntry: ExerciseEntry = {
      id: Date.now(), name: lang === 'ko' ? selectedEx.name : selectedEx.en, value: v, unit: selectedEx.unit as any, calories: cal, date: new Date().toLocaleDateString('ko-KR', { month: '2-digit', day: '2-digit' }), iconName: selectedEx.name
    };
    setEntries([newEntry, ...entries]);
    setValInput('');
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(entries.length / ITEMS_PER_PAGE);
  const paginatedEntries = entries.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  return (
    <div className="w-full h-full flex flex-col p-6 max-w-lg mx-auto animate-fade-in overflow-hidden">
      <SectionTitle>{t.title}</SectionTitle>
      <div className="bg-white/5 border border-white/5 rounded-2xl p-3 mb-2 shrink-0">
        <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-1.5 px-1">{t.select}</p>
        <div className="grid grid-cols-4 gap-2 max-h-[120px] overflow-y-auto custom-scrollbar pr-1">
          {EXERCISE_LIST.map((ex) => {
            const Icon = ex.icon;
            const isSelected = selectedEx.name === ex.name;
            return (
              <button key={ex.name} onClick={() => setSelectedEx(ex)} className={`flex flex-col items-center justify-center py-2.5 rounded-xl transition-all border ${isSelected ? 'bg-orange-500 border-orange-500 scale-105 shadow-md' : 'bg-white/5 border-transparent text-gray-500 hover:bg-white/10'}`}>
                <Icon size={20} className={isSelected ? 'text-black' : 'text-gray-400'} /><span className={`text-[10px] font-black mt-1 ${isSelected ? 'text-black' : 'text-gray-600'}`}>{lang === 'ko' ? ex.name : ex.en}</span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex items-center gap-2 mb-4 shrink-0 h-12 w-full">
        <div className="flex-1 flex items-center bg-white/5 border border-white/10 rounded-xl h-full px-3 shadow-inner overflow-hidden max-w-[280px]">
          <div className="shrink-0 flex items-center justify-center bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20 mr-2"><span className="text-[11px] font-black text-emerald-500 uppercase tracking-tighter whitespace-nowrap">{selectedEx.unit === 'min' ? t.unit_min : t.unit_km}</span></div>
          <input type="number" value={valInput} onChange={(e) => setValInput(e.target.value)} placeholder="0" className="flex-1 bg-transparent text-2xl font-black focus:outline-none placeholder:text-gray-800 min-w-0" style={{ color: TEXT_COLOR }} />
        </div>
        <button onClick={addEntry} disabled={!valInput} className={`shrink-0 h-12 w-12 rounded-xl flex items-center justify-center transition-all ${valInput ? 'bg-orange-500 text-black shadow-lg active:scale-90' : 'bg-white/5 text-gray-800'}`}><Plus size={24} strokeWidth={3} /></button>
      </div>
      {/* pb-32 추가: 리스트 끝 페이지네이션 보호 */}
      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 px-1 pb-32">
        {paginatedEntries.map(e => {
          const Icon = EXERCISE_LIST.find(l => l.name === e.iconName)?.icon || Activity;
          return (
            <div key={e.id} className="glass rounded-xl px-4 py-3 flex items-center justify-between border-white/5 animate-in">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/5 flex items-center justify-center text-emerald-500 border border-emerald-500/10 shrink-0"><Icon size={18} /></div>
                <div className="flex items-center gap-2.5 overflow-hidden whitespace-nowrap"><span className="text-[11px] font-black text-gray-600 uppercase tracking-tighter shrink-0">{e.date}</span><span className="text-[16px] font-black text-[#eeeeee] truncate">{e.name}</span><span className="text-[13px] font-bold text-gray-500 shrink-0">{e.value}{e.unit === 'min' ? t.unit_min : t.unit_km}</span></div>
              </div>
              <div className="flex items-center gap-3 shrink-0 ml-2"><span className="text-base font-black text-orange-500">-{e.calories}kcal</span><button onClick={() => setEntries(entries.filter(ent => ent.id !== e.id))} className="text-gray-800 p-1 hover:text-red-500 transition-colors"><Trash2 size={16} /></button></div>
            </div>
          );
        })}
        <Pagination current={currentPage} total={totalPages} onChange={setCurrentPage} />
      </div>
    </div>
  );
};
