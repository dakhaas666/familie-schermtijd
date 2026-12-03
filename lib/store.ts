import { promises as fs } from 'fs';
import path from 'path';
import { DayEntry, DEFAULT_SETTINGS, Settings } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const ENTRIES_FILE = path.join(DATA_DIR, 'entries.json');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8')) as T;
  } catch {
    return fallback;
  }
}

async function writeJson(file: string, value: unknown): Promise<void> {
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, JSON.stringify(value, null, 2), 'utf8');
}

export async function getEntries(): Promise<DayEntry[]> {
  return readJson<DayEntry[]>(ENTRIES_FILE, []);
}

export async function upsertEntry(entry: DayEntry): Promise<DayEntry[]> {
  const entries = await getEntries();
  const key = (e: DayEntry) => `${e.date}|${e.child}`;
  const next = [...entries.filter((e) => key(e) !== key(entry)), entry];
  next.sort((a, b) =>
    a.date === b.date ? a.child.localeCompare(b.child) : a.date < b.date ? -1 : 1,
  );
  await writeJson(ENTRIES_FILE, next);
  return next;
}

export async function deleteEntry(date: string, child: string): Promise<DayEntry[]> {
  const entries = await getEntries();
  const next = entries.filter((e) => !(e.date === date && e.child === child));
  await writeJson(ENTRIES_FILE, next);
  return next;
}

export async function getSettings(): Promise<Settings> {
  return readJson<Settings>(SETTINGS_FILE, DEFAULT_SETTINGS);
}

export async function saveSettings(settings: Settings): Promise<void> {
  await writeJson(SETTINGS_FILE, settings);
}
