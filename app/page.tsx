'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { DayEntry, PlatformId, Settings, emptyMinutes, formatMinutes, platformTotal } from '@/lib/types';
import { addDays, dutchDateLabel, mondayOf, toISODate } from '@/lib/dates';
import QuickEntry from '@/components/QuickEntry';
import WeekOverview from '@/components/WeekOverview';
import SettingsPanel from '@/components/SettingsPanel';

export default function Home() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [entries, setEntries] = useState<DayEntry[]>([]);
  const [activeChild, setActiveChild] = useState('');
  const [selectedDate, setSelectedDate] = useState(() => toISODate(new Date()));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      const [s, e] = await Promise.all([
        fetch('/api/settings').then((r) => r.json()) as Promise<Settings>,
        fetch('/api/entries').then((r) => r.json()) as Promise<DayEntry[]>,
      ]);
      setSettings(s);
      setEntries(e);
      if (s.children.length > 0) setActiveChild(s.children[0].name);
    })();
  }, []);

  const child = useMemo(
    () =>
      settings?.children.find((c) => c.name === activeChild) ?? settings?.children[0] ?? null,
    [settings, activeChild],
  );

  const entry = useMemo(
    () => entries.find((e) => e.date === selectedDate && e.child === (child?.name ?? '')) ?? null,
    [entries, selectedDate, child],
  );
  const minutes = entry?.minutes ?? emptyMinutes();

  const updatePlatform = useCallback(
    async (platform: PlatformId, value: number) => {
      if (!child) return;
      const next: DayEntry = {
        date: selectedDate,
        child: child.name,
        minutes: { ...emptyMinutes(), ...minutes, [platform]: value },
      };
      setSaving(true);
      setEntries((prev) => [
        ...prev.filter((e) => !(e.date === next.date && e.child === next.child)),
        next,
      ]);
      try {
        const res = await fetch('/api/entries', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(next),
        });
        if (!res.ok) throw new Error('opslaan mislukt');
      } catch {
        alert('Opslaan is mislukt. Probeer het opnieuw.');
      } finally {
        setSaving(false);
      }
    },
    [child, selectedDate, minutes],
  );

  const resetDay = useCallback(async () => {
    if (!child) return;
    const next: DayEntry = { date: selectedDate, child: child.name, minutes: emptyMinutes() };
    setEntries((prev) => [
      ...prev.filter((e) => !(e.date === next.date && e.child === next.child)),
      next,
    ]);
    await fetch('/api/entries', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(next),
    });
  }, [child, selectedDate]);

  const saveSettings = useCallback(async (s: Settings) => {
    setSettings(s);
    await fetch('/api/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(s),
    });
  }, []);

  if (!settings) {
    return <main className="loading">Laden…</main>;
  }

  const monday = mondayOf(selectedDate);
  const weekEntries = child
    ? entries.filter(
        (e) =>
          e.child === child.name && e.date >= monday && e.date <= addDays(monday, 6),
      )
    : [];
  const todayTotal = platformTotal(minutes);

  return (
    <main>
      <header className="app-header">
        <h1>Familie Schermtijd</h1>
        <p>Totale schermtijd per dag van alle apparaten — PlayStation, Nintendo Switch en Android (Family Link).</p>
      </header>

      {settings.children.length > 1 && (
        <nav className="child-tabs">
          {settings.children.map((c) => (
            <button
              key={c.name}
              type="button"
              className={c.name === child?.name ? 'child-tab active' : 'child-tab'}
              onClick={() => setActiveChild(c.name)}
            >
              {c.name}
            </button>
          ))}
        </nav>
      )}

      <div className="date-nav">
        <button type="button" className="nav-btn" onClick={() => setSelectedDate(addDays(selectedDate, -1))}>
          ‹
        </button>
        <input
          type="date"
          value={selectedDate}
          onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
        />
        <button type="button" className="nav-btn" onClick={() => setSelectedDate(addDays(selectedDate, 1))}>
          ›
        </button>
        <button type="button" className="ghost-btn" onClick={() => setSelectedDate(toISODate(new Date()))}>
          Vandaag
        </button>
        <span className="date-label">{dutchDateLabel(selectedDate)}</span>
      </div>

      {child ? (
        <>
          <QuickEntry
            child={child.name}
            minutes={minutes}
            dailyLimit={child.dailyLimitMinutes}
            saving={saving}
            onChange={updatePlatform}
            onReset={resetDay}
          />

          <section className="card today-summary">
            <strong>Vandaag totaal: {formatMinutes(todayTotal)}</strong>
          </section>

          <WeekOverview monday={monday} entries={weekEntries} />
        </>
      ) : (
        <section className="card">Voeg eerst een kind toe in de instellingen.</section>
      )}

      <SettingsPanel settings={settings} onSave={saveSettings} />
    </main>
  );
}
