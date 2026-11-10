'use client';

import { useLocalization } from '@/hooks';
import type { ScrollHintState } from '@/hooks/useScrollHints';
import { chakra } from '@chakra-ui/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { RefObject } from 'react';

interface ScrollHintArrowsProps extends ScrollHintState {
  targetRef: RefObject<HTMLElement | null>;
  /** Background used behind the arrow so it reads on top of the faded edge. */
  bg: string;
  /** Show arrows on desktop as well (default: mobile only). */
  showOnDesktop?: boolean;
}

/**
 * Small edge arrows for horizontal scroll strips. They are pointer helpers only
 * (keyboard users already move through the strip with Tab/arrow keys), so they
 * are hidden from assistive tech and skipped in the tab order.
 */
export const ScrollHintArrows = ({
  targetRef,
  canScrollStart,
  canScrollEnd,
  bg,
  showOnDesktop = false,
}: ScrollHintArrowsProps) => {
  const { t } = useLocalization();
  const scrollBy = (direction: 1 | -1) => {
    const el = targetRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * Math.max(el.clientWidth * 0.7, 120), behavior: 'smooth' });
  };

  const arrow = (side: 'start' | 'end') => {
    const visible = side === 'start' ? canScrollStart : canScrollEnd;
    if (!visible) return null;
    const Icon = side === 'start' ? ChevronLeft : ChevronRight;
    return (
      <chakra.button
        type="button"
        aria-hidden="true"
        tabIndex={-1}
        title={side === 'start' ? t('common.scrollLeft') : t('common.scrollRight')}
        onClick={() => scrollBy(side === 'start' ? -1 : 1)}
        position="absolute"
        top="50%"
        transform="translateY(-50%)"
        {...(side === 'start' ? { left: 0 } : { right: 0 })}
        zIndex={2}
        display={showOnDesktop ? 'flex' : { base: 'flex', md: 'none' }}
        alignItems="center"
        justifyContent="center"
        w="24px"
        h="32px"
        borderRadius="full"
        bg={bg}
        color="var(--wr-accent)"
        border="1px solid var(--wr-border)"
        boxShadow="var(--wr-shadow-sm)"
        opacity={0.92}
        cursor="pointer"
      >
        <Icon size={16} aria-hidden />
      </chakra.button>
    );
  };

  return (
    <>
      {arrow('start')}
      {arrow('end')}
    </>
  );
};
