
import React, { useState, useEffect, useRef } from 'react';
import { Plus, X, Utensils, Camera, Trash2 } from 'lucide-react';
import { SectionTitle, Pagination, AdBanner, MoodIcon } from './SharedComponents';
import { TRANSLATIONS } from './config';
import { Language, DietEntry, MealType, Mood } from './types';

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

export const DietRecord = ({ lang }: { lang: Language }) => {
  const [entries, setEntries] = useState<DietEntry[]>(() => {
    const saved = localStorage.getItem('slimlog-diet-records');
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    // Add migration logic for existing data that might have 'image' property instead of 'images' array
    return parsed.map((e: any) => ({
      ...e,
      images: e.images || (e.image ? [e.image] : [])
    }));
  });
  const [isWriting, setIsWriting] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<DietEntry | null>(null);
  const [text, setText] = useState('');
  const [mealType, setMealType] = useState<MealType>('아침');
  const [mood, setMood] = useState<Mood>('좋아요');
  const [image, setImage] = useState<string | undefined>(undefined);
  const [isCompressing, setIsCompressing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 7;
  const fileInputRef = useRef<HTMLInputElement>(null);
  const t = TRANSLATIONS[lang].diet;

  useEffect(() => { localStorage.setItem('slimlog-diet-records', JSON.stringify(entries)); }, [entries]);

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
  };

  const addEntry = () => {
    if (!text.trim()) return;
    // Fix: Use 'images' array property to match DietEntry definition in types.ts
    const newEntry: DietEntry = {
      id: Date.now(), text, mealType, mood, images: image ? [image] : [],
      date: new Date().toLocaleDateString('ko-KR', { month: '2-digit', day: '2-digit' })
    };
    setEntries([newEntry, ...entries]);
    setText(''); setImage(undefined); setIsWriting(false);
    setCurrentPage(1);
  };

  const totalPages = Math.ceil(entries.length / ITEMS_PER_PAGE);
  const paginatedEntries = entries.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  const mealLabels = { 아침: t.morning, 점심: t.lunch, 저녁: t.dinner, 간식: t.snack };

  return (
    <div className="w-full h-full flex flex-col p-6 max-w-lg mx-auto animate-fade-in relative">
      <SectionTitle>{t.title}</SectionTitle>
      <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 px-1 pb-4">
        {paginatedEntries.map((entry, index) => (
          <React.Fragment key={entry.id}>
            <div onClick={() => setSelectedEntry(entry)} className="bg-[#0d1117] rounded-xl border border-white/5 flex p-3 gap-4 items-center shadow-lg active:scale-[0.98] transition-transform cursor-pointer">
              <div className="w-16 h-16 shrink-0 rounded-lg bg-white/5 flex items-center justify-center border border-white/5 overflow-hidden shadow-inner">
                {/* Fix: Access entry.images[0] instead of entry.image to match interface */}
                {entry.images && entry.images.length > 0 ? <img src={entry.images[0]} className="w-full h-full object-cover" /> : <Utensils size={28} className="text-gray-700" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-[9px] font-black text-gray-600 uppercase tracking-widest">{entry.date}</span>
                  <span className="text-[9px] font-black text-emerald-500 uppercase">{mealLabels[entry.mealType]}</span>
                </div>
                <p className="text-base font-black line-clamp-1" style={{ color: TEXT_COLOR }}>{entry.text}</p>
              </div>
              <MoodIcon mood={entry.mood} size={24} />
            </div>
            {(index + 1) % 3 === 0 && <div className="py-2"><AdBanner noMargin={true} /></div>}
          </React.Fragment>
        ))}
      </div>
      <Pagination current={currentPage} total={totalPages} onChange={setCurrentPage} />
      <button onClick={() => setIsWriting(true)} className="fixed bottom-24 right-8 w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center shadow-2xl z-40 border-4 border-[#010409] animate-bounce-gentle text-black active:scale-90"><Plus size={36} strokeWidth={3} /></button>
      
      {selectedEntry && (
        <div className="fixed inset-0 z-[110] bg-black/95 flex items-center justify-center p-6 backdrop-blur-xl">
          <div className="bg-[#0d1117] w-full max-w-md rounded-2xl p-8 border border-white/10 shadow-2xl animate-in">
             <div className="flex justify-between items-center mb-6">
                <div className="flex gap-2"><span className="text-xs font-black text-gray-500">{selectedEntry.date}</span><span className="text-xs font-black text-emerald-500">{mealLabels[selectedEntry.mealType]}</span></div>
                <button onClick={() => setSelectedEntry(null)} className="text-gray-500"><X size={32} /></button>
             </div>
             <div className="w-full h-72 bg-white/5 rounded-2xl overflow-hidden mb-6 border border-white/5">
                {/* Fix: Access selectedEntry.images[0] instead of selectedEntry.image to match interface */}
                {selectedEntry.images && selectedEntry.images.length > 0 ? <img src={selectedEntry.images[0]} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-gray-800"><Utensils size={64} /></div>}
             </div>
             <p className="text-2xl font-black mb-8 leading-snug" style={{ color: TEXT_COLOR }}>{selectedEntry.text}</p>
             <div className="flex justify-between items-center"><MoodIcon mood={selectedEntry.mood} size={40} /><button onClick={() => { setEntries(entries.filter(e => e.id !== selectedEntry.id)); setSelectedEntry(null); }} className="flex items-center gap-2 bg-red-500/10 text-red-500 px-5 py-3 rounded-2xl font-bold active:scale-95 transition-transform"><Trash2 size={18} /> {t.delete}</button></div>
          </div>
        </div>
      )}

      {isWriting && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-6 backdrop-blur-md">
          <div className="bg-[#0d1117] w-full max-sm rounded-2xl p-6 border border-white/10 shadow-2xl animate-in">
            <div className="flex justify-between items-center mb-3"><h3 className="text-[10px] font-black text-gray-600 uppercase tracking-widest">{t.writing}</h3><button onClick={() => setIsWriting(false)} className="text-gray-400 p-1"><X size={24} /></button></div>
            <div onClick={() => fileInputRef.current?.click()} className="w-full h-40 bg-white/5 border-2 border-dashed border-white/10 rounded-xl mb-4 flex flex-col items-center justify-center overflow-hidden cursor-pointer relative">
              {isCompressing ? <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-orange-500"></div> : image ? <img src={image} className="w-full h-full object-cover" /> : <><Camera size={32} className="text-gray-700 mb-1" /><span className="text-[11px] font-bold text-gray-700">{t.photo}</span></>}
              <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
            </div>
            <div className="flex gap-1.5 mb-4">{(['아침', '점심', '저녁', '간식'] as MealType[]).map(tType => (<button key={tType} onClick={() => setMealType(tType)} className={`flex-1 py-2 rounded-lg text-[11px] font-black transition-all ${mealType === tType ? 'bg-emerald-500 text-black' : 'bg-white/5 text-gray-600'}`}>{mealLabels[tType]}</button>))}</div>
            <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder={t.placeholder} className="w-full bg-white/5 border border-white/10 rounded-xl p-4 text-base font-bold min-h-[100px] mb-4 focus:outline-none placeholder:text-gray-800" style={{ color: TEXT_COLOR }} />
            <div className="flex justify-around mb-6">{(['좋아요', '그저그래요', '슬퍼요'] as Mood[]).map(m => (<button key={m} onClick={() => setMood(m)} className={`transition-all ${mood === m ? 'scale-110 opacity-100' : 'opacity-20 grayscale'}`}><MoodIcon mood={m} size={32} /></button>))}</div>
            <button onClick={addEntry} disabled={!text.trim() || isCompressing} className="w-full bg-orange-500 py-3.5 rounded-xl font-black text-lg text-black active:scale-95 shadow-xl">{t.save}</button>
          </div>
        </div>
      )}
    </div>
  );
};
