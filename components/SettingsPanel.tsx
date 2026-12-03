'use client';

import { useEffect, useState } from 'react';
import { Settings } from '@/lib/types';

interface Props {
  settings: Settings;
  onSave: (s: Settings) => Promise<void> | void;
}

export default function SettingsPanel({ settings, onSave }: Props) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Settings>(settings);

  useEffect(() => setDraft(settings), [settings]);

  if (!open) {
    return (
      <section className="card">
        <button type="button" className="ghost-btn" onClick={() => setOpen(true)}>
          Instellingen (kinderen en daglimieten)
        </button>
      </section>
    );
  }

  const update = (i: number, patch: Partial<Settings['children'][number]>) =>
    setDraft((d) => ({
      children: d.children.map((c, idx) => (idx === i ? { ...c, ...patch } : c)),
    }));

  const save = async () => {
    await onSave(draft);
    setOpen(false);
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
    </section>
  );
}
