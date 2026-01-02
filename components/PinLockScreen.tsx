
import React, { useState } from 'react';
import { Lock, Delete } from 'lucide-react';
import { TRANSLATIONS } from '../config';
import { Language } from '../types';

export const PinLockScreen = ({ storedPin, onUnlock, lang }: { storedPin: string, onUnlock: () => void, lang: Language }) => {
  const [pin, setPin] = useState('');
  const [isError, setIsError] = useState(false);
  const t = TRANSLATIONS[lang].lock;

  const handlePress = (num: string) => {
    if (pin.length < 4) {
      const newPin = pin + num;
      setPin(newPin);
      if (newPin.length === 4) {
        if (newPin === storedPin) onUnlock();
        else {
          setIsError(true);
          setTimeout(() => { setPin(''); setIsError(false); }, 500);
        }
      }
    }
  };

  const handleBack = () => setPin(pin.slice(0, -1));

  return (
    <div className="fixed inset-0 z-[200] bg-[#010409] flex flex-col items-center justify-center p-8 animate-fade-in">
      <div className="mb-12 flex flex-col items-center">
        <div className="w-20 h-20 bg-orange-500/10 rounded-3xl flex items-center justify-center text-orange-500 mb-6 border border-orange-500/20 shadow-2xl">
          <Lock size={40} />
        </div>
        <h2 className={`text-2xl font-black mb-2 uppercase tracking-tighter ${isError ? 'text-red-500 animate-shake' : 'text-[#dddddd]'}`}>
          {isError ? t.retry : t.enter}
        </h2>
        <div className="flex gap-4 mt-8">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className={`w-4 h-4 rounded-full border-2 border-white/20 transition-all duration-300 ${pin.length > i ? 'bg-orange-500 border-orange-500 scale-125 shadow-[0_0_15px_rgba(249,115,22,0.5)]' : 'bg-transparent'}`} />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4 w-full max-w-xs">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "back"].map((val, i) => (
          <button key={i} onClick={() => val === 'back' ? handleBack() : val !== "" && handlePress(val)} className={`h-20 flex items-center justify-center text-2xl font-black rounded-2xl transition-all active:scale-90 ${val === "" ? "opacity-0 pointer-events-none" : "bg-white/5 text-[#dddddd] hover:bg-white/10 active:bg-orange-500 active:text-black shadow-lg border border-white/5"}`}>
            {val === 'back' ? <Delete size={28} /> : val}
          </button>
        ))}
      </div>
    </div>
  );
};
