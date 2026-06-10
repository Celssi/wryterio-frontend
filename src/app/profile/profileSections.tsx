'use client';

import { Button, ColorModeButton, Input, LanguageSelector, useThemeValues } from '@/components/ui';
import { Section } from '@/components/ui/base';
import { AuthInlineAlert } from '@/components/ui/feedback';
import { SubscriptionStatus, UserSubscription } from '@/models';
import { Box, Field, Flex, Heading, Text, VStack } from '@chakra-ui/react';
import { Copy, Key, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { FormEvent } from 'react';

import { getSubscriptionStatusText } from './profileHelpers';
import { ProfileState } from './profileReducer';

type SectionProps = {
  colors: ReturnType<typeof useThemeValues>['colors'];
};

export function ProfileAccountSection({
  colors,
  email,
  onLogout,
}: SectionProps & { email: string; onLogout: () => void }) {
  const t = useTranslations('auth.profile');

  return (
    <Section>
      <VStack gap={4} align="stretch">
        <Heading size="md" color={colors.headingColor} mb={2}>
          {t('emailLabel')}
        </Heading>
        <Box>
          <Text color={colors.textColor} fontWeight="medium">
            {t('emailLabel')}
          </Text>
          <Text color={colors.mutedTextColor}>{email}</Text>
        </Box>
        <Button variant="outline" width="fit-content" onClick={onLogout}>
          {t('logout')}
        </Button>
      </VStack>
    </Section>
  );
}

export function ProfileLanguageSection({ colors }: SectionProps) {
  const t = useTranslations('auth.profile');

  return (
    <Section>
      <VStack gap={4} align="stretch">
        <Heading size="md" color={colors.headingColor} mb={2}>
          {t('languageTitle')}
        </Heading>
        <Box bg={colors.wordCountBg} borderRadius="lg" p={1.5} width="fit-content" maxW="100%">
          <LanguageSelector />
        </Box>
      </VStack>
    </Section>
  );
}

export function ProfileThemeSection({ colors }: SectionProps) {
  const t = useTranslations('auth.profile');

  return (
    <Section>
      <VStack gap={4} align="stretch">
        <Heading size="md" color={colors.headingColor} mb={2}>
          {t('themeTitle')}
        </Heading>
        <Box bg={colors.wordCountBg} borderRadius="lg" p={1.5} width="fit-content" maxW="100%">
          <ColorModeButton variant="outline" borderRadius="md" minWidth="unset" />
        </Box>
      </VStack>
    </Section>
  );
}

export function ProfileSubscriptionSection({
  colors,
  subscription,
  isLoadingSubscription,
}: SectionProps & {
  subscription: UserSubscription | null;
  isLoadingSubscription: boolean;
}) {
  const t = useTranslations('auth.profile');

  return (
    <Section>
      <VStack gap={4} align="stretch">
        <Heading size="md" color={colors.headingColor} mb={2}>
          {t('subscription.title')}
        </Heading>

        {isLoadingSubscription ? (
          <Text color={colors.textColor}>{t('subscription.loadingSubscription')}</Text>
        ) : (
          <>
            <Box>
              <Text color={colors.textColor} fontWeight="medium">
                {t('subscription.status')}
              </Text>
              <Text color={colors.mutedTextColor}>
                {getSubscriptionStatusText(subscription, t)}
              </Text>
              <Text mt={2} fontSize="sm" color={colors.mutedTextColor}>
                {t('subscription.patreonNotice')}
              </Text>
            </Box>

            {subscription && subscription.status === SubscriptionStatus.ACTIVE && (
              <Button
                variant="outline"
                width="fit-content"
                onClick={() => window.open('https://www.patreon.com/StoriesbyLauri', '_blank')}
                disabled={isLoadingSubscription}
              >
                {t('subscription.manageButton')}
              </Button>
            )}

            {(!subscription ||
              subscription.status === SubscriptionStatus.CANCELED ||
              subscription.status === SubscriptionStatus.FREE) && (
              <Button
                variant="primary"
                width="fit-content"
                onClick={() => {
                  window.location.href = '/api/auth/patreon';
                }}
                disabled={isLoadingSubscription}
              >
                {t('subscription.upgradeButton')}
              </Button>
            )}
          </>
        )}
      </VStack>
    </Section>
  );
}

export function ProfileApiTokenSection({
  colors,
  apiToken,
  isGeneratingToken,
  onGenerate,
  onCopy,
  onClose,
}: SectionProps & {
  apiToken: string | null;
  isGeneratingToken: boolean;
  onGenerate: () => void;
  onCopy: () => void;
  onClose: () => void;
}) {
  const t = useTranslations('auth.profile');

  return (
    <Section>
      <VStack gap={4} align="stretch">
        <Heading size="md" color={colors.headingColor} mb={2}>
          {t('apiToken.title')}
        </Heading>
        <Text color={colors.mutedTextColor}>{t('apiToken.description')}</Text>
        {apiToken ? (
          <VStack gap={2} align="stretch" width="100%">
            <Text color={colors.textColor} fontWeight="medium" fontSize="sm">
              {t('apiToken.tokenLabel')}
            </Text>
            <Flex gap={2} align="center">
              <Box
                flex={1}
                p={3}
                bg={colors.inputBg}
                borderRadius="md"
                fontFamily="mono"
                fontSize="sm"
                overflow="hidden"
                textOverflow="ellipsis"
              >
                {apiToken}
              </Box>
              <Button variant="outline" size="sm" onClick={onCopy}>
                <Copy size={16} />
              </Button>
            </Flex>
            <Button variant="outline" width="fit-content" onClick={onClose}>
              {t('apiToken.closeButton')}
            </Button>
          </VStack>
        ) : (
          <Button
            variant="outline"
            width="fit-content"
            onClick={onGenerate}
            disabled={isGeneratingToken}
          >
            <Flex align="center" gap={2}>
              <Key size={16} />
              <Text>
                {isGeneratingToken ? t('apiToken.generatingButton') : t('apiToken.generateButton')}
              </Text>
            </Flex>
          </Button>
        )}
      </VStack>
    </Section>
  );
}

export function ProfilePasswordSection({
  colors,
  state,
  onSubmit,
  onFieldChange,
}: SectionProps & {
  state: ProfileState;
  onSubmit: (e: FormEvent) => void;
  onFieldChange: (
    field: 'currentPassword' | 'newPassword' | 'confirmPassword',
    value: string
  ) => void;
}) {
  const t = useTranslations('auth.profile');
  const tRegister = useTranslations('auth.register');

  return (
    <Section>
      <VStack gap={4} align="stretch">
        <Heading size="md" color={colors.headingColor} mb={2}>
          {t('passwordSection')}
        </Heading>

        {state.errorMessage && (
          <AuthInlineAlert variant="error">{state.errorMessage}</AuthInlineAlert>
        )}

        <form onSubmit={onSubmit}>
          <VStack gap={4} align="stretch">
            <Field.Root>
              <Field.Label color={colors.textColor} fontWeight="medium">
                {t('currentPasswordLabel')}
              </Field.Label>
              <Input
                type="password"
                value={state.currentPassword}
                onChange={e => onFieldChange('currentPassword', e.target.value)}
                placeholder={t('currentPasswordPlaceholder')}
                required
                bg={colors.inputBg}
                borderColor={colors.inputBorderColor}
                p={2}
                _focus={{
                  borderColor: colors.inputFocusBorderColor,
                  boxShadow: `0 0 0 1px ${colors.inputFocusBorderColor}`,
                }}
                _hover={{ bg: colors.textareaHoverBg }}
              />
            </Field.Root>

            <Field.Root>
              <Field.Label color={colors.textColor} fontWeight="medium">
                {t('newPasswordLabel')}
              </Field.Label>
              <Input
                type="password"
                value={state.newPassword}
                onChange={e => onFieldChange('newPassword', e.target.value)}
                placeholder={t('newPasswordPlaceholder')}
                required
                bg={colors.inputBg}
                borderColor={colors.inputBorderColor}
                p={2}
                _focus={{
                  borderColor: colors.inputFocusBorderColor,
                  boxShadow: `0 0 0 1px ${colors.inputFocusBorderColor}`,
                }}
                _hover={{ bg: colors.textareaHoverBg }}
              />
              <Text fontSize="xs" color={colors.mutedTextColor} mt={1}>
                {tRegister('passwordRequirements')}
              </Text>
            </Field.Root>

            <Field.Root>
              <Field.Label color={colors.textColor} fontWeight="medium">
                {t('confirmPasswordLabel')}
              </Field.Label>
              <Input
                type="password"
                value={state.confirmPassword}
                onChange={e => onFieldChange('confirmPassword', e.target.value)}
                placeholder={t('confirmPasswordPlaceholder')}
                required
                bg={colors.inputBg}
                borderColor={colors.inputBorderColor}
                p={2}
                _focus={{
                  borderColor: colors.inputFocusBorderColor,
                  boxShadow: `0 0 0 1px ${colors.inputFocusBorderColor}`,
                }}
                _hover={{ bg: colors.textareaHoverBg }}
              />
            </Field.Root>

            <Button
              type="submit"
              variant="primary"
              width="fit-content"
              disabled={state.isSubmitting}
            >
              {state.isSubmitting ? t('updatingButton') : t('updateButton')}
            </Button>
          </VStack>
        </form>
      </VStack>
    </Section>
  );
}

export function ProfileDeleteSection({
  colors,
  onOpenDeleteDialog,
}: SectionProps & { onOpenDeleteDialog: () => void }) {
  const t = useTranslations('auth.profile');

  return (
    <Section>
      <Flex gap={8} direction="column">
        <Heading size="md" color="red.500">
          {t('deleteAccount')}
        </Heading>
        <Text color={colors.mutedTextColor}>{t('deleteAccountWarning')}</Text>
        <Button onClick={onOpenDeleteDialog} w="fit-content" variant="danger">
          <Flex align="center" gap={2}>
            <Trash2 size={16} />
            <Text>{t('deleteAccount')}</Text>
          </Flex>
        </Button>
      </Flex>
    </Section>
  );
}
