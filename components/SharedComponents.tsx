
import React, { useEffect, useState, useCallback } from 'react';
import { ShoppingBag, ChevronRight, Smile, Meh, Frown, X, BellRing } from 'lucide-react';
import { Mood, CoachPersonality } from '../types';
import { CoachProfileIcon } from './AppIcons';

export const AdBanner = ({ label = "오늘의 추천", noMargin = false }: { label?: string, noMargin?: boolean }) => (
  <div className={`w-full bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3 flex items-center gap-3 cursor-pointer hover:bg-emerald-500/15 transition-colors shrink-0 ${noMargin ? '' : 'mb-2'}`}>
    <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-500">
      <ShoppingBag size={20} />
    </div>
    <div className="flex-1">
      <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">{label}</p>
      <p className="text-sm font-bold text-gray-400">다이어트 도시락 10% 할인 중!</p>
    </div>
    <ChevronRight size={16} className="text-gray-600" />
  </div>
);

export const BigAdBanner = ({ label = "PROMOTION" }: { label?: string }) => (
  <div className="w-full bg-gradient-to-br from-[#161b22] to-[#0d1117] border border-white/10 rounded-3xl p-6 flex flex-col justify-between cursor-pointer hover:border-orange-500/30 transition-all mb-4 shrink-0 animate-fade-in group relative overflow-hidden min-h-[11rem] shadow-2xl">
    <div className="absolute -right-4 -top-4 w-24 h-24 bg-orange-500/5 rounded-full blur-2xl group-hover:bg-orange-500/10 transition-colors" />
    <div className="relative z-10">
      <div className="flex items-center justify-between mb-3">
        <span className="bg-orange-500/10 text-orange-500 px-2.5 py-0.5 rounded-lg text-[9px] font-black tracking-widest uppercase border border-orange-500/20">{label}</span>
        <ChevronRight size={16} className="text-gray-600 group-hover:text-orange-500 group-hover:translate-x-1 transition-all" />
      </div>
      <h3 className="text-xl font-black leading-tight text-[#dddddd] mb-1.5">프리미엄 식단 관리<br/>한정판 챌린지 오픈</h3>
      <p className="text-xs font-bold text-gray-500">전문 영양사의 실시간 피드백을 경험해보세요.</p>
    </div>
    <div className="relative z-10 mt-4 w-full bg-white/5 border border-white/5 py-2.5 rounded-xl flex items-center justify-center text-gray-500 font-black text-[10px] uppercase group-hover:bg-orange-500 group-hover:text-black transition-all tracking-widest">
      자세히 알아보기
    </div>
  </div>
);

/**
 * 인앱 알림 배너 (코치님이 띄워주는 알림)
 * - 크기 확대
 * - 노출 시간 9초로 연장
 * - 띠롱 소리 추가
 */
export const InAppNotification = ({ task, personality, onClose }: { task: string, personality: CoachPersonality, onClose: () => void }) => {
  const [isVisible, setIsVisible] = useState(false);

  // 띠롱 소리 생성 함수 (Web Audio API)
  const playDing = useCallback(() => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const playNote = (freq: number, start: number, duration: number) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.1, start);
        gain.gain.exponentialRampToValueAtTime(0.01, start + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + duration);
      };
      // 띠롱 (B5 -> E6 느낌)
      playNote(987.77, audioCtx.currentTime, 0.1); // B5
      playNote(1318.51, audioCtx.currentTime + 0.1, 0.2); // E6
    } catch (e) {
      console.warn("Audio play failed", e);
    }
  }, []);

  useEffect(() => {
    setIsVisible(true);
    playDing(); // 나타날 때 소리 재생

    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(onClose, 500); 
    }, 9000); // 9초로 연장
    return () => clearTimeout(timer);
  }, [onClose, playDing]);

  const colors = {
    tough: 'border-orange-500 shadow-orange-500/20',
    angel: 'border-emerald-500 shadow-emerald-500/20',
    analytic: 'border-blue-500 shadow-blue-500/20'
  };

  return (
    <div className={`fixed bottom-24 left-4 right-4 z-[200] transition-all duration-700 transform ${isVisible ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-16 opacity-0 scale-95'}`}>
      <div className={`bg-[#0d1117] border-2 ${colors[personality]} rounded-[2rem] p-5 flex items-center gap-5 shadow-[0_20px_50px_rgba(0,0,0,0.6)] backdrop-blur-2xl relative overflow-hidden ring-1 ring-white/10`}>
        <div className={`absolute top-0 left-0 w-1.5 h-full ${personality === 'tough' ? 'bg-orange-500' : personality === 'angel' ? 'bg-emerald-500' : 'bg-blue-500'}`}></div>
        
        <div className="w-14 h-14 shrink-0 animate-bounce-gentle drop-shadow-lg">
          <CoachProfileIcon className="w-full h-full" />
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <BellRing size={14} className="text-orange-500 animate-pulse" />
            <span className="text-[11px] font-black text-orange-500 uppercase tracking-[0.2em]">COACH ALERT</span>
          </div>
          <p className="text-[17px] font-black text-[#ffffff] truncate leading-tight tracking-tight">
            "{task}" 할 시간이야! 🔥
          </p>
        </div>
        
        <button onClick={() => { setIsVisible(false); setTimeout(onClose, 500); }} className="p-3 bg-white/5 rounded-full text-gray-500 active:scale-75 hover:bg-white/10 transition-colors">
          <X size={20} />
        </button>
      </div>
    </div>
  );
};

export const SectionTitle = ({ children, rightElement }: { children?: React.ReactNode, rightElement?: React.ReactNode }) => (
  <div className="flex flex-col items-center mb-5 mt-0 shrink-0 relative w-full px-6 pt-0">
    <div className="relative">
      <h2 className="text-xl font-black text-orange-500 uppercase tracking-tighter leading-none">{children}</h2>
      <div className="h-[2px] bg-emerald-500 mt-2 w-full opacity-60 rounded-full" />
    </div>
    {rightElement && <div className="absolute right-6 top-1/2 -translate-y-1/2">{rightElement}</div>}
  </div>
);

export const Pagination = ({ current, total, onChange }: { current: number, total: number, onChange: (p: number) => void }) => {
  if (total <= 1) return null;
  return (
    <div className="flex justify-center gap-8 py-10 shrink-0">
      {Array.from({ length: total }, (_, i) => (
        <button 
          key={i} 
          onClick={() => onChange(i + 1)}
          className={`text-[15px] font-bold transition-all px-2 ${current === i + 1 ? 'text-orange-500 scale-150 drop-shadow-[0_0_8px_rgba(249,115,22,0.4)]' : 'text-gray-600 hover:text-gray-400'}`}
        >
          {i + 1}
        </button>
      ))}
    </div>
  );
};

export const MoodIcon = ({ mood, size = 24 }: { mood: Mood, size?: number }) => {
  if (mood === '좋아요') return <Smile size={size} className="text-emerald-500" />;
  if (mood === '그저그래요') return <Meh size={size} className="text-orange-500" />;
  return <Frown size={size} className="text-red-500" />;
};

export const TypingDots = () => (
  <div className="flex gap-1.5 py-1">
    <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
    <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
    <div className="w-2 h-2 bg-gray-600 rounded-full animate-bounce"></div>
  </div>
);
