import { GAMES } from './games.js';
import { formatTime } from './format.js';
import { dateOf, dayNumber } from './daily.js';
import { streak } from './streak.js';
import { GAME_COLOR } from './theme.js';

function Flame() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-3.5 2-5.5 1.5 1.5 2 2.5 2 2.5S12 7 12 3z" />
    </svg>
  );
}

// A badge beside the title: "4-day streak", "Best 7" when that's higher, and
// a nudge when today still needs a game.
function Streak() {
  const { current, best, today } = streak();
  if (!best) return null;
  return (
    <div className="text-right" aria-label="Streak">
      <span className="inline-flex items-center gap-1.5 rounded-lg border-2.5 border-ink bg-[#B6FF00] px-2.5 py-1 text-sm font-bold shadow-hard-sm">
        <Flame />
        {current}-day streak
      </span>
      {(best > current || (!today && current > 0)) && (
        <p className="mt-1.5 text-xs text-muted">
          {best > current && `Best ${best}`}
          {best > current && !today && current > 0 && ' · '}
          {!today && current > 0 && 'Play today to keep it'}
        </p>
      )}
    </div>
  );
}

// The day switcher's arrows: ‹ goes back a day, › forward (up to today).
function Arrow({ label, onClick, disabled, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="press grid h-10 w-10 flex-none place-items-center rounded-xl border-2.5 border-ink bg-card font-display text-xl font-bold shadow-hard-sm disabled:invisible"
    >
      {children}
    </button>
  );
}

export default function Hub({ day, latest, onDay, onOpen }) {
  const isToday = day === dayNumber();
  const date = dateOf(day).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  const games = GAMES.map((g) => ({ ...g, finished: g.results(day) }));
  const doneCount = games.filter((g) => g.finished.length).length;

  return (
    <div className="min-h-[100dvh] bg-paper">
      <main className="mx-auto max-w-md px-4 pb-12 pt-10 sm:pt-16">
        <div className="flex items-start justify-between gap-4">
          <h1 className="font-display text-6xl font-bold leading-[0.9] tracking-tighter [text-shadow:4px_4px_0_#FF2E93]">Wits</h1>
          <Streak />
        </div>
        <div className="mt-5 flex items-center gap-2">
          <Arrow label="Previous day" onClick={() => onDay(day - 1)} disabled={day <= 1}>‹</Arrow>
          <p className="flex-1 text-center text-sm" aria-live="polite">
            <b className="font-display text-base">#{day}</b> · {isToday ? 'Today' : date} · {doneCount} of {games.length} played
          </p>
          <Arrow label="Next day" onClick={() => onDay(day + 1)} disabled={day >= latest}>›</Arrow>
        </div>

        <ul className="mt-6 space-y-3.5">
          {games.map((g) => (
            <li key={g.id}>
              <button
                type="button"
                onClick={() => onOpen(g.id)}
                className="press box flex w-full items-stretch overflow-hidden rounded-2xl p-0 text-left"
              >
                <span className="w-3.5 flex-none border-r-2.5 border-ink" style={{ background: GAME_COLOR[g.id] }} aria-hidden="true" />
                <span className="min-w-0 flex-1 px-3.5 py-3">
                  <span className="block font-display text-xl font-bold">{g.name}</span>
                  <span className="block text-sm text-muted">{g.blurb}</span>
                  {g.finished.map((r, i) => (
                    <span key={i} className="mr-1.5 mt-1.5 inline-block rounded-full border-2 border-ink bg-okbg px-2 py-0.5 font-mono text-xs font-bold tabular-nums">
                      ✓ {r.label ? `${r.label} · ` : ''}
                      {formatTime(r.elapsed)} · {r.detail}
                    </span>
                  ))}
                </span>
                <span className="flex flex-none items-center pr-3.5 font-display text-2xl font-bold" aria-hidden="true">›</span>
              </button>
            </li>
          ))}
        </ul>

        <p className="mt-6 text-xs text-muted">
          New puzzles every midnight. {isToday ? (day > 1 ? 'Use ‹ to play earlier days.' : '') : <button type="button" onClick={() => onDay(dayNumber())} className="font-semibold text-ink underline">Back to today</button>}
          {' '}Progress is saved in this browser.
        </p>
      </main>
    </div>
  );
}
