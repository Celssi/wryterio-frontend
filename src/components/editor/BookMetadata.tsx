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
      px={{ base: 0, md: 5 }}
      py={{ base: 2, md: 5 }}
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
          px={{ base: 2, md: 0 }}
          css={{ WebkitOverflowScrolling: 'touch' }}
        >
          <Tabs.List
            display="flex"
            justifyContent={{ base: 'flex-start', md: 'start' }}
            flexWrap="nowrap"
            minW="max-content"
            gap={0}
            >
            <Tabs.Trigger
              value="0"
              py={2.5}
              px={{ base: 3, sm: 4 }}
              flexShrink={0}
              whiteSpace="nowrap"
              _selected={{
              color: colors.activeTabColor,
              fontWeight: 'semibold',
              borderColor: colors.activeTabColor,
            }}
              _hover={{ color: colors.headingColor }}
            >
              {t('editor.tabs.basicInfo')}
            </Tabs.Trigger>
            <Tabs.Trigger
              value="1"
              py={2.5}
              px={{ base: 3, sm: 4 }}
              flexShrink={0}
              whiteSpace="nowrap"
              _selected={{
              color: colors.activeTabColor,
              fontWeight: 'semibold',
              borderColor: colors.activeTabColor,
            }}
              _hover={{ color: colors.headingColor }}
            >
              {t('editor.tabs.notes')}
            </Tabs.Trigger>
            <Tabs.Trigger
              value="2"
              py={2.5}
              px={{ base: 3, sm: 4 }}
              flexShrink={0}
              whiteSpace="nowrap"
              _selected={{
              color: colors.activeTabColor,
              fontWeight: 'semibold',
              borderColor: colors.activeTabColor,
            }}
              _hover={{ color: colors.headingColor }}
            >
              {t('editor.tabs.storyElements')}
            </Tabs.Trigger>
            <Tabs.Trigger
              value="3"
              py={2.5}
              px={{ base: 3, sm: 4 }}
              flexShrink={0}
              whiteSpace="nowrap"
              _selected={{
              color: colors.activeTabColor,
              fontWeight: 'semibold',
              borderColor: colors.activeTabColor,
            }}
              _hover={{ color: colors.headingColor }}
            >
              {t('editor.tabs.plotTimeline')}
            </Tabs.Trigger>
            <Tabs.Trigger
              value="4"
              py={2.5}
              px={{ base: 3, sm: 4 }}
              flexShrink={0}
              whiteSpace="nowrap"
              _selected={{
              color: colors.activeTabColor,
              fontWeight: 'semibold',
              borderColor: colors.activeTabColor,
            }}
              _hover={{ color: colors.headingColor }}
            >
              {t('editor.tabs.bookPlan')}
            </Tabs.Trigger>
          </Tabs.List>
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
