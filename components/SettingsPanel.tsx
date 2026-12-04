'use client';

import { useEffect, useRef, useState } from 'react';
import { DayEntry, Settings } from '@/lib/types';
import { loadEntries } from '@/lib/storage';
import { toISODate } from '@/lib/dates';

interface Props {
  settings: Settings;
  onSave: (s: Settings) => void;
  onImport: (data: { entries?: DayEntry[]; settings?: Settings }) => void;
}

export default function SettingsPanel({ settings, onSave, onImport }: Props) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Settings>(settings);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => setDraft(settings), [settings]);

  if (!open) {
    return (
      <section className="card">
        <button type="button" className="ghost-btn" onClick={() => setOpen(true)}>
          Instellingen (kinderen, daglimieten, back-up)
        </button>
      </section>
    );
  }

  const update = (i: number, patch: Partial<Settings['children'][number]>) =>
    setDraft((d) => ({
      children: d.children.map((c, idx) => (idx === i ? { ...c, ...patch } : c)),
    }));

  const save = () => {
    onSave(draft);
    setOpen(false);
  };

  const exportAll = () => {
    const blob = new Blob(
      [JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), entries: loadEntries(), settings: draft }, null, 2)],
      { type: 'application/json' },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `schermtijd-backup-${toISODate(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFile = async (file: File) => {
    try {
      const data = JSON.parse(await file.text());
      if (Array.isArray(data?.entries) || Array.isArray(data?.settings?.children)) {
        onImport(data);
        setOpen(false);
      } else {
        alert('Dit bestand bevat geen geldige schermtijd-gegevens.');
      }
    } catch {
      alert('Kon het bestand niet lezen. Is het een geldig JSON-back-upbestand?');
    }
  };

  return (
    <section className="card">
      <h2>Instellingen</h2>
      {draft.children.map((c, i) => (
        <div className="child-row" key={i}>
          <input
            type="text"
            value={c.name}
            placeholder="Naam kind"
            onChange={(e) => update(i, { name: e.target.value })}
          />
          <input
            type="number"
            min={0}
            max={1440}
            value={c.dailyLimitMinutes}
            onChange={(e) => update(i, { dailyLimitMinutes: Number(e.target.value) || 0 })}
          />
          <span className="minutes-label">min limiet/dag</span>
          <button
            type="button"
            className="danger-btn"
            onClick={() =>
              setDraft((d) => ({ children: d.children.filter((_, idx) => idx !== i) }))
            }
            disabled={draft.children.length <= 1}
          >
            Verwijderen
          </button>
        </div>
      ))}
      <div className="settings-actions">
        <button
          type="button"
          className="ghost-btn"
          onClick={() =>
            setDraft((d) => ({
              children: [...d.children, { name: '', dailyLimitMinutes: 120 }],
            }))
          }
        >
          + Kind toevoegen
        </button>
        <button type="button" className="primary-btn" onClick={save}>
          Opslaan
        </button>
        <button type="button" className="ghost-btn" onClick={() => setOpen(false)}>
          Sluiten
        </button>
      </div>
      <h2 style={{ marginTop: 18 }}>Back-up</h2>
      <p className="minutes-label">
        De gegevens staan op dit apparaat. Maak regelmatig een back-up en zet hem terug op een ander apparaat om te verplaatsen.
      </p>
      <div className="settings-actions">
        <button type="button" className="ghost-btn" onClick={exportAll}>
          Back-up downloaden
        </button>
        <button type="button" className="ghost-btn" onClick={() => fileRef.current?.click()}>
          Back-up importeren
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          style={{ display: 'none' }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) handleFile(file);
          }}
        />
      </div>
    </section>
  );
}
