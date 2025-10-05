import { 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  updateProfile
} from "firebase/auth";
import { ref, set, get, update } from "firebase/database";
import { auth, googleProvider, db } from "../firebase";

export const signInWithGoogle = async (fullName = null) => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    
    // Check if user exists in database
    const userRef = ref(db, `users/${user.uid}`);
    const snapshot = await get(userRef);
    
    if (!snapshot.exists()) {
      // Create new user profile
      const userData = {
        uid: user.uid,
        email: user.email,
        fullName: fullName || user.displayName || '',
        photoURL: user.photoURL,
        createdAt: new Date().toISOString(),
        domains: [],
        threats: [],
        alerts: []
      };
      
      await set(userRef, userData);
    }
    
    return user;
  } catch (error) {
    console.error("Error signing in with Google:", error);
    throw error;
  }
};

export const signOutUser = async () => {
  try {
    await signOut(auth);
  } catch (error) {
    console.error("Error signing out:", error);
    throw error;
  }
};

export const onAuthStateChange = (callback) => {
  return onAuthStateChanged(auth, callback);
};

export const updateUserProfile = async (uid, updates) => {
  try {
    const userRef = ref(db, `users/${uid}`);
    await update(userRef, updates);
    return true;
  } catch (error) {
    console.error("Error updating user profile:", error);
    throw error;
  }
};

export const getCurrentUser = () => {
  return auth.currentUser;
};