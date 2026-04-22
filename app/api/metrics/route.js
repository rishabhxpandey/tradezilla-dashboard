import { NextResponse } from 'next/server';
import { allTrades } from '../../../lib/db';
import { summarize } from '../../../lib/metrics';

export const dynamic = 'force-dynamic';

export async function GET() {
  const trades = allTrades();
  const summary = summarize(trades);
  return NextResponse.json(summary);
}
