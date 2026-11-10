'use client';

import {
  BookMetadataBasicTab,
  BookMetadataBookPlanTab,
  BookMetadataNotesTab,
  BookMetadataPlotTimelineTab,
  BookMetadataStoryElementsTab,
} from '@/components';
import { ScrollHintArrows, useThemeValues } from '@/components/ui';
import { useLocalization, useScrollHints } from '@/hooks';
import { useBookStateStore } from '@/stores';
import { Box, BoxProps, Tabs } from '@chakra-ui/react';
import { observer } from 'mobx-react';
import { useRef, useState } from 'react';

/** Keep the active sub-tab visible by scrolling only its own list, never the page. */
function scrollTabIntoList(list: HTMLElement | null, value: string) {
  const tab = list?.querySelector<HTMLElement>(`[data-value="${value}"]`);
  if (!list || !tab) return;
  const left = tab.offsetLeft - 16;
  const right = tab.offsetLeft + tab.offsetWidth + 16 - list.clientWidth;
  if (left < list.scrollLeft) list.scrollTo({ left, behavior: 'smooth' });
  else if (right > list.scrollLeft) list.scrollTo({ left: right, behavior: 'smooth' });
}

export const BookMetadata = observer(({ ...props }: BoxProps) => {
  const { t } = useLocalization();
  const { colors } = useThemeValues();
  const [activeTab, setActiveTab] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const { currentBook } = useBookStateStore();
  const scrollHints = useScrollHints(listRef, currentBook?.id);

  if (!currentBook) return null;

  return (
    <Box
      p={{ base: 2, md: 5 }}
      borderBottom="1px"
      borderColor={colors.borderColor}
      borderRadius="sm"
      bg={colors.subHeaderBg}
      position="relative"
      zIndex="3"
      minW={0}
      maxW="100%"
      overflowX="clip"
      {...props}
    >
      <Tabs.Root
        variant="line"
        value={activeTab.toString()}
        onValueChange={e => {
          setActiveTab(parseInt(e.value));
          scrollTabIntoList(listRef.current, e.value);
        }}
        minW={0}
        maxW="100%"
        background={colors.subHeaderBg}
        borderBottom="1px"
        borderColor={colors.borderColor}
      >
        <Box position="relative" minW={0} maxW="100%">
          <Tabs.List
            ref={listRef}
            className="wr-scroll-strip"
            display="flex"
            position="relative"
            flexWrap="nowrap"
            overflowX="auto"
            overflowY="hidden"
            w="full"
            maxW="100%"
            minW={0}
            gap={0}
            css={{ WebkitOverflowScrolling: 'touch', overscrollBehaviorX: 'contain' }}
          >
            {[
              { value: '0', label: t('editor.tabs.basicInfo') },
              { value: '1', label: t('editor.tabs.notes') },
              { value: '2', label: t('editor.tabs.storyElements') },
              { value: '3', label: t('editor.tabs.plotTimeline') },
              { value: '4', label: t('editor.tabs.bookPlan') },
            ].map(tab => (
              <Tabs.Trigger
                key={tab.value}
                value={tab.value}
                py={2.5}
                px={{ base: 3, sm: 4 }}
                fontSize="sm"
                flexShrink={0}
                whiteSpace="nowrap"
                transition="all 0.15s ease"
                _selected={{
                  color: colors.activeTabColor,
                  fontWeight: 'semibold',
                  borderColor: colors.activeTabColor,
                }}
                _hover={{ color: colors.headingColor }}
              >
                {tab.label}
              </Tabs.Trigger>
            ))}
            <Tabs.Indicator
              mt="-1.5px"
              height="2.5px"
              bg={colors.tabIndicatorColor}
              borderRadius="1px"
              boxShadow={`0 0 6px ${colors.tabIndicatorColor}40`}
              transition="all 0.25s cubic-bezier(0.4, 0, 0.2, 1)"
            />
          </Tabs.List>
          <ScrollHintArrows targetRef={listRef} bg={colors.subHeaderBg} {...scrollHints} />
        </Box>

        <Tabs.Content value="0" minW={0} maxW="100%">
          <BookMetadataBasicTab />
        </Tabs.Content>

        <Tabs.Content value="1" minW={0} maxW="100%">
          <BookMetadataNotesTab />
        </Tabs.Content>

        <Tabs.Content value="2" minW={0} maxW="100%">
          <BookMetadataStoryElementsTab />
        </Tabs.Content>

        <Tabs.Content value="3" minW={0} maxW="100%">
          <BookMetadataPlotTimelineTab />
        </Tabs.Content>

        <Tabs.Content value="4" minW={0} maxW="100%">
          <BookMetadataBookPlanTab />
        </Tabs.Content>
      </Tabs.Root>
    </Box>
  );
});
