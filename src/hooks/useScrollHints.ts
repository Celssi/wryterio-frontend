'use client';

import { RefObject, useEffect, useState } from 'react';

export interface ScrollHintState {
  canScrollStart: boolean;
  canScrollEnd: boolean;
}

const EDGE_TOLERANCE = 2;

/**
 * Tracks whether a horizontal scroll strip has hidden content on either side.
 * Mirrors the state onto `data-overflow-start` / `data-overflow-end` so CSS can
 * fade only the edges that actually hide something.
 */
export function useScrollHints(
  ref: RefObject<HTMLElement | null>,
  /** Re-attach when this changes (e.g. the strip mounts later). */
  watchKey?: unknown
): ScrollHintState {
  const [state, setState] = useState<ScrollHintState>({
    canScrollStart: false,
    canScrollEnd: false,
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // watchKey is a remount trigger so the strip can attach after it appears.

    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const maxScroll = el.scrollWidth - el.clientWidth;
        const canScrollStart = el.scrollLeft > EDGE_TOLERANCE;
        const canScrollEnd = maxScroll - el.scrollLeft > EDGE_TOLERANCE;
        el.toggleAttribute('data-overflow-start', canScrollStart);
        el.toggleAttribute('data-overflow-end', canScrollEnd);
        setState(prev =>
          prev.canScrollStart === canScrollStart && prev.canScrollEnd === canScrollEnd
            ? prev
            : { canScrollStart, canScrollEnd }
        );
      });
    };

    measure();
    el.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    resizeObserver?.observe(el);
    const mutationObserver =
      typeof MutationObserver !== 'undefined' ? new MutationObserver(measure) : null;
    mutationObserver?.observe(el, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
    };
    // oxlint-disable-next-line react/exhaustive-effect-dependencies -- remount trigger
  }, [ref, watchKey]);

  return state;
}

/**
 * Scrolls `item` into view inside its own horizontal `list` only, never the page.
 * Used for tab strips so the active tab is always visible on narrow screens.
 */
export function scrollItemIntoStrip(
  list: HTMLElement | null,
  item: HTMLElement | null,
  behavior: ScrollBehavior = 'smooth'
) {
  if (!list || !item) return;
  if (list.scrollWidth <= list.clientWidth) return;
  const listRect = list.getBoundingClientRect();
  const itemRect = item.getBoundingClientRect();
  const margin = 32;
  const itemStart = itemRect.left - listRect.left + list.scrollLeft;
  const itemEnd = itemStart + itemRect.width;
  if (itemStart - margin < list.scrollLeft) {
    list.scrollTo({ left: Math.max(itemStart - margin, 0), behavior });
  } else if (itemEnd + margin > list.scrollLeft + list.clientWidth) {
    list.scrollTo({ left: itemEnd + margin - list.clientWidth, behavior });
  }
}
