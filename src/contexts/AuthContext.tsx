'use client';

import { LogCategory, loggingService } from '@/services';
import {
  auth,
  deleteUserAccount,
  sendPasswordReset,
  signIn,
  signInWithGoogle,
  signOut,
  signUp,
  updateUserPassword,
} from '@/services/firebase';
import { bookStateStore } from '@/stores';
import {
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  User,
} from 'firebase/auth';
import { useRouter } from 'next/navigation';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  googleLogin: () => Promise<void>;
  updatePassword: (currentPassword: string, newPassword: string) => Promise<boolean>;
  deleteAccount: (password?: string) => Promise<boolean>;
  resetPassword: (email: string) => Promise<boolean>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Track login attempts for analytics
  const loginAttemptsRef = useRef<number>(0);
  const lastLoginAttemptRef = useRef<number>(0);
  const previousUserIdRef = useRef<string | null>(null);
  const isFirstAuthCallbackRef = useRef(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, user => {
      const priorUserId = previousUserIdRef.current;
      const isFirstCallback = isFirstAuthCallbackRef.current;
      if (isFirstCallback) {
        isFirstAuthCallbackRef.current = false;
      }

      setUser(user);
      setLoading(false);

      // Update logging service with user ID when auth state changes
      if (user) {
        // Reset login attempts counter on successful login
        loginAttemptsRef.current = 0;

        // Set user ID in logging service
        loggingService.setUserId(user.uid);

        if (!isFirstCallback && !priorUserId) {
          // Transition: logged out → logged in
          const authMethod = user.providerData[0]?.providerId || 'unknown';
          const isNewUser = user.metadata.creationTime === user.metadata.lastSignInTime;

          loggingService.info('User authenticated', LogCategory.USER_ACTION, {
            userId: user.uid,
            authMethod: authMethod,
            isNewUser: isNewUser,
            emailVerified: user.emailVerified,
            lastLoginTime: user.metadata.lastSignInTime,
            creationTime: user.metadata.creationTime,
          });

          loggingService.trackFeatureUsage('authentication', authMethod);

          if (isNewUser) {
            loggingService.trackFeatureUsage('user_lifecycle', 'new_user_created');
          } else {
            loggingService.trackFeatureUsage('user_lifecycle', 'returning_user');
          }
        }

        previousUserIdRef.current = user.uid;
      } else {
        loggingService.setUserId(null);
        if (!isFirstCallback && priorUserId) {
          loggingService.info('User signed out', LogCategory.USER_ACTION);
          loggingService.trackFeatureUsage('authentication', 'sign_out');
        }
        previousUserIdRef.current = null;
      }
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      // Track login attempt
      loginAttemptsRef.current += 1;
      lastLoginAttemptRef.current = Date.now();

      setError(null);
      setLoading(true);

      const startTime = performance.now();
      await signIn(email, password);
      const endTime = performance.now();

      const duration = endTime - startTime;
      loggingService.logPerformance('Email login', duration);
      loggingService.logUserAction('User logged in with email', {
        email,
        loginAttempts: loginAttemptsRef.current,
        duration: duration,
      });

      router.push('/editor');
    } catch (err: Error | unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to login';
      setError(errorMessage);

      // Parse error for more specific tracking
      const errorCode = (err as any)?.code || 'unknown_error';

      loggingService.error('Login failed', LogCategory.ERROR, {
        error: errorMessage,
        errorCode: errorCode,
        email,
        loginAttempts: loginAttemptsRef.current,
      });

      // Track failed login patterns
      if (loginAttemptsRef.current >= 3) {
        loggingService.trackErrorPattern('multiple_login_failures', {
          attempts: loginAttemptsRef.current,
          email,
          timespan: Date.now() - lastLoginAttemptRef.current,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string) => {
    try {
      setError(null);
      setLoading(true);

      const startTime = performance.now();
      await signUp(email, password);
      const endTime = performance.now();

      loggingService.logPerformance('User registration', endTime - startTime);
      loggingService.logUserAction('User registered with email', { email });

      router.push('/editor');
    } catch (err: Error | unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to register';
      setError(errorMessage);
      loggingService.error('Registration failed', LogCategory.ERROR, {
        error: errorMessage,
        email,
      });
    } finally {
      setLoading(false);
    }
  };

  const googleLogin = async () => {
    try {
      setError(null);
      setLoading(true);

      const startTime = performance.now();
      await signInWithGoogle();
      const endTime = performance.now();

      loggingService.logPerformance('Google login', endTime - startTime);
      loggingService.logUserAction('User logged in with Google');

      router.push('/editor');
    } catch (err: Error | unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to login with Google';
      setError(errorMessage);
      loggingService.error('Google login failed', LogCategory.ERROR, {
        error: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      loggingService.logUserAction('User logging out');

      await signOut();
      bookStateStore.resetState();
      router.push('/login');
    } catch (err: Error | unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to logout';
      setError(errorMessage);
      loggingService.error('Logout failed', LogCategory.ERROR, {
        error: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  const updatePassword = async (currentPassword: string, newPassword: string) => {
    try {
      setError(null);
      setLoading(true);
      if (!user) {
        throw new Error('No user logged in');
      }

      const startTime = performance.now();
      await updateUserPassword(user, currentPassword, newPassword);
      const endTime = performance.now();

      loggingService.logPerformance('Password update', endTime - startTime);
      loggingService.trackFeatureUsage('account_management', 'password_update');

      return true;
    } catch (err: Error | unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update password';
      setError(errorMessage);

      loggingService.error('Password update failed', LogCategory.ERROR, {
        error: errorMessage,
        userId: user?.uid,
      });

      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteAccount = async (password?: string) => {
    try {
      setError(null);
      setLoading(true);
      if (!user) {
        throw new Error('No user logged in');
      }

      // For Google users, password is not required
      const authMethod = user.providerData[0]?.providerId || 'unknown';
      const accountAge = user.metadata.creationTime
        ? Date.now() - new Date(user.metadata.creationTime).getTime()
        : 0;

      loggingService.trackFeatureUsage('user_lifecycle', 'account_deletion', {
        authMethod,
        accountAgeMs: accountAge,
      });

      if (authMethod === 'google.com') {
        // For Google users, we can delete directly
        await deleteUserAccount(user, '');
      } else if (!password) {
        throw new Error('Password is required to delete account');
      } else {
        // For email/password users, re-authenticate before deletion
        const credential = EmailAuthProvider.credential(user.email!, password);
        await reauthenticateWithCredential(user, credential);
        await deleteUserAccount(user, password);
      }

      // Call the API to handle server-side cleanup
      const response = await fetch('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'deleteUser',
          userId: user.uid,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to delete user data');
      }

      loggingService.info('User deleted their account', LogCategory.USER_ACTION, {
        authMethod,
        accountAgeMs: accountAge,
      });

      router.push('/login');
      return true;
    } catch (err: Error | unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete account';
      setError(errorMessage);

      loggingService.error('Account deletion failed', LogCategory.ERROR, {
        error: errorMessage,
        userId: user?.uid,
      });

      return false;
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    try {
      setError(null);
      setLoading(true);

      const startTime = performance.now();
      await sendPasswordReset(email);
      const endTime = performance.now();

      loggingService.logPerformance('Password reset email sent', endTime - startTime);
      loggingService.trackFeatureUsage('account_management', 'password_reset_requested');

      return true;
    } catch (err: Error | unknown) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to send password reset email';
      setError(errorMessage);

      loggingService.error('Password reset failed', LogCategory.ERROR, {
        error: errorMessage,
        email,
      });

      return false;
    } finally {
      setLoading(false);
    }
  };

  const clearError = useCallback(() => setError(null), []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        register,
        logout,
        googleLogin,
        updatePassword,
        deleteAccount,
        resetPassword,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
