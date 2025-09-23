# Firebase Setup Guide

## 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project"
3. Enter project name: "vibbly-video-processor"
4. Enable Google Analytics (optional)
5. Click "Create project"

## 2. Enable Authentication

1. In Firebase Console, go to "Authentication"
2. Click "Get started"
3. Go to "Sign-in method" tab
4. Enable the following providers:
   - **Email/Password**: Enable
   - **Google**: Enable and configure
   - **Phone**: Enable (for 2FA)

## 3. Enable Storage

1. Go to "Storage" in Firebase Console
2. Click "Get started"
3. Choose "Start in test mode" (for development)
4. Select a location close to your users

## 4. Get Configuration

1. Go to Project Settings (gear icon)
2. Scroll down to "Your apps"
3. Click "Add app" → Web app
4. Register app with nickname: "vibbly-web"
5. Copy the configuration object

## 5. Environment Variables

Create a `.env.local` file in your project root with:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key-here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
```

## 6. Security Rules

### Storage Rules (for development):
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### Firestore Rules (if using):
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## 7. Enable 2FA (Multi-Factor Authentication)

1. In Authentication → Sign-in method
2. Enable "Phone" provider
3. Configure reCAPTCHA settings
4. Test with a real phone number

## 8. Test the Setup

1. Run your app: `npm run dev`
2. Try signing up with email/password
3. Test Google sign-in
4. Test 2FA with phone number

## 9. Production Considerations

- Update security rules for production
- Set up proper error monitoring
- Configure custom domain for authentication
- Set up backup authentication methods
- Monitor usage and costs

## Troubleshooting

### Common Issues:
1. **CORS errors**: Make sure your domain is added to authorized domains
2. **reCAPTCHA issues**: Ensure reCAPTCHA is properly configured
3. **Storage permissions**: Check storage security rules
4. **Phone verification**: Test with real phone numbers

### Support:
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Auth Guide](https://firebase.google.com/docs/auth)
- [Firebase Storage Guide](https://firebase.google.com/docs/storage)
