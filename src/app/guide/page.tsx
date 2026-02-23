'use client';

import { FAQItem, PageContainer, Section } from '@/components/ui/base';
import { FeatureCard } from '@/components/ui/cards';
import { useThemeValues } from '@/components/ui/providers';
import { BulletList, BulletListItem, SectionHeading } from '@/components/ui/typography';
import { useLocalization } from '@/hooks';
import { VStack } from '@chakra-ui/react';
import { Book, CreditCard, FileText, Layers, Settings, Skull, Timer } from 'lucide-react';

export default function GuidePage() {
  const { colors } = useThemeValues();
  const { t } = useLocalization();

  return (
    <PageContainer
      title={t('guide.title')}
      subtitle={t('guide.subtitle')}
      titleLink="/"
      maxWidth="1200px"
    >
      <Section accentColor={colors.accentColor}>
        <SectionHeading color={colors.accentColor} textAlign="center" mb={2}>
          {t('guide.introduction.title')}
        </SectionHeading>
        <SectionHeading as="p" size="md" textAlign="center" maxW="960px" mx="auto" mb={0}>
          {t('guide.introduction.description')}
        </SectionHeading>
      </Section>

      <Section accentColor={colors.secondaryAccent}>
        <SectionHeading color={colors.secondaryAccent} textAlign="center" mb={6}>
          {t('guide.features.title')}
        </SectionHeading>

        <VStack width="100%" maxWidth="960px" mx="auto" gap={8}>
          {/* Book Management */}
          <FeatureCard
            icon={<Book size={20} />}
            title={t('guide.features.bookManagement.title')}
            description={t('guide.features.bookManagement.description')}
          >
            <FAQItem
              question={t('guide.features.bookManagement.questions.create.question')}
              answer={t('guide.features.bookManagement.questions.create.answer')}
            />
            <FAQItem
              question={t('guide.features.bookManagement.questions.bookMetadata.question')}
              answer={t('guide.features.bookManagement.questions.bookMetadata.answer')}
            />
            <FAQItem
              question={t('guide.features.bookManagement.questions.delete.question')}
              answer={t('guide.features.bookManagement.questions.delete.answer')}
            />
          </FeatureCard>

          {/* Chapter Management */}
          <FeatureCard
            icon={<Layers size={20} />}
            title={t('guide.features.chapterManagement.title')}
            description={t('guide.features.chapterManagement.description')}
          >
            <FAQItem
              question={t('guide.features.chapterManagement.questions.create.question')}
              answer={t('guide.features.chapterManagement.questions.create.answer')}
            />
            <FAQItem
              question={t('guide.features.chapterManagement.questions.subchapters.question')}
              answer={t('guide.features.chapterManagement.questions.subchapters.answer')}
            />
            <FAQItem
              question={t('guide.features.chapterManagement.questions.reorder.question')}
              answer={t('guide.features.chapterManagement.questions.reorder.answer')}
            />
            <FAQItem
              question={t('guide.features.chapterManagement.questions.navigate.question')}
              answer={t('guide.features.chapterManagement.questions.navigate.answer')}
            />
          </FeatureCard>

          {/* Editor Features */}
          <FeatureCard
            icon={<FileText size={20} />}
            title={t('guide.features.editor.title')}
            description={t('guide.features.editor.description')}
          >
            <FAQItem
              question={t('guide.features.editor.questions.wordCount.question')}
              answer={t('guide.features.editor.questions.wordCount.answer')}
            />
            <FAQItem
              question={t('guide.features.editor.questions.fullscreen.question')}
              answer={t('guide.features.editor.questions.fullscreen.answer')}
            />
            <FAQItem
              question={t('guide.features.editor.questions.autoSave.question')}
              answer={t('guide.features.editor.questions.autoSave.answer')}
            />
          </FeatureCard>

          {/* Notes and Story Elements */}
          <FeatureCard
            icon={<FileText size={20} />}
            title={t('guide.features.notesAndElements.title')}
            description={t('guide.features.notesAndElements.description')}
            iconColor="teal.500"
          >
            <FAQItem
              question={t('guide.features.notesAndElements.questions.notes.question')}
              answer={t('guide.features.notesAndElements.questions.notes.answer')}
              accentColor="teal.500"
            />
            <FAQItem
              question={t('guide.features.notesAndElements.questions.storyElements.question')}
              answer={t('guide.features.notesAndElements.questions.storyElements.answer')}
              accentColor="teal.500"
            />
            <FAQItem
              question={t('guide.features.notesAndElements.questions.filter.question')}
              answer={t('guide.features.notesAndElements.questions.filter.answer')}
              accentColor="teal.500"
            />
          </FeatureCard>

          {/* Danger Mode */}
          <FeatureCard
            icon={<Skull size={20} />}
            title={t('guide.features.dangerMode.title')}
            description={t('guide.features.dangerMode.description')}
            iconColor="red.500"
          >
            <FAQItem
              question={t('guide.features.dangerMode.questions.activate.question')}
              answer={t('guide.features.dangerMode.questions.activate.answer')}
              accentColor="red.500"
            />
            <FAQItem
              question={t('guide.features.dangerMode.questions.goals.question')}
              answer={t('guide.features.dangerMode.questions.goals.answer')}
              accentColor="red.500"
            />
            <FAQItem
              question={t('guide.features.dangerMode.questions.extremeMode.question')}
              answer={t('guide.features.dangerMode.questions.extremeMode.answer')}
              accentColor="red.500"
            />
          </FeatureCard>

          {/* Pomodoro Timer */}
          <FeatureCard
            icon={<Timer size={20} />}
            title={t('guide.features.pomodoro.title')}
            description={t('guide.features.pomodoro.description')}
            iconColor="blue.500"
          >
            <FAQItem
              question={t('guide.features.pomodoro.questions.what.question')}
              answer={t('guide.features.pomodoro.questions.what.answer')}
              accentColor="blue.500"
            />
            <FAQItem
              question={t('guide.features.pomodoro.questions.customize.question')}
              answer={t('guide.features.pomodoro.questions.customize.answer')}
              accentColor="blue.500"
            />
            <FAQItem
              question={t('guide.features.pomodoro.questions.use.question')}
              answer={t('guide.features.pomodoro.questions.use.answer')}
              accentColor="blue.500"
            />
          </FeatureCard>

          {/* Settings */}
          <FeatureCard
            icon={<Settings size={20} />}
            title={t('guide.features.settings.title')}
            description={t('guide.features.settings.description')}
          >
            <FAQItem
              question={t('guide.features.settings.questions.theme.question')}
              answer={t('guide.features.settings.questions.theme.answer')}
            />
            <FAQItem
              question={t('guide.features.settings.questions.language.question')}
              answer={t('guide.features.settings.questions.language.answer')}
            />
            <FAQItem
              question={t('guide.features.settings.questions.password.question')}
              answer={t('guide.features.settings.questions.password.answer')}
            />
          </FeatureCard>

          {/* Premium Features */}
          <FeatureCard
            icon={<CreditCard size={20} />}
            title={t('guide.features.premium.title')}
            description={t('guide.features.premium.description')}
            iconColor="green.500"
          >
            <FAQItem
              question={t('guide.features.premium.questions.benefits.question')}
              answer={t('guide.features.premium.questions.benefits.answer')}
              accentColor="green.500"
            />
            <FAQItem
              question={t('guide.features.premium.questions.upgrade.question')}
              answer={t('guide.features.premium.questions.upgrade.answer')}
              accentColor="green.500"
            />
            <FAQItem
              question={t('guide.features.premium.questions.cancel.question')}
              answer={t('guide.features.premium.questions.cancel.answer')}
              accentColor="green.500"
            />
          </FeatureCard>
        </VStack>
      </Section>

      <Section accentColor={colors.accentColor}>
        <SectionHeading color={colors.accentColor} textAlign="center" size="md">
          {t('guide.tips.title')}
        </SectionHeading>
        <SectionHeading as="p" size="sm" textAlign="center" maxW="960px" mx="auto" mb={4}>
          {t('guide.tips.description')}
        </SectionHeading>

        <BulletList>
          <BulletListItem label={t('guide.tips.list.regularLabel')}>
            {t('guide.tips.list.regular')}
          </BulletListItem>
          <BulletListItem label={t('guide.tips.list.backupLabel')}>
            {t('guide.tips.list.backup')}
          </BulletListItem>
          <BulletListItem label={t('guide.tips.list.dangerModeLabel')}>
            {t('guide.tips.list.dangerMode')}
          </BulletListItem>
          <BulletListItem label={t('guide.tips.list.organizationLabel')} mb={0}>
            {t('guide.tips.list.organization')}
          </BulletListItem>
        </BulletList>
      </Section>
    </PageContainer>
  );
}
