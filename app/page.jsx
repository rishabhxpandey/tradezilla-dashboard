'use client';

import { useCallback, useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import KpiRow from './components/KpiRow';
import ZellaScore from './components/ZellaScore';
import ProgressTracker from './components/ProgressTracker';
import DailyCumulativePnL from './components/DailyCumulativePnL';
import NetDailyPnL from './components/NetDailyPnL';
import RecentTrades from './components/RecentTrades';
import AccountBalance from './components/AccountBalance';
import Drawdown from './components/Drawdown';
import TradeTimePerformance from './components/TradeTimePerformance';
import TradeDurationPerformance from './components/TradeDurationPerformance';
import MonthlyCalendar from './components/MonthlyCalendar';
import CsvUpload from './components/CsvUpload';

export default function DashboardPage() {
  const [metrics, setMetrics] = useState(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [lastImport, setLastImport] = useState('—');

  const refresh = useCallback(async () => {
    const r = await fetch('/api/metrics', { cache: 'no-store' });
    const j = await r.json();
    setMetrics(j);
    setLastImport(new Date().toLocaleString());
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const m = metrics;

  return (
    <div className="flex min-h-screen bg-bg">
      <Sidebar onAddTrade={() => setUploadOpen(true)} />

      <main className="flex-1 min-w-0">
        <Topbar onUploadClick={() => setUploadOpen(true)} lastImport={lastImport} />

        {!m ? (
          <div className="p-10 text-muted">Loading…</div>
        ) : (
          <>
            <KpiRow m={m} />

            <div className="grid grid-cols-12 gap-4 px-6">
              <div className="col-span-4">
                <ZellaScore score={m.zellaScore} axes={m.zellaAxes} />
              </div>
              <div className="col-span-4">
                <ProgressTracker dailyPnL={m.dailyPnL} />
              </div>
              <div className="col-span-4">
                <DailyCumulativePnL data={m.equityCurve} />
              </div>
            </div>

            <div className="grid grid-cols-12 gap-4 px-6 mt-4">
              <div className="col-span-4">
                <NetDailyPnL data={m.dailyPnL} />
              </div>
              <div className="col-span-4">
                <RecentTrades />
              </div>
              <div className="col-span-4">
                <AccountBalance data={m.accountBalance} />
              </div>
            </div>

            <div className="grid grid-cols-12 gap-4 px-6 mt-4">
              <div className="col-span-8">
                <MonthlyCalendar dailyPnL={m.dailyPnL} />
              </div>
              <div className="col-span-4 flex flex-col gap-4">
                <TradeTimePerformance data={m.tradeTime} />
                <Drawdown data={m.drawdown} />
              </div>
            </div>

            <div className="grid grid-cols-12 gap-4 px-6 mt-4 pb-8">
              <div className="col-span-6">
                <TradeDurationPerformance data={m.tradeDuration} />
              </div>
              <div className="col-span-6 panel p-4 flex flex-col justify-center items-center text-center">
                <div className="panel-title mb-2">Summary</div>
                <div className="muted max-w-md">
                  {m.totalTrades === 0
                    ? 'No trades imported yet. Click "Resync / Upload CSV" at the top (or the +Add Trade button on the left) to import your Thinkorswim account statement.'
                    : `You've traded ${m.totalTrades} times over ${m.daysTraded} days. Net P&L is ${fmtMoney(m.netPnL)} with a profit factor of ${m.profitFactor.toFixed(2)}.`}
                </div>
              </div>
            </div>
          </>
        )}
      </main>

      <CsvUpload
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
        onUploaded={() => { refresh(); }}
      />
    </div>
  );
}

function fmtMoney(n) {
  const v = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${n < 0 ? '-' : ''}$${v}`;
}
