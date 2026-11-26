'use client';

import { KeyFeaturesSection } from '@/components/features';
import { Button } from '@/components/ui';
import { PageContainer } from '@/components/ui/base';
import { useLocalization } from '@/hooks';
import { homeCtaTransition, homeCtaVariants } from '@/lib/motion';
import { Flex } from '@chakra-ui/react';
import { m } from 'framer-motion';
import Link from 'next/link';

const MotionFlex = m.create(Flex);

export default function HomeContent() {
  const { t } = useLocalization();

  return (
    <PageContainer title={t('app.name')} subtitle={t('home.tagline')}>
      <Flex
        direction="column"
        align="center"
        justify="center"
        textAlign="center"
        width="100%"
        gap={{ base: 6, md: 10 }}
      >
        <MotionFlex
          gap={{ base: 2, md: 8 }}
          mb={10}
          m={4}
          justify="center"
          direction={{ base: 'column', md: 'row' }}
          variants={homeCtaVariants}
          initial="initial"
          animate="animate"
          transition={homeCtaTransition}
        >
          <Link href="/editor">
            <Button as="span" variant="primary" size="lg" w="100%" cursor="pointer">
              {t('home.startWriting')}
            </Button>
          </Link>

          <Link href="/register">
            <Button as="span" variant="outline" size="lg" w="100%" cursor="pointer">
              {t('home.signUpFree')}
            </Button>
          </Link>
        </MotionFlex>

        <KeyFeaturesSection />
      </Flex>
    </PageContainer>
  );
}
