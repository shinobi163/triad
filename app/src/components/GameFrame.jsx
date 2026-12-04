// What every game shares: the top bar, the How-to screen and the game state.
import { useEffect, useReducer, useState } from 'react';
import { session } from '../session.js';
import { markPlayed } from '../streak.js';
import { GAME_COLOR } from '../theme.js';

// ‹ Games on the left is always the way out. Leaving keeps the game as it is
// (saved in this browser), so there is nothing to confirm. `game` picks the
// header colour, also set as --accent for anything inside that wants it.
export function GameFrame({ game, title, clock, onHome, onHelp, children }) {
  const accent = GAME_COLOR[game] ?? '#FFFFFF';
  return (
    <div className="flex min-h-[100dvh] flex-col bg-paper" style={{ '--accent': accent }}>
      <header className="border-b-2.5 border-ink" style={{ background: accent }}>
        <div className="mx-auto grid h-14 max-w-md grid-cols-[1fr_auto_1fr] items-center px-4">
          <button
            type="button"
            onClick={onHome}
            className="-ml-2 justify-self-start rounded-md px-2 py-1.5 text-sm font-bold hover:bg-black/10"
            aria-label="Back to all games"
          >
            ‹ Games
          </button>
          <h1 className="font-display text-xl font-bold">{title}</h1>
          <div className="flex items-center gap-2 justify-self-end">
            {clock != null && (
              <span className="rounded-lg border-2 border-ink bg-card px-2 py-0.5 font-mono text-sm font-bold tabular-nums" aria-label="Time">
                {clock}
              </span>
            )}
            {onHelp && (
              <button type="button" onClick={onHelp} className="press grid h-8 w-8 place-items-center rounded-lg border-2 border-ink bg-card text-sm font-bold shadow-hard-sm" aria-label="How to play">
                ?
              </button>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 pb-8">{children}</main>
    </div>
  );
}

// Three short lines, one example, and Play. `children` sits above Play
// (Lockpick puts its word-length choice there).
export function HowTo({ lines, example, onPlay, playLabel = 'Play', children }) {
  return (
    <div className="flex flex-1 flex-col pt-8">
      <h2 className="font-display text-2xl font-bold">How to play</h2>
      <ol className="mt-4 space-y-3 text-[1.05rem] leading-snug">
        {lines.map((line, i) => (
          <li key={i} className="flex gap-3">
            <span className="grid h-6 w-6 flex-none place-items-center rounded-md border-2 border-ink font-mono text-xs font-bold" style={{ background: 'var(--accent)' }}>{i + 1}</span>
            <span>{line}</span>
          </li>
        ))}
      </ol>
      {example && <div className="box mt-6 p-4 text-sm">{example}</div>}
      {children}
      <button type="button" onClick={onPlay} className="press mt-auto w-full rounded-xl border-2.5 border-ink bg-ink py-3.5 font-display text-lg font-bold text-white shadow-[4px_4px_0_var(--accent)]">
        {playLabel}
      </button>
    </div>
  );
}

// The How-to shows the first time you open a game; ? brings it back.
export function useHowTo(id) {
  const key = `howto-${id}`;
  const [open, setOpen] = useState(() => !session.get(key));
  useEffect(() => {
    if (!open) session.set(key, true);
  }, [key, open]);
  return [open, setOpen];
}

// A game's state, saved under `key` so leaving, reloading or coming back
// later resumes it. The reducer must handle { type: 'tick' }, which arrives
// once a second while status is 'playing' and the game isn't paused.
// Finishing day `day`'s game on that day counts towards the streak.
export function useGame(key, reducer, init, { paused, day }) {
  const [state, dispatch] = useReducer(reducer, key, (k) => session.get(k) ?? init());

  useEffect(() => {
    session.set(key, state);
  }, [key, state]);

  useEffect(() => {
    if (state.status === 'done') markPlayed(day);
  }, [state.status, day]);

  useEffect(() => {
    if (state.status !== 'playing' || paused) return undefined;
    const id = setInterval(() => {
      if (!document.hidden) dispatch({ type: 'tick' });
    }, 1000);
    return () => clearInterval(id);
  }, [state.status, paused]);

  return [state, dispatch];
}

// Ends the game and shows the answer. The first tap asks to be sure, so a
// stray tap can't end a game.
export function GiveUp({ onGiveUp }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return undefined;
    const id = setTimeout(() => setArmed(false), 3000);
    return () => clearTimeout(id);
  }, [armed]);
  return (
    <button
      type="button"
      onClick={() => (armed ? onGiveUp() : setArmed(true))}
      className={`press mx-auto block rounded-lg border-2 border-ink px-4 py-2 text-sm font-semibold shadow-hard-sm ${armed ? 'bg-bad text-white' : 'bg-card text-ink'}`}
    >
      {armed ? 'Tap again to show the answer' : 'Give up'}
    </button>
  );
}
