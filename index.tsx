
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  Menu, Scale, Utensils, ClipboardList, Sparkles, 
  Download, Upload, Delete, Zap, ShieldAlert
} from 'lucide-react';

import { WeightTracker } from './components/WeightTracker';
import { DietRecord } from './components/DietRecord';
import { ExerciseRecord } from './components/ExerciseRecord';
import { TodoRecord } from './components/TodoRecord';
import { AICoach } from './components/AICoach';
import { Settings } from './components/Settings';
import { PinLockScreen } from './components/PinLockScreen';
import { WeightGraphView } from './components/WeightGraphView';
import { InAppNotification } from './components/SharedComponents';
import { Language, CoachPersonality, TodoEntry } from './types';
import { TRANSLATIONS } from './config';

const App = () => {
  const [activeTab, setActiveTab] = useState<'weight' | 'diet' | 'exercise' | 'todo' | 'ai' | 'settings'>('weight');
  const [showGraph, setShowGraph] = useState(false);
  const [showPolicy, setShowPolicy] = useState(false);
  const [showBackupModal, setShowBackupModal] = useState(false);
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  
  const [activeNotification, setActiveNotification] = useState<string | null>(null);
  const notifiedIdsRef = useRef<Set<number>>(new Set());
  const isHydrated = useRef(false);

  const [lang, setLang] = useState<Language>(() => (localStorage.getItem('slimlog-lang') as Language) || 'ko');
  const [goalWeight, setGoalWeight] = useState(() => localStorage.getItem('slimlog-goal-weight') || '70');
  const [userHeight, setUserHeight] = useState(() => localStorage.getItem('slimlog-user-height') || '175');
  const [coachPersonality, setCoachPersonality] = useState<CoachPersonality>(() => (localStorage.getItem('slimlog-coach-personality') as CoachPersonality) || 'tough');
  
  const [isLockEnabled, setIsLockEnabled] = useState(() => localStorage.getItem('slimlog-lock-enabled') === 'true');
  const [lockPin, setLockPin] = useState(() => localStorage.getItem('slimlog-pin') || '');
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [showPinSetup, setShowPinSetup] = useState(false);
  const [setupStep, setSetupStep] = useState(1);
  const [newPin, setNewPin] = useState('');
  const [pendingPin, setPendingPin] = useState(''); 
  
  const restoreInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    isHydrated.current = true;
    
    // Splash Screen Removal Logic
    const splash = document.getElementById('splash-wrapper');
    if (splash) {
      // 애니메이션을 충분히 보여준 뒤 페이드 아웃 (2.5초 지연)
      setTimeout(() => {
        splash.classList.add('fade-out');
        // 애니메이션 종료 후 DOM에서 제거
        setTimeout(() => splash.remove(), 800);
      }, 2500);
    }
  }, []);

  useEffect(() => { if (isHydrated.current) localStorage.setItem('slimlog-lang', lang); }, [lang]);
  useEffect(() => { if (isHydrated.current && goalWeight) localStorage.setItem('slimlog-goal-weight', goalWeight); }, [goalWeight]);
  useEffect(() => { if (isHydrated.current && userHeight) localStorage.setItem('slimlog-user-height', userHeight); }, [userHeight]);
  useEffect(() => { if (isHydrated.current) localStorage.setItem('slimlog-lock-enabled', isLockEnabled.toString()); }, [isLockEnabled]);
  useEffect(() => { if (isHydrated.current && lockPin) localStorage.setItem('slimlog-pin', lockPin); }, [lockPin]);
  useEffect(() => { if (isHydrated.current) localStorage.setItem('slimlog-coach-personality', coachPersonality); }, [coachPersonality]);

  useEffect(() => {
    const checkTodos = () => {
      const isInAppEnabled = localStorage.getItem('slimlog-inapp-notif-active') !== 'false';
      if (!isInAppEnabled) return;

      const savedTodos = localStorage.getItem('slimlog-todo');
      if (!savedTodos) return;
      
      const todos: TodoEntry[] = JSON.parse(savedTodos);
      const now = new Date();
      const currentH = now.getHours();
      const currentM = now.getMinutes();

      todos.forEach(todo => {
        if (todo.completed) return;
        if (notifiedIdsRef.current.has(todo.id)) return;

        const parts = todo.time.split(' ');
        const timeParts = parts[1].split(':');
        let h = parseInt(timeParts[0]);
        const m = parseInt(timeParts[1]);

        if (parts[0] === '오후' && h !== 12) h += 12;
        if (parts[0] === '오전' && h === 12) h = 0;

        if (h === currentH && m === currentM) {
          setActiveNotification(todo.text);
          notifiedIdsRef.current.add(todo.id);
        }
      });
    };

    const interval = setInterval(checkTodos, 30000);
    return () => clearInterval(interval);
  }, []);

  const weightRecords = useMemo(() => {
    const saved = localStorage.getItem('slimlog-weight');
    return saved ? JSON.parse(saved) : [];
  }, [activeTab, showGraph]);

  const downloadBackup = () => {
    const data = {
      weight: localStorage.getItem('slimlog-weight'),
      diet: localStorage.getItem('slimlog-diet-records'),
      exercise: localStorage.getItem('slimlog-exercise'),
      todo: localStorage.getItem('slimlog-todo'),
      chat: localStorage.getItem('slimlog-chat-history'),
      goalWeight, userHeight, lang, isLockEnabled, lockPin, coachPersonality
    };
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `slimlog_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    setShowBackupModal(false);
  };

  const handleRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.weight) localStorage.setItem('slimlog-weight', data.weight);
        if (data.diet) localStorage.setItem('slimlog-diet-records', data.diet);
        if (data.exercise) localStorage.setItem('slimlog-exercise', data.exercise);
        if (data.todo) localStorage.setItem('slimlog-todo', data.todo);
        if (data.chat) localStorage.setItem('slimlog-chat-history', data.chat);
        if (data.coachPersonality) setCoachPersonality(data.coachPersonality);
        alert(lang === 'ko' ? "데이터 복구가 완료되었습니다!" : "Data restored successfully!");
        window.location.reload();
      } catch (err) {
        alert(lang === 'ko' ? "유효하지 않은 백업 파일입니다." : "Invalid backup file.");
      }
    };
    reader.readAsText(file);
  };

  const handlePinInput = (val: string) => {
    if (val === 'X') {
      if (newPin === '') { setShowPinSetup(false); setSetupStep(1); setPendingPin(''); }
      else { setNewPin(prev => prev.slice(0, -1)); }
      return;
    }
    if (val === 'OK') {
      if (newPin.length === 4) {
        if (setupStep === 1) { setPendingPin(newPin); setNewPin(''); setSetupStep(2); }
        else {
          if (newPin === pendingPin) {
            setLockPin(newPin); setIsLockEnabled(true); setShowPinSetup(false); setSetupStep(1); setNewPin(''); setPendingPin('');
            alert(lang === 'ko' ? "암호가 설정되었습니다." : "PIN has been set.");
          } else {
            alert(lang === 'ko' ? "암호가 일치하지 않습니다. 다시 시도해주세요." : "PIN doesn't match. Try again.");
            setNewPin(''); setSetupStep(1); setPendingPin('');
          }
        }
      }
      return;
    }
    if (newPin.length < 4) { setNewPin(prev => prev + val); }
  };

  if (isLockEnabled && !isUnlocked && lockPin.length === 4) {
    return <PinLockScreen storedPin={lockPin} onUnlock={() => setIsUnlocked(true)} lang={lang} />;
  }

  // 로고 텍스트: "SLIMLoGFIT" (o만 소문자)
  const logoText = "SLIMLoGFIT";

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#010409] text-[#dddddd] font-sans">
      {activeTab !== 'ai' && (
        <header className="relative shrink-0 z-50 w-full h-16 flex items-center justify-between px-8 border-b border-white/5 bg-[#010409]/95 backdrop-blur-md">
          <h1 key={activeTab} className="flex cursor-pointer group scale-110 origin-left tracking-widest" onClick={() => { setActiveTab('weight'); setShowGraph(false); }}>
            {logoText.split('').map((char, i) => (
              <span key={i} className="logo-char font-black text-gray-500 group-hover:text-orange-500 transition-colors" style={{ animationDelay: `${i * 0.08}s` }}>{char}</span>
            ))}
          </h1>
          <button onClick={() => setActiveTab('settings')} className={`p-2 rounded-xl transition-all ${activeTab === 'settings' ? 'bg-orange-500/20 text-orange-500 shadow-lg scale-110' : 'text-gray-600'} active:scale-90`}><Menu size={20} /></button>
        </header>
      )}

      <main className="flex-1 relative overflow-hidden">
        {showGraph && <WeightGraphView records={weightRecords} goalWeight={goalWeight} onBack={() => setShowGraph(false)} lang={lang} />}
        
        {activeTab === 'settings' ? (
          <Settings 
            lang={lang} setLang={setLang}
            userHeight={userHeight} setUserHeight={setUserHeight}
            goalWeight={goalWeight} setGoalWeight={setGoalWeight}
            coachPersonality={coachPersonality} setCoachPersonality={setCoachPersonality}
            isLockEnabled={isLockEnabled} setIsLockEnabled={setIsLockEnabled}
            setShowPinSetup={setShowPinSetup}
            onSave={() => setActiveTab('weight')}
            onDownloadBackup={() => setShowBackupModal(true)}
            onShowRestore={() => setShowRestoreModal(true)}
            onShowPolicy={() => setShowPolicy(true)}
            onCancel={() => setActiveTab('weight')}
          />
        ) : (
          <div className="h-full">
            {activeTab === 'weight' && <WeightTracker goalWeight={goalWeight} onShowGraph={() => setShowGraph(true)} lang={lang} />}
            {activeTab === 'diet' && <DietRecord lang={lang} personality={coachPersonality} />}
            {activeTab === 'exercise' && <ExerciseRecord lang={lang} />}
            {activeTab === 'todo' && <TodoRecord lang={lang} />}
            {activeTab === 'ai' && <AICoach onBack={() => setActiveTab('weight')} lang={lang} personality={coachPersonality} />}
          </div>
        )}

        {activeNotification && (
          <InAppNotification 
            task={activeNotification} 
            personality={coachPersonality} 
            onClose={() => setActiveNotification(null)} 
          />
        )}

        {showPinSetup && (
          <div className="fixed inset-0 z-[150] bg-black/95 flex flex-col items-center justify-center p-8 backdrop-blur-xl animate-fade-in">
            <div className="flex flex-col items-center mb-12">
              <h3 className="text-2xl font-black text-orange-500 uppercase mb-4 tracking-tighter">
                {setupStep === 1 ? TRANSLATIONS[lang].lock.setup : TRANSLATIONS[lang].lock.confirm}
              </h3>
              <div className="flex gap-4">
                {[0, 1, 2, 3].map(i => (
                  <div key={i} className={`w-4 h-4 rounded-full border-2 border-white/20 transition-all duration-300 ${newPin.length > i ? 'bg-orange-500 border-orange-500 scale-125 shadow-[0_0_15px_rgba(249,115,22,0.5)]' : 'bg-transparent'}`} />
                ))}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4 w-full max-w-xs">
              {["1", "2", "3", "4", "5", "6", "7", "8", "9", "X", "0", "OK"].map((val, i) => (
                <button key={i} onClick={() => handlePinInput(val)} className={`h-20 flex items-center justify-center text-xl font-black rounded-2xl transition-all active:scale-90 border border-white/5 ${val === 'X' ? 'bg-red-500/10 text-red-500' : val === 'OK' ? 'bg-emerald-500 text-black' : 'bg-white/5 text-[#dddddd]'}`}>{val === 'X' ? <Delete size={24} /> : val}</button>
              ))}
            </div>
          </div>
        )}

        {showBackupModal && (
          <div className="fixed inset-0 z-[110] bg-black/95 flex items-center justify-center p-6 backdrop-blur-xl">
            <div className="bg-[#0d1117] w-full max-sm rounded-3xl p-8 border border-white/10 shadow-2xl animate-in-zoom">
              <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center text-emerald-500 mb-6 mx-auto"><Download size={32} /></div>
              <h3 className="text-xl font-black text-[#dddddd] text-center mb-2 uppercase tracking-tighter">{TRANSLATIONS[lang].settings.backup}</h3>
              <div className="bg-white/5 p-4 rounded-2xl mb-8 space-y-3">
                <p className="text-[13px] font-bold text-gray-400 leading-relaxed text-center">
                  {lang === 'ko' ? "모든 기록을 JSON 파일로 내려받습니다." : "Download all records as a JSON file."}
                </p>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setShowBackupModal(false)} className="flex-1 bg-white/5 py-4 rounded-xl font-black text-gray-400 active:scale-95 transition-all">취소</button>
                <button onClick={downloadBackup} className="flex-1 bg-emerald-500 py-4 rounded-xl font-black text-black active:scale-95 transition-all shadow-lg shadow-emerald-500/20">내보내기</button>
              </div>
            </div>
          </div>
        )}

        {showRestoreModal && (
          <div className="fixed inset-0 z-[110] bg-black/95 flex items-center justify-center p-6 backdrop-blur-xl">
            <div className="bg-[#0d1117] w-full max-sm rounded-3xl p-8 border border-white/10 shadow-2xl animate-in-zoom">
              <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-500 mb-6 mx-auto"><Upload size={32} /></div>
              <h3 className="text-xl font-black text-[#dddddd] text-center mb-2 uppercase tracking-tighter">{TRANSLATIONS[lang].settings.restore}</h3>
              <div className="bg-white/5 p-4 rounded-2xl mb-8 space-y-3">
                <p className="text-[13px] font-bold text-gray-400 leading-relaxed text-center">{lang === 'ko' ? "복구 시 현재 모든 데이터가 덮어씌워집니다." : "Restoring will overwrite current data."}</p>
              </div>
              <input type="file" ref={restoreInputRef} onChange={handleRestoreFile} accept=".json" className="hidden" />
              <div className="flex flex-col gap-3">
                <button onClick={() => restoreInputRef.current?.click()} className="w-full bg-blue-500 py-4 rounded-xl font-black text-white active:scale-95 transition-all flex items-center justify-center gap-2"><Zap size={18} /> 파일 선택</button>
                <button onClick={() => setShowRestoreModal(false)} className="w-full bg-white/5 py-3.5 rounded-xl font-black text-gray-500">닫기</button>
              </div>
            </div>
          </div>
        )}

        {showPolicy && (
          <div className="fixed inset-0 z-[300] bg-black flex flex-col p-8 overflow-y-auto custom-scrollbar animate-fade-in">
            <div className="max-w-md mx-auto w-full pt-10 pb-20">
              <div className="w-16 h-16 bg-orange-500/10 rounded-3xl flex items-center justify-center text-orange-500 mb-8 mx-auto"><ShieldAlert size={36} /></div>
              <h2 className="text-2xl font-black text-orange-500 uppercase tracking-tighter mb-10 text-center">{TRANSLATIONS[lang].policy.title}</h2>
              <div className="space-y-12">
                {TRANSLATIONS[lang].policy.sections.map((sec, i) => (
                  <div key={i} className="animate-in" style={{ animationDelay: `${i * 0.1}s` }}>
                    <h3 className="text-lg font-black text-[#dddddd] mb-3 flex items-center gap-2">
                       <span className="w-1.5 h-1.5 bg-orange-500 rounded-full"></span>
                       {sec.h}
                    </h3>
                    <p className="text-sm font-bold text-gray-500 leading-relaxed whitespace-pre-wrap">{sec.p}</p>
                  </div>
                ))}
              </div>
              <button onClick={() => setShowPolicy(false)} className="w-full mt-20 bg-[#161b22] py-5 rounded-2xl font-black text-white active:scale-95 transition-all border border-white/5">{TRANSLATIONS[lang].policy.close}</button>
            </div>
          </div>
        )}
      </main>

      {activeTab !== 'ai' && (
        <nav className="fixed bottom-0 left-0 right-0 h-20 glass border-t border-white/10 z-40 flex items-center justify-around px-4 pb-4 shadow-[0_-20px_60px_rgba(0,0,0,0.8)]">
          {[
            { id: 'weight', label: TRANSLATIONS[lang].tabs.weight, icon: Scale },
            { id: 'diet', label: TRANSLATIONS[lang].tabs.diet, icon: Utensils },
            { id: 'exercise', label: TRANSLATIONS[lang].tabs.exercise, icon: Zap },
            { id: 'todo', label: TRANSLATIONS[lang].tabs.todo, icon: ClipboardList },
            { id: 'ai', label: TRANSLATIONS[lang].tabs.ai, icon: Sparkles },
          ].map(item => (
            <button key={item.id} onClick={() => { setActiveTab(item.id as any); setShowGraph(false); }} className="relative flex flex-col items-center justify-center w-full transition-all">
              <div className={`transition-all duration-300 ${activeTab === item.id ? 'scale-110 -translate-y-1 opacity-100' : 'scale-100 opacity-60'}`}>
                <item.icon size={26} className={activeTab === item.id ? 'text-orange-500' : 'text-gray-400'} strokeWidth={activeTab === item.id ? 3 : 2} />
              </div>
              <span className={`text-[12px] font-black mt-2 transition-all tracking-tighter ${activeTab === item.id ? 'text-[#dddddd] opacity-100' : 'text-gray-400 opacity-100'}`}>{item.label}</span>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);
