# CAFCO Test Frontend - ngrok Public URL

## 🌐 Public URL (Share with Client)
**Frontend URL:** https://0a99-2409-40f3-1019-1309-9d57-d886-295a-b262.ngrok-free.app

## ✅ What's Running
- **Frontend (cafco-test):** Port 3000 → Exposed via ngrok
- **Backend (Django API):** Port 8000 → Running locally only
- **Admin Panel:** Port 5174 → Running locally only

## 🔐 Google OAuth Configuration

### Current Setup
- Google OAuth is configured and should work with the ngrok URL
- The NEXTAUTH_URL has been updated to use the ngrok domain

### Important Notes for Google OAuth
⚠️ **You need to add the ngrok URL to Google Cloud Console:**

1. Go to: https://console.cloud.google.com/
2. Select your project
3. Navigate to: APIs & Services → Credentials
4. Click on your OAuth 2.0 Client ID
5. Add to "Authorized redirect URIs":
   ```
   https://0a99-2409-40f3-1019-1309-9d57-d886-295a-b262.ngrok-free.app/api/auth/callback/google
   ```
6. Save changes

### Current OAuth Credentials
- Client ID: [Your Google OAuth Client ID]
- Client Secret: [Your Google OAuth Client Secret]

## 📝 Important Limitations

### ngrok Free Tier
- ⏰ Session expires after 2 hours
- 🔄 URL changes each time you restart ngrok
- 🚫 Only 1 tunnel at a time (that's why backend is not exposed)

### Backend API
- The backend is running locally on port 8000
- API calls from the frontend will work if:
  - Backend CORS is configured to allow the ngrok domain
  - Or you're testing features that don't require backend

## 🔄 To Restart ngrok (if URL changes)
1. Stop ngrok process
2. Run: `ngrok http 3000`
3. Get new URL from: http://localhost:4040
4. Update `.env.local` with new NEXTAUTH_URL
5. Update Google OAuth redirect URI
6. Restart Next.js server

## 🎯 What Client Can Test
✅ Frontend UI and navigation
✅ Google OAuth login (after adding redirect URI)
✅ Static content and pages
❌ Backend API features (not exposed)
❌ Database operations (backend not exposed)

## 💡 Recommendation
For full functionality demo with backend, consider:
- Deploying backend to a service like Railway/Render
- Or upgrading ngrok to expose both frontend and backend
