'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { DayEntry, PlatformId, Settings, emptyMinutes, formatMinutes, platformTotal } from '@/lib/types';
import { addDays, dutchDateLabel, mondayOf, toISODate } from '@/lib/dates';
import { loadEntries, loadSettings, saveEntries, saveSettings as persistSettings } from '@/lib/storage';
import QuickEntry from '@/components/QuickEntry';
import WeekOverview from '@/components/WeekOverview';
import SettingsPanel from '@/components/SettingsPanel';

export default function Home() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [entries, setEntries] = useState<DayEntry[]>([]);
  const [activeChild, setActiveChild] = useState('');
  const [selectedDate, setSelectedDate] = useState(() => toISODate(new Date()));

  useEffect(() => {
    const s = loadSettings();
    setSettings(s);
    setEntries(loadEntries());
    if (s.children.length > 0) setActiveChild(s.children[0].name);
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
    (platform: PlatformId, value: number) => {
      if (!child) return;
      const next: DayEntry = {
        date: selectedDate,
        child: child.name,
        minutes: { ...emptyMinutes(), ...minutes, [platform]: value },
      };
      const nextEntries = [
        ...entries.filter((e) => !(e.date === next.date && e.child === next.child)),
        next,
      ];
      setEntries(nextEntries);
      saveEntries(nextEntries);
    },
    [child, selectedDate, minutes, entries],
  );

  const resetDay = useCallback(() => {
    if (!child) return;
    const next: DayEntry = { date: selectedDate, child: child.name, minutes: emptyMinutes() };
    const nextEntries = [
      ...entries.filter((e) => !(e.date === next.date && e.child === next.child)),
      next,
    ];
    setEntries(nextEntries);
    saveEntries(nextEntries);
  }, [child, selectedDate, entries]);

  const saveSettings = useCallback((s: Settings) => {
    setSettings(s);
    persistSettings(s);
    if (s.children.length > 0 && !s.children.some((c) => c.name === activeChild)) {
      setActiveChild(s.children[0].name);
    }
  }, [activeChild]);

  const importData = useCallback((data: { entries?: DayEntry[]; settings?: Settings }) => {
    if (Array.isArray(data.entries)) {
      setEntries(data.entries);
      saveEntries(data.entries);
    }
    if (data.settings && Array.isArray(data.settings.children)) {
      saveSettings(data.settings);
    }
  }, [saveSettings]);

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

      <SettingsPanel settings={settings} onSave={saveSettings} onImport={importData} />

      <section className="card manual-link-card">
        <a
          className="manual-link"
          href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/handleiding/`}
        >
          📖 Handleiding bekijken — hoe werkt de app?
        </a>
      </section>
    </main>
  );
}
