import { Box } from '@chakra-ui/react';

import { Header } from '@/components/layout';
import { LanguageSelector } from '@/components/ui/controls';
import { ColorModeButton } from '@/components/ui/providers/ColorMode';

/**
 * Header section for the editor sidebar
 */
export const SidebarHeader = () => {
  return (
    <>
      <Box pb={4} display="flex" flexDirection="row" gap={2} justifyContent="center">
        <LanguageSelector />
        <ColorModeButton variant="outline" borderRadius="md" />
      </Box>
      <Header variant="compact" mb={8} mt={{ base: 10, md: 0 }} layout="split" />
    </>
  );
};
