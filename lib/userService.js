import { 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  collection, 
  query, 
  where, 
  getDocs,
  orderBy,
  limit,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from './firebase';

// Create or update user profile
export async function createOrUpdateUserProfile(user, additionalData = {}) {
  if (!user) return null;

  const userRef = doc(db, 'users', user.uid);
  const userSnap = await getDoc(userRef);

  if (!userSnap.exists()) {
    // Create new user profile
    const { displayName, email, photoURL } = user;
    const createdAt = serverTimestamp();

    try {
      await setDoc(userRef, {
        displayName,
        email,
        photoURL,
        createdAt,
        lastLoginAt: serverTimestamp(),
        ...additionalData
      });
    } catch (error) {
      console.error('Error creating user profile:', error);
      throw error;
    }
  } else {
    // Update existing user profile
    try {
      await updateDoc(userRef, {
        lastLoginAt: serverTimestamp(),
        ...additionalData
      });
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  }

  return getDoc(userRef);
}

// Get user profile data
export async function getUserProfile(userId) {
  if (!userId) return null;

  try {
    const userRef = doc(db, 'users', userId);
    const userSnap = await getDoc(userRef);
    
    if (userSnap.exists()) {
      return { id: userSnap.id, ...userSnap.data() };
    }
    return null;
  } catch (error) {
    console.error('Error getting user profile:', error);
    throw error;
  }
}

// Update user preferences
export async function updateUserPreferences(userId, preferences) {
  if (!userId) return null;

  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      preferences: preferences,
      updatedAt: serverTimestamp()
    });
    return true;
  } catch (error) {
    console.error('Error updating user preferences:', error);
    throw error;
  }
}

// Save user's video processing history
export async function saveVideoProcessingHistory(userId, processingData) {
  if (!userId) return null;

  try {
    const historyRef = doc(collection(db, 'users', userId, 'processingHistory'));
    await setDoc(historyRef, {
      ...processingData,
      createdAt: serverTimestamp()
    });
    return true;
  } catch (error) {
    console.error('Error saving processing history:', error);
    throw error;
  }
}

// Get user's processing history
export async function getUserProcessingHistory(userId, limit = 10) {
  if (!userId) return [];

  try {
    const historyRef = collection(db, 'users', userId, 'processingHistory');
    const q = query(historyRef, orderBy('createdAt', 'desc'), limit(limit));
    const querySnapshot = await getDocs(q);
    
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting processing history:', error);
    throw error;
  }
}
