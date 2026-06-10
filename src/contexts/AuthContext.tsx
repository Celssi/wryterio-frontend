'use client';

import { clearSessionCookie, syncSessionCookie } from '@/lib/sessionCookie';
import { loggingService } from '@/services';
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
  use,
  useCallback,
  useEffect,
  useMemo,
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
  const context = use(AuthContext);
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

  const loginAttemptsRef = useRef<number>(0);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async nextUser => {
      setUser(nextUser);
      setLoading(false);

      if (nextUser) {
        loginAttemptsRef.current = 0;
        loggingService.setUserId(nextUser.uid);
        await syncSessionCookie(nextUser);
      } else {
        loggingService.setUserId(null);
      }
    });

    return () => unsubscribe();
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        loginAttemptsRef.current += 1;

        setError(null);
        setLoading(true);

        await signIn(email, password);
        router.push('/editor');
      } catch (err: Error | unknown) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to login';
        setError(errorMessage);

        const errorCode = (err as { code?: string })?.code || 'unknown_error';

        loggingService.error('Login failed', {
          error: errorMessage,
          errorCode: errorCode,
          email,
          loginAttempts: loginAttemptsRef.current,
        });
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  const register = useCallback(
    async (email: string, password: string) => {
      try {
        setError(null);
        setLoading(true);

        await signUp(email, password);
        router.push('/editor');
      } catch (err: Error | unknown) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to register';
        setError(errorMessage);
        loggingService.error('Registration failed', {
          error: errorMessage,
          email,
        });
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  const googleLogin = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);

      await signInWithGoogle();
      router.push('/editor');
    } catch (err: Error | unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to login with Google';
      setError(errorMessage);
      loggingService.error('Google login failed', {
        error: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  }, [router]);

  const logout = useCallback(async () => {
    try {
      setLoading(true);

      await clearSessionCookie();
      await signOut();
      bookStateStore.resetState();
      router.push('/login');
    } catch (err: Error | unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to logout';
      setError(errorMessage);
      loggingService.error('Logout failed', {
        error: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  }, [router]);

  const updatePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      try {
        setError(null);
        setLoading(true);
        if (!user) {
          throw new Error('No user logged in');
        }

        await updateUserPassword(user, currentPassword, newPassword);

        return true;
      } catch (err: Error | unknown) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to update password';
        setError(errorMessage);

        loggingService.error('Password update failed', {
          error: errorMessage,
          userId: user?.uid,
        });

        return false;
      } finally {
        setLoading(false);
      }
    },
    [user]
  );

  const deleteAccount = useCallback(
    async (password?: string) => {
      try {
        setError(null);
        setLoading(true);
        if (!user) {
          throw new Error('No user logged in');
        }

        const authMethod = user.providerData[0]?.providerId || 'unknown';

        if (authMethod === 'google.com') {
          await deleteUserAccount(user, '');
        } else if (!password) {
          throw new Error('Password is required to delete account');
        } else {
          const credential = EmailAuthProvider.credential(user.email!, password);
          await reauthenticateWithCredential(user, credential);
          await deleteUserAccount(user, password);
        }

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

        await clearSessionCookie();
        router.push('/login');
        return true;
      } catch (err: Error | unknown) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to delete account';
        setError(errorMessage);

        loggingService.error('Account deletion failed', {
          error: errorMessage,
          userId: user?.uid,
        });

        return false;
      } finally {
        setLoading(false);
      }
    },
    [user, router]
  );

  const resetPassword = useCallback(async (email: string) => {
    try {
      setError(null);
      setLoading(true);

      await sendPasswordReset(email);

      return true;
    } catch (err: Error | unknown) {
      const errorMessage =
        err instanceof Error ? err.message : 'Failed to send password reset email';
      setError(errorMessage);

      loggingService.error('Password reset failed', {
        error: errorMessage,
        email,
      });

      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  const value = useMemo(
    () => ({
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
    }),
    [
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
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
