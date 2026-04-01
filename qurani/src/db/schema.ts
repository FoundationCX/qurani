import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';
import { createId } from '@paralleldrive/cuid2'; // I'll install this if needed, or use randomUUID

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').unique().notNull(),
  name: text('name'),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const reflections = sqliteTable('reflections', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  surahNumber: integer('surah_number').notNull(),
  ayahNumber: integer('ayah_number').notNull(),
  content: text('content').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const tasks = sqliteTable('tasks', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  surahNumber: integer('surah_number').notNull(),
  ayahNumber: integer('ayah_number').notNull(),
  quadrant: text('quadrant', { enum: ['penalty', 'prohibition', 'command', 'treasure'] }).notNull(),
  content: text('content').notNull(),
  status: text('status', { enum: ['pending', 'achieved'] }).notNull().default('pending'),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
});

export const quranContent = sqliteTable('quran_content', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  surahNumber: integer('surah_number').notNull(),
  ayahNumber: integer('ayah_number').notNull(),
  textUthmani: text('text_uthmani').notNull(),
  linguisticData: text('linguistic_data', { mode: 'json' }).$type<{
    words: Array<{
      text: string;
      root: string;
      pos: number;
    }>
  }>(),
}, (table) => ({
  surahAyahIdx: index('surah_ayah_idx').on(table.surahNumber, table.ayahNumber),
}));
