
import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, Send, Trash2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import ReactMarkdown from 'react-markdown';
import { TypingDots } from './SharedComponents';
import { TRANSLATIONS } from '../config';
import { Language, ChatMessage, CoachPersonality } from '../types';
import { CoachProfileIcon, AppLogoIcon } from './AppIcons';

const TEXT_COLOR = '#dddddd';
const ONE_DAY_MS = 24 * 60 * 60 * 1000;

export const AICoach = ({ onBack, lang, personality }: { onBack: () => void, lang: Language, personality: CoachPersonality }) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('slimlog-chat-history');
    return saved ? JSON.parse(saved) : [];
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [isBotTyping, setIsBotTyping] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const isComposing = useRef(false);
  const t = TRANSLATIONS[lang].coach;

  const startWelcomeSequence = () => {
    const joinMsg = lang === 'ko' ? "회원님이 입장하셨습니다" : "Member has joined the chat";
    const systemMsg: ChatMessage = { role: 'ai', text: `> ${joinMsg}`, timestamp: Date.now() };
    
    setMessages(prev => [...prev, systemMsg]);
    setIsBotTyping(true);
    
    setTimeout(() => {
      const welcomeMsgs = t.welcome[personality];
      const randomWelcome = Array.isArray(welcomeMsgs) 
        ? welcomeMsgs[Math.floor(Math.random() * welcomeMsgs.length)]
        : welcomeMsgs;
      
      const welcomeMsg: ChatMessage = { role: 'ai', text: randomWelcome, timestamp: Date.now() };
      setMessages(prev => [...prev, welcomeMsg]);
      setIsBotTyping(false);
      localStorage.setItem('slimlog-last-welcome', Date.now().toString());
    }, 1800);
  };

  useEffect(() => {
    const lastWelcome = localStorage.getItem('slimlog-last-welcome');
    const now = Date.now();
    if (messages.length === 0 || !lastWelcome || (now - parseInt(lastWelcome) > ONE_DAY_MS)) {
      startWelcomeSequence();
    }
  }, []); 

  useEffect(() => {
    localStorage.setItem('slimlog-chat-history', JSON.stringify(messages));
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isBotTyping]);

  const handleClearChat = (e: React.MouseEvent) => {
    e.stopPropagation();
    setMessages([]);
    localStorage.removeItem('slimlog-chat-history');
    localStorage.removeItem('slimlog-last-welcome');
    setShowClearConfirm(false);
    setTimeout(() => startWelcomeSequence(), 500);
  };

  const handleSend = async () => {
    if (!input.trim() || loading || isBotTyping) return;
    const userMsg = input; 
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg, timestamp: Date.now() }]);
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: userMsg,
        config: { systemInstruction: t.instructions[personality] },
      });
      setMessages(prev => [...prev, { role: 'ai', text: response.text || "...", timestamp: Date.now() }]);
    } catch (e) { 
      const errorMsg = lang === 'ko' ? "미안, 잠깐 딴생각했네. 다시 말해줘!" : "Oops, missed that. Say it again!";
      setMessages(prev => [...prev, { role: 'ai', text: errorMsg, timestamp: Date.now() }]); 
    }
    finally { setLoading(false); }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing || isComposing.current) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-[#010409] animate-in overflow-hidden">
      <header className="shrink-0 h-16 flex items-center px-6 border-b border-white/5 bg-[#010409]/95 backdrop-blur-md z-20">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-400 active:scale-90 transition-transform"><ArrowLeft size={24} /></button>
        <div className="ml-2 flex items-center gap-2 overflow-hidden">
          <span className="text-[11px] font-black text-emerald-500 animate-breathing shrink-0 uppercase">{t.status}</span>
          <h2 className="text-[17px] font-black text-orange-500 uppercase tracking-tighter truncate leading-none">
            {t.personalities[personality].name} 코치님
          </h2>
        </div>
        <div className="ml-auto flex items-center gap-3 shrink-0">
           <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); setShowClearConfirm(true); }} className="p-2 text-gray-600 hover:text-orange-500 transition-colors active:scale-90"><Trash2 size={20} /></button>
           <div className="w-8 h-8 rounded-full overflow-hidden border border-white/10 flex items-center justify-center bg-white/5 shadow-inner">
             <AppLogoIcon className="w-full h-full p-1 opacity-80" />
           </div>
        </div>
      </header>
      
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-10 px-6 py-10 custom-scrollbar">
        {messages.map((m, i) => {
          const isSystem = m.text.startsWith('> ');
          return (
            <div key={i} className={`flex items-start gap-3 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'} animate-in`}>
               {m.role === 'ai' && !isSystem && (
                 <div className="flex flex-col items-center shrink-0">
                    <div className="w-11 h-11 mb-1"><CoachProfileIcon className="w-full h-full" /></div>
                    <div className="flex flex-col items-center leading-[1.1]"><span className="text-[8px] font-black text-gray-700 uppercase tracking-tighter">AI</span><span className="text-[8px] font-black text-gray-700 uppercase tracking-tighter">COACH</span></div>
                 </div>
               )}
               {isSystem ? (
                 <div className="w-full flex items-center gap-4 max-w-[240px] mx-auto py-6">
                    <div className="flex-1 border-t border-dashed border-gray-700"></div>
                    <span className="text-[12px] font-medium text-gray-600 uppercase tracking-widest whitespace-nowrap">{m.text.replace('> ', '')}</span>
                    <div className="flex-1 border-t border-dashed border-gray-700"></div>
                 </div>
               ) : (
                 <div className={`max-w-[85%] rounded-2xl px-5 py-3.5 text-[15px] font-normal shadow-2xl leading-relaxed ${m.role === 'user' ? 'bg-[#192806] text-white rounded-tr-none' : 'bg-[#161616] border border-white/5 text-[#dddddd] rounded-tl-none'}`}>
                   <div className="prose prose-invert prose-p:my-0"><ReactMarkdown>{m.text}</ReactMarkdown></div>
                 </div>
               )}
            </div>
          );
        })}
        {(loading || isBotTyping) && (
          <div className="flex justify-start animate-in gap-3">
            <div className="flex flex-col items-center shrink-0 opacity-50">
               <div className="w-11 h-11 mb-1"><CoachProfileIcon className="w-full h-full" /></div>
               <div className="flex flex-col items-center leading-[1.1]"><span className="text-[8px] font-black text-gray-700 uppercase tracking-tighter">AI</span><span className="text-[8px] font-black text-gray-700 uppercase tracking-tighter">COACH</span></div>
            </div>
            <div className="bg-[#161616] border border-white/5 rounded-2xl px-6 py-5 flex items-center justify-center min-w-[70px] rounded-tl-none shadow-xl"><TypingDots /></div>
          </div>
        )}
      </div>
      
      <div className="shrink-0 px-4 pt-2 pb-8 bg-[#010409] border-t border-white/5 z-20">
        <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl pl-6 pr-4 py-1 shadow-2xl backdrop-blur-xl h-14">
          <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={handleKeyDown} onCompositionStart={() => { isComposing.current = true; }} onCompositionEnd={() => { isComposing.current = false; }} placeholder={t.placeholder} className="flex-1 bg-transparent py-2 focus:outline-none font-normal text-lg placeholder:text-gray-800" style={{ color: TEXT_COLOR }} />
          <button onClick={handleSend} disabled={loading || isBotTyping || !input.trim()} className="w-10 h-10 flex items-center justify-center text-orange-500 active:scale-95 disabled:text-gray-700 transition-all"><Send size={24} /></button>
        </div>
      </div>

      {showClearConfirm && (
        <div className="fixed inset-0 z-[300] bg-black/90 flex items-center justify-center p-8 backdrop-blur-lg animate-fade-in" onClick={() => setShowClearConfirm(false)}>
           <div className="bg-[#0d1117] w-full max-w-xs rounded-3xl p-8 border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.8)] animate-in-zoom" onClick={(e) => e.stopPropagation()}>
              <div className="w-14 h-14 bg-orange-500/10 rounded-2xl flex items-center justify-center text-orange-500 mb-6 mx-auto"><Trash2 size={28} /></div>
              <h3 className="text-lg font-black text-white text-center mb-2 uppercase tracking-tighter">Clear Chat?</h3>
              <p className="text-xs font-bold text-gray-500 text-center mb-8 leading-relaxed whitespace-pre-wrap">{lang === 'ko' ? "모든 대화 내역이 사라지고\n코치님이 다시 입장합니다." : "All chat history will be deleted\nand the coach will re-enter."}</p>
              <div className="flex flex-col gap-3">
                 <button onClick={handleClearChat} className="w-full bg-orange-500 py-4 rounded-xl font-black text-black active:scale-95 transition-all shadow-lg shadow-orange-500/10">{lang === 'ko' ? "내역 삭제" : "Clear All"}</button>
                 <button onClick={() => setShowClearConfirm(false)} className="w-full bg-white/5 py-3 rounded-xl font-black text-gray-500 active:scale-95">{lang === 'ko' ? "취소" : "Cancel"}</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};
