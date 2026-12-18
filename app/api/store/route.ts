import { NextRequest, NextResponse } from 'next/server';
import { readStoreFromSqlite, writeStoreToSqlite } from '@/lib/db';
import { LvaraStore } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const store = readStoreFromSqlite();
    return NextResponse.json({ ok: true, store });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Gagal membaca database SQLite';
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = (await req.json()) as { store?: LvaraStore };
    if (
      !body?.store ||
      !Array.isArray(body.store.items) ||
      !Array.isArray(body.store.users)
    ) {
      return NextResponse.json(
        { ok: false, error: 'Payload store SQLite tidak valid' },
        { status: 400 }
      );
    }

    writeStoreToSqlite(body.store);
    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Gagal menyimpan ke database SQLite';
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
