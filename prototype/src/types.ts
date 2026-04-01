export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  lastReadAyah?: string;
  progress?: number;
}

export interface Reflection {
  id: string;
  uid: string;
  ayahId: string;
  content: string;
  createdAt: any;
  updatedAt?: any;
}

export interface ActionItem {
  id: string;
  uid: string;
  ayahId: string;
  quadrant: 'prohibition' | 'penalty' | 'command' | 'treasure';
  content: string;
  status: 'pending' | 'done';
  createdAt: any;
}

export interface SnoozedVerse {
  id: string;
  uid: string;
  ayahId: string;
  snoozedUntil: any;
}

export interface Ayah {
  number: number;
  text: string;
  numberInSurah: number;
  juz: number;
  manzil: number;
  page: number;
  ruku: number;
  hizbQuarter: number;
  sajda: boolean;
}

export interface Surah {
  number: number;
  name: string;
  englishName: string;
  englishNameTranslation: string;
  revelationType: string;
  ayahs: Ayah[];
}

export interface RootResult {
  root: string;
  verses: {
    ayahId: string;
    text: string;
    surahName: string;
  }[];
}
