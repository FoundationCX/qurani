import React, { useState, useEffect } from "react";
import { 
  Book, 
  Search, 
  LayoutDashboard, 
  LogOut, 
  LogIn, 
  ChevronLeft, 
  ChevronRight, 
  Maximize2, 
  Clock, 
  Save, 
  Plus, 
  CheckCircle2, 
  Circle,
  X,
  Menu,
  Sparkles,
  ShieldAlert,
  AlertCircle,
  Zap,
  Gem
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  auth, 
  db, 
  googleProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  query, 
  where, 
  onSnapshot, 
  serverTimestamp,
  OperationType,
  handleFirestoreError
} from "./firebase";
import { UserProfile, Reflection, ActionItem, SnoozedVerse, Surah, Ayah } from "./types";
import { fetchSurahs, fetchSurah, discoverRootWithAI, RootDiscoveryResult } from "./services/quranService";
import { cn } from "./lib/utils";
import { ErrorBoundary } from "./components/ErrorBoundary";

type View = "home" | "reader" | "focus" | "board" | "tarateel";

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<View>("home");
  const [surahs, setSurahs] = useState<{ number: number; name: string; englishName: string }[]>([]);
  const [currentSurah, setCurrentSurah] = useState<Surah | null>(null);
  const [currentAyah, setCurrentAyah] = useState<Ayah | null>(null);
  const [reflections, setReflections] = useState<Reflection[]>([]);
  const [actions, setActions] = useState<ActionItem[]>([]);
  const [snoozed, setSnoozed] = useState<SnoozedVerse[]>([]);
  const [rootData, setRootData] = useState<RootDiscoveryResult | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSearchingRoot, setIsSearchingRoot] = useState(false);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userDoc = doc(db, "users", firebaseUser.uid);
        const userData: UserProfile = {
          uid: firebaseUser.uid,
          displayName: firebaseUser.displayName || "مستخدم",
          email: firebaseUser.email || "",
          photoURL: firebaseUser.photoURL || "",
        };
        await setDoc(userDoc, userData, { merge: true });
        setUser(userData);
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Data Listeners
  useEffect(() => {
    if (!user) return;

    const qReflections = query(collection(db, "reflections"), where("uid", "==", user.uid));
    const unsubReflections = onSnapshot(qReflections, (snapshot) => {
      setReflections(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Reflection)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, "reflections"));

    const qActions = query(collection(db, "actions"), where("uid", "==", user.uid));
    const unsubActions = onSnapshot(qActions, (snapshot) => {
      setActions(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as ActionItem)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, "actions"));

    const qSnoozed = query(collection(db, "snoozed"), where("uid", "==", user.uid));
    const unsubSnoozed = onSnapshot(qSnoozed, (snapshot) => {
      setSnoozed(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as SnoozedVerse)));
    }, (err) => handleFirestoreError(err, OperationType.LIST, "snoozed"));

    return () => {
      unsubReflections();
      unsubActions();
      unsubSnoozed();
    };
  }, [user]);

  // Initial Fetch
  useEffect(() => {
    fetchSurahs().then(setSurahs);
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  const handleLogout = () => signOut(auth);

  const openSurah = async (num: number) => {
    setLoading(true);
    const data = await fetchSurah(num);
    setCurrentSurah(data);
    setView("reader");
    setLoading(false);
  };

  const openFocus = (ayah: Ayah) => {
    setCurrentAyah(ayah);
    setView("focus");
  };

  const handleRootSearch = async (word: string, ayah: Ayah) => {
    if (!currentSurah) return;
    setIsSearchingRoot(true);
    const context = `${currentSurah.name} ${ayah.numberInSurah}`;
    const result = await discoverRootWithAI(word, context);
    setRootData(result);
    setIsSearchingRoot(false);
    setView("tarateel");
  };

  const saveReflection = async (content: string) => {
    if (!user || !currentAyah || !currentSurah) return;
    const ayahId = `${currentSurah.number}:${currentAyah.numberInSurah}`;
    const reflectionId = `${user.uid}_${ayahId}`;
    try {
      await setDoc(doc(db, "reflections", reflectionId), {
        uid: user.uid,
        ayahId,
        content,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, "reflections");
    }
  };

  const addAction = async (quadrant: ActionItem['quadrant'], content: string) => {
    if (!user || !currentAyah || !currentSurah) return;
    const ayahId = `${currentSurah.number}:${currentAyah.numberInSurah}`;
    try {
      await setDoc(doc(collection(db, "actions")), {
        uid: user.uid,
        ayahId,
        quadrant,
        content,
        status: "pending",
        createdAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, "actions");
    }
  };

  const toggleAction = async (id: string, currentStatus: string) => {
    try {
      await updateDoc(doc(db, "actions", id), {
        status: currentStatus === "pending" ? "done" : "pending"
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, "actions");
    }
  };

  const snoozeVerse = async (ayahId: string) => {
    if (!user) return;
    const snoozeId = `${user.uid}_${ayahId}`;
    const until = new Date();
    until.setDate(until.getDate() + 7);
    try {
      await setDoc(doc(db, "snoozed", snoozeId), {
        uid: user.uid,
        ayahId,
        snoozedUntil: until
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, "snoozed");
    }
  };

  if (loading && !surahs.length) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="text-emerald-500"
        >
          <Book size={48} />
        </motion.div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-bg text-ink selection:bg-emerald-500/30">
        {/* Root Search Loading Overlay */}
        <AnimatePresence>
          {isSearchingRoot && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] bg-bg/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center"
            >
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                className="mb-6 text-emerald-500"
              >
                <Search size={64} />
              </motion.div>
              <h3 className="text-2xl font-bold mb-2">محرك التراتيل</h3>
              <p className="text-slate-400 max-w-xs">جاري استخراج الجذور اللغوية والقوانين الكونية من النص...</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header */}
        <header className="sticky top-0 z-40 bg-bg/80 backdrop-blur-md border-b border-slate-800 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 hover:bg-slate-800 rounded-lg transition-colors lg:hidden"
            >
              <Menu size={20} />
            </button>
            <div 
              onClick={() => setView("home")}
              className="flex items-center gap-2 cursor-pointer"
            >
              <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center text-white font-bold">ق</div>
              <h1 className="text-xl font-bold tracking-tight hidden sm:block">قرآني <span className="text-emerald-500 font-normal">وضع الزن</span></h1>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden md:block text-right">
                  <p className="text-xs text-slate-400">مرحباً،</p>
                  <p className="text-sm font-medium">{user.displayName}</p>
                </div>
                <img src={user.photoURL} alt={user.displayName} className="w-8 h-8 rounded-full border border-slate-700" />
                <button onClick={handleLogout} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors">
                  <LogOut size={18} />
                </button>
              </div>
            ) : (
              <button 
                onClick={handleLogin}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-medium transition-all shadow-lg shadow-emerald-500/20"
              >
                <LogIn size={18} />
                <span>تسجيل الدخول</span>
              </button>
            )}
          </div>
        </header>

        <div className="flex">
          {/* Sidebar */}
          <aside className={cn(
            "fixed inset-y-0 right-0 z-50 w-64 bg-slate-900 border-l border-slate-800 transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0",
            isSidebarOpen ? "translate-x-0" : "translate-x-full"
          )}>
            <div className="p-4 flex flex-col h-full">
              <div className="flex items-center justify-between mb-8 lg:hidden">
                <h2 className="font-bold">القائمة</h2>
                <button onClick={() => setIsSidebarOpen(false)} className="p-2 hover:bg-slate-800 rounded-lg">
                  <X size={20} />
                </button>
              </div>

              <nav className="space-y-2 flex-1">
                <NavItem 
                  icon={<Book size={20} />} 
                  label="قارئ القرآن" 
                  active={view === "home" || view === "reader"} 
                  onClick={() => { setView("home"); setIsSidebarOpen(false); }} 
                />
                <NavItem 
                  icon={<LayoutDashboard size={20} />} 
                  label="لوحة العمل" 
                  active={view === "board"} 
                  onClick={() => { setView("board"); setIsSidebarOpen(false); }} 
                />
                <NavItem 
                  icon={<Search size={20} />} 
                  label="بحث التراتيل" 
                  active={view === "tarateel"} 
                  onClick={() => { setView("tarateel"); setIsSidebarOpen(false); }} 
                />
              </nav>

              <div className="mt-auto pt-4 border-t border-slate-800">
                <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
                  <p className="text-xs text-slate-400 mb-1">المنهجية</p>
                  <p className="text-sm font-medium text-emerald-400">التزكية والوعي</p>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-h-[calc(100vh-64px)] overflow-x-hidden">
            <AnimatePresence mode="wait">
              {view === "home" && (
                <motion.div 
                  key="home"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="p-6 max-w-5xl mx-auto"
                >
                  <div className="mb-8">
                    <h2 className="text-3xl font-bold mb-2">القرآن الكريم</h2>
                    <p className="text-slate-400">اختر سورة لتبدأ رحلة التأمل.</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {surahs.map((s) => (
                      <SurahCard key={s.number} surah={s} onClick={() => openSurah(s.number)} />
                    ))}
                  </div>
                </motion.div>
              )}

              {view === "reader" && currentSurah && (
                <motion.div 
                  key="reader"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="p-6 max-w-4xl mx-auto"
                >
                  <div className="mb-12 text-center">
                    <h2 className="text-4xl font-bold mb-2 quran-text">{currentSurah.name}</h2>
                    <p className="text-xl text-slate-400">{currentSurah.englishName}</p>
                    <div className="mt-4 flex items-center justify-center gap-4 text-sm text-slate-500">
                      <span>{currentSurah.revelationType === "Meccan" ? "مكية" : "مدنية"}</span>
                      <span>•</span>
                      <span>{currentSurah.ayahs.length} آية</span>
                    </div>
                  </div>

                  <div className="space-y-12">
                    {currentSurah.ayahs.map((ayah) => {
                      const isSnoozed = snoozed.some(s => s.ayahId === `${currentSurah.number}:${ayah.numberInSurah}`);
                      if (isSnoozed) return null;

                      return (
                        <AyahRow 
                          key={ayah.number} 
                          ayah={ayah} 
                          onFocus={() => openFocus(ayah)}
                          onWordClick={(word) => handleRootSearch(word, ayah)}
                          onSnooze={() => snoozeVerse(`${currentSurah.number}:${ayah.numberInSurah}`)}
                        />
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {view === "focus" && currentAyah && (
                <FocusMode 
                  ayah={currentAyah} 
                  onBack={() => setView("reader")}
                  onSave={saveReflection}
                  onAddAction={addAction}
                  existingReflection={reflections.find(r => r.ayahId === `${currentSurah?.number}:${currentAyah.numberInSurah}`)}
                />
              )}

              {view === "board" && (
                <ActionBoard 
                  actions={actions} 
                  onToggle={toggleAction}
                />
              )}

              {view === "tarateel" && (
                <TarateelView 
                  data={rootData}
                  onBack={() => setView("reader")}
                />
              )}
            </AnimatePresence>
          </main>
        </div>
      </div>
    </ErrorBoundary>
  );
}

// --- Components ---

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode; label: string; active: boolean; onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
        active 
          ? "bg-emerald-500/10 text-emerald-500 font-medium" 
          : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
      )}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function SurahCard({ surah, onClick }: { surah: any; onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="group p-5 bg-slate-900 border border-slate-800 rounded-2xl hover:border-emerald-500/50 hover:bg-slate-800/50 transition-all text-left"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="w-10 h-10 bg-slate-800 group-hover:bg-emerald-500/20 rounded-lg flex items-center justify-center text-slate-400 group-hover:text-emerald-500 font-bold transition-colors">
          {surah.number}
        </div>
        <span className="quran-text text-2xl group-hover:text-emerald-500 transition-colors">{surah.name}</span>
      </div>
      <h3 className="font-bold text-lg">{surah.englishName}</h3>
      <p className="text-sm text-slate-500">{surah.englishNameTranslation}</p>
    </button>
  );
}

function AyahRow({ ayah, onFocus, onWordClick, onSnooze }: { ayah: Ayah; onFocus: () => void; onWordClick: (word: string) => void; onSnooze: () => void }) {
  const words = ayah.text.split(" ");

  return (
    <div className="group relative py-8 border-b border-slate-800/50 last:border-0">
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center text-xs text-slate-500 font-medium">
              {ayah.numberInSurah}
            </span>
            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button onClick={onFocus} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-emerald-500" title="وضع التركيز">
                <Maximize2 size={16} />
              </button>
              <button onClick={onSnooze} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-amber-500" title="تأجيل الآية">
                <Clock size={16} />
              </button>
            </div>
          </div>
        </div>

        <div className="quran-text text-3xl sm:text-4xl leading-relaxed">
          {words.map((word, i) => (
            <span 
              key={i} 
              onClick={() => onWordClick(word)}
              className="inline-block px-1 hover:text-emerald-500 cursor-pointer transition-colors"
            >
              {word}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function FocusMode({ ayah, onBack, onSave, onAddAction, existingReflection }: { ayah: Ayah; onBack: () => void; onSave: (c: string) => void; onAddAction: (q: ActionItem['quadrant'], c: string) => void; existingReflection?: Reflection }) {
  const [reflection, setReflection] = useState(existingReflection?.content || "");
  const [isSaving, setIsSaving] = useState(false);
  const [showActionForm, setShowActionForm] = useState(false);
  const [newAction, setNewAction] = useState({ quadrant: 'command' as ActionItem['quadrant'], content: "" });

  const handleSave = async () => {
    setIsSaving(true);
    await onSave(reflection);
    setTimeout(() => setIsSaving(false), 1000);
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 bg-bg flex flex-col"
    >
      <div className="p-4 border-b border-slate-800 flex items-center justify-between">
        <button onClick={onBack} className="p-2 hover:bg-slate-800 rounded-lg flex items-center gap-2 text-slate-400 hover:text-white">
          <ChevronRight size={20} />
          <span>العودة للقارئ</span>
        </button>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-medium transition-all"
          >
            {isSaving ? <Sparkles className="animate-spin" size={18} /> : <Save size={18} />}
            <span>{isSaving ? "جاري الحفظ..." : "حفظ التأمل"}</span>
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 md:p-12">
        <div className="max-w-3xl mx-auto space-y-12">
          <div className="text-center space-y-6">
            <p className="text-emerald-500 font-medium tracking-widest uppercase text-xs">السجود الفكري (وضع التركيز)</p>
            <h2 className="quran-text text-4xl md:text-5xl leading-relaxed">{ayah.text}</h2>
            <div className="flex justify-center">
              <div className="w-12 h-1 bg-emerald-500/20 rounded-full" />
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-sm font-medium text-slate-400">إلهام مباشر (تأمل شخصي)</label>
            <textarea 
              value={reflection}
              onChange={(e) => setReflection(e.target.value)}
              placeholder="ماذا يخبرك النص مباشرة؟ تجنب التفسيرات الخارجية..."
              className="w-full h-64 bg-slate-900 border border-slate-800 rounded-2xl p-6 text-lg focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none transition-all resize-none text-right"
            />
          </div>

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-bold">لوحة العمل</h3>
              <button 
                onClick={() => setShowActionForm(true)}
                className="flex items-center gap-2 text-emerald-500 hover:text-emerald-400 font-medium"
              >
                <Plus size={18} />
                <span>إضافة عمل</span>
              </button>
            </div>

            {showActionForm && (
              <div className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <QuadrantBtn 
                    active={newAction.quadrant === 'prohibition'} 
                    color="prohibition" 
                    label="نواهي" 
                    onClick={() => setNewAction({ ...newAction, quadrant: 'prohibition' })} 
                  />
                  <QuadrantBtn 
                    active={newAction.quadrant === 'penalty'} 
                    color="penalty" 
                    label="جزاءات" 
                    onClick={() => setNewAction({ ...newAction, quadrant: 'penalty' })} 
                  />
                  <QuadrantBtn 
                    active={newAction.quadrant === 'command'} 
                    color="command" 
                    label="أوامر" 
                    onClick={() => setNewAction({ ...newAction, quadrant: 'command' })} 
                  />
                  <QuadrantBtn 
                    active={newAction.quadrant === 'treasure'} 
                    color="treasure" 
                    label="كنوز" 
                    onClick={() => setNewAction({ ...newAction, quadrant: 'treasure' })} 
                  />
                </div>
                <input 
                  type="text" 
                  value={newAction.content}
                  onChange={(e) => setNewAction({ ...newAction, content: e.target.value })}
                  placeholder="أدخل التزاماً عملياً..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500/50 text-right"
                />
                <div className="flex justify-end gap-3">
                  <button onClick={() => setShowActionForm(false)} className="px-4 py-2 text-slate-400 hover:text-white">إلغاء</button>
                  <button 
                    onClick={() => {
                      onAddAction(newAction.quadrant, newAction.content);
                      setNewAction({ ...newAction, content: "" });
                      setShowActionForm(false);
                    }}
                    className="px-4 py-2 bg-emerald-600 text-white rounded-xl"
                  >
                    إضافة للوحة
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function QuadrantBtn({ active, color, label, onClick }: { active: boolean; color: string; label: string; onClick: () => void }) {
  const colors: Record<string, string> = {
    prohibition: "bg-red-500",
    penalty: "bg-amber-500",
    command: "bg-emerald-500",
    treasure: "bg-yellow-500"
  };

  return (
    <button 
      onClick={onClick}
      className={cn(
        "px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all",
        active ? `${colors[color]} text-white` : "bg-slate-800 text-slate-500 hover:bg-slate-700"
      )}
    >
      {label}
    </button>
  );
}

function ActionBoard({ actions, onToggle }: { actions: ActionItem[]; onToggle: (id: string, s: string) => void }) {
  const quadrants = [
    { id: 'prohibition', label: 'النواهي', color: 'text-red-500', icon: <ShieldAlert size={20} /> },
    { id: 'penalty', label: 'الجزاءات', color: 'text-amber-500', icon: <AlertCircle size={20} /> },
    { id: 'command', label: 'الأوامر', color: 'text-emerald-500', icon: <Zap size={20} /> },
    { id: 'treasure', label: 'الكنوز', color: 'text-yellow-500', icon: <Gem size={20} /> },
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold mb-2">لوحة العمل</h2>
        <p className="text-slate-400">"سمعنا وأطعنا"</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        {quadrants.map((q) => (
          <div key={q.id} className="flex flex-col gap-4">
            <div className={cn("flex items-center gap-2 font-bold uppercase tracking-widest text-sm", q.color)}>
              {q.icon}
              <span>{q.label}</span>
            </div>
            <div className="flex-1 bg-slate-900/50 border border-slate-800 rounded-2xl p-4 space-y-3 min-h-[300px]">
              {actions.filter(a => a.quadrant === q.id).map((action) => (
                <div 
                  key={action.id}
                  onClick={() => onToggle(action.id, action.status)}
                  className={cn(
                    "p-4 rounded-xl border cursor-pointer transition-all",
                    action.status === "done" 
                      ? "bg-slate-800/30 border-slate-800 text-slate-500 line-through" 
                      : "bg-slate-800 border-slate-700 hover:border-emerald-500/50"
                  )}
                >
                  <div className="flex items-start gap-3">
                    {action.status === "done" ? <CheckCircle2 size={18} className="text-emerald-500 shrink-0" /> : <Circle size={18} className="shrink-0" />}
                    <p className="text-sm leading-relaxed">{action.content}</p>
                  </div>
                  <div className="mt-2 text-[10px] text-slate-600 font-mono">{action.ayahId}</div>
                </div>
              ))}
              {actions.filter(a => a.quadrant === q.id).length === 0 && (
                <div className="flex flex-col items-center justify-center h-full text-slate-700 opacity-50">
                  <Plus size={32} className="mb-2" />
                  <p className="text-xs">فارغ</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TarateelView({ data, onBack }: { data: RootDiscoveryResult | null; onBack: () => void }) {
  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold mb-2">محرك التراتيل</h2>
          <p className="text-slate-400">عرض الجدول الزمني للجذور اللغوية.</p>
        </div>
        <button onClick={onBack} className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white">
          <X size={24} />
        </button>
      </div>

      {data ? (
        <div className="space-y-12">
          <div className="p-8 bg-emerald-500/10 border border-emerald-500/20 rounded-3xl text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-500 mb-2">الجذر المحدد</p>
            <h3 className="text-6xl font-bold mb-4 quran-text text-emerald-400">{data.root}</h3>
            <p className="text-xl text-slate-300 italic">"{data.meaning}"</p>
          </div>

          <div className="space-y-8">
            <h4 className="text-xl font-bold flex items-center gap-2">
              <Sparkles className="text-emerald-500" size={20} />
              <span>الجدول الزمني للقانون الكوني</span>
            </h4>
            
            {data.verses.map((res, i) => (
              <div key={i} className="p-6 bg-slate-900 border border-slate-800 rounded-2xl space-y-6">
                <div className="flex items-center justify-between text-xs font-mono text-emerald-500">
                  <span>{res.surahName}</span>
                  <span>{res.ayahId}</span>
                </div>
                <p className="quran-text text-2xl leading-relaxed">{res.text}</p>
                <div className="pt-4 border-t border-slate-800">
                  <p className="text-sm text-slate-400 leading-relaxed italic text-right">
                    <span className="text-emerald-500 font-bold not-italic">بصيرة: </span>
                    {res.explanation}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-20 bg-slate-900/50 rounded-3xl border border-dashed border-slate-800">
          <Search size={48} className="mx-auto mb-4 text-slate-700" />
          <p className="text-slate-500">لم يتم العثور على نتائج لهذا الجذر.</p>
        </div>
      )}
    </div>
  );
}
