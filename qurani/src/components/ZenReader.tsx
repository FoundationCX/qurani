'use client';

import React, { useState } from 'react';
import { AnimatePresence } from 'motion/react';
import { Book, Search, Settings } from 'lucide-react';
import { AyahRow } from './AyahRow';
import { FocusMode } from './FocusMode';

interface Verse {
  id: number;
  surahNumber: number;
  ayahNumber: number;
  textUthmani: string;
  linguisticData: {
    words: Array<{ text: string, root: string, pos: number }>
  } | null;
}

export default function ZenReader({ initialVerses }: { initialVerses: Verse[] }) {
  const [activeVerse, setActiveVerse] = useState<Verse | null>(null);
  const [isFocusMode, setIsFocusMode] = useState(false);

  const openFocusMode = (verse: Verse) => {
    setActiveVerse(verse);
    setIsFocusMode(true);
  };

  return (
    <div className="space-y-12 pb-24">
      {initialVerses.map((verse) => (
        <AyahRow 
          key={verse.id} 
          verse={verse} 
          onFocus={() => openFocusMode(verse)} 
        />
      ))}

      <AnimatePresence>
        {isFocusMode && activeVerse && (
          <FocusMode 
            verse={activeVerse} 
            onClose={() => setIsFocusMode(false)} 
          />
        )}
      </AnimatePresence>

      {/* Floating Action Menu */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 px-6 py-3 bg-black/60 border border-slate-800 backdrop-blur-xl rounded-2xl shadow-2xl z-50">
        <button className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors">
          <Book size={20} />
        </button>
        <div className="w-px h-6 bg-slate-800" />
        <button className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors">
          <Search size={20} />
        </button>
        <button className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors">
          <Settings size={20} />
        </button>
      </div>
    </div>
  );
}
