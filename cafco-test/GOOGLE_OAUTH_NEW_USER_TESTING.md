# Google OAuth New User Modal - Testing Guide

## What Was Fixed

The optional profile completion modal wasn't showing for new Google sign-ups due to:
1. **Duplicate callbacks** in `auth.ts` - The second `callbacks` object was overwriting the first one that contained the JWT and session logic
2. **Missing prop passing** - The `isNewUser` flag wasn't being passed from Navbar to AuthModal
3. **Flag persistence** - The `isNewUser` flag wasn't being cleared after showing the modal

## Changes Made

### 1. Fixed `cafco-test/auth.ts`
- Removed duplicate `callbacks` definition
- Added `trigger === "update"` handler to clear `isNewUser` flag
- Now properly sets `isNewUser: true` when backend returns `is_new_user: true`

### 2. Updated `cafco-test/src/components/auth/AuthModal.tsx`
- Added `isNewGoogleUser` prop to receive flag from Navbar
- Shows optional fields modal when `isNewGoogleUser` is true
- Removed redundant session checking logic

### 3. Updated `cafco-test/src/components/layout/Navbar.tsx`
- Detects `session?.isNewUser` flag
- Opens AuthModal with `isNewGoogleUser={true}` prop
- Automatically clears the flag after triggering modal (prevents re-showing)

### 4. Updated `cafco-test/app/api/clear-new-user/route.ts`
- Added proper token handling for clearing the flag

## How It Works

1. **User clicks "Continue with Google"**
2. **Google OAuth flow completes**
3. **Backend** (`backend/accounts/views.py` - GoogleAuthView):
   - Checks if user exists
   - If new user: creates account and returns `is_new_user: true`
   - If existing user: returns `is_new_user: false`
4. **Frontend** (`cafco-test/auth.ts`):
   - JWT callback receives backend response
   - Sets `token.isNewUser = data.is_new_user`
   - Session callback passes it to `session.isNewUser`
5. **Navbar** (`cafco-test/src/components/layout/Navbar.tsx`):
   - Detects `session?.isNewUser === true`
   - Opens AuthModal with `isNewGoogleUser={true}`
   - Triggers session update to clear the flag
6. **AuthModal** (`cafco-test/src/components/auth/AuthModal.tsx`):
   - Shows optional profile completion modal
   - User can fill details or skip
   - Modal closes and flag is cleared

## Testing Steps

### Test 1: New Google User
1. Make sure you're logged out
2. Use a Google account that has NEVER signed up before
3. Click "Continue with Google"
4. Complete Google OAuth
5. **Expected**: Optional profile modal should appear with:
   - Phone Number field
   - Pin Code field (with auto-fill)
   - Area/District/State fields (auto-populated from pin code)
   - Street Address field
   - "Save Details" and "Skip for Now" buttons

### Test 2: Existing Google User
1. Log out
2. Use a Google account that has ALREADY signed up before
3. Click "Continue with Google"
4. Complete Google OAuth
5. **Expected**: No optional modal - should go directly to homepage

### Test 3: Flag Clearing
1. Complete Test 1 (new user signup)
2. Skip or save the optional fields
3. Refresh the page
4. **Expected**: Modal should NOT appear again

### Test 4: Regular Email Signup
1. Click "Sign Up" (not Google)
2. Fill in Name, Email, Password
3. Submit
4. **Expected**: Optional profile modal should appear (existing behavior)

## Console Logs to Check

Open browser DevTools Console and look for these logs:

```
[Auth] Google sign-in detected, exchanging token...
[Auth] Backend response: {token: "...", user: {...}, is_new_user: true}
[Auth] Set isNewUser flag: true
[Auth] Building session, token.isNewUser: true
[Auth] Set session.isNewUser: true
[Navbar] Session changed: {user: {...}, isNewUser: true}
[Navbar] isNewUser: true
[Navbar] New Google user detected, showing optional fields modal
[AuthModal] New Google user prop detected, showing optional fields
```

## Backend Verification

Check backend logs for:
```
POST /api/v1/auth/google/
Response: {"token": "...", "user": {...}, "is_new_user": true, "message": "Login successful"}
```

## Troubleshooting

### Modal not showing?
1. Check browser console for the logs above
2. Verify backend is returning `is_new_user: true` in the response
3. Check that `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set in `.env.local`
4. Make sure you're using a NEW Google account (never signed up before)

### Modal showing repeatedly?
1. The flag should be cleared automatically after first show
2. Check console for "Clearing isNewUser flag" log
3. Try clearing browser cookies and localStorage

### Pin code auto-fill not working?
1. Enter a valid 6-digit Indian pin code
2. Check console for "[Pincode] Valid 6-digit pincode, starting lookup..."
3. Verify backend endpoint: `http://localhost:8000/api/v1/pincode/673927/`

## Environment Variables

Make sure these are set in `cafco-test/.env.local`:
```
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
NEXTAUTH_SECRET=your_nextauth_secret
NEXTAUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

## Related Files

- `cafco-test/auth.ts` - NextAuth configuration
- `cafco-test/src/components/auth/AuthModal.tsx` - Auth modal with optional fields
- `cafco-test/src/components/layout/Navbar.tsx` - New user detection
- `backend/accounts/views.py` - GoogleAuthView with is_new_user flag
- `cafco-test/types/next-auth.d.ts` - TypeScript types
