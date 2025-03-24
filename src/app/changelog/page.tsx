'use client';

import { PageContainer, Section } from '@/components';
import { useColorMode, useThemeValues } from '@/components/ui/providers';
import { SectionHeading } from '@/components/ui/typography';
import { useLocalization } from '@/hooks';
import { Box, Heading } from '@chakra-ui/react';
import React from 'react';

export default function Changelog() {
  const { colorMode } = useColorMode();
  const { colors } = useThemeValues();
  const { t } = useLocalization();

  return (
    <PageContainer
      title={t('changelog.title')}
      subtitle={t('changelog.stayTuned')}
      titleLink="/"
      maxWidth="960px"
    >
      {/* Version 0.4.0 */}
      <Section accentColor={colors.accentColor}>
        <SectionHeading color={colors.accentColor} textAlign="center">
          {t('changelog.version')} 0.4.0 - 22.3.2025
        </SectionHeading>

        <Box mt={8}>
          <Heading
            as="h3"
            size="md"
            mb={4}
            color={colors.headingColor}
            fontWeight="semibold"
            borderBottom="2px solid"
            borderColor={colorMode === 'light' ? 'green.100' : 'green.500'}
            pb={2}
            display="inline-block"
          >
            {t('changelog.added')}
          </Heading>
          <Box as="ul" mb={6} pl={6} listStyleType="disc" listStylePosition="outside" ml={4} p={2}>
            <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
              {t('changelog.v040.added.notes')}
            </Box>
            <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
              {t('changelog.v040.added.storyElements')}
            </Box>
          </Box>

          <Heading
            as="h3"
            size="md"
            mb={4}
            color={colors.headingColor}
            fontWeight="semibold"
            borderBottom="2px solid"
            borderColor={colorMode === 'light' ? 'blue.100' : 'blue.500'}
            pb={2}
            display="inline-block"
          >
            {t('changelog.improved')}
          </Heading>
          <Box as="ul" mb={4} pl={6} listStyleType="disc" listStylePosition="outside" ml={4} p={2}>
            <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
              {t('changelog.v040.improved.metadata')}
            </Box>
          </Box>
        </Box>
      </Section>

      {/* Version 0.3.0 */}
      <Section accentColor={colors.accentColor}>
        <SectionHeading color={colors.accentColor} textAlign="center">
          {t('changelog.version')} 0.3.0 - 20.3.2025
        </SectionHeading>

        <Box mt={8}>
          <Heading
            as="h3"
            size="md"
            mb={4}
            color={colors.headingColor}
            fontWeight="semibold"
            borderBottom="2px solid"
            borderColor={colorMode === 'light' ? 'green.100' : 'green.500'}
            pb={2}
            display="inline-block"
          >
            {t('changelog.added')}
          </Heading>
          <Box as="ul" mb={6} pl={6} listStyleType="disc" listStylePosition="outside" ml={4} p={2}>
            <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
              {t('changelog.v030.added.bookMetadataTab')}
            </Box>
            <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
              {t('changelog.v030.added.pomodoroTimer')}
            </Box>
          </Box>

          <Heading
            as="h3"
            size="md"
            mb={4}
            color={colors.headingColor}
            fontWeight="semibold"
            borderBottom="2px solid"
            borderColor={colorMode === 'light' ? 'blue.100' : 'blue.500'}
            pb={2}
            display="inline-block"
          >
            {t('changelog.improved')}
          </Heading>
          <Box as="ul" mb={4} pl={6} listStyleType="disc" listStylePosition="outside" ml={4} p={2}>
            <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
              {t('changelog.v030.improved.bookManagement')}
            </Box>
          </Box>
        </Box>
      </Section>

      <Section accentColor={colors.accentColor}>
        <SectionHeading color={colors.accentColor} textAlign="center">
          {t('changelog.version')} 0.2.0 - 15.3.2025
        </SectionHeading>

        <Box mt={8}>
          <Heading
            as="h3"
            size="md"
            mb={4}
            color={colors.headingColor}
            fontWeight="semibold"
            borderBottom="2px solid"
            borderColor={colorMode === 'light' ? 'green.100' : 'green.900'}
            pb={2}
            display="inline-block"
          >
            {t('changelog.added')}
          </Heading>
          <Box as="ul" mb={6} pl={6} listStyleType="disc" listStylePosition="outside" ml={4} p={2}>
            <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
              {t('changelog.v020.added.subchapters')}
            </Box>
            <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
              {t('changelog.v020.added.richText')}
            </Box>
            <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
              {t('changelog.v020.added.dragDrop')}
            </Box>
          </Box>

          <Heading
            as="h3"
            size="md"
            mb={4}
            color={colors.headingColor}
            fontWeight="semibold"
            borderBottom="2px solid"
            borderColor={colorMode === 'light' ? 'blue.100' : 'blue.900'}
            pb={2}
            display="inline-block"
          >
            {t('changelog.changed')}
          </Heading>
          <Box as="ul" mb={4} pl={6} listStyleType="disc" listStylePosition="outside" ml={4} p={2}>
            <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
              {t('changelog.v020.changed.ui')}
            </Box>
            <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
              {t('changelog.v020.changed.performance')}
            </Box>
          </Box>
        </Box>
      </Section>

      {/* Version 0.1.0 */}
      <Section accentColor={colors.accentColor}>
        <SectionHeading color={colors.secondaryAccent} textAlign="center">
          {t('changelog.version')} 0.1.0 - 01.02.2025
        </SectionHeading>

        <Box mt={8}>
          <Heading
            as="h3"
            size="md"
            mb={4}
            color={colors.headingColor}
            fontWeight="semibold"
            borderBottom="2px solid"
            borderColor={colorMode === 'light' ? 'green.100' : 'green.900'}
            pb={2}
            display="inline-block"
          >
            {t('changelog.added')}
          </Heading>
          <Box as="ul" mb={4} pl={6} listStyleType="disc" listStylePosition="outside" ml={4} p={2}>
            <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
              {t('changelog.v010.added.initialRelease')}
            </Box>
            <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
              {t('changelog.v010.added.bookChapter')}
            </Box>
            <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
              {t('changelog.v010.added.darkMode')}
            </Box>
            <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
              {t('changelog.v010.added.textEditor')}
            </Box>
            <Box as="li" color={colors.textColor} mb={2} fontSize="md" lineHeight="tall" pl={2}>
              {t('changelog.v010.added.authentication')}
            </Box>
            <Box as="li" color={colors.textColor} mb={0} fontSize="md" lineHeight="tall" pl={2}>
              {t('changelog.v010.added.languages')}
            </Box>
          </Box>
        </Box>
      </Section>
    </PageContainer>
  );
}
