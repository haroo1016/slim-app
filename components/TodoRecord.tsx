
import React, { useState, useEffect, useRef } from 'react';
import { Plus, X, Clock, CheckCircle2, Trash2, Bell } from 'lucide-react';
import { SectionTitle, Pagination } from './SharedComponents';
import { TRANSLATIONS } from '../config';
import { Language, TodoEntry } from '../types';

const TEXT_COLOR = '#dddddd';

export const TodoRecord = ({ lang }: { lang: Language }) => {
  const [todos, setTodos] = useState<TodoEntry[]>(() => {
    const saved = localStorage.getItem('slimlog-todo');
    const lastReset = localStorage.getItem('slimlog-last-todo-reset');
    const now = new Date();
    const today5AM = new Date();
    today5AM.setHours(5, 0, 0, 0);
    if (lastReset) {
      const lastDate = new Date(parseInt(lastReset));
      if (now.getTime() > today5AM.getTime() && lastDate.getTime() < today5AM.getTime()) return [];
    }
    return saved ? JSON.parse(saved) : [];
  });
  
  const [input, setInput] = useState('');
  const [timeInputPeriod, setTimeInputPeriod] = useState<'오전' | '오후'>('오전');
  const [timeInputTime, setTimeInputTime] = useState('09:00');
  const [tempPeriod, setTempPeriod] = useState<'오전' | '오후'>('오전');
  const [tempHour, setTempHour] = useState('09');
  const [tempMinute, setTempMinute] = useState('00');
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const lastNotifiedRef = useRef<Record<number, boolean>>({});
  
  const ITEMS_PER_PAGE = 7;
  const t = TRANSLATIONS[lang].todo;
  const ts = TRANSLATIONS[lang].settings;

  const RECOMMENDED = lang === 'ko' ? ["공복 물 한 잔", "스쿼트 100개", "유산소 30분", "비타민 챙기기", "만보 걷기", "물 2L 마시기", "야식 금지", "플랭크 2분", "계단 오르기", "스트레칭"] : ["Glass of Water", "100 Squats", "30min Cardio", "Take Vitamins", "10k Steps", "2L Water", "No Late Snack", "2min Plank", "Climb Stairs", "Stretching"];

  useEffect(() => { 
    localStorage.setItem('slimlog-todo', JSON.stringify(todos));
    localStorage.setItem('slimlog-last-todo-reset', Date.now().toString());
  }, [todos]);

  useEffect(() => {
    const checkNotifications = () => {
      if (Notification.permission !== 'granted') return;
      const now = new Date();
      const currentH = now.getHours();
      const currentM = now.getMinutes();

      todos.forEach(todo => {
        if (todo.completed) return;
        if (lastNotifiedRef.current[todo.id]) return;

        const parts = todo.time.split(' ');
        const timeParts = parts[1].split(':');
        let h = parseInt(timeParts[0]);
        const m = parseInt(timeParts[1]);

        if (parts[0] === '오후' && h !== 12) h += 12;
        if (parts[0] === '오전' && h === 12) h = 0;

        if (h === currentH && m === currentM) {
          new Notification(ts.notify_msg(todo.text));
          lastNotifiedRef.current[todo.id] = true;
        }
      });
    };

    const interval = setInterval(checkNotifications, 10000);
    return () => clearInterval(interval);
  }, [todos, ts]);

  const addTodo = (textStr?: string) => {
    const finalTxt = textStr || input;
    if (!finalTxt.trim()) return;
    const finalTime = `${timeInputPeriod} ${timeInputTime}`;
    setTodos([{ id: Date.now(), text: finalTxt, completed: false, time: finalTime }, ...todos]);
    if (!textStr) setInput('');
    setShowDropdown(false);
    setCurrentPage(1);
  };

  const handleTimeConfirm = () => {
    setTimeInputPeriod(tempPeriod);
    setTimeInputTime(`${tempHour}:${tempMinute}`);
    setShowTimePicker(false);
  };

  const formatTimeDisplay = (timeStr: string) => {
    if (!timeStr) return "";
    const parts = timeStr.split(' ');
    if (parts.length < 2) return timeStr;
    const period = parts[0] === '오전' ? t.am : t.pm;
    return `${period} ${parts[1]}`;
  };

  const totalPages = Math.ceil(todos.length / ITEMS_PER_PAGE);
  const paginatedTodos = todos.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  return (
    <div className="w-full h-full flex flex-col p-6 max-w-lg mx-auto animate-fade-in relative overflow-hidden">
      <SectionTitle>{t.title}</SectionTitle>

      <div className="mb-4 bg-white/5 border border-white/10 rounded-[2rem] shadow-2xl flex flex-col shrink-0 relative z-50">
        <button onClick={() => setShowTimePicker(true)} className="flex items-center justify-between px-8 h-14 border-b border-white/5 hover:bg-white/10 transition-colors group rounded-t-[2rem]">
          <div className="flex items-center gap-2"><Clock size={16} className="text-emerald-500" /><span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{t.time}</span></div>
          <span className="text-xl font-black text-emerald-500 tracking-tighter">{timeInputPeriod === '오전' ? t.am : t.pm} {timeInputTime}</span>
        </button>
        <div className="relative flex h-16 w-full flex-nowrap overflow-hidden rounded-b-[2rem]">
          <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addTodo()} onFocus={() => setShowDropdown(true)} placeholder={t.placeholder} className="flex-1 min-w-0 bg-transparent px-8 focus:outline-none font-bold text-lg placeholder:text-gray-800" style={{ color: TEXT_COLOR }} />
          <button onClick={() => addTodo()} className="w-20 bg-orange-500 shrink-0 flex items-center justify-center active:scale-95 text-black transition-transform"><Plus size={28} strokeWidth={3} /></button>
        </div>
        {showDropdown && (
          <>
            <div className="fixed inset-0 z-[-1]" onClick={() => setShowDropdown(false)}></div>
            <div className="absolute top-full left-0 right-0 z-[60] mt-2 bg-[#161b22] border-2 border-white/10 rounded-3xl overflow-hidden shadow-2xl animate-in-zoom origin-top mx-1">
              <div className="max-h-[250px] overflow-y-auto custom-scrollbar p-2 space-y-1">
                {RECOMMENDED.map((txt, i) => (
                  <button key={i} onClick={() => addTodo(txt)} className="w-full text-left px-5 py-4 text-base font-black text-gray-500 hover:bg-orange-500/10 hover:text-orange-500 rounded-xl transition-all flex items-center justify-between group">
                    <span>{txt}</span><Plus size={16} className="opacity-0 group-hover:opacity-100 text-orange-500" />
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 px-1 pb-32">
        {paginatedTodos.map(todo => (
          <div key={todo.id} className={`glass rounded-xl px-5 py-3 flex items-center gap-4 border-white/5 transition-all animate-in ${todo.completed ? 'opacity-30 grayscale' : ''}`}>
            <button onClick={() => setTodos(todos.map(tt => tt.id === todo.id ? { ...tt, completed: !tt.completed } : tt))} className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center transition-all ${todo.completed ? 'bg-emerald-500 border-emerald-500 shadow-md' : 'border-gray-700'}`}>{todo.completed && <CheckCircle2 size={18} className="text-black" />}</button>
            <div className="flex-1 min-w-0"><p className={`text-lg font-black leading-tight ${todo.completed ? 'line-through text-gray-500' : ''}`} style={!todo.completed ? { color: TEXT_COLOR } : {}}>{todo.text}</p></div>
            <div className="flex items-center gap-4">
              <span className="text-[10px] font-black text-emerald-500 uppercase w-24 text-center flex items-center justify-center gap-1">
                <Bell size={8} /> {formatTimeDisplay(todo.time)}
              </span>
              <button onClick={() => setTodos(todos.filter(tt => tt.id !== todo.id))} className="text-gray-800 p-1 hover:text-red-500 transition-all"><Trash2 size={16} /></button>
            </div>
          </div>
        ))}
        <Pagination current={currentPage} total={totalPages} onChange={setCurrentPage} />
      </div>
      
      {showTimePicker && (
        <div className="fixed inset-0 z-[220] bg-black/90 flex items-center justify-center p-6 backdrop-blur-xl">
           <div className="bg-[#0d1117] w-full max-w-sm rounded-3xl p-6 border border-white/10 shadow-2xl animate-in-zoom">
              <div className="flex justify-between items-center mb-6"><h3 className="text-xl font-black text-orange-500 uppercase">{t.set_time}</h3><button onClick={() => setShowTimePicker(false)} className="text-gray-500 p-2"><X size={28} /></button></div>
              <div className="flex gap-3 mb-6">{(['오전', '오후'] as const).map(p => (<button key={p} onClick={() => setTempPeriod(p)} className={`flex-1 py-4 rounded-xl font-black text-xl transition-all ${tempPeriod === p ? 'bg-orange-500 text-black shadow-lg scale-105' : 'bg-white/5 text-gray-600'}`}>{p === '오전' ? t.am : t.pm}</button>))}</div>
              <div className="flex gap-6 h-72">
                <div className="flex-1 flex flex-col gap-1.5 overflow-y-auto custom-scrollbar pr-1 border-r border-white/5">{Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0')).map(h => (<button key={h} onClick={() => setTempHour(h)} className={`py-3 rounded-xl font-black text-lg transition-all ${tempHour === h ? 'bg-emerald-500 text-black shadow-md scale-105' : 'bg-white/5 text-gray-600'}`}>{h}</button>))}</div>
                <div className="flex-1 flex flex-col gap-1.5 overflow-y-auto custom-scrollbar pl-1">{["00", "05", "10", "15", "20", "25", "30", "35", "40", "45", "50", "55"].map(m => (<button key={m} onClick={() => setTempMinute(m)} className={`py-3 rounded-xl font-black text-lg transition-all ${tempMinute === m ? 'bg-emerald-500 text-black shadow-md scale-105' : 'bg-white/5 text-gray-600'}`}>{m}</button>))}</div>
              </div>
              <button onClick={handleTimeConfirm} className="w-full mt-6 bg-orange-500 py-4 rounded-2xl font-black text-xl text-black shadow-xl active:scale-95 transition-transform">{t.confirm}</button>
           </div>
        </div>
      )}
    </div>
  );
};
