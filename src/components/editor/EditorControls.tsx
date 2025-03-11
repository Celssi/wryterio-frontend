import { Box, Button } from '@chakra-ui/react';
import { Minimize2 } from 'lucide-react';

import { useColorMode, useThemeValues } from '@/components/ui/providers/ColorMode';

/**
 * Controls for the editor in fullscreen mode
 */
interface EditorControlsProps {
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
}

export const EditorControls = ({ isFullscreen, onToggleFullscreen }: EditorControlsProps) => {
  const { colorMode } = useColorMode();
  const isDark = colorMode === 'dark';
  const { colors } = useThemeValues();

  // If not in fullscreen mode, return null
  if (!isFullscreen) return null;

  return (
    <Box
      position="fixed"
      top={2}
      right={4}
      zIndex={1500}
      bg={isDark ? 'rgba(15, 23, 30, 0.7)' : 'rgba(255, 255, 255, 0.9)'}
      borderRadius="md"
      p={2}
      boxShadow="md"
    >
      <Button
        aria-label="Exit fullscreen"
        size="sm"
        variant="ghost"
        onClick={onToggleFullscreen}
        borderRadius="full"
        p={2}
        _hover={{
          bg: isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)',
        }}
      >
        <Minimize2 size={18} />
      </Button>
    </Box>
  );
};
