export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseISO(iso: string): Date {
  return new Date(`${iso}T12:00:00`);
}

export function addDays(iso: string, n: number): string {
  const d = parseISO(iso);
  d.setDate(d.getDate() + n);
  return toISODate(d);
}

export function mondayOf(iso: string): string {
  const offset = (parseISO(iso).getDay() + 6) % 7;
  return addDays(iso, -offset);
}

export function weekDays(monday: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

export function dutchDayLabel(iso: string): string {
  return new Intl.DateTimeFormat('nl-NL', { weekday: 'short' }).format(parseISO(iso));
}

export function dutchDateLabel(iso: string): string {
  return new Intl.DateTimeFormat('nl-NL', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(parseISO(iso));
}
