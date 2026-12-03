'use client';

import { DayEntry, PLATFORMS, formatMinutes, platformTotal } from '@/lib/types';
import { dutchDayLabel, weekDays } from '@/lib/dates';

interface Props {
  monday: string;
  entries: DayEntry[];
}

export default function WeekOverview({ monday, entries }: Props) {
  const days = weekDays(monday);
  const byDate = new Map(entries.map((e) => [e.date, e]));
  const maxTotal = Math.max(60, ...days.map((d) => platformTotal(byDate.get(d)?.minutes)));

  const weekTotals = Object.fromEntries(
    PLATFORMS.map((p) => [
      p.id,
      days.reduce((sum, d) => sum + (byDate.get(d)?.minutes?.[p.id] || 0), 0),
    ]),
  ) as Record<(typeof PLATFORMS)[number]['id'], number>;
  const weekTotal = days.reduce((sum, d) => sum + platformTotal(byDate.get(d)?.minutes), 0);

  return (
    <section className="card">
      <h2>Deze week</h2>
      <div className="week-grid">
        {days.map((d) => {
          const m = byDate.get(d)?.minutes;
          const total = platformTotal(m);
          return (
            <div key={d} className="week-day">
              <span className="day-total">{total ? formatMinutes(total) : '–'}</span>
              <div className="stack">
                {PLATFORMS.map((p) => {
                  const v = m?.[p.id] || 0;
                  if (!v) return null;
                  return (
                    <div
                      key={p.id}
                      className="seg"
                      style={{ height: `${(v / maxTotal) * 100}%`, background: p.color }}
                      title={`${p.label}: ${formatMinutes(v)}`}
                    />
                  );
                })}
              </div>
              <span className="day-label">{dutchDayLabel(d)}</span>
            </div>
          );
        })}
      </div>

      <table className="week-table">
        <thead>
          <tr>
            <th>Platform</th>
            <th className="num">Totaal week</th>
            <th className="num">Gem. per dag</th>
          </tr>
        </thead>
        <tbody>
          {PLATFORMS.map((p) => (
            <tr key={p.id}>
              <td>
                <span className="dot" style={{ background: p.color }} /> {p.label}
              </td>
              <td className="num">{formatMinutes(weekTotals[p.id])}</td>
              <td className="num">{formatMinutes(Math.round(weekTotals[p.id] / 7))}</td>
            </tr>
          ))}
          <tr>
            <td>
              <strong>Totaal alle apparaten</strong>
            </td>
            <td className="num">
              <strong>{formatMinutes(weekTotal)}</strong>
            </td>
            <td className="num">
              <strong>{formatMinutes(Math.round(weekTotal / 7))}</strong>
            </td>
          </tr>
        </tbody>
      </table>

      <div className="legend">
        {PLATFORMS.map((p) => (
          <span key={p.id}>
            <span className="dot" style={{ background: p.color }} /> {p.label}
          </span>
        ))}
      </div>
    </section>
  );
}
