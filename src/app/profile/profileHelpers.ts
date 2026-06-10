import { SubscriptionStatus, UserSubscription } from '@/models';

export function getSubscriptionStatusText(
  subscription: UserSubscription | null | undefined,
  t: (key: string) => string
): string {
  if (!subscription) return t('subscription.freePlan');

  if (subscription.status === SubscriptionStatus.ACTIVE && subscription.cancelAtPeriodEnd) {
    try {
      return t('subscription.cancelingAtPeriodEnd');
    } catch {
      return `${t('subscription.active')} (${t('subscription.canceled')})`;
    }
  }

  switch (subscription.status) {
    case SubscriptionStatus.ACTIVE:
      return t('subscription.active');
    case SubscriptionStatus.CANCELED:
      return t('subscription.canceled');
    case SubscriptionStatus.PAST_DUE:
      return t('subscription.pastDue');
    case SubscriptionStatus.UNPAID:
      return t('subscription.unpaid');
    case SubscriptionStatus.FREE:
    default:
      return t('subscription.freePlan');
  }
}

export function clearLocalStoragePreservingCookieConsent(): void {
  const cookieConsent = localStorage.getItem('cookie-consent');
  localStorage.clear();
  if (cookieConsent) {
    localStorage.setItem('cookie-consent', cookieConsent);
  }
}
