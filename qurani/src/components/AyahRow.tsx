'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Maximize2, Sparkles } from 'lucide-react';

interface Verse {
  id: number;
  surahNumber: number;
  ayahNumber: number;
  textUthmani: string;
  linguisticData: {
    words: Array<{ text: string, root: string, pos: number }>
  } | null;
}

export function AyahRow({ verse, onFocus }: { verse: Verse, onFocus: () => void }) {
  const words = verse.linguisticData?.words || [];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="group relative py-12 border-b border-white/5 last:border-0 hover:bg-white/5 transition-all px-6 rounded-3xl"
    >
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={onFocus}
            className="p-3 bg-white/10 hover:bg-emerald-500 hover:text-white rounded-xl transition-all"
            title="Focus Mode"
          >
            <Maximize2 size={18} />
          </button>
          <button 
            className="p-3 bg-white/10 hover:bg-gold hover:text-white rounded-xl transition-all"
            title="Root Table"
          >
            <Sparkles size={18} />
          </button>
        </div>
        <div className="text-xs font-mono text-slate-500 uppercase tracking-widest">
            {verse.surahNumber}:{verse.ayahNumber}
        </div>
      </div>

      <div className="quran-text text-4xl md:text-5xl lg:text-6xl text-center leading-loose md:leading-[2.5]">
        {words.length > 0 ? words.map((word, i) => (
          <span 
            key={i} 
            className="inline-block px-1.5 hover:text-gold cursor-default transition-colors"
          >
            {word.text}
          </span>
        )) : verse.textUthmani}
      </div>
    </motion.div>
  );
}
