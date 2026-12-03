import { NextRequest, NextResponse } from 'next/server';
import { deleteEntry, getEntries, upsertEntry } from '@/lib/store';
import { DayEntry, PLATFORMS, emptyMinutes } from '@/lib/types';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  let entries = await getEntries();
  if (from) entries = entries.filter((e) => e.date >= from);
  if (to) entries = entries.filter((e) => e.date <= to);
  return NextResponse.json(entries);
}

export async function PUT(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as Partial<DayEntry> | null;
  if (
    !body ||
    typeof body.date !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(body.date) ||
    typeof body.child !== 'string' ||
    !body.child.trim()
  ) {
    return NextResponse.json({ error: 'Ongeldige invoer' }, { status: 400 });
  }
  const minutes = emptyMinutes();
  for (const p of PLATFORMS) {
    const n = Number((body.minutes as Record<string, unknown> | undefined)?.[p.id]);
    minutes[p.id] = Number.isFinite(n) ? Math.max(0, Math.min(1440, Math.round(n))) : 0;
  }
  const saved = await upsertEntry({ date: body.date, child: body.child.trim(), minutes });
  return NextResponse.json(saved);
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date');
  const child = searchParams.get('child');
  if (!date || !child) {
    return NextResponse.json({ error: 'date en child zijn verplicht' }, { status: 400 });
  }
  return NextResponse.json(await deleteEntry(date, child));
}
