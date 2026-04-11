'use client';

import { useThemeValues } from '@/components/ui';
import { Container, Flex, Spinner, Text } from '@chakra-ui/react';

export interface FullPageLoadingProps {
  message?: string;
  showSpinner?: boolean;
  /** Use full viewport height (e.g. register initial auth check). */
  fillViewport?: boolean;
}

export function FullPageLoading({
  message,
  showSpinner = true,
  fillViewport = false,
}: FullPageLoadingProps) {
  const { colors } = useThemeValues();

  return (
    <Container
      centerContent
      maxW="container.xl"
      minH={fillViewport ? '100vh' : undefined}
      py={fillViewport ? 8 : 20}
      display="flex"
      alignItems="center"
      justifyContent="center"
    >
      <Flex direction="column" align="center" justify="center" gap={4} textAlign="center">
        {showSpinner && <Spinner size="xl" color={colors.accentColor} />}
        {message && (
          <Text fontSize="xl" color={colors.textColor}>
            {message}
          </Text>
        )}
      </Flex>
    </Container>
  );
}
