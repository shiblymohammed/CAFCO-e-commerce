# CAFCO Home - Test Credentials

## 🚀 Server URLs

### Backend (Django API)
- **URL:** http://127.0.0.1:8000/
- **API Base:** http://127.0.0.1:8000/api/v1/
- **Admin Panel:** http://127.0.0.1:8000/admin/

### Customer Portal (Next.js)
- **URL:** http://localhost:3000
- **Network:** http://10.189.177.156:3000

### Admin Panel (React + Vite)
- **URL:** http://localhost:5173/

---

## 👤 Admin Panel Login Credentials

### Admin Account (Full Access)
- **Username:** `admin`
- **Password:** `admin123`
- **Role:** Admin
- **Permissions:** Full access to all features

### Staff Account (Limited Access)
- **Username:** `staff`
- **Password:** `staff123`
- **Role:** Staff
- **Permissions:** Limited access (cannot manage products, collections, categories, brands, offers, users, staff, blog)

---

## 🔐 Django Admin Login

You can also access the Django admin interface at http://127.0.0.1:8000/admin/

- **Username:** `admin`
- **Password:** `admin123`

---

## 📱 Customer Portal Authentication

The customer portal uses Firebase OTP authentication. To test:

1. Go to http://localhost:3000
2. Click "Login" or try to checkout
3. Enter a phone number (requires Firebase configuration)
4. Enter OTP code sent via Firebase
5. Complete profile if new user

**Note:** Firebase must be properly configured in `.env.local` for authentication to work.

---

## 🗄️ Database Status

✅ **Migrations:** All applied  
✅ **Admin User:** Created  
✅ **Staff User:** Created  
❌ **Sample Data:** Not loaded (you may want to add products, collections, etc.)

---

## 🧪 Testing Checklist

### Admin Panel (http://localhost:5173/)
- [ ] Login with admin credentials
- [ ] View dashboard
- [ ] Create/edit collections
- [ ] Create/edit categories
- [ ] Create/edit brands
- [ ] Create/edit products
- [ ] Create/edit offers
- [ ] View orders
- [ ] Manage users
- [ ] Create blog posts

### Customer Portal (http://localhost:3000)
- [ ] Browse home page
- [ ] View collections
- [ ] View products
- [ ] Add items to cart
- [ ] View cart
- [ ] Checkout (requires Firebase auth)
- [ ] View blog posts
- [ ] Submit contact form

### API Testing (http://127.0.0.1:8000/api/v1/)
- [ ] GET /products/ - List products
- [ ] GET /collections/ - List collections
- [ ] GET /categories/ - List categories
- [ ] GET /brands/ - List brands
- [ ] GET /offers/ - List offers
- [ ] GET /blog/ - List blog posts
- [ ] POST /contact/ - Submit contact form

---

## ⚠️ Important Notes

1. **No Sample Data:** The database is empty except for the admin/staff users. You'll need to create products, collections, etc. through the admin panel.

2. **Firebase Configuration:** Customer authentication requires Firebase to be configured in `customer-portal/.env.local`

3. **WhatsApp Integration:** Order notifications require WhatsApp API credentials in `backend/.env`

4. **Cloudinary Integration:** Image uploads require Cloudinary credentials in both frontend and backend `.env` files

5. **Email Configuration:** Contact form emails require SMTP configuration in `backend/.env`

---

## 🔧 Environment Variables Required

### Backend (.env)
```
SECRET_KEY=your-secret-key
DEBUG=True
DB_NAME=cafcohome_db
DB_USER=postgres
DB_PASSWORD=your-password
DB_HOST=localhost
DB_PORT=5432
WHATSAPP_API_TOKEN=your-token
WHATSAPP_PHONE_NUMBER_ID=your-phone-id
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_HOST_USER=your-email
EMAIL_HOST_PASSWORD=your-password
```

### Customer Portal (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_FIREBASE_API_KEY=your-api-key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
NEXT_PUBLIC_FIREBASE_APP_ID=your-app-id
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
```

### Admin Panel (.env)
```
VITE_API_BASE_URL=http://localhost:8000/api/v1
VITE_CLOUDINARY_CLOUD_NAME=your-cloud-name
VITE_CLOUDINARY_UPLOAD_PRESET=your-upload-preset
```

---

## 📸 Setting Up Cloudinary (Required for Image Uploads)

Cloudinary is used for storing and serving product images, collection images, brand logos, and blog post images.

### Steps to Configure Cloudinary:

1. **Create a Free Cloudinary Account**
   - Go to https://cloudinary.com/users/register/free
   - Sign up for a free account

2. **Get Your Cloud Name**
   - After logging in, go to the Dashboard
   - Copy your **Cloud Name** (e.g., `dxyz123abc`)

3. **Get API Credentials (Backend Only)**
   - In the Dashboard, find your **API Key** and **API Secret**
   - These are only needed for the backend

4. **Create an Upload Preset (Admin Panel)**
   - Go to Settings → Upload
   - Scroll to "Upload presets"
   - Click "Add upload preset"
   - Set **Signing Mode** to "Unsigned"
   - Set **Folder** to something like `cafco-products`
   - Copy the **Preset name** (e.g., `cafco_unsigned`)

5. **Update Environment Variables**
   
   **Backend** (`backend/.env`):
   ```
   CLOUDINARY_CLOUD_NAME=your_actual_cloud_name
   CLOUDINARY_API_KEY=your_actual_api_key
   CLOUDINARY_API_SECRET=your_actual_api_secret
   ```
   
   **Admin Panel** (`admin-panel/.env`):
   ```
   VITE_CLOUDINARY_CLOUD_NAME=your_actual_cloud_name
   VITE_CLOUDINARY_UPLOAD_PRESET=your_actual_preset_name
   ```
   
   **Customer Portal** (`customer-portal/.env.local`):
   ```
   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_actual_cloud_name
   ```

6. **Restart All Servers**
   - Stop all running servers (Ctrl+C)
   - Restart backend: `cd backend && python manage.py runserver`
   - Restart admin panel: `cd admin-panel && npm run dev`
   - Restart customer portal: `cd customer-portal && npm run dev`

### Testing Image Upload:

1. Go to Admin Panel → Collections
2. Click "Add Collection"
3. Try uploading an image
4. If configured correctly, the image will upload to Cloudinary

---

## 📞 Support

If you encounter any issues:
1. Check server logs in the terminal
2. Check browser console for frontend errors
3. Verify all environment variables are set
4. Ensure PostgreSQL database is running
5. Check that all dependencies are installed

---

**Last Updated:** November 9, 2025
