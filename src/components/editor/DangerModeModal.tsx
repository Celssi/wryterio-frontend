'use client';

import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';
import { useEditorStateStore } from '@/stores';
import { Box, Button, Dialog, Flex, Input, Portal, Text } from '@chakra-ui/react';
import { AlertTriangle, Skull } from 'lucide-react';
import { observer } from 'mobx-react';
import { useRef, useState } from 'react';

interface DangerModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentWordCount: number;
}

export const DangerModeModal = observer(
  ({ isOpen, onClose, currentWordCount }: DangerModeModalProps) => {
    const editorStateStore = useEditorStateStore();
    const { t } = useLocalization();
    const { colors, elementStyles } = useThemeValues();
    const { colorMode } = useColorMode();
    const isDark = colorMode === 'dark';
    const cancelRef = useRef(null);

    // Local state for the form - force 'time' as default
    const [goalType, setGoalType] = useState<'time' | 'words'>('time');
    const [goalValue, setGoalValue] = useState<number>(editorStateStore.dangerGoalValue || 15);
    const [extremeMode, setExtremeMode] = useState<boolean>(editorStateStore.dangerExtremeMode);

    const handleStartDangerMode = () => {
      // Use store actions to set values
      editorStateStore.setDangerGoalType(goalType);
      editorStateStore.setDangerGoalValue(goalValue);
      editorStateStore.setDangerExtremeMode(extremeMode);

      // Toggle danger mode on
      editorStateStore.toggleDangerMode(currentWordCount);

      // Close modal
      onClose();
    };

    return (
      <Dialog.Root open={isOpen} onOpenChange={e => e?.open === false && onClose()}>
        <Portal>
          <Dialog.Backdrop
            bg="blackAlpha.600"
            backdropFilter="blur(4px)"
            transition="all 0.2s ease-in-out"
          />
          <Dialog.Positioner>
            <Box pt="10vh">
              <Dialog.Content
                bg={colors.contentBgColor}
                borderColor={colors.borderColor}
                borderWidth="1px"
                borderRadius="lg"
                boxShadow={elementStyles.boxShadowXl}
                p={0}
                maxW="420px"
                overflow="hidden"
                animation="dialogIn 0.2s ease-out"
                style={{
                  animationName: 'dialogIn',
                  animationDuration: '0.2s',
                  animationTimingFunction: 'ease-out',
                }}
              >
                <Box
                  bg={isDark ? 'red.900' : 'red.50'}
                  p={4}
                  borderBottomWidth="1px"
                  borderBottomColor={isDark ? 'red.800' : 'red.100'}
                >
                  <Flex align="center" gap={3}>
                    <Box
                      bg={isDark ? 'red.500' : 'red.500'}
                      p={2}
                      borderRadius="full"
                      display="flex"
                      alignItems="center"
                      justifyContent="center"
                    >
                      <AlertTriangle size={18} color={isDark ? 'white' : 'white'} />
                    </Box>
                    <Dialog.Title
                      fontWeight="bold"
                      fontSize="xl"
                      color={isDark ? 'white' : 'red.700'}
                    >
                      {t('editor.dangerMode.title')}
                    </Dialog.Title>
                  </Flex>
                </Box>

                <Box px={6} py={5}>
                  <Dialog.Body p={0} mb={5}>
                    <Text fontWeight="medium" fontSize="md" mb={4}>
                      {t('editor.dangerMode.description')}
                    </Text>

                    <Box mb={4}>
                      <Text fontWeight="medium" fontSize="md" mb={2}>
                        {t('editor.dangerMode.setGoal')}
                      </Text>

                      <Flex direction="column" gap={3}>
                        <Flex align="center">
                          <input
                            type="radio"
                            id="time-goal"
                            name="goal-type"
                            value="time"
                            checked={goalType === 'time'}
                            onChange={() => setGoalType('time')}
                            style={{
                              marginRight: '10px',
                              width: '16px',
                              height: '16px',
                              accentColor: '#E53E3E',
                            }}
                          />
                          <label
                            htmlFor="time-goal"
                            style={{ fontSize: '14px', cursor: 'pointer' }}
                          >
                            {t('editor.dangerMode.timeBased')}
                          </label>
                        </Flex>
                        <Flex align="center">
                          <input
                            type="radio"
                            id="words-goal"
                            name="goal-type"
                            value="words"
                            checked={goalType === 'words'}
                            onChange={() => setGoalType('words')}
                            style={{
                              marginRight: '10px',
                              width: '16px',
                              height: '16px',
                              accentColor: '#E53E3E',
                            }}
                          />
                          <label
                            htmlFor="words-goal"
                            style={{ fontSize: '14px', cursor: 'pointer' }}
                          >
                            {t('editor.dangerMode.wordCountBased')}
                          </label>
                        </Flex>
                      </Flex>
                    </Box>

                    <Box mb={4}>
                      <Text mb={2} fontWeight="medium" fontSize="sm">
                        {goalType === 'time'
                          ? t('editor.dangerMode.minutesToWrite')
                          : t('editor.dangerMode.wordsToWrite')}
                      </Text>
                      <Input
                        type="number"
                        value={goalValue}
                        onChange={e => setGoalValue(Number(e.target.value))}
                        min={1}
                        max={goalType === 'time' ? 120 : 10000}
                        size="sm"
                        borderColor={colors.borderColor}
                        p={2}
                        _focus={{ borderColor: 'red.500', boxShadow: '0 0 0 1px #E53E3E' }}
                      />
                    </Box>

                    <Box
                      p={3}
                      bg={isDark ? 'rgba(229, 62, 62, 0.15)' : 'red.50'}
                      borderRadius="md"
                      borderLeft="4px solid"
                      borderColor="red.500"
                      mb={4}
                    >
                      <Flex align="center" mb={2} gap={2}>
                        <Skull color={isDark ? '#F56565' : '#E53E3E'} size={16} />
                        <Text
                          fontWeight="bold"
                          fontSize="sm"
                          color={isDark ? 'red.300' : 'red.600'}
                        >
                          {t('editor.dangerMode.extremeMode')}
                        </Text>
                      </Flex>

                      <Flex justify="space-between" align="center">
                        <Text color={isDark ? 'red.300' : 'red.600'} fontSize="xs">
                          {extremeMode
                            ? t('editor.dangerMode.extremeModeWarning')
                            : t('editor.dangerMode.description')}
                        </Text>

                        <div className="toggle-switch">
                          <input
                            type="checkbox"
                            id="extreme-mode"
                            checked={extremeMode}
                            onChange={e => setExtremeMode(e.target.checked)}
                            style={{ display: 'none' }}
                          />
                          <label
                            htmlFor="extreme-mode"
                            style={{
                              display: 'inline-block',
                              width: '36px',
                              height: '20px',
                              position: 'relative',
                              borderRadius: '20px',
                              background: extremeMode ? '#E53E3E' : '#4A5568',
                              cursor: 'pointer',
                              transition: 'background-color 0.3s',
                              marginLeft: '8px',
                              flexShrink: 0,
                            }}
                          >
                            <span
                              style={{
                                position: 'absolute',
                                top: '2px',
                                left: extremeMode ? '18px' : '2px',
                                width: '16px',
                                height: '16px',
                                borderRadius: '50%',
                                transition: 'left 0.3s',
                                background: 'white',
                              }}
                            />
                          </label>
                        </div>
                      </Flex>
                    </Box>
                  </Dialog.Body>

                  <Dialog.Footer gap={3} p={0} display="flex" justifyContent="flex-end" mt={4}>
                    <Dialog.CloseTrigger asChild>
                      <Button
                        variant="ghost"
                        size="sm"
                        ref={cancelRef}
                        color={colorMode === 'dark' ? 'gray.300' : 'gray.600'}
                        aria-label={t('editor.dialogs.cancel')}
                        minW="auto"
                        h="auto"
                        p={1}
                        _hover={{
                          bg: 'transparent',
                          color: colorMode === 'dark' ? 'white' : 'black',
                          opacity: 0.8,
                        }}
                        position="absolute"
                        top="18px"
                        right="16px"
                      >
                        <Box as="span" fontSize="3xl" fontWeight="normal">
                          ×
                        </Box>
                      </Button>
                    </Dialog.CloseTrigger>
                    <Button
                      colorScheme="red"
                      size="md"
                      onClick={handleStartDangerMode}
                      _hover={{
                        bg: colorMode === 'dark' ? 'red.500' : 'red.400',
                      }}
                      _active={{
                        bg: colorMode === 'dark' ? 'red.600' : 'red.500',
                      }}
                      fontWeight="medium"
                      transition="all 0.2s"
                      px={5}
                      py={2.5}
                      borderRadius="md"
                      boxShadow={
                        colorMode === 'dark'
                          ? '0 2px 10px rgba(254, 178, 178, 0.15)'
                          : '0 2px 10px rgba(254, 178, 178, 0.2)'
                      }
                      bg={colorMode === 'dark' ? 'red.600' : 'red.500'}
                      border="none"
                    >
                      <Text as="span" color="white">
                        {t('editor.dangerMode.startButton')}
                      </Text>
                    </Button>
                  </Dialog.Footer>
                </Box>
              </Dialog.Content>
            </Box>
          </Dialog.Positioner>
        </Portal>
      </Dialog.Root>
    );
  }
);

export default DangerModeModal;
