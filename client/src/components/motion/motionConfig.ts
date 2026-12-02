import type { Variants } from 'framer-motion';

export const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const EASE_EXIT: [number, number, number, number] = [0.4, 0, 1, 1];

export const VIEWPORT_ONCE = { once: true, amount: 'some' } as const;

export const fadeUpVariant: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: EASE_SMOOTH },
  },
};

export const fadeInVariant: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.4, ease: EASE_SMOOTH },
  },
};

export const blurClearVariant: Variants = {
  hidden: { opacity: 0, y: 12, filter: 'blur(6px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.5, ease: EASE_SMOOTH },
  },
};

export const scaleInVariant: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.38, ease: EASE_SMOOTH },
  },
};

export const staggerContainerVariant = (stagger = 0.06, delay = 0): Variants => ({
  hidden: {},
  visible: {
    transition: { staggerChildren: stagger, delayChildren: delay },
  },
});

export const staggerItemVariant: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.38, ease: EASE_SMOOTH },
  },
};

/** Staggered hero word reveal with one-time entrance glitch snap (never loops). */
export const heroWordVariant: Variants = {
  hidden: { opacity: 0, y: 20, x: -4, skewX: -6 },
  visible: {
    opacity: 1,
    y: 0,
    x: [3, -2, 0],
    skewX: [4, -2, 0],
    transition: { duration: 0.45, ease: EASE_SMOOTH },
  },
};

export type PageTransitionMode = 'default' | 'cyanWipe' | 'glitchBrief';

export const pageTransitionVariants: Record<PageTransitionMode, Variants> = {
  default: {
    initial: { opacity: 0, y: 10 },
    enter: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE_SMOOTH } },
    exit: { opacity: 0, y: -6, transition: { duration: 0.22, ease: EASE_EXIT } },
  },
  cyanWipe: {
    initial: { opacity: 0, y: 8, clipPath: 'inset(0 0 100% 0)' },
    enter: {
      opacity: 1,
      y: 0,
      clipPath: 'inset(0 0 0% 0)',
      transition: { duration: 0.38, ease: EASE_SMOOTH },
    },
    exit: { opacity: 0, transition: { duration: 0.2, ease: EASE_EXIT } },
  },
  glitchBrief: {
    initial: { opacity: 0, x: -5, filter: 'contrast(1.15)' },
    enter: {
      opacity: 1,
      x: [4, -2, 0],
      filter: 'contrast(1)',
      transition: { duration: 0.34, ease: EASE_SMOOTH },
    },
    exit: { opacity: 0, x: 4, transition: { duration: 0.18, ease: EASE_EXIT } },
  },
};

export const modalOverlayVariant: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.22, ease: EASE_SMOOTH } },
  exit: { opacity: 0, transition: { duration: 0.18, ease: EASE_EXIT } },
};

export const modalContentVariant: Variants = {
  hidden: { opacity: 0, scale: 0.95, y: 10 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.26, ease: EASE_SMOOTH },
  },
  exit: {
    opacity: 0,
    scale: 0.96,
    y: 6,
    transition: { duration: 0.18, ease: EASE_EXIT },
  },
};

export const toastSlideVariant: Variants = {
  hidden: { opacity: 0, x: 36, scale: 0.98 },
  visible: {
    opacity: 1,
    x: 0,
    scale: 1,
    transition: { duration: 0.28, ease: EASE_SMOOTH },
  },
  exit: {
    opacity: 0,
    x: 42,
    transition: { duration: 0.2, ease: EASE_EXIT },
  },
};

export const dropdownVariant: Variants = {
  hidden: { opacity: 0, y: -6, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.2, ease: EASE_SMOOTH },
  },
  exit: {
    opacity: 0,
    y: -6,
    scale: 0.98,
    transition: { duration: 0.15, ease: EASE_EXIT },
  },
};

export const mobileMenuVariant: Variants = {
  hidden: { opacity: 0, height: 0 },
  visible: {
    opacity: 1,
    height: 'auto',
    transition: { duration: 0.26, ease: EASE_SMOOTH },
  },
  exit: {
    opacity: 0,
    height: 0,
    transition: { duration: 0.2, ease: EASE_EXIT },
  },
};
