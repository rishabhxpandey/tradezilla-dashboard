'use client';

const items = [
  { label: 'Dashboard', icon: '▦', active: true },
  { label: 'Day View', icon: '☀' },
  { label: 'Trade View', icon: '⇄' },
  { label: 'Notebook', icon: '✎' },
  { label: 'Reports', icon: '◨' },
  { label: 'Strategies', icon: '◈' },
];

const extras = [
  { label: 'Trade Replay', icon: '▶' },
  { label: 'Progress Tracker', icon: '❏' },
  { label: 'Resources', icon: '⌘' },
];

export default function Sidebar({ onAddTrade }) {
  return (
    <aside className="w-[220px] shrink-0 h-screen sticky top-0 border-r border-border bg-[#0f1218] p-4 flex flex-col gap-2">
      <div className="flex items-center gap-2 px-2 py-3">
        <div className="w-8 h-8 rounded-md bg-gradient-to-br from-accent to-accent2 grid place-items-center text-white font-bold">T</div>
        <span className="font-semibold tracking-wide text-text">TRADEZILLA</span>
      </div>

      <button
        onClick={onAddTrade}
        className="mt-2 w-full rounded-lg bg-gradient-to-r from-accent to-accent2 px-3 py-2 text-sm font-medium text-white shadow hover:brightness-110"
      >
        + Add Trade
      </button>

      <nav className="mt-4 flex flex-col gap-0.5">
        {items.map((it) => (
          <NavItem key={it.label} {...it} />
        ))}
      </nav>

      <div className="mt-4 border-t border-border pt-3 flex flex-col gap-0.5">
        {extras.map((it) => (
          <NavItem key={it.label} {...it} />
        ))}
      </div>
    </aside>
  );
}

function NavItem({ label, icon, active }) {
  return (
    <a
      href="#"
      className={`flex items-center gap-3 px-3 py-2 text-sm rounded-lg ${
        active ? 'bg-panel2 text-text' : 'text-muted hover:text-text hover:bg-panel2/50'
      }`}
      onClick={(e) => e.preventDefault()}
    >
      <span className="w-4 text-center">{icon}</span>
      {label}
    </a>
  );
}
