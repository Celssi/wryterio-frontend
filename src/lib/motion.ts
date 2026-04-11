import type { Easing, Transition, Variants } from 'framer-motion';

/** Matches `globals.css` `--transition-smooth` / common Material-like ease */
export const EASE_SMOOTH: Easing = [0.4, 0, 0.2, 1];

export function parseCssDurationToSeconds(duration?: string): number {
  if (!duration) return 0.2;
  const trimmed = duration.trim();
  const n = parseFloat(trimmed.replace(/s$/i, ''));
  return Number.isFinite(n) ? n : 0.2;
}

export function dialogEnterTransition(durationSec: number, timingFunction?: string): Transition {
  return {
    duration: durationSec,
    ease: mapCssEasing(timingFunction),
  };
}

function mapCssEasing(timingFunction?: string): Easing {
  switch (timingFunction) {
    case 'ease-out':
      return EASE_SMOOTH;
    case 'ease-in-out':
      return 'easeInOut';
    case 'ease-in':
      return 'easeIn';
    default:
      return timingFunction && timingFunction !== 'linear' ? EASE_SMOOTH : 'easeOut';
  }
}

export const dialogContentVariants: Variants = {
  initial: { opacity: 0, scale: 0.95 },
  animate: { opacity: 1, scale: 1 },
};

export const fadeInUpAlertVariants: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
};

export const fadeInUpAlertTransition: Transition = {
  duration: 0.3,
  ease: 'easeOut',
};

export const homeCtaVariants: Variants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
};

export const homeCtaTransition: Transition = {
  duration: 1.6,
  ease: 'easeOut',
};

export const slideDownVariants: Variants = {
  initial: { opacity: 0, y: -4 },
  animate: { opacity: 1, y: 0 },
};

export const slideDownTransition: Transition = {
  duration: 0.2,
  ease: 'easeOut',
};

export const pageEnterTransition: Transition = {
  duration: 0.2,
  ease: 'easeInOut',
};

/** Danger mode: box-shadow pulse (replaces Emotion keyframes on editor container) */
export const dangerPulseBoxShadow = [
  '0 0 0 0 rgba(229, 62, 62, 0.4)',
  '0 0 0 10px rgba(229, 62, 62, 0)',
  '0 0 0 0 rgba(229, 62, 62, 0)',
] as const;

export const dangerBgPulse = [
  'rgba(229, 62, 62, 0)',
  'rgba(229, 62, 62, 0.1)',
  'rgba(229, 62, 62, 0)',
] as const;

export const dangerExtremeBgPulse = [
  'rgba(229, 62, 62, 0)',
  'rgba(229, 62, 62, 0.2)',
  'rgba(229, 62, 62, 0)',
] as const;

export const dangerIdleRepeatTransition: Transition = {
  duration: 1.5,
  repeat: Infinity,
  ease: 'easeInOut',
};
