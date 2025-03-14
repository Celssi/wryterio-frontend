import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  deleteUser as firebaseDeleteUser,
  signOut as firebaseSignOut,
  getAuth,
  GoogleAuthProvider,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  updatePassword,
  User,
} from 'firebase/auth';
import { collection, deleteDoc, doc, getDocs, getFirestore, writeBatch } from 'firebase/firestore';

import { errorService } from './errorService';

// Use environment variables for Firebase config
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

let app: FirebaseApp;

// Initialize Firebase only if it hasn't been initialized already
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

// Get Auth instance
const auth = getAuth(app);
// Get Firestore instance
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

// Authentication functions
export const signUp = async (email: string, password: string) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    const errorDetails = errorService.formatAuthError(error);
    errorService.handleError(errorDetails);
    throw error;
  }
};

export const signIn = async (email: string, password: string) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    const errorDetails = errorService.formatAuthError(error);
    errorService.handleError(errorDetails);
    throw error;
  }
};

export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    const errorDetails = errorService.formatAuthError(error);
    errorService.handleError(errorDetails);
    throw error;
  }
};

export const signOut = async () => {
  try {
    await firebaseSignOut(auth);
  } catch (error) {
    const errorDetails = errorService.formatAuthError(error);
    errorService.handleError(errorDetails);
    throw error;
  }
};

export const updateUserPassword = async (
  user: User,
  currentPassword: string,
  newPassword: string
) => {
  try {
    // Re-authenticate user before changing password
    const credential = EmailAuthProvider.credential(user.email!, currentPassword);
    await reauthenticateWithCredential(user, credential);

    // Update the password
    await updatePassword(user, newPassword);
    return true;
  } catch (error) {
    const errorDetails = errorService.formatAuthError(error);
    errorService.handleError(errorDetails);
    throw error;
  }
};

export const deleteUserAccount = async (user: User, password: string) => {
  try {
    // For Google-authenticated users, no password is needed
    if (user.providerData[0]?.providerId === 'google.com') {
      try {
        // Cancel user's Stripe subscription
        await cancelUserSubscription(user.uid);

        // Delete user data from Firestore
        await deleteUserDataFromFirestore(user.uid);

        // Delete the user account
        await firebaseDeleteUser(user);
        return true;
      } catch (error: any) {
        // Check if error is due to expired credentials
        if (
          error.code === 'auth/requires-recent-login' ||
          (error.message && error.message.includes('CREDENTIAL_TOO_OLD_LOGIN_AGAIN'))
        ) {
          // Re-authenticate with Google
          const result = await signInWithPopup(auth, googleProvider);

          // Try deletion again with fresh credentials
          await cancelUserSubscription(user.uid);
          await deleteUserDataFromFirestore(user.uid);
          await firebaseDeleteUser(result.user);
          return true;
        }
        throw error;
      }
    }

    // For email/password users
    try {
      // Re-authenticate user before deletion
      const credential = EmailAuthProvider.credential(user.email!, password);
      await reauthenticateWithCredential(user, credential);
    } catch (error: any) {
      // Handle credential errors separately
      if (error.code === 'auth/wrong-password') {
        throw new Error('Incorrect password. Please try again.');
      } else if (error.code === 'auth/too-many-requests') {
        throw new Error('Too many unsuccessful attempts. Please try again later.');
      } else {
        throw error;
      }
    }

    // Cancel user's Stripe subscription
    await cancelUserSubscription(user.uid);

    // Delete user data from Firestore
    await deleteUserDataFromFirestore(user.uid);

    // Delete the user account
    await firebaseDeleteUser(user);
    return true;
  } catch (error) {
    throw error;
  }
};

/**
 * Cancel a user's subscription when they delete their account
 */
const cancelUserSubscription = async (userId: string) => {
  try {
    const response = await fetch('/api/cancel-subscription', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userId }),
    });

    if (!response.ok) {
      console.error('Failed to cancel subscription:', await response.text());
    }
  } catch (error) {
    // Log error but don't block account deletion
    console.error('Error cancelling subscription:', error);
  }
};

/**
 * Delete all user data from Firestore
 */
const deleteUserDataFromFirestore = async (userId: string) => {
  try {
    // Get reference to user's books collection
    const booksRef = collection(db, 'users', userId, 'books');
    const booksSnapshot = await getDocs(booksRef);

    // Use batch to efficiently delete all books
    const batch = writeBatch(db);

    // Add each book document to the batch delete
    booksSnapshot.forEach(bookDoc => {
      batch.delete(doc(db, 'users', userId, 'books', bookDoc.id));
    });

    // Commit the batch delete
    await batch.commit();

    // Finally, delete the user document itself if it exists
    try {
      await deleteDoc(doc(db, 'users', userId));
    } catch (error) {
      // User document might not exist, so we can ignore this error
      console.log('User document deletion error (may be normal):', error);
    }
  } catch (error) {
    console.error('Error deleting user data from Firestore:', error);
    throw error;
  }
};

export { auth, db };
