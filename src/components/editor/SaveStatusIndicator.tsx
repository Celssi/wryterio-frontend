'use client';

import { useColorModeHelpers } from '@/components/editor/hooks';
import { Tooltip } from '@/components/ui';
import { useLocalization } from '@/hooks';
import { useChapterOperationsStore } from '@/stores';
import { Box, Flex, Text } from '@chakra-ui/react';
import { keyframes } from '@emotion/react';
import { Check, Loader2, Save, XCircle } from 'lucide-react';
import { observer } from 'mobx-react';
import { useEffect, useState } from 'react';

const spinAnimation = keyframes`
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
`;

const pulseAnimation = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
`;

export const SaveStatusIndicator = observer(() => {
  const { t } = useLocalization();
  const { colors } = useColorModeHelpers();
  const chapterOperationsStore = useChapterOperationsStore();
  const { saveStatus, lastSaveTime, manualSave } = chapterOperationsStore;
  const [showSavedBriefly, setShowSavedBriefly] = useState(false);

  // Show "Saved" briefly after a successful save
  useEffect(() => {
    if (saveStatus === 'saved' && lastSaveTime) {
      setShowSavedBriefly(true);
      const timer = setTimeout(() => {
        setShowSavedBriefly(false);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [saveStatus, lastSaveTime]);

  const formatLastSaveTime = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (seconds < 60) {
      return t('editor.saveStatus.justNow');
    } else if (minutes < 60) {
      return t('editor.saveStatus.minutesAgo', { count: minutes });
    } else if (hours < 24) {
      return t('editor.saveStatus.hoursAgo', { count: hours });
    } else {
      return new Date(timestamp).toLocaleTimeString();
    }
  };

  const handleManualSave = async () => {
    try {
      await manualSave();
    } catch (error) {
      console.error('Manual save failed:', error);
    }
  };

  if (saveStatus === 'saving') {
    return (
      <Tooltip content={t('editor.saveStatus.saving')}>
        <Flex
          align="center"
          gap={1.5}
          px={2}
          py={1}
          borderRadius="md"
          color={colors.textColor}
          fontSize="sm"
          cursor="default"
        >
          <Box
            as="span"
            display="inline-flex"
            css={{
              animation: `${spinAnimation} 1s linear infinite`,
            }}
          >
            <Loader2 size={14} />
          </Box>
          <Text>{t('editor.saveStatus.saving')}</Text>
        </Flex>
      </Tooltip>
    );
  }

  if (saveStatus === 'error') {
    return (
      <Tooltip content={t('editor.saveStatus.errorTooltip')}>
        <Flex
          align="center"
          gap={1.5}
          px={2}
          py={1}
          borderRadius="md"
          color="red.500"
          fontSize="sm"
          cursor="pointer"
          _hover={{ bg: colors.tabHoverBg }}
          onClick={handleManualSave}
        >
          <XCircle size={14} />
          <Text>{t('editor.saveStatus.error')}</Text>
        </Flex>
      </Tooltip>
    );
  }

  if (saveStatus === 'unsaved' || showSavedBriefly) {
    return (
      <Flex align="center" gap={2}>
        {saveStatus === 'unsaved' && (
          <Tooltip content={t('editor.saveStatus.unsavedTooltip')}>
            <Flex
              align="center"
              gap={1.5}
              px={2}
              py={1}
              borderRadius="md"
              color="orange.500"
              fontSize="sm"
              cursor="default"
            >
              <Box
                as="span"
                w={2}
                h={2}
                borderRadius="full"
                bg="orange.500"
                display="inline-block"
                css={{
                  animation: `${pulseAnimation} 2s infinite`,
                }}
              />
              <Text>{t('editor.saveStatus.unsaved')}</Text>
            </Flex>
          </Tooltip>
        )}

        {saveStatus === 'unsaved' && (
          <Tooltip content={t('editor.saveStatus.saveNow')}>
            <Flex
              as="button"
              align="center"
              gap={1}
              px={2}
              py={1}
              borderRadius="md"
              bg={colors.tabHoverBg}
              color={colors.textColor}
              fontSize="sm"
              cursor="pointer"
              border="1px"
              borderColor={colors.borderColor}
              _hover={{ bg: colors.tabHoverBg, transform: 'scale(1.05)' }}
              onClick={handleManualSave}
              transition="all 0.2s"
            >
              <Save size={14} />
              <Text>{t('editor.saveStatus.save')}</Text>
            </Flex>
          </Tooltip>
        )}

        {showSavedBriefly && saveStatus === 'saved' && lastSaveTime && (
          <Tooltip content={formatLastSaveTime(lastSaveTime)}>
            <Flex
              align="center"
              gap={1.5}
              px={2}
              py={1}
              borderRadius="md"
              color="green.500"
              fontSize="sm"
              cursor="default"
            >
              <Check size={14} />
              <Text>{t('editor.saveStatus.saved')}</Text>
            </Flex>
          </Tooltip>
        )}
      </Flex>
    );
  }

  // Default: saved state (not showing briefly)
  if (saveStatus === 'saved' && lastSaveTime) {
    return (
      <Tooltip content={formatLastSaveTime(lastSaveTime)}>
        <Flex
          align="center"
          gap={1.5}
          px={2}
          py={1}
          borderRadius="md"
          color={colors.textColor}
          fontSize="sm"
          opacity={0.6}
          cursor="default"
        >
          <Check size={14} />
          <Text>{t('editor.saveStatus.saved')}</Text>
        </Flex>
      </Tooltip>
    );
  }

  return null;
});
