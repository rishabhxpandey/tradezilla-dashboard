# Tradezilla Dashboard

A local-first trading journal & analytics dashboard. Inspired by Tradezella.
Everything runs on your own machine — no cloud, no account, no subscription.
Trades are stored in a local SQLite file (`data/tradezilla.db`) that never
leaves your computer.

## Features

- **Core KPIs**: Net P&L, Trade win %, Profit factor, Day win %, Avg win/loss
- **Zella-style radar score** across six dimensions
- **Equity curve** (daily cumulative P&L)
- **Net daily P&L** bar chart
- **Monthly calendar** with per-day P&L + per-week totals
- **Drawdown** area chart
- **Progress tracker** heatmap (GitHub-contributions style)
- **Trade time performance** & **Trade duration performance** scatters
- **Recent trades** table & account balance line
- **CSV import** — supports Thinkorswim Account Statement export + a
  generic pre-paired-trades format

## Quick start

```bash
# 1. clone
git clone <your-repo-url> tradezilla-dashboard
cd tradezilla-dashboard

# 2. install dependencies
npm install

# 3. run the app
npm run dev

# 4. open http://localhost:3000
```

> **Windows users:** `better-sqlite3` is a native module. `npm install` will
> download a prebuilt binary automatically. If you ever see a "gyp" build
> error, install the build tools: `npm install --global --production windows-build-tools`
> (run in an elevated PowerShell) or install [Node.js](https://nodejs.org/) v20+.

## Importing trades from Thinkorswim

Thinkorswim (and Schwab's thinkorswim) do not have a public real-time API for
retail traders. The supported workflow is **CSV export**.

### Export from Thinkorswim desktop

1. Open **Monitor → Account Statement**
2. Choose the date range you want to analyze
3. Click the **gear/menu icon** in the top-right of the statement → **Export to File...**
4. Save as `.csv`

The exported file contains several sections — the one this dashboard reads
is **Account Trade History**, which has columns:

```
Exec Time, Spread, Side, Qty, Pos Effect, Symbol, Exp, Strike, Type, Price, Net Price, Order Type
```

### How Thinkorswim CSV maps to the dashboard

| Thinkorswim column | Dashboard field | Notes |
| --- | --- | --- |
| `Exec Time` | `entry_time` / `exit_time` | Pair of executions → one trade |
| `Side` (BUY/SELL) + `Pos Effect` (TO OPEN / TO CLOSE) | `side` (LONG / SHORT) | `BUY TO OPEN` = long entry, `SELL TO CLOSE` = long exit, etc. |
| `Qty` | `qty` | Absolute value; matched FIFO against open lot |
| `Symbol` | `symbol` | |
| `Price` / `Net Price` | `entry_price`, `exit_price` | |
| *computed* | `pnl` | `(exit − entry) × qty` for longs, negated for shorts |

The parser FIFO-matches `TO OPEN` executions with subsequent `TO CLOSE`
executions per symbol, producing one completed round-trip trade per match
(including partial closes). Options, futures, and multi-leg spreads will be
imported if the `Pos Effect` column is present; complex spreads will pair
leg-by-leg which may not reflect how you think of the position.

### Importing

1. Click **+ Add Trade** (or "Resync / Upload CSV" in the header)
2. Drag the `.csv` onto the drop zone
3. The dashboard parses and inserts new trades (duplicates are skipped via a
   unique `external_id`, so re-importing the same export is safe)

### Testing without a real export

Use `sample-data/thinkorswim-sample.csv` to see what a populated dashboard
looks like.

### Don't have Thinkorswim?

You can also upload a generic CSV with these columns (see
`sample-data/generic-sample.csv`):

```
symbol, side, qty, entry_price, exit_price, entry_time, exit_time, pnl, fees
```

## Where is my data?

- SQLite file: `data/tradezilla.db`
- It's listed in `.gitignore` — it will **never** be committed to the repo.
- To wipe everything, delete the file or click "Clear all trades" in the
  upload dialog.

## Tech stack

- **Next.js 14** (App Router) + **React 18**
- **Tailwind CSS** for styling
- **Recharts** for charts
- **better-sqlite3** for local persistence
- **PapaParse** for CSV parsing
- **date-fns** for date math

## Project layout

```
app/
  layout.jsx / page.jsx       # dashboard entry
  components/                 # all UI widgets
  api/
    metrics/route.js          # computed summary
    trades/route.js           # list / delete / manual add
    upload/route.js           # CSV ingest
lib/
  db.js                       # better-sqlite3 init + schema
  metrics.js                  # all derived stats
  csv-parser.js               # Thinkorswim + generic CSV parsers
data/                         # SQLite db lives here (gitignored)
sample-data/                  # example CSVs
```

## Notes on integrations

- **Live API**: Schwab's API (the successor to TD Ameritrade's) is
  application-gated and not practical for a personal dashboard. CSV is the
  realistic path for now.
- **Other brokers**: The generic CSV format will accept any broker's export
  once you massage column headers. Add new format detectors inside
  `lib/csv-parser.js` if needed.

## License

MIT — go nuts.
