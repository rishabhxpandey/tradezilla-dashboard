'use client';

export default function Topbar({ onUploadClick, lastImport }) {
  return (
    <div className="flex items-center justify-between px-6 py-4 border-b border-border">
      <div>
        <h1 className="text-xl font-semibold">Dashboard</h1>
        <div className="muted mt-1">
          Last import: <span className="text-text">{lastImport || '—'}</span>
          <button
            onClick={onUploadClick}
            className="ml-3 text-accent hover:underline"
          >
            Resync / Upload CSV
          </button>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Badge>$ USD</Badge>
        <Badge>▣ Filters</Badge>
        <Badge>📅 Date range</Badge>
        <Badge>👥 All accounts</Badge>
      </div>
    </div>
  );
}

function Badge({ children }) {
  return (
    <button className="px-3 py-1.5 rounded-lg border border-border bg-panel text-xs text-muted hover:text-text">
      {children}
    </button>
  );
}
