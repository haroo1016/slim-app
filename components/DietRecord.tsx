
import React, { useState, useEffect, useRef } from 'react';
import { Plus, X, Utensils, Camera, Trash2, Edit2, Check, Sparkles, Loader2, Share2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { SectionTitle, Pagination, AdBanner, MoodIcon } from './SharedComponents';
import { TRANSLATIONS } from '../config';
import { Language, DietEntry, MealType, Mood, CoachPersonality } from '../types';

const TEXT_COLOR = '#dddddd';

const compressImage = (base64Str: string): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const MAX_WIDTH = 500; 
      const scaleSize = MAX_WIDTH / img.width;
      canvas.width = MAX_WIDTH;
      canvas.height = img.height * scaleSize;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      }
      resolve(canvas.toDataURL('image/jpeg', 0.6));
    };
  });
};

export const DietRecord = ({ lang, personality }: { lang: Language, personality: CoachPersonality }) => {
  const [entries, setEntries] = useState<DietEntry[]>(() => {
    const saved = localStorage.getItem('slimlog-diet-records');
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return parsed.map((e: any) => ({
      ...e,
      images: e.images || (e.image ? [e.image] : [])
    }));
  });

  const [isWriting, setIsWriting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<DietEntry | null>(null);
  
  const [text, setText] = useState('');
  const [mealType, setMealType] = useState<MealType>('아침');
  const [mood, setMood] = useState<Mood>('좋아요');
  const [image, setImage] = useState<string | null>(null);
  const [isCompressing, setIsCompressing] = useState(false);
  
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 7;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = TRANSLATIONS[lang].diet;
  const tc = TRANSLATIONS[lang].coach;

  useEffect(() => { 
    localStorage.setItem('slimlog-diet-records', JSON.stringify(entries)); 
  }, [entries]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsCompressing(true);
      const reader = new FileReader();
      reader.onload = async () => {
        if (typeof reader.result === 'string') {
          const compressed = await compressImage(reader.result);
          setImage(compressed);
          setIsCompressing(false);
        }
      };
      reader.readAsDataURL(file);
    }
    if (e.target) e.target.value = '';
  };

  const removeImage = () => setImage(null);

  const saveEntry = () => {
    if (!text.trim()) return;
    
    let updatedEntries;
    if (isEditing && selectedEntry) {
      updatedEntries = entries.map(e => 
        e.id === selectedEntry.id 
          ? { ...e, text, mealType, mood, images: image ? [image] : [] } 
          : e
      );
      setEntries(updatedEntries);
      setIsEditing(false);
      setSelectedEntry(null);
    } else {
      const newEntry: DietEntry = {
        id: Date.now(), text, mealType, mood, images: image ? [image] : [],
        date: new Date().toLocaleDateString('ko-KR', { month: '2-digit', day: '2-digit' })
      };
      updatedEntries = [newEntry, ...entries];
      setEntries(updatedEntries);
      setCurrentPage(1);
    }
    
    setText(''); 
    setImage(null); 
    setIsWriting(false);
  };

  const startEdit = () => {
    if (!selectedEntry) return;
    setText(selectedEntry.text);
    setMealType(selectedEntry.mealType);
    setMood(selectedEntry.mood);
    setImage(selectedEntry.images && selectedEntry.images.length > 0 ? selectedEntry.images[0] : null);
    setIsEditing(true);
    setIsWriting(true);
  };

  const handleAiAnalyze = async () => {
    if (!selectedEntry || !selectedEntry.images || selectedEntry.images.length === 0) return;
    setIsAiLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const base64Data = selectedEntry.images[0].split(',')[1];
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [
            { text: tc.vision_prompt(personality) },
            { inlineData: { mimeType: 'image/jpeg', data: base64Data } }
          ]
        }
      });
      const analysisText = response.text || "...";
      
      // 결과 영구 저장
      const updatedEntries = entries.map(e => 
        e.id === selectedEntry.id ? { ...e, aiAnalysis: analysisText } : e
      );
      setEntries(updatedEntries);
      setSelectedEntry({ ...selectedEntry, aiAnalysis: analysisText });
    } catch (err) {
      alert(t.ai_error);
    } finally {
      setIsAiLoading(false);
    }
  };

  const shareAnalysis = async () => {
    if (!selectedEntry?.aiAnalysis || !selectedEntry) return;
    const shareText = `[SlimLogFit AI 코치 분석]\n식단: ${selectedEntry.text}\n코치 조언: ${selectedEntry.aiAnalysis}\n\n슬림로그핏에서 확인하세요! 🔥`;
    
    if (navigator.share) {
      try {
        await navigator.share({ title: 'SlimLogFit AI 분석 공유', text: shareText });
      } catch (err) { console.log('Share failed', err); }
    } else {
      try {
        await navigator.clipboard.writeText(shareText);
        alert(lang === 'ko' ? "분석 결과가 복사되었습니다!" : "Analysis copied!");
      } catch (err) { alert(lang === 'ko' ? "공유 기능을 지원하지 않습니다." : "Share not supported."); }
    }
  };

  const closeModals = () => {
    setIsWriting(false);
    setIsEditing(false);
    setSelectedEntry(null);
    setText('');
    setImage(null);
  };

  const totalPages = Math.ceil(entries.length / ITEMS_PER_PAGE);
  const paginatedEntries = entries.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
  const mealLabels = { 아침: t.morning, 점심: t.lunch, 저녁: t.dinner, 간식: t.snack };

  return (
    <div className="w-full h-full flex flex-col p-6 max-w-lg mx-auto animate-fade-in relative overflow-hidden">
      <SectionTitle>{t.title}</SectionTitle>
      
      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 px-1 pb-32">
        {paginatedEntries.map((entry, index) => (
          <React.Fragment key={entry.id}>
            <div onClick={() => setSelectedEntry(entry)} className="bg-[#0d1117] rounded-xl border border-white/5 flex p-3 gap-4 items-center shadow-lg active:scale-[0.98] transition-transform cursor-pointer animate-in">
              <div className="w-16 h-16 shrink-0 rounded-lg bg-white/5 flex items-center justify-center border border-white/5 overflow-hidden shadow-inner">
                {entry.images && entry.images.length > 0 ? (
                  <img src={entry.images[0]} className="w-full h-full object-cover" />
                ) : (
                  <Utensils size={28} className="text-gray-700" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-[9px] font-black text-gray-600 uppercase tracking-widest">{entry.date}</span>
                  <span className="text-[9px] font-black text-emerald-500 uppercase">{mealLabels[entry.mealType]}</span>
                </div>
                <p className="text-base font-normal line-clamp-1 text-[#dddddd]">{entry.text}</p>
                {entry.aiAnalysis && <div className="flex items-center gap-1 mt-1"><Sparkles size={8} className="text-orange-500"/><span className="text-[8px] font-black text-orange-500 uppercase tracking-widest">COACHED</span></div>}
              </div>
              <MoodIcon mood={entry.mood} size={24} />
            </div>
            {(index + 1) % 3 === 0 && <div className="py-2"><AdBanner noMargin={true} /></div>}
          </React.Fragment>
        ))}
        <Pagination current={currentPage} total={totalPages} onChange={setCurrentPage} />
      </div>
      
      <button 
        onClick={() => { setIsWriting(true); setIsEditing(false); }} 
        className="fixed bottom-24 right-8 w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center shadow-2xl z-40 border-4 border-[#010409] animate-bounce-gentle text-black active:scale-90"
      >
        <Plus size={36} strokeWidth={3} />
      </button>
      
      {/* 식단 상세 모달 */}
      {selectedEntry && !isEditing && (
        <div className="fixed inset-0 z-[200] bg-[#010409] flex flex-col animate-fade-in overflow-hidden">
           <header className="shrink-0 h-20 flex items-center justify-between px-8 bg-[#010409]/95 backdrop-blur-xl border-b border-white/5 z-20">
              <div className="flex flex-col">
                 <span className="text-[10px] font-black text-gray-600 uppercase tracking-[0.4em]">{selectedEntry.date}</span>
                 <span className="text-lg font-black text-emerald-500 uppercase">{mealLabels[selectedEntry.mealType]}</span>
              </div>
              <button onClick={() => setSelectedEntry(null)} className="p-3 bg-white/5 rounded-full text-gray-500 active:scale-90 transition-all">
                <X size={28} />
              </button>
           </header>
           
           <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-8">
              <div className="max-w-md mx-auto space-y-4 pb-24">
                 {selectedEntry.images && selectedEntry.images.length > 0 ? (
                   <div className="w-full rounded-[2.5rem] overflow-hidden border border-white/10 shadow-2xl">
                      <img src={selectedEntry.images[0]} className="w-full h-auto object-cover" />
                   </div>
                 ) : (
                   <div className="w-full aspect-square bg-white/5 rounded-[2.5rem] flex items-center justify-center border border-white/5">
                      <Utensils size={64} className="text-gray-800" />
                   </div>
                 )}
                 
                 <p className="text-center text-[11px] text-gray-600 tracking-tight font-medium py-1 mb-[-1px]">{t.ai_tip}</p>
                 
                 <div className="pt-4">
                    {selectedEntry.images && selectedEntry.images.length > 0 && (
                      <div className="mb-8">
                         {!selectedEntry.aiAnalysis && !isAiLoading && (
                           <button 
                             onClick={handleAiAnalyze}
                             className="w-full py-4 bg-orange-500/10 border border-orange-500/20 rounded-2xl flex items-center justify-center gap-3 text-orange-500 font-black active:scale-95 transition-all group"
                           >
                             <Sparkles size={20} className="group-hover:animate-spin" /> {t.ai_btn}
                           </button>
                         )}
                         {isAiLoading && (
                           <div className="w-full py-4 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-center gap-3 text-gray-500 font-black">
                             <Loader2 size={20} className="animate-spin" /> {t.ai_analyzing}
                           </div>
                         )}
                         {selectedEntry.aiAnalysis && (
                           <div className={`w-full p-6 rounded-3xl border animate-in relative ${personality === 'tough' ? 'bg-red-500/5 border-red-500/20' : personality === 'angel' ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-blue-500/5 border-blue-500/20'}`}>
                             <div className="flex items-center justify-between mb-3">
                               <div className="flex items-center gap-2">
                                 <Sparkles size={16} className={personality === 'tough' ? 'text-red-500' : personality === 'angel' ? 'text-emerald-500' : 'text-blue-500'} />
                                 <span className={`text-[11px] font-black uppercase tracking-widest ${personality === 'tough' ? 'text-red-500' : personality === 'angel' ? 'text-emerald-500' : 'text-blue-500'}`}>COACH ADVICE</span>
                               </div>
                               <div className="flex gap-2">
                                 <button onClick={shareAnalysis} className="p-2 bg-white/5 rounded-full text-gray-400 active:scale-90 transition-all hover:text-white">
                                   <Share2 size={14} />
                                 </button>
                                 <button onClick={() => { 
                                     const updatedEntries = entries.map(e => e.id === selectedEntry.id ? { ...e, aiAnalysis: undefined } : e);
                                     setEntries(updatedEntries);
                                     setSelectedEntry({ ...selectedEntry, aiAnalysis: undefined });
                                   }} className="p-2 bg-white/5 rounded-full text-gray-400 active:scale-90 transition-all hover:text-red-500">
                                   <Trash2 size={14} />
                                 </button>
                               </div>
                             </div>
                             <p className="text-[14px] font-normal leading-relaxed text-[#dddddd] whitespace-pre-wrap">{selectedEntry.aiAnalysis}</p>
                           </div>
                         )}
                      </div>
                    )}

                   <div className="flex justify-between items-center mb-4">
                      <MoodIcon mood={selectedEntry.mood} size={40} />
                      <div className="flex gap-2">
                         <button onClick={startEdit} className="p-3 bg-emerald-500/10 text-emerald-500 rounded-2xl active:scale-95 transition-all"><Edit2 size={20} /></button>
                         <button onClick={() => { setEntries(entries.filter(e => e.id !== selectedEntry.id)); setSelectedEntry(null); }} className="p-3 bg-red-500/10 text-red-500 rounded-2xl active:scale-95 transition-all"><Trash2 size={20} /></button>
                      </div>
                   </div>
                   <p className="text-[15px] font-normal leading-relaxed text-[#dddddd] whitespace-pre-wrap">{selectedEntry.text}</p>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* 식단 작성 모달 */}
      {isWriting && (
        <div className="fixed inset-0 z-[210] bg-black/95 flex items-center justify-center p-6 backdrop-blur-md">
          <div className="bg-[#0d1117] w-full max-sm rounded-2xl p-6 border border-white/10 shadow-2xl animate-in flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center mb-4 shrink-0">
              <h3 className="text-[10px] font-black text-gray-600 uppercase tracking-widest">{isEditing ? t.editing : t.writing}</h3>
              <button onClick={closeModals} className="text-gray-400 p-1"><X size={24} /></button>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar">
              <div className="w-full h-32 relative rounded-xl overflow-hidden border-2 border-dashed border-white/10 mb-2 bg-white/5 cursor-pointer" onClick={() => !image && fileInputRef.current?.click()}>
                {image ? (
                  <>
                    <img src={image} className="w-full h-full object-cover" />
                    <button onClick={(e) => { e.stopPropagation(); removeImage(); }} className="absolute top-2 right-2 bg-black/60 p-2 rounded-full text-white active:scale-75 transition-transform"><X size={16} /></button>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full">
                    {isCompressing ? <Loader2 className="animate-spin text-orange-500" size={32} /> : <><Camera size={24} className="text-gray-700 mb-1" /><span className="text-[10px] font-bold text-gray-700">{t.photo}</span></>}
                  </div>
                )}
              </div>
              <p className="text-center text-[11px] text-gray-500 mb-4 tracking-tight">음식사진을 올리고 AI 코치님의 조언을 들어보세요.</p>
              <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />

              <div className="flex gap-1.5 mb-4">
                {(['아침', '점심', '저녁', '간식'] as MealType[]).map(tType => (
                  <button key={tType} onClick={() => setMealType(tType)} className={`flex-1 py-3 rounded-lg text-[14px] font-black transition-all ${mealType === tType ? 'bg-emerald-500 text-black' : 'bg-white/5 text-gray-600'}`}>{mealLabels[tType]}</button>
                ))}
              </div>

              <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={t.placeholder} className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-base font-normal min-h-[80px] mb-4 focus:outline-none placeholder:text-gray-800 text-[#dddddd]" />

              <div className="flex justify-around mb-6">
                {(['좋아요', '그저그래요', '슬퍼요'] as Mood[]).map(m => (
                  <button key={m} onClick={() => setMood(m)} className={`transition-all ${mood === m ? 'scale-110 opacity-100' : 'opacity-20 grayscale'}`}><MoodIcon mood={m} size={36} /></button>
                ))}
              </div>
            </div>

            <button onClick={saveEntry} disabled={!text.trim() || isCompressing} className="w-full bg-orange-500 py-4 rounded-xl font-black text-lg text-black active:scale-95 shadow-xl shrink-0 mt-4 flex items-center justify-center gap-2">{isEditing ? <Check size={20} /> : null}{isEditing ? t.update : t.save}</button>
          </div>
        </div>
      )}
    </div>
  );
};
