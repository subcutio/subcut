import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  GoogleAuthProvider,
  signInWithPopup,
  PhoneAuthProvider,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  multiFactor,
  PhoneMultiFactorGenerator
} from 'firebase/auth';
import { auth } from '../lib/firebase';
import { createOrUpdateUserProfile, getUserProfile } from '../lib/userService';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mfaUser, setMfaUser] = useState(null);
  const [authError, setAuthError] = useState(null);

  // Sign up with email and password
  async function signup(email, password, displayName) {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update profile with display name
      await updateProfile(result.user, { displayName });
      
      // Create user profile in Firestore
      await createOrUpdateUserProfile(result.user, {
        displayName,
        email,
        preferences: {
          language: 'en',
          theme: 'dark',
          notifications: true
        }
      });
      
      // Send email verification
      await sendEmailVerification(result.user);
      
      return result;
    } catch (error) {
      throw error;
    }
  }

  // Sign in with email and password
  async function login(email, password) {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      
      // Update user profile with last login
      await createOrUpdateUserProfile(result.user);
      
      // Check if user has MFA enabled
      if (result.user.multiFactor.enrolledFactors.length > 0) {
        setMfaUser(result.user);
        return { requiresMFA: true, user: result.user };
      }
      
      return result;
    } catch (error) {
      throw error;
    }
  }

  // Sign in with Google
  async function signInWithGoogle() {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      
      // Create or update user profile
      await createOrUpdateUserProfile(result.user);
      
      return result;
    } catch (error) {
      throw error;
    }
  }

  // Sign in with phone number (for 2FA)
  async function signInWithPhone(phoneNumber, recaptchaVerifier) {
    try {
      const provider = new PhoneAuthProvider(auth);
      const verificationId = await signInWithPhoneNumber(auth, phoneNumber, recaptchaVerifier);
      return verificationId;
    } catch (error) {
      throw error;
    }
  }

  // Verify phone number for 2FA
  async function verifyPhoneNumber(verificationId, verificationCode) {
    try {
      const credential = PhoneAuthProvider.credential(verificationId, verificationCode);
      const result = await multiFactor(mfaUser).enroll(credential, 'Phone Number');
      return result;
    } catch (error) {
      throw error;
    }
  }

  // Complete MFA sign-in
  async function completeMfaSignIn(verificationId, verificationCode) {
    try {
      const credential = PhoneAuthProvider.credential(verificationId, verificationCode);
      const result = await multiFactor(mfaUser).resolveSignIn(credential);
      setMfaUser(null);
      return result;
    } catch (error) {
      throw error;
    }
  }

  // Logout
  function logout() {
    setMfaUser(null);
    setUserProfile(null);
    return signOut(auth);
  }

  // Reset password
  function resetPassword(email) {
    return sendPasswordResetEmail(auth, email);
  }

  // Update user profile
  async function updateUserProfile(updates) {
    if (currentUser) {
      await updateProfile(currentUser, updates);
    }
  }

  // Set up auth state listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log('Auth state changed:', user ? 'User logged in' : 'User logged out');
      setCurrentUser(user);
      setLoading(false); // Set loading to false immediately
      setAuthError(null);
      
      if (user) {
        // Load user profile data in the background
        try {
          const profile = await getUserProfile(user.uid);
          setUserProfile(profile);
        } catch (error) {
          console.error('Error loading user profile:', error);
          setUserProfile(null);
        }
      } else {
        setUserProfile(null);
      }
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userProfile,
    mfaUser,
    authError,
    signup,
    login,
    signInWithGoogle,
    signInWithPhone,
    verifyPhoneNumber,
    completeMfaSignIn,
    logout,
    resetPassword,
    updateUserProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {loading ? (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          height: '100vh',
          background: '#000000',
          color: '#ffffff',
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", "Fira Sans", "Droid Sans", "Helvetica Neue", sans-serif'
        }}>
          <div>Loading...</div>
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
}
