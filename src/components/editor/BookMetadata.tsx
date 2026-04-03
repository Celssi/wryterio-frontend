'use client';

import {
  BookMetadataBasicTab,
  BookMetadataBookPlanTab,
  BookMetadataNotesTab,
  BookMetadataPlotTimelineTab,
  BookMetadataStoryElementsTab,
} from '@/components';
import { useThemeValues } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { useBookStateStore } from '@/stores';
import { Box, BoxProps, Tabs } from '@chakra-ui/react';
import { observer } from 'mobx-react';
import { useState } from 'react';

export const BookMetadata = observer(({ ...props }: BoxProps) => {
  const { t } = useLocalization();
  const { colors } = useThemeValues();
  const [activeTab, setActiveTab] = useState(0);
  const { currentBook } = useBookStateStore();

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
      {...props}
    >
      <Tabs.Root
        variant="line"
        value={activeTab.toString()}
        onValueChange={e => setActiveTab(parseInt(e.value))}
        background={colors.subHeaderBg}
        borderBottom="1px"
        borderColor={colors.borderColor}
      >
        <Box
          overflowX="auto"
          overflowY="hidden"
          w="full"
          css={{ WebkitOverflowScrolling: 'touch' }}
        >
          <Tabs.List
            display="flex"
            justifyContent={{ base: 'flex-start', md: 'start' }}
            flexWrap="nowrap"
            minW="max-content"
            gap={0}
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
          </Tabs.List>
          <Tabs.Indicator
            mt="-1.5px"
            height="2.5px"
            bg={colors.tabIndicatorColor}
            borderRadius="1px"
            boxShadow={`0 0 6px ${colors.tabIndicatorColor}40`}
            transition="all 0.25s cubic-bezier(0.4, 0, 0.2, 1)"
          />
        </Box>

        <Tabs.Content value="0">
          <BookMetadataBasicTab />
        </Tabs.Content>

        <Tabs.Content value="1">
          <BookMetadataNotesTab />
        </Tabs.Content>

        <Tabs.Content value="2">
          <BookMetadataStoryElementsTab />
        </Tabs.Content>

        <Tabs.Content value="3">
          <BookMetadataPlotTimelineTab />
        </Tabs.Content>

        <Tabs.Content value="4">
          <BookMetadataBookPlanTab />
        </Tabs.Content>
      </Tabs.Root>
    </Box>
  );
});
