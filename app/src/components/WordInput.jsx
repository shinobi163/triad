// A single text box for typing a word or title. Enter (or the button)
// submits; the parent says whether to shake via the `shake` counter.
import { useEffect, useRef, useState } from 'react';

export default function WordInput({ onSubmit, maxLength, placeholder, buttonLabel = 'Enter', shake = 0, disabled, autoFocus = true }) {
  const [value, setValue] = useState('');
  const [shaking, setShaking] = useState(false);
  const input = useRef(null);

  useEffect(() => {
    if (!shake) return undefined;
    setShaking(true);
    const id = setTimeout(() => setShaking(false), 260);
    return () => clearTimeout(id);
  }, [shake]);

  const submit = (e) => {
    e.preventDefault();
    const word = value.trim().toUpperCase();
    if (!word || disabled) return;
    // The parent decides; clear only when it accepts (returns true).
    if (onSubmit(word) !== false) setValue('');
    input.current?.focus();
  };

  return (
    <form onSubmit={submit} className={`flex gap-2.5 ${shaking ? 'animate-shake' : ''}`}>
      <input
        ref={input}
        value={value}
        onChange={(e) => setValue(e.target.value.toUpperCase())}
        maxLength={maxLength}
        placeholder={placeholder}
        disabled={disabled}
        autoFocus={autoFocus}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="characters"
        spellCheck={false}
        aria-label={placeholder}
        className="min-w-0 flex-1 rounded-xl border-2.5 border-ink bg-card px-4 py-3 font-mono text-lg font-bold uppercase tracking-[0.2em] shadow-hard outline-none placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:text-ink/50 focus:shadow-[4px_4px_0_var(--accent,#121212)] focus-visible:outline-none disabled:opacity-50"
      />
      <button type="submit" disabled={disabled} className="press rounded-xl border-2.5 border-ink bg-ink px-5 font-display font-bold text-white shadow-[4px_4px_0_var(--accent,#121212)] disabled:opacity-40">
        {buttonLabel}
      </button>
    </form>
  );
}
