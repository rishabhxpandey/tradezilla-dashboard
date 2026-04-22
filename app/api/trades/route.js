import { NextResponse } from 'next/server';
import { listTrades, countTrades, clearTrades, insertTrades } from '../../../lib/db';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const url = new URL(req.url);
  const limit = Number(url.searchParams.get('limit') || 100);
  const offset = Number(url.searchParams.get('offset') || 0);
  const trades = listTrades({ limit, offset });
  return NextResponse.json({ trades, total: countTrades() });
}

export async function DELETE() {
  clearTrades();
  return NextResponse.json({ ok: true });
}

export async function POST(req) {
  // Manual trade entry
  const body = await req.json();
  const inserted = insertTrades([
    {
      symbol: (body.symbol || '').toUpperCase(),
      side: body.side || 'LONG',
      qty: Number(body.qty || 0),
      entry_price: Number(body.entry_price || 0),
      exit_price: Number(body.exit_price || 0),
      entry_time: body.entry_time,
      exit_time: body.exit_time,
      pnl: Number(body.pnl || 0),
      fees: Number(body.fees || 0),
      strategy: body.strategy || null,
      notes: body.notes || null,
      source: 'manual',
    },
  ]);
  return NextResponse.json({ inserted });
}
