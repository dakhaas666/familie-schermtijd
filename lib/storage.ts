import { DayEntry, DEFAULT_SETTINGS, Settings } from './types';

const ENTRIES_KEY = 'fs-entries-v1';
const SETTINGS_KEY = 'fs-settings-v1';

export function loadEntries(): DayEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const value = JSON.parse(localStorage.getItem(ENTRIES_KEY) ?? 'null');
    return Array.isArray(value) ? (value as DayEntry[]) : [];
  } catch {
    return [];
  }
}

export function saveEntries(entries: DayEntry[]): void {
  localStorage.setItem(ENTRIES_KEY, JSON.stringify(entries));
}

export function loadSettings(): Settings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const value = JSON.parse(localStorage.getItem(SETTINGS_KEY) ?? 'null') as Settings | null;
    if (value && Array.isArray(value.children) && value.children.length > 0) {
      return value;
    }
  } catch {
    /* fall through to default */
  }
  return DEFAULT_SETTINGS;
}

export function saveSettings(settings: Settings): void {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
