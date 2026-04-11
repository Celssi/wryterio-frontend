/** Same character class as legacy client-side checks (register / profile). */
const SPECIAL_CHAR_RE = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/;

export type PasswordStrengthErrorKey =
  | 'passwordTooShort'
  | 'passwordRequiresUppercase'
  | 'passwordRequiresLowercase'
  | 'passwordRequiresNumber'
  | 'passwordRequiresSpecial';

/**
 * Shared rules for registration and password change flows.
 * Returns a translation key under `errors.*` (e.g. auth.register.errors, auth.profile.errors).
 */
export function validatePasswordStrength(password: string): true | PasswordStrengthErrorKey {
  if (password.length < 8) {
    return 'passwordTooShort';
  }
  if (!/[A-Z]/.test(password)) {
    return 'passwordRequiresUppercase';
  }
  if (!/[a-z]/.test(password)) {
    return 'passwordRequiresLowercase';
  }
  if (!/\d/.test(password)) {
    return 'passwordRequiresNumber';
  }
  if (!SPECIAL_CHAR_RE.test(password)) {
    return 'passwordRequiresSpecial';
  }
  return true;
}
