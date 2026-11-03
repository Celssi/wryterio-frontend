'use client';

import { Button, EmptyState, useThemeValues } from '@/components/ui';
import { PageContainer } from '@/components/ui/base';
import { Box, Flex, VStack } from '@chakra-ui/react';
import { AlertTriangle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('errorPage');
  const { colors } = useThemeValues();

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PageContainer showSettings maxW="prose">
      <Flex
        justify="center"
        align="center"
        minH={{ base: 'min(70vh, 640px)', md: 'min(60vh, 560px)' }}
        py={{ base: 10, md: 14 }}
      >
        <VStack gap={8} w="full" maxW="md" align="center">
          <Box w="full">
            <EmptyState
              icon={AlertTriangle}
              title={t('title')}
              description={t('description')}
              actionText={t('tryAgain')}
              onAction={reset}
              iconSize={44}
            />
          </Box>
          <Link href="/">
            <Button as="span" variant="secondary" size="md" display="inline-flex" cursor="pointer">
              {t('backHome')}
            </Button>
          </Link>
          {process.env.NODE_ENV === 'development' && error.digest && (
            <Box
              as="code"
              fontSize="xs"
              color={colors.mutedTextColor}
              opacity={0.85}
              textAlign="center"
              wordBreak="break-all"
              px={2}
            >
              {error.digest}
            </Box>
          )}
        </VStack>
      </Flex>
    </PageContainer>
  );
}
