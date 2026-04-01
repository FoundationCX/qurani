'use server';

import { db } from '@/db';
import { reflections, tasks } from '@/db/schema';
import { createId } from '@paralleldrive/cuid2';
import { eq, and, sql } from 'drizzle-orm';

export async function saveReflection(userId: string, surah: number, ayah: number, content: string) {
  const existing = await db.query.reflections.findFirst({
    where: and(
      eq(reflections.userId, userId),
      eq(reflections.surahNumber, surah),
      eq(reflections.ayahNumber, ayah)
    ),
  });

  if (existing) {
    await db.update(reflections)
      .set({ content, updatedAt: new Date() })
      .where(eq(reflections.id, existing.id));
    return { success: true, id: existing.id };
  } else {
    const id = createId();
    await db.insert(reflections).values({
      id,
      userId,
      surahNumber: surah,
      ayahNumber: ayah,
      content,
    });
    return { success: true, id };
  }
}

export async function addTask(userId: string, surah: number, ayah: number, quadrant: 'penalty' | 'prohibition' | 'command' | 'treasure', content: string) {
  const id = createId();
  await db.insert(tasks).values({
    id,
    userId,
    surahNumber: surah,
    ayahNumber: ayah,
    quadrant,
    content,
    status: 'pending',
  });
  return { success: true, id };
}

export async function toggleTask(id: string, currentStatus: 'pending' | 'achieved') {
  const newStatus = currentStatus === 'pending' ? 'achieved' : 'pending';
  await db.update(tasks).set({ status: newStatus }).where(eq(tasks.id, id));
  return { success: true };
}

export async function discoverRoot(root: string) {
  // Use SQLite json_each for searching roots within the linguistic_data JSONB column
  const results = await db.all(sql`
    SELECT id, surah_number, ayah_number, text_uthmani, linguistic_data
    FROM quran_content, json_each(linguistic_data, '$.words')
    WHERE json_extract(value, '$.root') = ${root}
  `);
  
  return results;
}
