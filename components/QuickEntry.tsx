'use client';

import { DayEntry, PLATFORMS, PlatformId, formatMinutes, platformTotal } from '@/lib/types';

interface Props {
  child: string;
  minutes: Record<PlatformId, number>;
  dailyLimit: number;
  saving: boolean;
  onChange: (platform: PlatformId, minutes: number) => void;
  onReset: () => void;
}

const STEPS = [-30, -15, -5, 5, 15, 30, 60];

export default function QuickEntry({ child, minutes, dailyLimit, saving, onChange, onReset }: Props) {
  const total = platformTotal(minutes);
  const over = total - dailyLimit;

  return (
    <section className="card">
      <header className="card-header">
        <h2>Daginvoer — {child}</h2>
        <span className={saving ? 'save-badge saving' : 'save-badge'}>
          {saving ? 'Opslaan…' : 'Automatisch opgeslagen'}
        </span>
      </header>

      {PLATFORMS.map((p) => (
        <div className="platform-row" key={p.id}>
          <span className="dot" style={{ background: p.color }} />
          <span className="platform-name">{p.label}</span>
          <div className="stepper">
            {STEPS.map((s) => (
              <button
                key={s}
                type="button"
                className="step-btn"
                disabled={s < 0 && (minutes[p.id] || 0) + s < 0}
                onClick={() => onChange(p.id, Math.max(0, (minutes[p.id] || 0) + s))}
              >
                {s > 0 ? `+${s}` : s}
              </button>
            ))}
            <input
              className="minutes-input"
              type="number"
              min={0}
              max={1440}
              value={minutes[p.id] || 0}
              onChange={(e) =>
                onChange(p.id, Math.max(0, Math.min(1440, Number(e.target.value) || 0)))
              }
            />
            <span className="minutes-label">min</span>
          </div>
        </div>
      ))}

      <footer className="total-row">
        <strong>Totaal {child}: {formatMinutes(total)}</strong>
        <span className={over > 0 ? 'limit over' : 'limit ok'}>
          {over > 0
            ? `${formatMinutes(over)} over de limiet`
            : `${formatMinutes(-over)} van de ${formatMinutes(dailyLimit)} limiet over`}
        </span>
        <button type="button" className="reset-btn" onClick={onReset}>
          Dag wissen
        </button>
      </footer>
    </section>
  );
}
