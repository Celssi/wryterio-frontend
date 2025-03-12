'use client';

import { 
  createContext, 
  useContext, 
  useState, 
  useEffect, 
  ReactNode 
} from 'react';
import { 
  User,
  onAuthStateChanged
} from 'firebase/auth';
import { 
  auth, 
  signIn, 
  signUp, 
  signOut, 
  signInWithGoogle,
  updateUserPassword,
  deleteUserAccount
} from '@/services/firebase';
import { useRouter } from 'next/navigation';
import { bookStore } from '@/stores/bookStore';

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

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      setError(null);
      setLoading(true);
      await signIn(email, password);
      router.push('/editor');
    } catch (err: Error | unknown) {
      setError(err instanceof Error ? err.message : 'Failed to login');
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string) => {
    try {
      setError(null);
      setLoading(true);
      await signUp(email, password);
      router.push('/editor');
    } catch (err: Error | unknown) {
      setError(err instanceof Error ? err.message : 'Failed to register');
    } finally {
      setLoading(false);
    }
  };

  const googleLogin = async () => {
    try {
      setError(null);
      setLoading(true);
      await signInWithGoogle();
      router.push('/editor');
    } catch (err: Error | unknown) {
      setError(err instanceof Error ? err.message : 'Failed to login with Google');
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      setLoading(true);
      await signOut();
      bookStore.resetState();
      router.push('/login');
    } catch (err: Error | unknown) {
      setError(err instanceof Error ? err.message : 'Failed to logout');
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
      await updateUserPassword(user, currentPassword, newPassword);
      return true;
    } catch (err: Error | unknown) {
      setError(err instanceof Error ? err.message : 'Failed to update password');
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
      if (user.providerData[0]?.providerId === 'google.com') {
        await deleteUserAccount(user, '');
      } else if (!password) {
        throw new Error('Password is required to delete account');
      } else {
        await deleteUserAccount(user, password);
      }
      
      router.push('/login');
      return true;
    } catch (err: Error | unknown) {
      setError(err instanceof Error ? err.message : 'Failed to delete account');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => {
    setError(null);
  };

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
        clearError
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}; 