# Troubleshooting Authentication Issues

## Error: Redirects to `/api/auth/error`

This happens when NextAuth encounters an authentication error. Here's how to debug:

### Step 1: Check Backend is Running

```bash
# In backend directory
python manage.py runserver
```

Should see:
```
Starting development server at http://127.0.0.1:8000/
```

### Step 2: Test Backend API Directly

Open a new terminal and test the login endpoint:

```bash
# Test if backend is accessible
curl http://localhost:8000/api/v1/auth/login/

# Should return a 400 error (expected - no credentials provided)
# If you get "connection refused", backend is not running
```

### Step 3: Create a Test User

If you don't have a user yet, create one:

```bash
cd backend
python manage.py shell
```

Then in the Python shell:
```python
from accounts.models import User

# Create a test user
user = User.objects.create_user(
    email='test@example.com',
    password='password123',
    name='Test User',
    phone_number='1234567890',
    address='123 Test St'
)

print(f"Created user: {user.email}")
exit()
```

### Step 4: Test Login with Test User

```bash
curl -X POST http://localhost:8000/api/v1/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

Should return:
```json
{
  "user": {
    "id": 1,
    "email": "test@example.com",
    "name": "Test User",
    ...
  },
  "token": "abc123...",
  "message": "Login successful"
}
```

If you get an error, the backend has an issue.

### Step 5: Check Frontend Logs

Start the frontend with:
```bash
cd cafco-test
npm run dev
```

Then try to login. Check the terminal for console.log messages:
- "Attempting login with: test@example.com"
- "Backend response status: 200"
- "Backend response data: {...}"
- "Login successful for user: test@example.com"

If you see errors here, they'll tell you what's wrong.

### Step 6: Check Browser Console

Open browser DevTools (F12) and check the Console tab for errors.

Common issues:
- CORS errors: Backend needs to allow localhost:3000
- Network errors: Backend not running
- 401 errors: Wrong credentials

### Step 7: Check Browser Network Tab

In DevTools, go to Network tab and try to login. Look for:
1. Request to `/api/auth/callback/credentials`
2. Check the request payload
3. Check the response

---

## Common Issues & Solutions

### Issue 1: "Invalid email or password"

**Cause:** User doesn't exist or password is wrong

**Solution:**
1. Create a test user (see Step 3 above)
2. Make sure you're using the correct password
3. Check backend logs for authentication errors

### Issue 2: "Connection refused" or Network Error

**Cause:** Backend is not running

**Solution:**
```bash
cd backend
python manage.py runserver
```

### Issue 3: CORS Error

**Cause:** Backend not allowing requests from localhost:3000

**Solution:** Check `backend/cafcohome_api/settings.py`:
```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
```

### Issue 4: "Configuration error"

**Cause:** Missing or invalid NEXTAUTH_SECRET

**Solution:** Check `.env.local` has:
```env
NEXTAUTH_SECRET=S43smFlX3+6ESWBSHVVtGVQsT+m381hmxWmIQYuGKhI=
NEXTAUTH_URL=http://localhost:3000
```

### Issue 5: Registration fails

**Cause:** Backend validation error or missing fields

**Solution:**
1. Check backend logs
2. Make sure all required fields are provided
3. Check email is unique (not already registered)

---

## Quick Test Checklist

- [ ] Backend running on port 8000
- [ ] Frontend running on port 3000
- [ ] Test user created in database
- [ ] Can curl backend API successfully
- [ ] NEXTAUTH_SECRET is set in .env.local
- [ ] NEXT_PUBLIC_API_URL is correct
- [ ] Browser console shows no errors
- [ ] Network tab shows successful API calls

---

## Still Not Working?

1. **Restart both servers:**
   ```bash
   # Kill both processes
   # Restart backend
   cd backend && python manage.py runserver
   
   # Restart frontend
   cd cafco-test && npm run dev
   ```

2. **Clear browser cache and cookies:**
   - Open DevTools (F12)
   - Right-click refresh button
   - Select "Empty Cache and Hard Reload"

3. **Check the error page:**
   - When redirected to `/api/auth/error`
   - Look at the URL for error parameter: `?error=CredentialsSignin`
   - This tells you what went wrong

4. **Enable debug mode:**
   Already enabled in development! Check terminal logs.

---

## Test Credentials

After creating a test user, use these to login:

```
Email: test@example.com
Password: password123
```

---

## Need More Help?

Check these files for detailed logs:
- Frontend: Terminal where `npm run dev` is running
- Backend: Terminal where `python manage.py runserver` is running
- Backend logs: `backend/logs/api.log` and `backend/logs/error.log`
