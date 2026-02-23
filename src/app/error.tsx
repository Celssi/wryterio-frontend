'use client';

import { Button, Container, Text, VStack } from '@chakra-ui/react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Container centerContent py={20} maxW="md">
      <VStack gap={6} align="stretch">
        <Text fontSize="xl" fontWeight="bold" textAlign="center">
          Something went wrong
        </Text>
        <Text fontSize="sm" color="gray.500" textAlign="center">
          An unexpected error occurred. Please try again.
        </Text>
        <Button onClick={reset} colorScheme="blue" width="full">
          Try again
        </Button>
      </VStack>
    </Container>
  );
}
