import Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';

let _db = null;

function getDbPath() {
  const dataDir = path.join(process.cwd(), 'data');
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
  return path.join(dataDir, 'tradezilla.db');
}

export function db() {
  if (_db) return _db;
  _db = new Database(getDbPath());
  _db.pragma('journal_mode = WAL');
  _db.exec(`
    CREATE TABLE IF NOT EXISTS trades (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      symbol TEXT NOT NULL,
      side TEXT NOT NULL,              -- LONG | SHORT
      qty REAL NOT NULL,
      entry_price REAL NOT NULL,
      exit_price REAL NOT NULL,
      entry_time TEXT NOT NULL,        -- ISO 8601
      exit_time TEXT NOT NULL,         -- ISO 8601
      pnl REAL NOT NULL,
      fees REAL NOT NULL DEFAULT 0,
      strategy TEXT,
      notes TEXT,
      source TEXT NOT NULL DEFAULT 'manual',
      external_id TEXT,                -- dedupe key from CSV
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_trades_exit_time ON trades(exit_time);
    CREATE INDEX IF NOT EXISTS idx_trades_symbol ON trades(symbol);
    CREATE UNIQUE INDEX IF NOT EXISTS idx_trades_external ON trades(external_id) WHERE external_id IS NOT NULL;
  `);
  return _db;
}

export function insertTrades(trades) {
  const stmt = db().prepare(`
    INSERT OR IGNORE INTO trades
      (symbol, side, qty, entry_price, exit_price, entry_time, exit_time, pnl, fees, strategy, notes, source, external_id)
    VALUES (@symbol, @side, @qty, @entry_price, @exit_price, @entry_time, @exit_time, @pnl, @fees, @strategy, @notes, @source, @external_id)
  `);
  const tx = db().transaction((rows) => {
    let inserted = 0;
    for (const r of rows) {
      const info = stmt.run({
        symbol: r.symbol,
        side: r.side,
        qty: r.qty,
        entry_price: r.entry_price,
        exit_price: r.exit_price,
        entry_time: r.entry_time,
        exit_time: r.exit_time,
        pnl: r.pnl,
        fees: r.fees ?? 0,
        strategy: r.strategy ?? null,
        notes: r.notes ?? null,
        source: r.source ?? 'manual',
        external_id: r.external_id ?? null,
      });
      if (info.changes > 0) inserted += 1;
    }
    return inserted;
  });
  return tx(trades);
}

export function listTrades({ limit = 500, offset = 0 } = {}) {
  return db()
    .prepare(`SELECT * FROM trades ORDER BY exit_time DESC LIMIT ? OFFSET ?`)
    .all(limit, offset);
}

export function allTrades() {
  return db().prepare(`SELECT * FROM trades ORDER BY exit_time ASC`).all();
}

export function clearTrades() {
  db().exec(`DELETE FROM trades`);
}

export function countTrades() {
  return db().prepare(`SELECT COUNT(*) AS c FROM trades`).get().c;
}
