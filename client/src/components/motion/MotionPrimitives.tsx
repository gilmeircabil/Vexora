import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useScroll,
  useSpring,
  useReducedMotion,
} from 'framer-motion';
import {
  VIEWPORT_ONCE,
  blurClearVariant,
  fadeInVariant,
  fadeUpVariant,
  heroWordVariant,
  pageTransitionVariants,
  scaleInVariant,
  staggerContainerVariant,
  staggerItemVariant,
  type PageTransitionMode,
} from './motionConfig.js';

export const MotionRoot: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <MotionConfig reducedMotion="user">{children}</MotionConfig>
);

const REVEAL_VARIANTS = {
  fadeUp: fadeUpVariant,
  fadeIn: fadeInVariant,
  blurClear: blurClearVariant,
  scaleIn: scaleInVariant,
} as const;

export interface ScrollRevealProps {
  children: React.ReactNode;
  variant?: keyof typeof REVEAL_VARIANTS;
  delay?: number;
  className?: string;
}

export const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  variant = 'fadeUp',
  delay = 0,
  className = '',
}) => (
  <motion.div
    variants={REVEAL_VARIANTS[variant]}
    initial="hidden"
    whileInView="visible"
    viewport={VIEWPORT_ONCE}
    transition={delay ? { delay } : undefined}
    className={className}
  >
    {children}
  </motion.div>
);

export interface StaggerGridProps {
  children: React.ReactNode;
  stagger?: number;
  delay?: number;
  immediate?: boolean;
  className?: string;
  'data-testid'?: string;
}

export const StaggerGrid: React.FC<StaggerGridProps> = ({
  children,
  stagger = 0.06,
  delay = 0,
  immediate = false,
  className = '',
  'data-testid': testId,
}) => (
  <motion.div
    data-testid={testId}
    variants={staggerContainerVariant(stagger, delay)}
    initial="hidden"
    animate={immediate ? 'visible' : undefined}
    whileInView={immediate ? undefined : 'visible'}
    viewport={immediate ? undefined : VIEWPORT_ONCE}
    className={className}
  >
    {children}
  </motion.div>
);

export const StaggerItem: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <motion.div variants={staggerItemVariant} className={className}>
    {children}
  </motion.div>
);

export interface HeroGlitchHeadlineProps {
  text: string;
  className?: string;
}

/** Staggered word reveal with brief entrance glitch only — preserves static red/cyan shadows. */
export const HeroGlitchHeadline: React.FC<HeroGlitchHeadlineProps> = ({
  text,
  className = '',
}) => {
  const words = text.trim().split(/\s+/);
  return (
    <motion.h1
      aria-label={text}
      variants={staggerContainerVariant(0.065, 0.05)}
      initial="hidden"
      animate="visible"
      className={`rgb-text-static ${className}`}
    >
      {words.map((word, idx) => (
        <React.Fragment key={`${word}-${idx}`}>
          <motion.span variants={heroWordVariant} className="inline-block will-change-transform">
            {word}
          </motion.span>
          {idx < words.length - 1 ? ' ' : null}
        </React.Fragment>
      ))}
    </motion.h1>
  );
};

export interface AnimatedCounterProps {
  value: number;
  suffix?: string;
  durationMs?: number;
  formatter?: (n: number) => string;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  suffix = '',
  durationMs = 900,
  formatter,
}) => {
  const reducedMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState<number>(value);
  const hasAnimatedRef = useRef(false);

  useEffect(() => {
    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      setDisplay(value);
      return;
    }

    const el = ref.current;
    if (!el) return;

    let rafId = 0;
    const animate = () => {
      if (hasAnimatedRef.current) {
        setDisplay(value);
        return;
      }
      hasAnimatedRef.current = true;
      const startTs = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - startTs) / durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        setDisplay(Math.round(eased * value));
        if (t < 1) rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          animate();
          observer.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [value, durationMs, reducedMotion]);

  const formatted = formatter ? formatter(display) : display.toLocaleString();
  return (
    <span ref={ref} className="inline-flex items-baseline">
      <span>{formatted}</span>
      {suffix && <span className="text-[var(--cyan)] text-2xl sm:text-3xl ml-0.5">{suffix}</span>}
    </span>
  );
};

export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 220, damping: 32, restDelta: 0.001 });

  return (
    <motion.div
      data-testid="scroll-progress-bar"
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[3px] bg-[#161616] border-b border-white/15 origin-left z-[60] pointer-events-none"
    />
  );
};

export interface PageTransitionProps {
  transitionKey: string;
  mode?: PageTransitionMode;
  className?: string;
  children: React.ReactNode;
}

export const PageTransition: React.FC<PageTransitionProps> = ({
  transitionKey,
  mode = 'default',
  className = '',
  children,
}) => (
  <div
    data-testid="page-transition-stage"
    data-route-key={transitionKey}
    className={`page-transition-enter ${className}`.trim()}
  >
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.div
        key={transitionKey}
        variants={pageTransitionVariants[mode]}
        initial="initial"
        animate="enter"
        exit="exit"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  </div>
);

export const SkeletonShimmer: React.FC<{ className?: string }> = ({ className = 'h-4 w-full' }) => (
  <div aria-hidden="true" className={`skeleton-shimmer ${className}`} />
);

export const CyanSpinner: React.FC<{ label?: string; className?: string }> = ({
  label = 'Loading',
  className = 'w-5 h-5',
}) => (
  <span
    role="status"
    aria-label={label}
    className={`inline-block rounded-full border-2 border-white/15 border-t-[var(--cyan)] animate-spin ${className}`}
  />
);
