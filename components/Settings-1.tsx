
import React, { useState } from 'react';
import { Globe, Lock, Download, Upload, ChevronRight, ShieldCheck, X, Heart, Zap, Binary, Bell, MessageCircle } from 'lucide-react';
import { SectionTitle, BigAdBanner } from './SharedComponents';
import { TRANSLATIONS } from '../config';
import { Language, CoachPersonality } from '../types';

export const Settings = ({ 
  lang, setLang, userHeight, setUserHeight, goalWeight, setGoalWeight, 
  coachPersonality, setCoachPersonality,
  isLockEnabled, setIsLockEnabled, setShowPinSetup, onSave, 
  onDownloadBackup, onShowRestore, onCancel 
}: any) => {
  const [showPolicy, setShowPolicy] = useState(false);
  const [isNotifActive, setIsNotifActive] = useState(() => localStorage.getItem('slimlog-notif-active') === 'true');
  const [isInAppNotifActive, setIsInAppNotifActive] = useState(() => localStorage.getItem('slimlog-inapp-notif-active') !== 'false'); // 기본값 true
  
  // 입력 시 임시 상태 (Placeholder 효과를 위해)
  const [tempHeight, setTempHeight] = useState('');
  const [tempGoal, setTempGoal] = useState('');

  const t = TRANSLATIONS[lang].settings;
  const tc = TRANSLATIONS[lang].coach;
  const p = TRANSLATIONS[lang].policy;
  const handleCancel = onCancel || onSave;

  const personalities: { id: CoachPersonality, icon: any, color: string }[] = [
    { id: 'tough', icon: Zap, color: 'text-orange-500' },
    { id: 'angel', icon: Heart, color: 'text-emerald-500' },
    { id: 'analytic', icon: Binary, color: 'text-blue-500' }
  ];

  const handleSave = () => {
    if (tempHeight) setUserHeight(tempHeight);
    if (tempGoal) setGoalWeight(tempGoal);
    onSave();
  };

  const toggleNotification = async () => {
    if (!('Notification' in window)) {
      alert(lang === 'ko' ? "브라우저가 알림을 지원하지 않습니다." : "Notifications not supported.");
      return;
    }
    if (Notification.permission === 'default') {
      const result = await Notification.requestPermission();
      if (result === 'granted') {
        setIsNotifActive(true);
        localStorage.setItem('slimlog-notif-active', 'true');
      }
    } else if (Notification.permission === 'denied') {
      alert(lang === 'ko' ? '시스템 설정에서 알림을 허용해주세요.' : 'Enable notifications in system settings.');
    } else {
      const nextState = !isNotifActive;
      setIsNotifActive(nextState);
      localStorage.setItem('slimlog-notif-active', String(nextState));
    }
  };

  const toggleInAppNotification = () => {
    const nextState = !isInAppNotifActive;
    setIsInAppNotifActive(nextState);
    localStorage.setItem('slimlog-inapp-notif-active', String(nextState));
  };

  return (
    <div className="w-full h-full p-6 pt-0 overflow-y-auto custom-scrollbar animate-in flex flex-col">
      <div className="mt-6 shrink-0">
        <SectionTitle>{t.title}</SectionTitle>
      </div>
      <div className="space-y-4 max-w-sm mx-auto w-full pb-32 flex-1">
        
        {/* 신체 정보: Placeholder를 사용하여 예시처럼 보이게 함 */}
        <div className="glass p-6 rounded-3xl border-white/10 shadow-2xl mb-4">
          <div className="flex gap-4">
            <div className="flex-1 flex flex-col items-center">
              <label className="text-[14px] font-black text-orange-500 uppercase mb-3 tracking-widest">{t.height} (cm)</label>
              <input 
                type="number" 
                value={tempHeight}
                placeholder={userHeight || "175"}
                onChange={(e) => setTempHeight(e.target.value)} 
                className="w-full bg-white/5 border border-white/10 p-3 rounded-2xl text-2xl font-black text-center outline-none focus:border-emerald-500 transition-all text-[#dddddd] placeholder:text-gray-700" 
              />
            </div>
            <div className="flex-1 flex flex-col items-center">
              <label className="text-[14px] font-black text-orange-500 uppercase mb-3 tracking-widest">{t.goal} (kg)</label>
              <input 
                type="number" 
                value={tempGoal}
                placeholder={goalWeight || "70"}
                onChange={(e) => setTempGoal(e.target.value)} 
                className="w-full bg-white/5 border border-white/10 p-3 rounded-2xl text-2xl font-black text-center outline-none focus:border-emerald-500 transition-all text-[#dddddd] placeholder:text-gray-700" 
              />
            </div>
          </div>
        </div>

        {/* 언어 설정 */}
        <div className="glass p-5 rounded-3xl border-white/10 shadow-xl space-y-3">
           <div className="flex items-center gap-3 mb-2">
              <Globe size={16} className="text-emerald-500" />
              <span className="text-[14px] font-black text-emerald-500 uppercase tracking-widest">{t.language}</span>
           </div>
           <div className="flex gap-2">
              {(['ko', 'en'] as Language[]).map(l => (
                <button key={l} onClick={() => setLang(l)} className={`flex-1 py-3 rounded-xl font-black transition-all ${lang === l ? 'bg-emerald-500 text-black shadow-lg' : 'bg-white/5 text-gray-500'}`}>
                  {l === 'ko' ? '한국어' : 'English'}
                </button>
              ))}
           </div>
        </div>

        <BigAdBanner />

        {/* 코치 성격 */}
        <div className="glass p-5 rounded-3xl border-white/10 shadow-xl space-y-4">
           <div className="flex items-center gap-3 mb-