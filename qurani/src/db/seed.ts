import { db } from './index';
import { quranContent } from './schema';

async function seed() {
  console.log('Seeding Surah Al-Fatiha...');

  const fatiha = [
    {
      surahNumber: 1,
      ayahNumber: 1,
      textUthmani: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
      linguisticData: {
        words: [
          { text: 'بِسْمِ', root: 'س م و', pos: 0 },
          { text: 'اللَّهِ', root: 'ا ل ه', pos: 1 },
          { text: 'الرَّحْمَٰنِ', root: 'ر ح م', pos: 2 },
          { text: 'الرَّحِيمِ', root: 'ر ح م', pos: 3 },
        ],
      },
    },
    {
      surahNumber: 1,
      ayahNumber: 2,
      textUthmani: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
      linguisticData: {
        words: [
          { text: 'الْحَمْدُ', root: 'ح م د', pos: 0 },
          { text: 'لِلَّهِ', root: 'ا ل ه', pos: 1 },
          { text: 'رَبِّ', root: 'ر ب ب', pos: 2 },
          { text: 'الْعَالَمِينَ', root: 'ع ل م', pos: 3 },
        ],
      },
    },
    {
      surahNumber: 1,
      ayahNumber: 3,
      textUthmani: 'الرَّحْمَٰنِ الرَّحِيمِ',
      linguisticData: {
        words: [
          { text: 'الرَّحْمَٰنِ', root: 'ر ح م', pos: 0 },
          { text: 'الرَّحِيمِ', root: 'ر ح م', pos: 1 },
        ],
      },
    },
    {
        surahNumber: 1,
        ayahNumber: 4,
        textUthmani: 'مَالِكِ يَوْمِ الدِّينِ',
        linguisticData: {
          words: [
            { text: 'مَالِكِ', root: 'م ل ك', pos: 0 },
            { text: 'يَوْمِ', root: 'ي و م', pos: 1 },
            { text: 'الدِّينِ', root: 'د ي ن', pos: 2 },
          ],
        },
      },
  ];

  for (const ayah of fatiha) {
    await db.insert(quranContent).values(ayah);
  }

  console.log('Seeding completed.');
}

seed().catch(console.error);
