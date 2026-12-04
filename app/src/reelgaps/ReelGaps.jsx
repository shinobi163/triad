import { useEffect, useRef, useState } from 'react';
import data from '../../../reelgaps/puzzles.json';
import { clueFor, isAnswer } from '../../../reelgaps/engine.mjs';
import { GameFrame, GiveUp, HowTo, useGame, useHowTo } from '../components/GameFrame.jsx';
import WordInput from '../components/WordInput.jsx';
import Modal from '../components/Modal.jsx';
import { ResultActions, Stat, StatRow } from '../components/Results.jsx';
import { formatTime } from '../format.js';
import { session } from '../session.js';
import { pick } from '../daily.js';

const LIMIT = data.seconds;

// Day n's theme and titles.
const dayOf = (day) => {
  const { theme, titles } = pick(data.days, day);
  return { theme, TITLES: titles, KEY: `reelgaps-${day}-${theme}` };
};

// log: one { title, solved } per title seen, in order.
const fresh = () => ({ index: 0, log: [], elapsed: 0, status: 'playing', shake: 0 });

const advance = (TITLES, state, solved) => {
  const log = [...state.log, { title: TITLES[state.index], solved }];
  const index = state.index + 1;
  return { ...state, log, index, status: index >= TITLES.length ? 'done' : 'playing' };
};

const reducerFor = ({ TITLES }) => (state, action) => {
  if (state.status !== 'playing') return state;
  switch (action.type) {
    case 'tick': {
      const elapsed = state.elapsed + 1;
      return { ...state, elapsed, status: elapsed >= LIMIT ? 'done' : 'playing' };
    }
    case 'answer':
      return isAnswer(action.text, TITLES[state.index]) ? advance(TITLES, state, true) : { ...state, shake: state.shake + 1 };
    case 'skip':
      return advance(TITLES, state, false);
    case 'giveUp':
      return { ...state, status: 'done', gaveUp: true };
    default:
      return state;
  }
};

const solvedCount = (s) => s.log.filter((l) => l.solved).length;

export function reelGapsResults(day) {
  const { KEY, TITLES } = dayOf(day);
  const s = session.get(KEY);
  return s?.status === 'done' ? [{ elapsed: s.elapsed, detail: `${solvedCount(s)} of ${TITLES.length} solved${s.gaveUp ? ' · gave up' : ''}` }] : [];
}

export default function ReelGaps({ day, onHome }) {
  const D = dayOf(day);
  const { TITLES, theme } = D;
  const [howTo, setHowTo] = useHowTo('reelgaps');
  const [state, dispatch] = useGame(D.KEY, reducerFor(D), fresh, { paused: howTo, day });
  const [showResults, setShowResults] = useState(false);
  const [flash, setFlash] = useState(false);
  const done = state.status === 'done';
  const solved = solvedCount(state);

  // Show results the moment time runs out or the last title goes.
  const wasDone = useRef(done);
  useEffect(() => {
    if (done && !wasDone.current) setShowResults(true);
    wasDone.current = done;
  }, [done]);

  const submit = (text) => {
    const right = isAnswer(text, TITLES[state.index]);
    dispatch({ type: 'answer', text });
    if (right) {
      setFlash(true);
      setTimeout(() => setFlash(false), 350);
    }
    return right;   // keep a wrong answer in the box to edit
  };

  return (
    <GameFrame game="reelgaps" title="Reel Gaps" clock={formatTime(Math.max(0, LIMIT - state.elapsed))} onHome={onHome} onHelp={() => setHowTo(true)}>
      {howTo ? (
        <HowTo
          onPlay={() => setHowTo(false)}
          playLabel={`Start · ${LIMIT} seconds`}
          lines={[
            <>Each clue is a movie title with its <b>vowels and spaces removed</b>. Y stays.</>,
            <>Today's {TITLES.length} titles share one theme: <b>{theme}</b>. Type the full title; spaces and capitals don't matter.</>,
            <>Solve as many as you can in {LIMIT} seconds. Stuck? Skip.</>,
          ]}
          example={<p className="font-mono">THSCLNTWRK → THE SOCIAL NETWORK</p>}
        />
      ) : done ? (
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <p className="font-display text-3xl font-bold">{solved} solved</p>
          <button type="button" onClick={() => setShowResults(true)} className="press mt-6 w-full rounded-xl border-2.5 border-ink bg-ink py-3 font-display font-bold text-white shadow-[4px_4px_0_var(--accent)]">
            Results
          </button>
        </div>
      ) : (
        <>
          <p className="mt-6 text-center"><span className="inline-block rounded-lg border-2 border-ink bg-[var(--accent)] px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] shadow-hard-sm">Theme: {theme}</span></p>
          <p className="mt-1 text-center text-sm text-muted">
            Solved <b className="font-mono text-ink">{solved}</b> · Title {state.index + 1} of {TITLES.length}
          </p>
          <p
            className={`mt-8 break-all text-center font-mono text-3xl font-bold tracking-[0.25em] transition-colors sm:text-4xl ${flash ? 'text-ok' : ''}`}
            aria-label="Clue"
          >
            {clueFor(TITLES[state.index])}
          </p>
          <div className="mt-10">
            <WordInput onSubmit={submit} placeholder="Movie title" shake={state.shake} />
            <button type="button" onClick={() => dispatch({ type: 'skip' })} className="press rounded-lg border-2 border-ink bg-card px-4 py-2 text-sm font-semibold shadow-hard-sm mx-auto mt-4 block">
              Skip ›
            </button>
            <div className="mt-6">
              <GiveUp onGiveUp={() => dispatch({ type: 'giveUp' })} />
            </div>
          </div>
        </>
      )}

      {showResults && (
        <Modal title={state.gaveUp ? 'The answers' : state.elapsed >= LIMIT ? "Time's up" : 'All done'} onClose={() => setShowResults(false)}>
          <StatRow>
            <Stat label="Solved" value={`${solved}/${TITLES.length}`} />
            <Stat label="Time" value={formatTime(state.elapsed)} />
          </StatRow>
          {/* every title, including ones the clock or Give up cut off */}
          <ul className="mt-4 space-y-1 text-sm">
            {TITLES.map((title, i) => {
              const ok = state.log[i]?.solved;
              return (
                <li key={title} className="flex gap-2">
                  <span className={ok ? 'text-ok' : 'text-bad'}>{ok ? '✓' : '✕'}</span>
                  <span className="font-mono text-muted">{clueFor(title)}</span>
                  <span className="ml-auto text-right font-semibold">{title}</span>
                </li>
              );
            })}
          </ul>
          <ResultActions
            onHome={onHome}
            shareText={() => `Wits #${day} · Reel Gaps (${theme})\n🎬 ${solved}/${TITLES.length} in ${LIMIT}s\n${TITLES.map((_, i) => (state.log[i]?.solved ? '🟩' : '⬜')).join('')}`}
          />
        </Modal>
      )}
    </GameFrame>
  );
}
