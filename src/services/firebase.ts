import { FirebaseApp, getApps, initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  signOut as firebaseSignOut,
  getAuth,
  GoogleAuthProvider,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  updatePassword,
  User,
  deleteUser as firebaseDeleteUser,
} from 'firebase/auth';
import { getFirestore, collection, getDocs, deleteDoc, doc, writeBatch } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyCt6k79mcIbZC_fYOKNZ_kYqtkguSbP6a4',
  authDomain: 'wryterio-39438.firebaseapp.com',
  projectId: 'wryterio-39438',
  storageBucket: 'wryterio-39438.firebasestorage.app',
  messagingSenderId: '547927657528',
  appId: '1:547927657528:web:0f514676ecce29b222aacd',
  measurementId: 'G-XFFRCJKQWZ',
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
    throw error;
  }
};

export const signIn = async (email: string, password: string) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    throw error;
  }
};

export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    throw error;
  }
};

export const signOut = async () => {
  try {
    await firebaseSignOut(auth);
  } catch (error) {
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
    throw error;
  }
};

export const deleteUserAccount = async (
  user: User,
  password: string
) => {
  try {
    // For Google-authenticated users, no password is needed
    if (user.providerData[0]?.providerId === 'google.com') {
      // Delete user data from Firestore
      await deleteUserDataFromFirestore(user.uid);
      // Delete the user account
      await firebaseDeleteUser(user);
      return true;
    }
    
    // Re-authenticate user before deletion
    const credential = EmailAuthProvider.credential(user.email!, password);
    await reauthenticateWithCredential(user, credential);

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
    booksSnapshot.forEach((bookDoc) => {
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
