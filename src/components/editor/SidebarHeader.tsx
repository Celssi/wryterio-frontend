import { Header } from '@/components/layout';
import { useThemeValues } from '@/components/ui';
import { LanguageSelector } from '@/components/ui/controls';
import { ColorModeButton } from '@/components/ui/providers';
import { Box } from '@chakra-ui/react';

/**
 * Header section for the editor sidebar
 */
export const SidebarHeader = () => {
  const { colors } = useThemeValues();

  return (
    <>
      <Box
        pb={{ base: 4, md: 3 }}
        mb={{ base: 0, md: 1 }}
        borderBottom="1px solid"
        borderColor={colors.borderColor}
        display="flex"
        flexDirection="row"
        gap={1}
        justifyContent="center"
      >
        <Box
          display="flex"
          flexDirection="row"
          gap={1}
          bg={colors.wordCountBg}
          borderRadius="lg"
          p={1.5}
        >
          <LanguageSelector />
          <ColorModeButton variant="outline" borderRadius="md" />
        </Box>
      </Box>
      <Header variant="compact" mb={{ base: 8, md: 4 }} mt={{ base: 2, md: 0 }} layout="split" />
    </>
  );
};
