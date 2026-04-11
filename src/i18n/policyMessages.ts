import enPolicy from '@/locales/en/policy.json';
import fiPolicy from '@/locales/fi/policy.json';

/** Static imports so every locale bundle includes full policy copy (avoids flaky dynamic JSON chunks). */
export function getPolicyMessages(locale: string) {
  return locale === 'fi' ? fiPolicy : enPolicy;
}
