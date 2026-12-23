import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '../db/database';
import { seedInitialData } from '../db/seed';

describe('LifeCraft Dexie Database & Seeding', () => {
  beforeEach(async () => {
    await db.delete();
    await db.open();
  });

  it('seeds the 8 core realistic habits, categories, backgrounds, and default settings idempotently', async () => {
    await seedInitialData();
    await seedInitialData(); // second call must be idempotent

    const habits = await db.habits.orderBy('order').toArray();
    expect(habits).toHaveLength(8);

    const names = habits.map((h) => h.name);
    expect(names).toEqual([
      'Reading Books',
      'Porn-Free Day',
      'Exercise',
      'Healthy Food',
      'Wake Up Early',
      'Study / Learn Something New',
      'Drink Enough Water',
      'Sleep On Time',
    ]);

    const reading = habits.find((h) => h.name === 'Reading Books');
    expect(reading?.type).toBe('duration');
    expect(reading?.target).toBe(10);
    expect(reading?.unit).toBe('minutes');

    const pornFree = habits.find((h) => h.name === 'Porn-Free Day');
    expect(pornFree?.type).toBe('boolean');
    expect(pornFree?.isSensitive).toBe(true);

    const exercise = habits.find((h) => h.name === 'Exercise');
    expect(exercise?.type).toBe('duration');
    expect(exercise?.target).toBe(60);

    const water = habits.find((h) => h.name === 'Drink Enough Water');
    expect(water?.type).toBe('quantity');
    expect(water?.target).toBe(3);
    expect(water?.unit).toBe('litres');

    const categories = await db.categories.toArray();
    expect(categories.length).toBeGreaterThanOrEqual(4);

    const settings = await db.settings.get('app');
    expect(settings).toBeDefined();
    expect(settings?.theme).toBe('auto');
    expect(settings?.discreetMode).toBe(false);
    expect(settings?.activeBackground).toBeDefined();
  });
});
