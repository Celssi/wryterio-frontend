import { Header } from '@/components/layout';
import { LanguageSelector } from '@/components/ui/controls';
import { ColorModeButton } from '@/components/ui/providers';
import { Box } from '@chakra-ui/react';

/**
 * Header section for the editor sidebar
 */
export const SidebarHeader = () => {
  return (
    <>
      <Box
        pb={{ base: 4, md: 2 }}
        display="flex"
        flexDirection="row"
        gap={2}
        justifyContent="center"
      >
        <LanguageSelector />
        <ColorModeButton variant="outline" borderRadius="md" />
      </Box>
      <Header variant="compact" mb={{ base: 8, md: 4 }} mt={{ base: 2, md: 0 }} layout="split" />
    </>
  );
};
