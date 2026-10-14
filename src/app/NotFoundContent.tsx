'use client';

import { Button } from '@/components/ui';
import { PageContainer } from '@/components/ui/base';
import { EmptyState } from '@/components/ui/feedback';
import { Flex, VStack } from '@chakra-ui/react';
import { FileQuestion } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { useLayoutEffect } from 'react';

export function NotFoundContent() {
  const t = useTranslations('notFoundPage');

  useLayoutEffect(() => {
    document.title = t('documentTitle');
  }, [t]);

  return (
    <PageContainer showSettings maxW="720px">
      <Flex
        justify="center"
        align="center"
        minH={{ base: 'min(70vh, 640px)', md: 'min(60vh, 560px)' }}
        py={{ base: 10, md: 14 }}
      >
        <VStack gap={8} w="full" maxW="md" align="center">
          <EmptyState
            icon={FileQuestion}
            title={t('title')}
            description={t('description')}
            iconSize={44}
          />
          <Link href="/">
            <Button as="span" variant="primary" size="lg" display="inline-flex" cursor="pointer">
              {t('backHome')}
            </Button>
          </Link>
        </VStack>
      </Flex>
    </PageContainer>
  );
}
