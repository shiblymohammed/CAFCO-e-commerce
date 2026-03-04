# Google OAuth Setup Guide

## Step 1: Go to Google Cloud Console

1. Open: https://console.cloud.google.com/
2. Sign in with your Google account

## Step 2: Create a New Project (or Select Existing)

1. Click the project dropdown at the top
2. Click "New Project"
3. Enter project name: **CAFCO Home**
4. Click "Create"
5. Wait for project to be created
6. Select the project from the dropdown

## Step 3: Enable Google+ API

1. In the left sidebar, go to: **APIs & Services** > **Library**
2. Search for: **Google+ API**
3. Click on it
4. Click **Enable**

## Step 4: Configure OAuth Consent Screen

1. Go to: **APIs & Services** > **OAuth consent screen**
2. Select **External** (unless you have Google Workspace)
3. Click **Create**

### Fill in the form:

**App information:**
- App name: `CAFCO Home`
- User support email: Your email address
- App logo: (optional - skip for now)

**App domain:**
- Application home page: `http://localhost:3000` (for development)
- Application privacy policy link: (optional - skip for now)
- Application terms of service link: (optional - skip for now)

**Authorized domains:**
- Leave empty for now (add your production domain later)

**Developer contact information:**
- Email addresses: Your email

4. Click **Save and Continue**
5. **Scopes**: Click **Save and Continue** (default scopes are fine)
6. **Test users**: 
   - Click **Add Users**
   - Add your email address (and any other test emails)
   - Click **Save and Continue**
7. Click **Back to Dashboard**

## Step 5: Create OAuth Credentials

1. Go to: **APIs & Services** > **Credentials**
2. Click **Create Credentials** > **OAuth client ID**

### Configure OAuth client:

**Application type:** Web application

**Name:** CAFCO Home Web Client

**Authorized JavaScript origins:**
- Click **Add URI**
- Add: `http://localhost:3000`
- Click **Add URI** again
- Add: `http://127.0.0.1:3000`

**Authorized redirect URIs:**
- Click **Add URI**
- Add: `http://localhost:3000/api/auth/callback/google`
- Click **Add URI** again
- Add: `http://127.0.0.1:3000/api/auth/callback/google`

3. Click **Create**

## Step 6: Copy Your Credentials

A popup will appear with your credentials:

```
Client ID: something.apps.googleusercontent.com
Client Secret: GOCSPX-something
```

**IMPORTANT:** Copy both of these! You'll need them in the next step.

## Step 7: Add Credentials to .env.local

Open `cafco-test/.env.local` and update:

```env
# Google OAuth
GOOGLE_CLIENT_ID=paste_your_client_id_here
GOOGLE_CLIENT_SECRET=paste_your_client_secret_here
```

Replace the values with what you copied in Step 6.

## Step 8: Restart Your Dev Server

```bash
# Stop the current server (Ctrl+C)
# Start it again
npm run dev
```

## Step 9: Test Google Login

1. Go to: `http://localhost:3000`
2. Click the profile icon
3. Click **Continue with Google**
4. Select your Google account
5. Grant permissions
6. You should be logged in!

---

## Troubleshooting

### Error: "redirect_uri_mismatch"

**Problem:** The redirect URI doesn't match what's configured in Google Console.

**Solution:**
1. Go back to Google Console > Credentials
2. Click on your OAuth client
3. Make sure these URIs are added:
   - `http://localhost:3000/api/auth/callback/google`
   - `http://127.0.0.1:3000/api/auth/callback/google`

### Error: "Access blocked: This app's request is invalid"

**Problem:** OAuth consent screen not configured properly.

**Solution:**
1. Go to OAuth consent screen
2. Make sure your email is added as a test user
3. Make sure the app is in "Testing" mode

### Error: "Google auth exchange failed"

**Problem:** Backend can't verify the Google token.

**Solution:**
1. Check backend logs
2. Make sure backend is running
3. Check that `/api/v1/auth/google/` endpoint exists

### Google button doesn't work

**Problem:** Missing credentials in .env.local

**Solution:**
1. Check `.env.local` has both `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`
2. Restart dev server after adding them

---

## For Production

When you deploy to production, you'll need to:

1. **Update OAuth consent screen:**
   - Change from "Testing" to "In Production"
   - Add your production domain to authorized domains

2. **Update OAuth credentials:**
   - Add production URLs to authorized origins:
     - `https://yourdomain.com`
   - Add production redirect URI:
     - `https://yourdomain.com/api/auth/callback/google`

3. **Update .env.local (or .env.production):**
   - Same credentials work for both dev and production
   - Just make sure NEXTAUTH_URL is set to production URL

---

## Security Notes

- ✅ Never commit `.env.local` to git (it's in .gitignore)
- ✅ Keep your Client Secret private
- ✅ Use different OAuth clients for dev/staging/production (optional but recommended)
- ✅ Regularly rotate your Client Secret

---

## Quick Reference

**Google Cloud Console:** https://console.cloud.google.com/

**What you need:**
1. Google Cloud Project
2. OAuth consent screen configured
3. OAuth client credentials
4. Credentials in `.env.local`
5. Dev server restarted

**Redirect URI format:**
```
http://localhost:3000/api/auth/callback/google
```

---

Ready to set it up? Follow the steps above! 🚀
