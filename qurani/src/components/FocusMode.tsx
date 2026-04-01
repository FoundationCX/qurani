import { useState } from 'react';
import { motion } from 'motion/react';
import { X, Save, ShieldAlert, AlertCircle, Zap, Gem } from 'lucide-react';
import { saveReflection } from '@/lib/db-actions';

interface Verse {
  id: number;
  surahNumber: number;
  ayahNumber: number;
  textUthmani: string;
}

export function FocusMode({ verse, onClose }: { verse: Verse, onClose: () => void }) {
  const [reflection, setReflection] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [activeQuadrant, setActiveQuadrant] = useState<'penalty' | 'prohibition' | 'command' | 'treasure' | null>(null);

  const handleSave = async () => {
    setIsSaving(true);
    await saveReflection('guest-user', verse.surahNumber, verse.ayahNumber, reflection);
    setIsSaving(false);
    onClose();
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-bg/95 backdrop-blur-3xl overflow-y-auto"
    >
      <div className="max-w-4xl mx-auto p-12 min-h-screen flex flex-col pt-24">
        <button 
          onClick={onClose}
          className="fixed top-8 right-8 p-3 bg-white/5 hover:bg-white/10 rounded-full transition-colors"
        >
          <X size={24} />
        </button>

        <div className="text-center space-y-12 mb-20">
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-gold/50">السجود الفكري</p>
          <h2 className="quran-text text-5xl md:text-7xl leading-relaxed text-ink drop-shadow-xl">{verse.textUthmani}</h2>
          <div className="w-12 h-1 bg-gold/20 mx-auto rounded-full" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 flex-1">
          <div className="bg-white/3 border border-white/5 rounded-3xl p-8 flex flex-col gap-6 group hover:border-gold/30 transition-colors">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold">بصيرة مباشرة</h3>
              <Save size={18} className="text-slate-600 group-hover:text-gold transition-colors" />
            </div>
            <textarea 
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="What does the ayah speak to you now?"
              className="flex-1 bg-transparent border-none outline-none resize-none text-xl leading-relaxed placeholder:text-slate-700 text-right h-64"
              dir="rtl"
            />
            <button 
              onClick={handleSave}
              disabled={isSaving}
              className="w-full py-4 bg-gold/10 hover:bg-gold text-gold hover:text-white rounded-2xl font-bold transition-all disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'حفظ التأمل'}
            </button>
          </div>

          <div className="flex flex-col gap-8">
            <h3 className="text-lg font-bold">لوحة العمل (Action Board)</h3>
            <div className="grid grid-cols-2 gap-4">
              <QuadrantCard 
                icon={<ShieldAlert size={20} />} 
                label="نواهي" 
                color="text-red-500" 
                active={activeQuadrant === 'prohibition'}
                onClick={() => setActiveQuadrant('prohibition')}
              />
              <QuadrantCard 
                icon={<AlertCircle size={20} />} 
                label="جزاءات" 
                color="text-amber-500" 
                active={activeQuadrant === 'penalty'}
                onClick={() => setActiveQuadrant('penalty')}
              />
              <QuadrantCard 
                icon={<Zap size={20} />} 
                label="أوامر" 
                color="text-emerald-500" 
                active={activeQuadrant === 'command'}
                onClick={() => setActiveQuadrant('command')}
              />
              <QuadrantCard 
                icon={<Gem size={20} />} 
                label="كنوز" 
                color="text-yellow-500" 
                active={activeQuadrant === 'treasure'}
                onClick={() => setActiveQuadrant('treasure')}
              />
            </div>

            {activeQuadrant && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-6 bg-white/3 border border-white/5 rounded-2xl space-y-4"
              >
                <input 
                  type="text" 
                  placeholder="Insert practical action..."
                  className="w-full bg-slate-900 border border-white/5 rounded-xl px-4 py-3 outline-none focus:border-gold/30 text-right"
                  dir="rtl"
                />
                <div className="flex justify-end gap-3 text-sm">
                  <button onClick={() => setActiveQuadrant(null)} className="text-slate-500">Cancel</button>
                  <button className="text-gold font-bold">Add Action</button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function QuadrantCard({ icon, label, color, active, onClick }: { icon: React.ReactNode, label: string, color: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`p-6 border rounded-3xl flex flex-col items-center gap-3 transition-all ${active ? `bg-white/5 border-gold` : 'bg-white/2 border-white/5 hover:border-white/20'}`}
    >
      <div className={color}>{icon}</div>
      <span className="text-xs font-bold uppercase tracking-widest">{label}</span>
    </button>
  );
}
