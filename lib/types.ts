export const PLATFORMS = [
  { id: 'playstation', label: 'PlayStation', color: '#0070d1' },
  { id: 'nintendo', label: 'Nintendo Switch', color: '#e60012' },
  { id: 'android', label: 'Family Link (Android)', color: '#3ddc84' },
] as const;

export type PlatformId = (typeof PLATFORMS)[number]['id'];

export interface DayEntry {
  date: string;
  child: string;
  minutes: Record<PlatformId, number>;
}

export interface Child {
  name: string;
  dailyLimitMinutes: number;
}

export interface Settings {
  children: Child[];
}

export const DEFAULT_SETTINGS: Settings = {
  children: [{ name: 'Robin', dailyLimitMinutes: 120 }],
};

export function emptyMinutes(): Record<PlatformId, number> {
  return { playstation: 0, nintendo: 0, android: 0 };
}

export function platformTotal(minutes: Record<PlatformId, number> | undefined): number {
  if (!minutes) return 0;
  return PLATFORMS.reduce((sum, p) => sum + (minutes[p.id] || 0), 0);
}

export function formatMinutes(min: number): string {
  if (min <= 0) return '0 min';
  const h = Math.floor(min / 60);
  const m = min % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} u`;
  return `${h} u ${m} min`;
}
