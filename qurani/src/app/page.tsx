import { db } from '@/db';
import ZenReader from '@/components/ZenReader';

export default async function Home() {
  // Fetch all verses for the landing view (Surah Fatiha for now)
  const verses = await db.query.quranContent.findMany({
    orderBy: (verses, { asc }) => [asc(verses.surahNumber), asc(verses.ayahNumber)],
  });

  return (
    <main className="min-h-screen p-8 bg-bg text-ink zen-fade-in">
      <div className="max-w-4xl mx-auto">
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-bold tracking-tight mb-2">قرآني <span className="text-gold font-normal">Sjood Fikri</span></h1>
          <p className="text-slate-500 italic">&quot;The Engineering of Consciousness through Direct Quranic Contemplation&quot;</p>
        </header>

        <ZenReader initialVerses={verses} />
      </div>
    </main>
  );
}
