import { NextResponse } from 'next/server';
import { parseCsv } from '../../../lib/csv-parser';
import { insertTrades } from '../../../lib/db';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const form = await req.formData();
    const file = form.get('file');
    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }
    const text = await file.text();
    const parsed = parseCsv(text);
    if (!parsed.trades.length) {
      return NextResponse.json(
        {
          error: 'No trades parsed from CSV',
          detected_format: parsed.format,
          sections: parsed.sections,
          sample_errors: parsed.errors?.slice(0, 5) ?? [],
        },
        { status: 400 },
      );
    }
    const inserted = insertTrades(parsed.trades);
    return NextResponse.json({
      ok: true,
      inserted,
      parsed: parsed.trades.length,
      duplicates_skipped: parsed.trades.length - inserted,
      format: parsed.format,
    });
  } catch (e) {
    return NextResponse.json({ error: e.message, stack: e.stack }, { status: 500 });
  }
}
