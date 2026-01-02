
import React, { useState } from 'react';
import { Globe, Lock, Download, Upload, ChevronRight, ShieldCheck, Heart, Zap, Binary, Bell, MessageCircle, ShieldAlert } from 'lucide-react';
import { SectionTitle, BigAdBanner } from './SharedComponents';
import { TRANSLATIONS } from '../config';
import { Language, CoachPersonality } from '../types';

export const Settings = ({ 
  lang, setLang, userHeight, setUserHeight, goalWeight, setGoalWeight, 
  coachPersonality, setCoachPersonality,
  isLockEnabled, setIsLockEnabled, setShowPinSetup, onSave, 
  onDownloadBackup, onShowRestore, onShowPolicy, onCancel 
}: any) => {
  const t = TRANSLATIONS[lang].settings;
  const tc = TRANSLATIONS[lang].coach;

  const [isInAppNotifActive, setIsInAppNotifActive] = useState(() => localStorage.getItem('slimlog-inapp-notif-active') !== 'false');

  const toggleInAppNotif = () => {
    const newVal = !isInAppNotifActive;
    setIsInAppNotifActive(newVal);
    localStorage.setItem('slimlog-inapp-notif-active', newVal.toString());
  };

  const requestNotificationPermission = async () => {
    if (!("Notification" in window)) {
      alert(lang === 'ko' ? "이 브라우저는 알림을 지원하지 않습니다." : "This browser does not support notifications.");
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      alert(lang === 'ko' ? "알림 권한이 허용되었습니다!" : "Notification permission granted!");
    } else {
      alert(lang === 'ko' ? "알림 권한이 거부되었습니다. 설정에서 변경해주세요." : "Notification permission denied.");
    }
  };

  const personalities: { id: CoachPersonality, icon: any, color: string }[] = [
    { id: 'tough', icon: Zap, color: 'text-orange-500' },
    { id: 'angel', icon: Heart, color: 'text-emerald-500' },
    { id: 'analytic', icon: Binary, color: 'text-blue-500' }
  ];

  return (
    <div className="w-full h-full p-6 pt-0 overflow-y-auto custom-scrollbar animate-in flex flex-col">
      <div className="mt-6 shrink-0">
        <SectionTitle>{t.title}</SectionTitle>
      </div>
      <div className="space-y-4 max-w-sm mx-auto w-full pb-32 flex-1">
        
        {/* 1. 신체 정보 */}
        <div className="glass p-5 rounded-3xl border-white/10 shadow-2xl mb-4">
          <div className="flex gap-4">
            <div className="flex-1 flex flex-col items-center">
              <label className="text-[13px] font-black text-orange-500 uppercase mb-3 tracking-tight w-full text-center">
                {t.height} <span className="text-[10px] opacity-60 font-bold">(cm)</span>
              </label>
              <input 
                type="number" 
                placeholder={userHeight}
                onChange={(e) => { if (e.target.value) setUserHeight(e.target.value); }} 
                className="w-full bg-white/5 border border-white/10 p-3 rounded-2xl text-2xl font-black text-center outline-none focus:border-emerald-500 transition-all text-[#dddddd] placeholder:text-gray-800" 
              />
            </div>
            <div className="flex-1 flex flex-col items-center">
              <label className="text-[13px] font-black text-orange-500 uppercase mb-3 tracking-tight w-full text-center truncate">
                {t.goal} <span className="text-[10px] opacity-60 font-bold">(kg)</span>
              </label>
              <input 
                type="number" 
                placeholder={goalWeight}
                onChange={(e) => { if (e.target.value) setGoalWeight(e.target.value); }} 
                className="w-full bg-white/5 border border-white/10 p-3 rounded-2xl text-2xl font-black text-center outline-none focus:border-emerald-500 transition-all text-[#dddddd] placeholder:text-gray-800" 
              />
            </div>
          </div>
        </div>

        {/* 2. 언어 설정 */}
        <div className="glass p-5 rounded-3xl border-white/10 shadow-xl space-y-4">
           <div className="flex items-center gap-3 mb-1">
              <Globe size={18} className="text-emerald-500" />
              <span className="text-[14px] font-black text-emerald-500 uppercase tracking-widest">{t.language}</span>
           </div>
           <div className="flex gap-2">
              {(['ko', 'en'] as Language[]).map(l => (
                <button key={l} onClick={() => setLang(l)} className={`flex-1 py-4 rounded-xl font-black transition-all ${lang === l ? 'bg-emerald-500 text-black shadow-lg' : 'bg-white/5 text-gray-500'}`}>
                  {l === 'ko' ? '한국어' : 'English'}
                </button>
              ))}
           </div>
        </div>

        {/* 3. 배너 광고 */}
        <BigAdBanner />

        {/* 4. 코치 성격 설정 */}
        <div className="glass p-5 rounded-3xl border-white/10 shadow-xl space-y-5">
           <div className="flex items-center gap-3 mb-1">
              <MessageCircle size={18} className="text-orange-500" />
              <span className="text-[14px] font-black text-orange-500 uppercase tracking-widest">{t.coach_style}</span>
           </div>
           <div className="grid grid-cols-3 gap-3">
              {personalities.map(p => (
                <button key={p.id} onClick={() => setCoachPersonality(p.id)} className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all ${coachPersonality === p.id ? 'bg-white/10 border-orange-500/50 scale-105' : 'bg-white/5 border-transparent opacity-40'}`}>
                   <p.icon size={24} className={p.color + " mb-2"} />
                   <span className="text-[12px] font-black text-[#dddddd]">{tc.personalities[p.id].name}</span>
                </button>
              ))}
           </div>
           <p className="text-[12px] font-bold text-gray-500 text-center leading-relaxed px-4">{tc.personalities[coachPersonality].desc}</p>
        </div>

        {/* 5. 알림 설정 */}
        <div className="glass p-5 rounded-3xl border-white/10 shadow-xl space-y-5">
           <div className="flex items-center gap-3 mb-1">
              <Bell size={18} className="text-emerald-500" />
              <span className="text-[14px] font-black text-emerald-500 uppercase tracking-widest">{t.notify_title}</span>
           </div>
           <button 
             onClick={requestNotificationPermission}
             className="w-full flex items-center justify-between px-6 py-5 bg-white/5 rounded-2xl font-black text-base text-[#dddddd] border border-white/5 active:scale-95 transition-all"
           >
             <div className="flex items-center gap-4">
               <ShieldCheck size={22} className="text-emerald-500" />
               <span className="truncate">{t.notify_btn}</span>
             </div>
             <ChevronRight size={18} className="text-gray-600 shrink-0" />
           </button>
           <div className="flex items-center justify-between px-2 pt-1">
              <div className="flex flex-col min-w-0">
                <span className="font-bold text-[#dddddd] text-base">인앱 알림 활성화</span>
                <span className="text-[10px] text-gray-600 font-black uppercase tracking-tighter mt-0.5">App UI Notifications</span>
              </div>
              <button onClick={toggleInAppNotif} className={`w-12 h-6 rounded-full transition-all relative shrink-0 ${isInAppNotifActive ? 'bg-emerald-500' : 'bg-white/10'}`}>
                 <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${isInAppNotifActive ? 'left-7' : 'left-1'}`} />
              </button>
           </div>
        </div>

        {/* 6. 암호 잠금 */}
        <div className="glass p-5 rounded-3xl border-white/10 shadow-xl space-y-4">
           <div className="flex items-center gap-3 mb-1">
              <Lock size={18} className="text-orange-500" />
              <span className="text-[14px] font-black text-orange-500 uppercase tracking-widest">{t.lock}</span>
           </div>
           <div className="flex items-center justify-between px-2">
              <span className="font-bold text-gray-400 text-base">{t.use_lock}</span>
              <button onClick={() => setIsLockEnabled(!isLockEnabled)} className={`w-12 h-6 rounded-full transition-all relative shrink-0 ${isLockEnabled ? 'bg-orange-500' : 'bg-white/10'}`}>
                 <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${isLockEnabled ? 'left-7' : 'left-1'}`} />
              </button>
           </div>
           <button onClick={() => setShowPinSetup(true)} className="w-full py-4 bg-white/5 rounded-xl text-sm font-black text-gray-400 active:scale-95 transition-all">{t.change_pin}</button>
        </div>
        
        {/* 7. 데이터 관리 */}
        <div className="glass p-3 rounded-3xl border-white/10 space-y-1.5 shadow-xl">
          <button onClick={onDownloadBackup} className="w-full flex items-center justify-between px-6 py-5 bg-white/5 rounded-2xl font-black text-base text-[#dddddd] border border-white/5 active:scale-95 transition-all">
            <div className="flex items-center gap-4"><Download size={22} className="text-emerald-500" /><span>{t.backup}</span></div>
            <ChevronRight size={18} className="text-gray-600" />
          </button>
          <button onClick={onShowRestore} className="w-full flex items-center justify-between px-6 py-5 bg-white/5 rounded-2xl font-black text-base text-[#dddddd] border border-white/5 active:scale-95 transition-all">
            <div className="flex items-center gap-4"><Upload size={22} className="text-blue-500" /><span>{t.restore}</span></div>
            <ChevronRight size={18} className="text-gray-600" />
          </button>

          <button onClick={onShowPolicy} className="w-full flex items-center justify-between px-6 py-5 bg-white/5 rounded-2xl font-black text-base text-[#dddddd] border border-white/5 active:scale-95 transition-all mt-4">
            <div className="flex items-center gap-4"><ShieldAlert size={22} className="text-orange-500" /><span>{t.policy}</span></div>
            <ChevronRight size={18} className="text-gray-600" />
          </button>
        </div>

        <button onClick={onSave} className="w-full bg-orange-500 py-5 rounded-2xl font-black text-xl shadow-2xl active:scale-95 transition-all text-black uppercase tracking-widest mt-4">
          {t.save_exit}
        </button>
      </div>
    </div>
  );
};
