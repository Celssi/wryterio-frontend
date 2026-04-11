'use client';

import { Button } from '@/components/ui';
import { useThemeValues } from '@/components/ui';
import { PageContainer } from '@/components/ui/base';
import { Box, Flex, Text, VStack } from '@chakra-ui/react';
import Link from 'next/link';

export default function NotFound() {
  const { colors } = useThemeValues();

  return (
    <PageContainer title="Page not found" subtitle={"The page you're looking for doesn't exist."}>
      <Flex justify="center" align="center" minH="40vh">
        <VStack gap={6} align="center">
          <Text fontSize="6xl" fontWeight="bold" color={colors.accentColor}>
            404
          </Text>
          <Text fontSize="lg" color={colors.textColor} textAlign="center" maxW="md">
            {
              "The page you're looking for might have been removed, had its name changed, or is temporarily unavailable."
            }
          </Text>
          <Box mt={4}>
            <Link href="/">
              <Button as="span" variant="primary" size="lg" display="block" cursor="pointer">
                Back to Home
              </Button>
            </Link>
          </Box>
        </VStack>
      </Flex>
    </PageContainer>
  );
}
