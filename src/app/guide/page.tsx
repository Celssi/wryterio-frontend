'use client';

import { BackgroundContainer, ContentContainer, Header } from '@/components/layout';
import { SettingsButtons } from '@/components/ui/buttons/SettingsButtons';
import { useThemeValues } from '@/components/ui/providers/ColorMode';
import { SectionHeading } from '@/components/ui/typography/SectionHeading';
import { useLocalization } from '@/hooks/useLocalization';
import { Box, Flex, Heading, Text, VStack } from '@chakra-ui/react';
import { Book, CreditCard, FileText, Layers, Settings, Skull } from 'lucide-react';

export default function GuidePage() {
  const { colors, elementStyles } = useThemeValues();
  const { t } = useLocalization();

  return (
    <BackgroundContainer>
      <ContentContainer>
        <SettingsButtons />

        <Box maxW="1200px" mx="auto" px={4} pb={20}>
          <Box textAlign="center" mb={12} mt={10}>
            <Header
              layout="centered"
              title={t('guide.title')}
              subtitle={t('guide.subtitle')}
              titleLink="/"
            />
          </Box>

          <Box
            mb={12}
            bg={colors.contentBgColor}
            p={{ base: 4, md: 10 }}
            borderRadius="xl"
            boxShadow={elementStyles.boxShadowXl}
            width="100%"
            position="relative"
            borderTop="4px solid"
            borderColor={colors.accentColor}
          >
            <SectionHeading color={colors.accentColor} textAlign="center">
              {t('guide.introduction.title')}
            </SectionHeading>
            <Text
              fontSize="lg"
              lineHeight="tall"
              color={colors.textColor}
              textAlign="center"
              maxW="960px"
              mx="auto"
              mb={6}
            >
              {t('guide.introduction.description')}
            </Text>
          </Box>

          <Box
            mb={12}
            bg={colors.contentBgColor}
            p={{ base: 4, md: 10 }}
            borderRadius="xl"
            boxShadow={elementStyles.boxShadowXl}
            width="100%"
            position="relative"
            borderTop="4px solid"
            borderColor={colors.secondaryAccent}
          >
            <SectionHeading color={colors.secondaryAccent} textAlign="center" mb={6}>
              {t('guide.features.title')}
            </SectionHeading>

            <VStack width="100%" maxWidth="960px" mx="auto" gap={8}>
              {/* Book Management */}
              <Box
                width="100%"
                p={{ base: 3, md: 6 }}
                borderWidth="1px"
                borderColor={colors.borderColor}
                borderRadius="md"
                overflow="hidden"
                bg={colors.contentBgColor}
                boxShadow={elementStyles.boxShadowSm}
              >
                <Flex flex="1" textAlign="left" alignItems="center" mb={4}>
                  <Box mr={3} color={colors.accentColor}>
                    <Book size={20} />
                  </Box>
                  <Heading size="md" fontWeight="bold">
                    {t('guide.features.bookManagement.title')}
                  </Heading>
                </Flex>
                <Text fontSize="md" mb={6} color={colors.textColor}>
                  {t('guide.features.bookManagement.description')}
                </Text>

                <VStack align="stretch" gap={6}>
                  <Box>
                    <Heading size="sm" mb={2} color={colors.accentColor}>
                      {t('guide.features.bookManagement.questions.create.question')}
                    </Heading>
                    <Text color={colors.textColor} lineHeight="taller">
                      {t('guide.features.bookManagement.questions.create.answer')}
                    </Text>
                  </Box>

                  <Box>
                    <Heading size="sm" mb={2} color={colors.accentColor}>
                      {t('guide.features.bookManagement.questions.edit.question')}
                    </Heading>
                    <Text color={colors.textColor} lineHeight="taller">
                      {t('guide.features.bookManagement.questions.edit.answer')}
                    </Text>
                  </Box>

                  <Box>
                    <Heading size="sm" mb={2} color={colors.accentColor}>
                      {t('guide.features.bookManagement.questions.bookMetadata.question')}
                    </Heading>
                    <Text color={colors.textColor} lineHeight="taller">
                      {t('guide.features.bookManagement.questions.bookMetadata.answer')}
                    </Text>
                  </Box>

                  <Box>
                    <Heading size="sm" mb={2} color={colors.accentColor}>
                      {t('guide.features.bookManagement.questions.delete.question')}
                    </Heading>
                    <Text color={colors.textColor} lineHeight="taller">
                      {t('guide.features.bookManagement.questions.delete.answer')}
                    </Text>
                  </Box>
                </VStack>
              </Box>

              {/* Chapter Management */}
              <Box
                width="100%"
                p={{ base: 3, md: 6 }}
                borderWidth="1px"
                borderColor={colors.borderColor}
                borderRadius="md"
                overflow="hidden"
                bg={colors.contentBgColor}
                boxShadow={elementStyles.boxShadowSm}
              >
                <Flex flex="1" textAlign="left" alignItems="center" mb={4}>
                  <Box mr={3} color={colors.accentColor}>
                    <Layers size={20} />
                  </Box>
                  <Heading size="md" fontWeight="bold">
                    {t('guide.features.chapterManagement.title')}
                  </Heading>
                </Flex>
                <Text fontSize="md" mb={6} color={colors.textColor}>
                  {t('guide.features.chapterManagement.description')}
                </Text>

                <VStack align="stretch" gap={6}>
                  <Box>
                    <Heading size="sm" mb={2} color={colors.accentColor}>
                      {t('guide.features.chapterManagement.questions.create.question')}
                    </Heading>
                    <Text color={colors.textColor} lineHeight="taller">
                      {t('guide.features.chapterManagement.questions.create.answer')}
                    </Text>
                  </Box>

                  <Box>
                    <Heading size="sm" mb={2} color={colors.accentColor}>
                      {t('guide.features.chapterManagement.questions.subchapters.question')}
                    </Heading>
                    <Text color={colors.textColor} lineHeight="taller">
                      {t('guide.features.chapterManagement.questions.subchapters.answer')}
                    </Text>
                  </Box>

                  <Box>
                    <Heading size="sm" mb={2} color={colors.accentColor}>
                      {t('guide.features.chapterManagement.questions.reorder.question')}
                    </Heading>
                    <Text color={colors.textColor} lineHeight="taller">
                      {t('guide.features.chapterManagement.questions.reorder.answer')}
                    </Text>
                  </Box>

                  <Box>
                    <Heading size="sm" mb={2} color={colors.accentColor}>
                      {t('guide.features.chapterManagement.questions.navigate.question')}
                    </Heading>
                    <Text color={colors.textColor} lineHeight="taller">
                      {t('guide.features.chapterManagement.questions.navigate.answer')}
                    </Text>
                  </Box>
                </VStack>
              </Box>

              {/* Editor Features */}
              <Box
                width="100%"
                p={{ base: 3, md: 6 }}
                borderWidth="1px"
                borderColor={colors.borderColor}
                borderRadius="md"
                overflow="hidden"
                bg={colors.contentBgColor}
                boxShadow={elementStyles.boxShadowSm}
              >
                <Flex flex="1" textAlign="left" alignItems="center" mb={4}>
                  <Box mr={3} color={colors.accentColor}>
                    <FileText size={20} />
                  </Box>
                  <Heading size="md" fontWeight="bold">
                    {t('guide.features.editor.title')}
                  </Heading>
                </Flex>
                <Text fontSize="md" mb={6} color={colors.textColor}>
                  {t('guide.features.editor.description')}
                </Text>

                <VStack align="stretch" gap={6}>
                  <Box>
                    <Heading size="sm" mb={2} color={colors.accentColor}>
                      {t('guide.features.editor.questions.wordCount.question')}
                    </Heading>
                    <Text color={colors.textColor} lineHeight="taller">
                      {t('guide.features.editor.questions.wordCount.answer')}
                    </Text>
                  </Box>

                  <Box>
                    <Heading size="sm" mb={2} color={colors.accentColor}>
                      {t('guide.features.editor.questions.fullscreen.question')}
                    </Heading>
                    <Text color={colors.textColor} lineHeight="taller">
                      {t('guide.features.editor.questions.fullscreen.answer')}
                    </Text>
                  </Box>

                  <Box>
                    <Heading size="sm" mb={2} color={colors.accentColor}>
                      {t('guide.features.editor.questions.autoSave.question')}
                    </Heading>
                    <Text color={colors.textColor} lineHeight="taller">
                      {t('guide.features.editor.questions.autoSave.answer')}
                    </Text>
                  </Box>
                </VStack>
              </Box>

              {/* Danger Mode */}
              <Box
                width="100%"
                p={{ base: 3, md: 6 }}
                borderWidth="1px"
                borderColor={colors.borderColor}
                borderRadius="md"
                overflow="hidden"
                bg={colors.contentBgColor}
                boxShadow={elementStyles.boxShadowSm}
              >
                <Flex flex="1" textAlign="left" alignItems="center" mb={4}>
                  <Box mr={3} color="red.500">
                    <Skull size={20} />
                  </Box>
                  <Heading size="md" fontWeight="bold">
                    {t('guide.features.dangerMode.title')}
                  </Heading>
                </Flex>
                <Text fontSize="md" mb={6} color={colors.textColor}>
                  {t('guide.features.dangerMode.description')}
                </Text>

                <VStack align="stretch" gap={6}>
                  <Box>
                    <Heading size="sm" mb={2} color="red.500">
                      {t('guide.features.dangerMode.questions.activate.question')}
                    </Heading>
                    <Text color={colors.textColor} lineHeight="taller">
                      {t('guide.features.dangerMode.questions.activate.answer')}
                    </Text>
                  </Box>

                  <Box>
                    <Heading size="sm" mb={2} color="red.500">
                      {t('guide.features.dangerMode.questions.goals.question')}
                    </Heading>
                    <Text color={colors.textColor} lineHeight="taller">
                      {t('guide.features.dangerMode.questions.goals.answer')}
                    </Text>
                  </Box>

                  <Box>
                    <Heading size="sm" mb={2} color="red.500">
                      {t('guide.features.dangerMode.questions.extremeMode.question')}
                    </Heading>
                    <Text color={colors.textColor} lineHeight="taller">
                      {t('guide.features.dangerMode.questions.extremeMode.answer')}
                    </Text>
                  </Box>
                </VStack>
              </Box>

              {/* App Settings */}
              <Box
                width="100%"
                p={{ base: 3, md: 6 }}
                borderWidth="1px"
                borderColor={colors.borderColor}
                borderRadius="md"
                overflow="hidden"
                bg={colors.contentBgColor}
                boxShadow={elementStyles.boxShadowSm}
              >
                <Flex flex="1" textAlign="left" alignItems="center" mb={4}>
                  <Box mr={3} color={colors.accentColor}>
                    <Settings size={20} />
                  </Box>
                  <Heading size="md" fontWeight="bold">
                    {t('guide.features.settings.title')}
                  </Heading>
                </Flex>
                <Text fontSize="md" mb={6} color={colors.textColor}>
                  {t('guide.features.settings.description')}
                </Text>

                <VStack align="stretch" gap={6}>
                  <Box>
                    <Heading size="sm" mb={2} color={colors.accentColor}>
                      {t('guide.features.settings.questions.language.question')}
                    </Heading>
                    <Text color={colors.textColor} lineHeight="taller">
                      {t('guide.features.settings.questions.language.answer')}
                    </Text>
                  </Box>

                  <Box>
                    <Heading size="sm" mb={2} color={colors.accentColor}>
                      {t('guide.features.settings.questions.theme.question')}
                    </Heading>
                    <Text color={colors.textColor} lineHeight="taller">
                      {t('guide.features.settings.questions.theme.answer')}
                    </Text>
                  </Box>

                  <Box>
                    <Heading size="sm" mb={2} color={colors.accentColor}>
                      {t('guide.features.settings.questions.password.question')}
                    </Heading>
                    <Text color={colors.textColor} lineHeight="taller">
                      {t('guide.features.settings.questions.password.answer')}
                    </Text>
                  </Box>
                </VStack>
              </Box>

              {/* Premium Subscription */}
              <Box
                width="100%"
                p={{ base: 3, md: 6 }}
                borderWidth="1px"
                borderColor={colors.borderColor}
                borderRadius="md"
                overflow="hidden"
                bg={colors.contentBgColor}
                boxShadow={elementStyles.boxShadowSm}
              >
                <Flex flex="1" textAlign="left" alignItems="center" mb={4}>
                  <Box mr={3} color="green.500">
                    <CreditCard size={20} />
                  </Box>
                  <Heading size="md" fontWeight="bold">
                    {t('guide.features.premium.title')}
                  </Heading>
                </Flex>
                <Text fontSize="md" mb={6} color={colors.textColor}>
                  {t('guide.features.premium.description')}
                </Text>

                <VStack align="stretch" gap={6}>
                  <Box>
                    <Heading size="sm" mb={2} color="green.500">
                      {t('guide.features.premium.questions.benefits.question')}
                    </Heading>
                    <Text color={colors.textColor} lineHeight="taller">
                      {t('guide.features.premium.questions.benefits.answer')}
                    </Text>
                  </Box>

                  <Box>
                    <Heading size="sm" mb={2} color="green.500">
                      {t('guide.features.premium.questions.upgrade.question')}
                    </Heading>
                    <Text color={colors.textColor} lineHeight="taller">
                      {t('guide.features.premium.questions.upgrade.answer')}
                    </Text>
                  </Box>

                  <Box>
                    <Heading size="sm" mb={2} color="green.500">
                      {t('guide.features.premium.questions.cancel.question')}
                    </Heading>
                    <Text color={colors.textColor} lineHeight="taller">
                      {t('guide.features.premium.questions.cancel.answer')}
                    </Text>
                  </Box>
                </VStack>
              </Box>
            </VStack>
          </Box>

          <Box
            bg={colors.contentBgColor}
            p={{ base: 4, md: 8 }}
            borderRadius="xl"
            boxShadow={elementStyles.boxShadowXl}
            width="100%"
            position="relative"
            borderTop="4px solid"
            borderColor={colors.accentColor}
          >
            <SectionHeading color={colors.accentColor} textAlign="center" size="md">
              {t('guide.tips.title')}
            </SectionHeading>
            <Text
              fontSize="md"
              lineHeight="tall"
              color={colors.textColor}
              maxW="960px"
              mx="auto"
              mb={4}
            >
              {t('guide.tips.description')}
            </Text>
            <Box pl={4} maxW="960px" mx="auto">
              <Box as="ul" pl={4} style={{ listStyleType: 'disc' }}>
                <Box as="li" mb={3}>
                  <Text fontWeight="bold" display="inline" color={colors.accentColor}>
                    {t('guide.tips.list.regularLabel')}{' '}
                  </Text>
                  <Text display="inline" color={colors.textColor} lineHeight="taller">
                    {t('guide.tips.list.regular')}
                  </Text>
                </Box>
                <Box as="li" mb={3}>
                  <Text fontWeight="bold" display="inline" color={colors.accentColor}>
                    {t('guide.tips.list.backupLabel')}{' '}
                  </Text>
                  <Text display="inline" color={colors.textColor} lineHeight="taller">
                    {t('guide.tips.list.backup')}
                  </Text>
                </Box>
                <Box as="li" mb={3}>
                  <Text fontWeight="bold" display="inline" color={colors.accentColor}>
                    {t('guide.tips.list.dangerModeLabel')}{' '}
                  </Text>
                  <Text display="inline" color={colors.textColor} lineHeight="taller">
                    {t('guide.tips.list.dangerMode')}
                  </Text>
                </Box>
                <Box as="li">
                  <Text fontWeight="bold" display="inline" color={colors.accentColor}>
                    {t('guide.tips.list.organizationLabel')}{' '}
                  </Text>
                  <Text display="inline" color={colors.textColor} lineHeight="taller">
                    {t('guide.tips.list.organization')}
                  </Text>
                </Box>
              </Box>
            </Box>
          </Box>
        </Box>
      </ContentContainer>
    </BackgroundContainer>
  );
}
