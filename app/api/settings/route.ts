import { NextRequest, NextResponse } from 'next/server';
import { getSettings, saveSettings } from '@/lib/store';
import { Child, Settings } from '@/lib/types';

export async function GET() {
  return NextResponse.json(await getSettings());
}

export async function PUT(request: NextRequest) {
  const body = (await request.json().catch(() => null)) as Partial<Settings> | null;
  if (!body || !Array.isArray(body.children)) {
    return NextResponse.json({ error: 'Ongeldige invoer' }, { status: 400 });
  }
  const children: Child[] = body.children
    .filter((c): c is Child => !!c && typeof c.name === 'string' && c.name.trim().length > 0)
    .map((c) => ({
      name: c.name.trim(),
      dailyLimitMinutes: Math.max(
        0,
        Math.min(1440, Math.round(Number(c.dailyLimitMinutes)) || 0),
      ),
    }));
  const saved: Settings = { children };
  await saveSettings(saved);
  return NextResponse.json(saved);
}
