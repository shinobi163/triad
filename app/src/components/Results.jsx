// Building blocks for every game's results screen.
import { useState } from 'react';

export function Stat({ label, value }) {
  return (
    <div className="text-center">
      <div className="font-display text-2xl font-bold tabular-nums">{value}</div>
      <div className="text-[0.7rem] font-semibold uppercase tracking-wider text-muted">{label}</div>
    </div>
  );
}

export function StatRow({ children }) {
  return <div className="box grid auto-cols-fr grid-flow-col gap-2 py-3">{children}</div>;
}

async function copy(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const t = document.createElement('textarea');
    t.value = text;
    document.body.appendChild(t);
    t.select();
    const ok = document.execCommand('copy');
    t.remove();
    return ok;
  }
}

// Share (+ an optional next step), and the way back to all games.
export function ResultActions({ shareText, onNext, nextLabel = 'Next →', onHome }) {
  const [copied, setCopied] = useState(null);   // null | 'ok' | 'failed'
  const share = async () => {
    setCopied((await copy(shareText())) ? 'ok' : 'failed');
    setTimeout(() => setCopied(null), 1800);
  };
  return (
    <>
      <div className="mt-6 flex gap-3">
        <button type="button" onClick={share} className="press flex-1 rounded-xl border-2.5 border-ink bg-card py-3 font-display font-bold shadow-hard">
          {copied === 'ok' ? 'Copied ✓' : copied === 'failed' ? "Couldn't copy" : 'Share'}
        </button>
        {onNext && (
          <button type="button" onClick={onNext} className="press flex-1 rounded-xl border-2.5 border-ink bg-ink py-3 font-display font-bold text-white shadow-hard">
            {nextLabel}
          </button>
        )}
      </div>
      {onHome && (
        <button type="button" onClick={onHome} className="mx-auto mt-4 block rounded-md px-3 py-2 text-sm font-semibold underline underline-offset-4 hover:bg-black/5">
          ‹ Back to all games
        </button>
      )}
    </>
  );
}
