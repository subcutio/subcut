# Deployment Guide for Vercel

## Quick Fix Steps

### 1. Set Environment Variables in Vercel

Go to your Vercel dashboard → Project Settings → Environment Variables and add:

```
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyAKQH5Whuxjy3NHx6ZGWqRwVyw8hwISVo4
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=editing-f3d96.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=editing-f3d96
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=editing-f3d96.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=754855036761
NEXT_PUBLIC_FIREBASE_APP_ID=1:754855036761:web:54fd95543aac4e9f8e6e48
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-6KNN99GYK1
```

### 2. Redeploy

After setting environment variables, trigger a new deployment:
- Go to Vercel dashboard
- Click "Redeploy" on your latest deployment
- Or push a new commit to trigger automatic deployment

### 3. Common Issues Fixed

✅ **Vercel Configuration**: Updated `vercel.json` with proper build settings
✅ **Firebase Config**: Removed hardcoded fallbacks and added validation
✅ **Next.js Config**: Added webpack fallbacks and API configuration
✅ **Environment Variables**: Now properly required for deployment

### 4. If Still Having Issues

Check the Vercel deployment logs:
1. Go to Vercel dashboard
2. Click on your project
3. Go to "Functions" tab
4. Check the build logs for specific errors

### 5. Local Testing

To test locally with the same environment:
```bash
# Create .env.local file with the same variables
npm run dev
```

## Troubleshooting

### Build Errors
- Check that all dependencies are in `package.json`
- Ensure Node.js version compatibility (Vercel uses Node 18 by default)

### Runtime Errors
- Check browser console for client-side errors
- Check Vercel function logs for server-side errors
- Verify Firebase project is properly configured

### Authentication Issues
- Ensure Firebase project has Authentication enabled
- Check that your domain is added to authorized domains in Firebase Console
- Verify environment variables are correctly set
