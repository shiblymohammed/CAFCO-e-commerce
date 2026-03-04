# 🚀 CAFCO Complete Deployment - Public URLs

## 🌐 Public URLs (Share with Client)

### Frontend (Next.js - cafco-test)
**URL:** https://0a99-2409-40f3-1019-1309-9d57-d886-295a-b262.ngrok-free.app
- Service: ngrok
- Local Port: 3000
- Status: ✅ Running

### Backend (Django API)
**URL:** https://cafco-backend-api.loca.lt
- Service: LocalTunnel
- Local Port: 8000
- Status: ✅ Running

## ✅ What's Configured

### Frontend Configuration
- ✅ NEXTAUTH_URL updated to ngrok domain
- ✅ NEXT_PUBLIC_API_URL pointing to LocalTunnel backend
- ✅ Google OAuth credentials configured

### Backend Configuration
- ✅ ALLOWED_HOSTS includes LocalTunnel domain
- ✅ CORS_ALLOWED_ORIGINS includes ngrok frontend domain
- ✅ Database connected (Neon PostgreSQL)
- ✅ All APIs accessible via LocalTunnel

## 🔐 Google OAuth Setup Required

To enable Google Sign-In, add this redirect URI to Google Cloud Console:

1. Go to: https://console.cloud.google.com/
2. Navigate to: APIs & Services → Credentials
3. Edit OAuth 2.0 Client ID: `145678289487-72q6orqg2h09ve10shebcu5f8gfbr8cs`
4. Add to "Authorized redirect URIs":
   ```
   https://0a99-2409-40f3-1019-1309-9d57-d886-295a-b262.ngrok-free.app/api/auth/callback/google
   ```
5. Save changes

## 🎯 What Client Can Test

### ✅ Fully Functional Features
- Complete frontend UI and navigation
- Google OAuth login (after adding redirect URI)
- All backend API calls
- Product browsing and search
- User authentication and registration
- Shopping cart functionality
- Order placement
- Blog posts
- All database operations

### 📱 Test Scenarios
1. Browse products and collections
2. Sign up / Sign in with email
3. Sign in with Google (after OAuth setup)
4. Add products to cart
5. Place orders
6. View order history
7. Read blog posts

## ⚠️ Important Notes

### LocalTunnel First-Time Access
When accessing the backend URL for the first time, LocalTunnel shows a warning page:
- Click "Continue" or "Click to Continue"
- This is a one-time security check
- After that, all API calls work normally

### Session Limitations
- **ngrok (Frontend):** Free tier, 2-hour session limit, URL changes on restart
- **LocalTunnel (Backend):** Free, unlimited, but URL may change on restart

### If URLs Change
If you restart the services and URLs change:

1. Update `cafco-test/.env.local`:
   ```
   NEXTAUTH_URL=<new-ngrok-url>
   NEXT_PUBLIC_API_URL=<new-localtunnel-url>/api
   ```

2. Update `backend/.env`:
   ```
   ALLOWED_HOSTS=localhost,127.0.0.1,<new-localtunnel-subdomain>
   CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173,<new-ngrok-url>
   ```

3. Update Google OAuth redirect URI with new ngrok URL

4. Restart both services

## 🔄 Current Running Services

| Service | Port | Public URL | Status |
|---------|------|------------|--------|
| Frontend (Next.js) | 3000 | https://0a99-2409-40f3-1019-1309-9d57-d886-295a-b262.ngrok-free.app | ✅ Running |
| Backend (Django) | 8000 | https://cafco-backend-api.loca.lt | ✅ Running |
| Admin Panel | 5174 | localhost only | ✅ Running |
| ngrok Tunnel | - | Frontend | ✅ Active |
| LocalTunnel | - | Backend | ✅ Active |

## 💡 Recommendations for Production

For a permanent deployment, consider:
1. **Frontend:** Deploy to Vercel, Netlify, or AWS Amplify
2. **Backend:** Deploy to Railway, Render, or AWS Elastic Beanstalk
3. **Database:** Already using Neon (production-ready)
4. **Media Files:** Already using Cloudinary (production-ready)

## 🆘 Troubleshooting

### Frontend not loading?
- Check if ngrok tunnel is active: http://localhost:4040
- Verify Next.js is running on port 3000

### Backend API not responding?
- Check if LocalTunnel is active (should show URL in terminal)
- Visit https://cafco-backend-api.loca.lt and click "Continue" if prompted
- Verify Django is running on port 8000

### CORS errors?
- Ensure ngrok URL is in backend CORS_ALLOWED_ORIGINS
- Restart Django after changing .env

## 📞 Support

If you encounter any issues:
1. Check the terminal outputs for errors
2. Verify all services are running
3. Ensure .env files have correct URLs
4. Restart services if needed
