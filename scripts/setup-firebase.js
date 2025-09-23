#!/usr/bin/env node

/**
 * Firebase Setup Script
 * This script helps you set up Firebase for your Vibbly video processing app
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function setupFirebase() {
  console.log('🔥 Firebase Setup for Vibbly Video Processor\n');
  
  console.log('This script will help you configure Firebase for your app.\n');
  
  // Get Firebase configuration
  console.log('Please provide your Firebase configuration:');
  console.log('(You can find this in Firebase Console > Project Settings > Your apps)\n');
  
  const apiKey = await question('Firebase API Key: ');
  const authDomain = await question('Firebase Auth Domain: ');
  const projectId = await question('Firebase Project ID: ');
  const storageBucket = await question('Firebase Storage Bucket: ');
  const messagingSenderId = await question('Firebase Messaging Sender ID: ');
  const appId = await question('Firebase App ID: ');
  
  // Create .env.local file
  const envContent = `# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=${apiKey}
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=${authDomain}
NEXT_PUBLIC_FIREBASE_PROJECT_ID=${projectId}
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=${storageBucket}
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=${messagingSenderId}
NEXT_PUBLIC_FIREBASE_APP_ID=${appId}

# Optional: Firebase Functions URL (if using Firebase Functions)
NEXT_PUBLIC_FIREBASE_FUNCTIONS_URL=https://your-region-${projectId}.cloudfunctions.net
`;

  try {
    fs.writeFileSync('.env.local', envContent);
    console.log('\n✅ Created .env.local file with your Firebase configuration');
  } catch (error) {
    console.error('❌ Error creating .env.local file:', error.message);
    return;
  }
  
  // Update firebase.js with the configuration
  const firebaseConfig = `import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getStorage, connectStorageEmulator } from 'firebase/storage';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';

// Firebase configuration
const firebaseConfig = {
  apiKey: "${apiKey}",
  authDomain: "${authDomain}",
  projectId: "${projectId}",
  storageBucket: "${storageBucket}",
  messagingSenderId: "${messagingSenderId}",
  appId: "${appId}"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const storage = getStorage(app);
export const db = getFirestore(app);

// Connect to emulators in development (optional)
if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
  // Uncomment these lines if you want to use Firebase emulators for development
  // connectAuthEmulator(auth, "http://localhost:9099");
  // connectStorageEmulator(storage, "localhost", 9199);
  // connectFirestoreEmulator(db, "localhost", 8080);
}

export default app;`;

  try {
    fs.writeFileSync('lib/firebase.js', firebaseConfig);
    console.log('✅ Updated lib/firebase.js with your configuration');
  } catch (error) {
    console.error('❌ Error updating firebase.js:', error.message);
  }
  
  console.log('\n🎉 Firebase setup complete!');
  console.log('\nNext steps:');
  console.log('1. Make sure you have enabled Authentication in Firebase Console');
  console.log('2. Enable Storage in Firebase Console');
  console.log('3. Configure your security rules');
  console.log('4. Run: npm run dev');
  console.log('5. Test the authentication and video processing');
  
  console.log('\n📚 For detailed setup instructions, see FIREBASE_SETUP.md');
  
  rl.close();
}

setupFirebase().catch(console.error);
