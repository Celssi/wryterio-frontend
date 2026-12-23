'use client';

import { Button } from '@/components/ui';
import { PageContainer } from '@/components/ui/base';
import { WryterioMark } from '@/components/ui/elements/WryterioMark';
import { Heading, Text, VStack } from '@chakra-ui/react';
import { RefreshCw } from 'lucide-react';
import { useTranslations } from 'next-intl';

export function OfflineContent() {
  const t = useTranslations('offlinePage');

  return (
    <PageContainer showSettings={false} maxW="prose">
      <VStack gap={6} py={{ base: 16, md: 24 }} textAlign="center" maxW="md" mx="auto">
        <WryterioMark size={160} alt={t('imageAlt')} priority />
        <Heading as="h1" size="2xl" fontFamily="manuscript" color="inkHeading">
          {t('title')}
        </Heading>
        <Text color="inkMuted" fontSize="lg">
          {t('description')}
        </Text>
        <Text color="inkMuted" fontSize="md">
          {t('installHint')}
        </Text>
        <Button variant="primary" size="lg" onClick={() => window.location.reload()}>
          <RefreshCw size={18} aria-hidden />
          {t('retry')}
        </Button>
      </VStack>
    </PageContainer>
  );
}
