'use client';
import { useRef, useState } from 'react';

export default function CsvUpload({ open, onClose, onUploaded }) {
  const inputRef = useRef(null);
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  async function upload(file) {
    setBusy(true);
    setStatus({ type: 'info', msg: `Uploading ${file.name}…` });
    const fd = new FormData();
    fd.append('file', file);
    try {
      const r = await fetch('/api/upload', { method: 'POST', body: fd });
      const j = await r.json();
      if (!r.ok) {
        setStatus({ type: 'error', msg: j.error || 'Upload failed', details: j });
      } else {
        setStatus({
          type: 'success',
          msg: `Inserted ${j.inserted} new trades (${j.duplicates_skipped} duplicates skipped). Format: ${j.format}.`,
        });
        onUploaded?.();
      }
    } catch (e) {
      setStatus({ type: 'error', msg: e.message });
    } finally {
      setBusy(false);
    }
  }

  async function clearAll() {
    if (!confirm('Delete all trades from the local database?')) return;
    const r = await fetch('/api/trades', { method: 'DELETE' });
    if (r.ok) {
      setStatus({ type: 'success', msg: 'All trades cleared.' });
      onUploaded?.();
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onClick={onClose}>
      <div className="panel p-6 w-full max-w-lg" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">Import trades from CSV</h3>
          <button onClick={onClose} className="text-muted hover:text-text">✕</button>
        </div>

        <p className="muted mb-3">
          Supported: <b className="text-text">Thinkorswim Account Statement</b> (Monitor → Account Statement →
          export to file), or a generic CSV with columns like <i>symbol, side, qty, entry_price, exit_price, entry_time, exit_time, pnl</i>.
        </p>

        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files?.[0];
            if (f) upload(f);
          }}
          className="border-2 border-dashed border-border rounded-lg p-8 text-center text-muted hover:border-accent cursor-pointer"
          onClick={() => inputRef.current?.click()}
        >
          <div className="text-2xl mb-2">📄</div>
          <div className="text-sm">Drag & drop a CSV here, or click to choose</div>
          <input
            ref={inputRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) upload(f);
            }}
          />
        </div>

        {status && (
          <div
            className={`mt-4 text-sm p-3 rounded-lg border ${
              status.type === 'error'
                ? 'border-danger/50 bg-danger/10 text-danger'
                : status.type === 'success'
                ? 'border-success/50 bg-success/10 text-success'
                : 'border-border bg-panel2 text-muted'
            }`}
          >
            {status.msg}
            {status.details && (
              <pre className="mt-2 text-[10px] overflow-auto text-muted">
                {JSON.stringify(status.details, null, 2)}
              </pre>
            )}
          </div>
        )}

        <div className="mt-4 flex justify-between">
          <button onClick={clearAll} className="text-xs text-danger hover:underline">Clear all trades</button>
          <button onClick={onClose} className="text-xs border border-border rounded px-3 py-1.5">Done</button>
        </div>

        <div className="mt-3 muted text-xs">
          {busy ? 'Working…' : ''}
        </div>
      </div>
    </div>
  );
}
