# CAFCO Home - Configuration Guide

This guide will help you configure all the required services for the CAFCO Home eCommerce platform.

## 📋 Configuration Checklist

- [ ] PostgreSQL Database
- [ ] Cloudinary (Image Storage)
- [ ] WhatsApp Cloud API (Notifications)
- [ ] Firebase (Customer Authentication)
- [ ] Email (Contact Form)

---

## 1. 🗄️ PostgreSQL Database

### Already Configured ✅
Your database is already set up in `.env`:
```env
DB_NAME=cafcohome_db
DB_USER=postgres
DB_PASSWORD=2509
DB_HOST=localhost
DB_PORT=5432
```

### Verify Database Connection
```bash
cd backend
python manage.py migrate
```

If you see errors, ensure PostgreSQL is running:
```bash
# Windows
# Check if PostgreSQL service is running in Services app
# Or start it with:
net start postgresql-x64-14
```

---

## 2. ☁️ Cloudinary Configuration (Image Storage)

Cloudinary stores all product images, collection images, brand logos, and blog images.

### Step 1: Create Cloudinary Account
1. Go to https://cloudinary.com/users/register/free
2. Sign up for a free account (25GB storage, 25GB bandwidth/month)
3. Verify your email

### Step 2: Get Your Credentials
1. Login to Cloudinary Dashboard: https://console.cloudinary.com/
2. You'll see your credentials on the dashboard:
   - **Cloud Name** (e.g., `dxyz123abc`)
   - **API Key** (e.g., `123456789012345`)
   - **API Secret** (e.g., `abcdefghijklmnopqrstuvwxyz123`)

### Step 3: Update `.env` File
```env
CLOUDINARY_CLOUD_NAME=your_actual_cloud_name
CLOUDINARY_API_KEY=your_actual_api_key
CLOUDINARY_API_SECRET=your_actual_api_secret
```

### Step 4: Test Cloudinary Integration
```bash
cd backend
python manage.py shell
```

Then run:
```python
from utils.cloudinary import upload_image
# This will test if Cloudinary is configured correctly
```

### Cloudinary Features Used:
- Product images (multiple per product)
- Collection cover images
- Brand logos
- Blog post images
- Automatic image optimization
- CDN delivery

---

## 3. 📱 WhatsApp Cloud API Configuration (Order Notifications)

WhatsApp Cloud API sends:
- Order quotations to customers
- Order tracking updates (Processing, Shipped, Delivered)

### Step 1: Create Meta Business Account
1. Go to https://developers.facebook.com/
2. Click "My Apps" → "Create App"
3. Select "Business" as app type
4. Fill in app details:
   - **App Name:** CAFCO Home Notifications
   - **Contact Email:** Your email
   - **Business Account:** Create new or select existing

### Step 2: Add WhatsApp Product
1. In your app dashboard, click "Add Product"
2. Find "WhatsApp" and click "Set Up"
3. Select your Business Portfolio (or create one)

### Step 3: Get Test Phone Number (For Development)
1. In WhatsApp → Getting Started
2. You'll see a **Test Phone Number** provided by Meta
3. Add your personal WhatsApp number to receive test messages
4. Click "Send Message" to verify it works

### Step 4: Get Your Credentials
From the WhatsApp → Getting Started page:

**Phone Number ID:**
```
Located under "From" section
Example: 123456789012345
```

**Access Token (Temporary - 24 hours):**
```
Click "Generate Access Token" button
Copy the token (starts with EAAG...)
```

**Business Account ID:**
```
Found in Business Settings → Business Info
Example: 987654321098765
```

### Step 5: Update `.env` File
```env
WHATSAPP_API_TOKEN=EAAG...your_actual_token
WHATSAPP_PHONE_NUMBER_ID=123456789012345
WHATSAPP_BUSINESS_ACCOUNT_ID=987654321098765
```

### Step 6: Get Permanent Access Token (For Production)

The temporary token expires in 24 hours. For production:

1. Go to **Business Settings** → **System Users**
2. Click "Add" to create a system user
3. Assign the system user to your WhatsApp app
4. Generate a permanent token with these permissions:
   - `whatsapp_business_messaging`
   - `whatsapp_business_management`

### Step 7: Verify Your Business Phone Number (For Production)

To send messages to any customer (not just test numbers):

1. Go to WhatsApp → API Setup
2. Click "Add Phone Number"
3. Enter your business phone number
4. Verify via SMS/Call
5. Complete business verification process

**Note:** Business verification can take 1-3 days.

### Step 8: Test WhatsApp Integration
```bash
cd backend
python manage.py shell
```

Then run:
```python
from utils.whatsapp import send_whatsapp_message

# Replace with your WhatsApp number (format: country code + number, no +)
# Example: For +1234567890, use "1234567890"
result = send_whatsapp_message(
    to="your_phone_number",
    message="Test message from CAFCO Home! 🛋️"
)
print(result)
```

### WhatsApp Message Format Examples:

**Order Quotation:**
```
Hello John! 👋

Thank you for your interest in CAFCO Home furniture! 🛋️

*Order Number:* ORD-ABC123

*Your Quotation:*
━━━━━━━━━━━━━━━━━━━━

*1. Modern Sofa Set*
   Quantity: 2
   Price: ₹45,000.00 each
   Subtotal: ₹90,000.00

━━━━━━━━━━━━━━━━━━━━
*Subtotal:* ₹90,000.00
*Discount:* -₹9,000.00
*Total Amount:* ₹81,000.00
━━━━━━━━━━━━━━━━━━━━

Our team will contact you shortly! 📞
```

**Tracking Update:**
```
Hello John! 👋

*Order Update* 🚚

*Order Number:* ORD-ABC123
*Status:* Shipped

Your order has been shipped and is on its way to you!

Thank you for choosing CAFCO Home! ✨
```

### WhatsApp Pricing (After Free Tier):
- First 1,000 conversations/month: **FREE**
- After that: ~$0.005 - $0.09 per conversation (varies by country)
- India: ~₹0.40 per conversation

---

## 4. 🔥 Firebase Configuration (Customer Authentication)

Firebase handles OTP-based phone authentication for customers.

### Step 1: Create Firebase Project
1. Go to https://console.firebase.google.com/
2. Click "Add Project"
3. Enter project name: **CAFCO Home**
4. Disable Google Analytics (optional)
5. Click "Create Project"

### Step 2: Enable Phone Authentication
1. In Firebase Console, go to **Authentication**
2. Click "Get Started"
3. Go to **Sign-in method** tab
4. Enable "Phone" provider
5. Click "Save"

### Step 3: Register Your App
1. Click the **Web icon** (</>) to add a web app
2. App nickname: **CAFCO Home Web**
3. Don't enable Firebase Hosting
4. Click "Register app"

### Step 4: Get Firebase Config
You'll see a config object like this:
```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "cafco-home.firebaseapp.com",
  projectId: "cafco-home",
  storageBucket: "cafco-home.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef123456"
};
```

### Step 5: Configure Frontend (Next.js Customer Portal)

Create `frontend/.env.local`:
```env
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=cafco-home.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=cafco-home
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=cafco-home.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789012
NEXT_PUBLIC_FIREBASE_APP_ID=1:123456789012:web:abcdef123456
```

### Step 6: Add Test Phone Numbers (Development)

For testing without SMS charges:

1. Go to **Authentication** → **Sign-in method**
2. Scroll to "Phone numbers for testing"
3. Add test numbers with verification codes:
   - Phone: `+1234567890`
   - Code: `123456`

### Step 7: Configure reCAPTCHA (Production)

Firebase uses reCAPTCHA to prevent abuse:

1. Go to https://www.google.com/recaptcha/admin
2. Register your domain
3. Add authorized domains in Firebase Console:
   - **Authentication** → **Settings** → **Authorized domains**
   - Add your production domain (e.g., `cafcohome.com`)

### Firebase Pricing:
- Phone Authentication: **FREE** for first 10,000 verifications/month
- After that: $0.01 per verification

---

## 5. 📧 Email Configuration (Contact Form)

### Option A: Console Backend (Development) ✅ Already Set
Emails print to console - good for testing:
```env
EMAIL_BACKEND=django.core.mail.backends.console.EmailBackend
```

### Option B: Gmail SMTP (Production)

#### Step 1: Enable 2-Factor Authentication
1. Go to https://myaccount.google.com/security
2. Enable "2-Step Verification"

#### Step 2: Create App Password
1. Go to https://myaccount.google.com/apppasswords
2. Select "Mail" and "Other (Custom name)"
3. Name it "CAFCO Home Backend"
4. Click "Generate"
5. Copy the 16-character password

#### Step 3: Update `.env`
```env
EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-16-char-app-password
DEFAULT_FROM_EMAIL=noreply@cafcohome.com
ADMIN_EMAIL=admin@cafcohome.com
```

### Option C: SendGrid (Recommended for Production)

1. Sign up at https://sendgrid.com/ (Free: 100 emails/day)
2. Create API Key
3. Update `.env`:
```env
EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=apikey
EMAIL_HOST_PASSWORD=your-sendgrid-api-key
DEFAULT_FROM_EMAIL=noreply@cafcohome.com
ADMIN_EMAIL=admin@cafcohome.com
```

---

## 🚀 Quick Start After Configuration

### 1. Install Dependencies
```bash
cd backend
pip install -r requirements.txt
```

### 2. Run Migrations
```bash
python manage.py migrate
```

### 3. Create Admin User
```bash
python manage.py createsuperuser
```

### 4. Start Development Server
```bash
python manage.py runserver
```

### 5. Test the Implementation

#### Test Order Creation with Quotation:
```bash
# Use Postman or curl to create an order
POST http://localhost:8000/api/v1/orders/create/
Headers: Authorization: Token your-token
Body:
{
  "delivery_address": "123 Main St, Mumbai",
  "phone_number": "+919876543210",
  "items": [
    {"product_id": 1, "quantity": 2}
  ]
}
```

You should receive a WhatsApp quotation message!

#### Test Order Tracking Update:
```bash
# Update order stage (admin/staff only)
PATCH http://localhost:8000/api/v1/orders/ORD-ABC123/stage/
Headers: Authorization: Token admin-token
Body:
{
  "stage": "processing",
  "notes": "Order is being prepared"
}
```

Customer should receive a WhatsApp tracking update!

---

## 🔍 Troubleshooting

### WhatsApp Messages Not Sending?

1. **Check credentials:**
   ```python
   from utils.whatsapp import validate_whatsapp_config
   print(validate_whatsapp_config())  # Should return True
   ```

2. **Check phone number format:**
   - Must be in E.164 format without '+'
   - Example: `919876543210` (not `+91 98765 43210`)

3. **Check access token expiry:**
   - Temporary tokens expire in 24 hours
   - Generate a new one or use permanent token

4. **Check test number registration:**
   - Your number must be added in Meta Business Suite

### Cloudinary Images Not Uploading?

1. **Verify credentials:**
   ```python
   from utils.cloudinary import upload_image
   # Try uploading a test image
   ```

2. **Check file size:**
   - Free tier: Max 10MB per image
   - Reduce image size if needed

### Database Connection Failed?

1. **Check PostgreSQL is running:**
   ```bash
   # Windows
   net start postgresql-x64-14
   ```

2. **Verify credentials in `.env`**

3. **Create database if it doesn't exist:**
   ```sql
   CREATE DATABASE cafcohome_db;
   ```

---

## 📊 Service Limits Summary

| Service | Free Tier | Paid Tier |
|---------|-----------|-----------|
| **Cloudinary** | 25GB storage, 25GB bandwidth/month | From $89/month |
| **WhatsApp** | 1,000 conversations/month | ~₹0.40/conversation |
| **Firebase Auth** | 10,000 verifications/month | $0.01/verification |
| **SendGrid** | 100 emails/day | From $15/month |
| **PostgreSQL** | Unlimited (self-hosted) | Cloud: From $7/month |

---

## 🎯 Next Steps

1. ✅ Configure all services above
2. ✅ Test order creation and quotation
3. ✅ Test order tracking notifications
4. 🔄 Build frontend customer portal
5. 🔄 Build admin panel
6. 🔄 Deploy to production

---

## 📞 Support Resources

- **WhatsApp Cloud API Docs:** https://developers.facebook.com/docs/whatsapp/cloud-api
- **Cloudinary Docs:** https://cloudinary.com/documentation
- **Firebase Docs:** https://firebase.google.com/docs
- **Django Docs:** https://docs.djangoproject.com/

---

## 🔐 Security Notes

1. **Never commit `.env` file to Git** ✅ Already in `.gitignore`
2. **Use environment variables for all secrets**
3. **Rotate access tokens regularly**
4. **Use permanent tokens only in production**
5. **Enable HTTPS in production**
6. **Set `DEBUG=False` in production**

---

**Need help?** Check the logs in `backend/` directory or Django console output for detailed error messages.
