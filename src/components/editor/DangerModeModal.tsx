'use client';

import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';
import { useLocalization } from '@/hooks/useLocalization';
import { useEditorStateStore } from '@/stores';
import { Box, Button, Dialog, Flex, Input, Text } from '@chakra-ui/react';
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
        <Dialog.Backdrop
          bg="blackAlpha.600"
          backdropFilter="blur(4px)"
          transition="all 0.2s ease-in-out"
        />
        <Dialog.Positioner>
          <Dialog.Content
            bg={isDark ? 'gray.800' : 'white'}
            color={isDark ? 'white' : 'gray.800'}
            borderColor={colors.borderColor}
            borderWidth="1px"
            borderRadius="lg"
            boxShadow={elementStyles.boxShadowXl}
            p={0}
            maxW="450px"
            overflow="hidden"
            animation="dialogIn 0.2s ease-out"
          >
            <Box p={5} borderBottom="1px" borderColor={colors.borderColor}>
              <Flex align="center" gap={3}>
                <AlertTriangle color="#E53E3E" />
                <Dialog.Title fontSize="xl" fontWeight="bold" color="red.500">
                  DANGER MODE
                </Dialog.Title>
              </Flex>
            </Box>

            <Dialog.Body py={6} px={5}>
              <Box>
                <Text mb={5} lineHeight="1.6">
                  In danger mode, you must write continuously until you reach your goal. If you stop
                  typing for 10 seconds, the editor will pulse red to remind you.
                </Text>

                <Text mb={4} fontWeight="bold" fontSize="lg">
                  Set your goal:
                </Text>

                <Box mb={6}>
                  <Flex direction="column" gap={4}>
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
                          width: '20px',
                          height: '20px',
                          accentColor: '#E53E3E',
                        }}
                      />
                      <label htmlFor="time-goal" style={{ fontSize: '16px', cursor: 'pointer' }}>
                        Time based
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
                          width: '20px',
                          height: '20px',
                          accentColor: '#E53E3E',
                        }}
                      />
                      <label htmlFor="words-goal" style={{ fontSize: '16px', cursor: 'pointer' }}>
                        Word count based
                      </label>
                    </Flex>
                  </Flex>
                </Box>

                <Box mb={6}>
                  <Text mb={2} fontWeight="medium">
                    {goalType === 'time' ? 'Minutes to write:' : 'Words to write:'}
                  </Text>
                  <Input
                    type="number"
                    value={goalValue}
                    onChange={e => setGoalValue(Number(e.target.value))}
                    min={1}
                    max={goalType === 'time' ? 120 : 10000}
                    size="md"
                    px={3}
                    py={2}
                    height="42px"
                    borderColor={colors.borderColor}
                    _focus={{ borderColor: 'red.500', boxShadow: '0 0 0 1px #E53E3E' }}
                  />
                </Box>

                <Flex
                  p={4}
                  bg={isDark ? 'gray.700' : 'gray.50'}
                  borderRadius="md"
                  align="center"
                  justify="space-between"
                  mb={extremeMode ? 4 : 0}
                >
                  <Flex align="center" gap={2}>
                    <Skull color="#E53E3E" size={20} />
                    <Text fontWeight="bold">EXTREME MODE</Text>
                  </Flex>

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
                        width: '48px',
                        height: '24px',
                        position: 'relative',
                        borderRadius: '24px',
                        background: extremeMode ? '#E53E3E' : '#4A5568',
                        cursor: 'pointer',
                        transition: 'background-color 0.3s',
                      }}
                    >
                      <span
                        style={{
                          position: 'absolute',
                          top: '2px',
                          left: extremeMode ? '26px' : '2px',
                          width: '20px',
                          height: '20px',
                          borderRadius: '50%',
                          transition: 'left 0.3s',
                          background: 'white',
                        }}
                      />
                    </label>
                  </div>
                </Flex>

                {extremeMode && (
                  <Box
                    p={4}
                    bg={isDark ? 'rgba(229, 62, 62, 0.15)' : 'red.50'}
                    borderRadius="md"
                    borderLeft="4px solid"
                    borderColor="red.500"
                    mt={2}
                  >
                    <Text color={isDark ? 'red.300' : 'red.600'} fontSize="sm">
                      <strong>WARNING:</strong> In extreme mode, if you stop typing for 20 seconds,
                      the entire chapter will be DELETED. This action cannot be undone.
                    </Text>
                  </Box>
                )}
              </Box>
            </Dialog.Body>

            <Dialog.Footer
              p={5}
              borderTop="1px"
              borderColor={colors.borderColor}
              display="flex"
              justifyContent="flex-end"
            >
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
                bg="red.500"
                _hover={{ bg: 'red.600' }}
                color="white"
                onClick={handleStartDangerMode}
              >
                Start Danger Mode
              </Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Dialog.Root>
    );
  }
);

export default DangerModeModal;
