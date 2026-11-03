'use client';

import { Button, Input, SegmentedControl, useThemeValues } from '@/components/ui';
import { Section } from '@/components/ui/base';
import { AuthInlineAlert } from '@/components/ui/feedback';
import { useLocalization } from '@/hooks';
import { SubscriptionStatus, UserSubscription } from '@/models';
import { SupportedLocale } from '@/stores';
import { Badge, Box, Flex, Heading, Skeleton, Text, VStack } from '@chakra-ui/react';
import { Crown, LogOut, Monitor, Moon, Sun, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { useSyncExternalStore } from 'react';
import React, { FormEvent } from 'react';

import { getSubscriptionStatusText } from './profileHelpers';
import { ProfileState } from './profileReducer';

type SectionProps = {
  colors: ReturnType<typeof useThemeValues>['colors'];
};

function ProfileCard({
  title,
  description,
  children,
  tone = 'default',
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  tone?: 'default' | 'danger';
}) {
  return (
    <Section
      mb={0}
      p={{ base: 4, md: 6 }}
      borderRadius="panel"
      showBorder={false}
      borderWidth="1px"
      borderStyle="solid"
      borderColor={tone === 'danger' ? 'dangerFg' : 'line'}
      boxShadow="sm"
    >
      <VStack gap={4} align="stretch">
        <Box>
          <Heading as="h2" size="md" color={tone === 'danger' ? 'dangerFg' : 'inkHeading'}>
            {title}
          </Heading>
          {description ? (
            <Text mt={1} fontSize="sm" color="inkMuted">
              {description}
            </Text>
          ) : null}
        </Box>
        {children}
      </VStack>
    </Section>
  );
}

export function ProfileAccountSection({
  colors,
  email,
  onLogout,
}: SectionProps & { email: string; onLogout: () => void }) {
  const t = useTranslations('auth.profile');

  return (
    <ProfileCard title={t('accountTitle')}>
      <Flex
        gap={4}
        direction={{ base: 'column', sm: 'row' }}
        align={{ base: 'stretch', sm: 'center' }}
        justify="space-between"
      >
        <Box minW={0}>
          <Text fontSize="sm" color={colors.mutedTextColor}>
            {t('emailLabel')}
          </Text>
          <Text color={colors.textColor} fontWeight="medium" overflowWrap="anywhere">
            {email}
          </Text>
        </Box>
        <Button variant="outline" width={{ base: 'full', sm: 'fit-content' }} onClick={onLogout}>
          <LogOut size={16} aria-hidden />
          {t('logout')}
        </Button>
      </Flex>
    </ProfileCard>
  );
}

const subscribeNoop = () => () => {};

export function ProfilePreferencesSection() {
  const t = useTranslations('auth.profile');
  const tTheme = useTranslations('theme');
  const tLanguages = useTranslations('languages');
  const { currentLocale, changeLocale, flags } = useLocalization();
  const { theme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false
  );

  return (
    <ProfileCard title={t('preferencesTitle')}>
      <VStack gap={5} align="stretch">
        <Box>
          <Text fontWeight="medium" mb={2}>
            {t('languageTitle')}
          </Text>
          <SegmentedControl<SupportedLocale>
            label={t('languageTitle')}
            value={currentLocale}
            onChange={changeLocale}
            options={(['fi', 'en'] as SupportedLocale[]).map(locale => ({
              value: locale,
              label: tLanguages(locale),
              icon: <span>{flags[locale]}</span>,
            }))}
          />
        </Box>
        <Box>
          <Text fontWeight="medium" mb={2}>
            {t('themeTitle')}
          </Text>
          {mounted ? (
            <SegmentedControl<'light' | 'dark' | 'system'>
              label={t('themeTitle')}
              value={(theme as 'light' | 'dark' | 'system' | undefined) ?? 'system'}
              onChange={setTheme}
              options={[
                { value: 'light', label: tTheme('light'), icon: <Sun size={16} /> },
                { value: 'dark', label: tTheme('dark'), icon: <Moon size={16} /> },
                { value: 'system', label: tTheme('system'), icon: <Monitor size={16} /> },
              ]}
            />
          ) : (
            <Skeleton h="50px" w={{ base: 'full', sm: '320px' }} borderRadius="control" />
          )}
          <Text mt={2} fontSize="sm" color="inkMuted">
            {t('themeHint')}
          </Text>
        </Box>
      </VStack>
    </ProfileCard>
  );
}

function getSubscriptionView(subscription: UserSubscription | null) {
  const isPremium = subscription?.status === SubscriptionStatus.ACTIVE;
  const needsReconnect = Boolean(subscription?.needsReconnect);
  const connected = isPremium || Boolean(subscription?.patreonConnected);
  return {
    isPremium,
    needsReconnect,
    showConnect: needsReconnect || !isPremium,
    connectLabel: needsReconnect || !connected ? 'connectButton' : 'upgradeButton',
    noticeKey: connected ? 'patreonNotice' : 'connectNotice',
  } as const;
}

function connectPatreon() {
  window.location.href = '/api/auth/patreon';
}

function SubscriptionPlanBadge({ isPremium }: { isPremium: boolean }) {
  const t = useTranslations('auth.profile');
  return (
    <Badge
      bg={isPremium ? 'accent' : 'surfaceMuted'}
      color={isPremium ? 'accentFg' : 'ink'}
      borderRadius="full"
      px={3}
      py={1}
      fontSize="sm"
    >
      {isPremium && <Crown size={14} aria-hidden />}
      {isPremium ? t('subscription.premiumPlan') : t('subscription.freePlan')}
    </Badge>
  );
}

function SubscriptionDetails({
  colors,
  subscription,
}: SectionProps & { subscription: UserSubscription | null }) {
  const t = useTranslations('auth.profile');
  const view = getSubscriptionView(subscription);

  return (
    <>
      <Flex align="center" gap={3} wrap="wrap">
        <SubscriptionPlanBadge isPremium={view.isPremium} />
        {view.isPremium && (
          <Text color={colors.mutedTextColor} fontSize="sm">
            {getSubscriptionStatusText(subscription, t)}
          </Text>
        )}
      </Flex>
      {view.needsReconnect && (
        <AuthInlineAlert variant="error">{t('subscription.reconnectNotice')}</AuthInlineAlert>
      )}
      <Text fontSize="sm" color={colors.mutedTextColor}>
        {t(`subscription.${view.noticeKey}`)}
      </Text>
      <Flex gap={3} wrap="wrap">
        {view.showConnect && (
          <Button variant="primary" width="fit-content" onClick={connectPatreon}>
            {t(`subscription.${view.connectLabel}`)}
          </Button>
        )}
        {view.isPremium && (
          <Button
            variant="outline"
            width="fit-content"
            onClick={() =>
              window.open('https://www.patreon.com/StoriesbyLauri', '_blank', 'noopener')
            }
          >
            {t('subscription.manageButton')}
          </Button>
        )}
      </Flex>
    </>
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
    <ProfileCard title={t('subscription.title')}>
      {isLoadingSubscription ? (
        <VStack align="stretch" gap={2} aria-busy="true">
          <span className="sr-only">{t('subscription.loadingSubscription')}</span>
          <Skeleton h="5" w="40%" />
          <Skeleton h="4" w="80%" />
        </VStack>
      ) : (
        <SubscriptionDetails colors={colors} subscription={subscription} />
      )}
    </ProfileCard>
  );
}

export function ProfilePasswordSection({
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
    <ProfileCard title={t('passwordSection')}>
      {state.errorMessage && (
        <AuthInlineAlert variant="error">{state.errorMessage}</AuthInlineAlert>
      )}

      <form onSubmit={onSubmit}>
        <VStack gap={4} align="stretch">
          <Input
            label={t('currentPasswordLabel')}
            type="password"
            value={state.currentPassword}
            onChange={e => onFieldChange('currentPassword', e.target.value)}
            placeholder={t('currentPasswordPlaceholder')}
            autoComplete="current-password"
            name="current-password"
            required
          />

          <Input
            label={t('newPasswordLabel')}
            type="password"
            value={state.newPassword}
            onChange={e => onFieldChange('newPassword', e.target.value)}
            placeholder={t('newPasswordPlaceholder')}
            helperText={tRegister('passwordRequirements')}
            autoComplete="new-password"
            name="new-password"
            required
          />

          <Input
            label={t('confirmPasswordLabel')}
            type="password"
            value={state.confirmPassword}
            onChange={e => onFieldChange('confirmPassword', e.target.value)}
            placeholder={t('confirmPasswordPlaceholder')}
            autoComplete="new-password"
            name="confirm-password"
            required
          />

          <Button type="submit" variant="primary" width="fit-content" disabled={state.isSubmitting}>
            {state.isSubmitting ? t('updatingButton') : t('updateButton')}
          </Button>
        </VStack>
      </form>
    </ProfileCard>
  );
}

export function ProfileDeleteSection({
  colors,
  onOpenDeleteDialog,
}: SectionProps & { onOpenDeleteDialog: () => void }) {
  const t = useTranslations('auth.profile');

  return (
    <ProfileCard title={t('dangerZoneTitle')} tone="danger">
      <Flex
        gap={4}
        direction={{ base: 'column', sm: 'row' }}
        align={{ base: 'stretch', sm: 'center' }}
        justify="space-between"
      >
        <Box>
          <Text fontWeight="medium">{t('deleteAccount')}</Text>
          <Text fontSize="sm" color={colors.mutedTextColor}>
            {t('deleteAccountShort')}
          </Text>
        </Box>
        <Button
          onClick={onOpenDeleteDialog}
          w={{ base: 'full', sm: 'fit-content' }}
          variant="danger"
          flexShrink={0}
        >
          <Trash2 size={16} aria-hidden />
          {t('deleteAccount')}
        </Button>
      </Flex>
    </ProfileCard>
  );
}
