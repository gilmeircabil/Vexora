import React, { useState } from 'react';
import { useMascot } from '../../context/MascotContext';
import { SquirrelMascot } from './SquirrelMascot';

export const FloatingMascotWidget: React.FC = () => {
  const { mood, isMinimized, setIsMinimized, triggerMood } = useMascot();
  const [customQuote, setCustomQuote] = useState<string | null>(null);

  // Safely check if we're on the dedicated full-screen Studio editor route
  let pathname = '';
  if (typeof window !== 'undefined' && window.location) {
    pathname = window.location.pathname;
  }

  const handleMascotClick = () => {
    setCustomQuote('Woohoo! Sparkle power!');
    triggerMood('celebrate', 2500);
  };

  const getSpeechText = () => {
    if (mood === 'celebrate') {
      return customQuote || 'Sparkle power! You got this!';
    }
    if (mood === 'crunch') {
      return 'Crunching code! High focus!';
    }
    return 'Hi! Ready to build something cool?';
  };

  // Do not render floating mascot on full-screen Studio Editor canvas
  if (pathname.startsWith('/studio/editor')) {
    return null;
  }

  if (isMinimized) {
    return (
      <div className="fixed bottom-5 right-5 z-40">
        <button
          onClick={() => setIsMinimized(false)}
          aria-label="Expand mascot"
          className="button group flex items-center gap-2 !px-3.5 !py-2.5 rounded-none bg-[var(--black)] text-white border border-white hover:border-[var(--cyan)] transition-colors duration-200 cursor-pointer"
        >
          {/* Mini Acorn Icon */}
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path d="M12 2 Q14 5 15 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path
              d="M6 9 C6 6 18 6 18 9 C 18 11 6 11 6 9 Z"
              fill="var(--cyan)"
              stroke="currentColor"
              strokeWidth="1.5"
            />
            <path d="M7 11 Q12 21 17 11" fill="var(--magenta)" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span className="text-xs font-bold uppercase tracking-widest">Mascot</span>
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Interactive Mascot Companion"
      className="fixed bottom-5 right-5 z-40 flex flex-col items-end pointer-events-auto select-none"
    >
      {/* Speech Bubble */}
      <div
        data-testid="mascot-speech-bubble"
        aria-live="polite"
        className="relative mb-2 max-w-[80vw] sm:max-w-[210px] rounded-none bg-[var(--rgb-panel)] text-white p-3 border border-white/50 text-xs font-medium leading-relaxed"
      >
        <div className="flex items-start justify-between gap-1 mb-1">
          <span className="font-mono font-bold text-[10px] tracking-widest uppercase text-[var(--cyan)]">
            Vexora Mascot
          </span>
          <button
            onClick={() => setIsMinimized(true)}
            aria-label="Minimize mascot"
            className="text-[var(--rgb-muted)] hover:text-white -mr-1 -mt-1 p-1 rounded-none hover:bg-white/10 transition-colors duration-200 cursor-pointer"
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
        </div>
        <p className="text-[11.5px] leading-snug text-white">{getSpeechText()}</p>
        {/* Bubble arrow pointing down to squirrel */}
        <div className="absolute -bottom-1.5 right-8 w-3 h-3 bg-[var(--rgb-panel)] border-r border-b border-white/50 transform rotate-45" />
      </div>

      {/* Mascot Animated Character */}
      <div className="relative group">
        <SquirrelMascot
          state={mood}
          size={110}
          onClick={handleMascotClick}
          className="drop-shadow-xl"
        />
      </div>
    </aside>
  );
};
