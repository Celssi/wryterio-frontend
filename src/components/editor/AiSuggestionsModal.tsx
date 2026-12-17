'use client';

import {
  Button,
  DialogActionButton,
  DialogHeader,
  DialogWrapper,
  useThemeValues,
} from '@/components/ui';
import { useLocalization } from '@/hooks';
import { Box, Dialog, Flex, Text, VStack } from '@chakra-ui/react';
import { Check, Sparkles, X } from 'lucide-react';

export type AiSuggestionItem = {
  id: string;
  original: string;
  replacement: string;
  reason: string;
};

interface AiSuggestionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  suggestions: AiSuggestionItem[];
  isLoading: boolean;
  error: string | null;
  onAccept: (index: number) => void;
  onReject: (index: number) => void;
}

export function AiSuggestionsModal({
  isOpen,
  onClose,
  suggestions,
  isLoading,
  error,
  onAccept,
  onReject,
}: AiSuggestionsModalProps) {
  const { t } = useLocalization();
  const { colors } = useThemeValues();

  const headerBg = 'var(--wr-accent-subtle)';
  const headerAccent = 'var(--wr-accent-subtle-hover)';
  const headerText = 'var(--wr-accent)';

  return (
    <DialogWrapper
      isOpen={isOpen}
      onClose={onClose}
      maxW="560px"
      pt={{ base: '2vh', md: '8vh' }}
    >
      <DialogHeader
        title={t('editor.aiSuggestions.title')}
        icon={Sparkles}
        onClose={onClose}
        bg={headerBg}
        iconBg={headerAccent}
        iconColor={headerText}
        color={headerText}
        borderBottomColor={headerAccent}
      />

      <Box px={6} py={5}>
        <Dialog.Body p={0} display="flex" flexDirection="column" gap={4}>
          {isLoading && (
            <Text color={colors.mutedTextColor}>{t('editor.aiSuggestions.loading')}</Text>
          )}

          {!isLoading && error && <Text color={colors.deleteButtonColor}>{error}</Text>}

          {!isLoading && !error && suggestions.length === 0 && (
            <Text color={colors.mutedTextColor}>{t('editor.aiSuggestions.empty')}</Text>
          )}

          {!isLoading && suggestions.length > 0 && (
            <VStack align="stretch" gap={3}>
              <Text fontSize="sm" color={colors.mutedTextColor}>
                {t('editor.aiSuggestions.hint')}
              </Text>
              {suggestions.map((item, index) => (
                <Box
                  key={item.id}
                  borderWidth="1px"
                  borderColor={colors.borderColor}
                  borderRadius="md"
                  p={3}
                >
                  <Text fontSize="sm" mb={1}>
                    <Text as="span" textDecoration="line-through" color={colors.mutedTextColor}>
                      {item.original}
                    </Text>
                  </Text>
                  <Text fontSize="sm" fontWeight="medium" mb={1}>
                    {item.replacement}
                  </Text>
                  <Text fontSize="xs" color={colors.mutedTextColor} mb={3}>
                    {item.reason}
                  </Text>
                  <Flex gap={2}>
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => onAccept(index)}
                      aria-label={t('editor.aiSuggestions.accept')}
                    >
                      <Flex as="span" align="center" gap={1}>
                        <Check size={14} aria-hidden />
                        {t('editor.aiSuggestions.accept')}
                      </Flex>
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => onReject(index)}
                      aria-label={t('editor.aiSuggestions.reject')}
                    >
                      <Flex as="span" align="center" gap={1}>
                        <X size={14} aria-hidden />
                        {t('editor.aiSuggestions.reject')}
                      </Flex>
                    </Button>
                  </Flex>
                </Box>
              ))}
            </VStack>
          )}
        </Dialog.Body>

        <Dialog.Footer p={0} mt={5} justifyContent="flex-end">
          <DialogActionButton onClick={onClose} variant="secondary">
            {t('editor.aiSuggestions.close')}
          </DialogActionButton>
        </Dialog.Footer>
      </Box>
    </DialogWrapper>
  );
}
