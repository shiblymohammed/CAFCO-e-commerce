# CAFCO Home - Quick Start Guide

## ✅ Current Status

All three applications are running and functional:
- ✅ Backend API (Django)
- ✅ Admin Panel (React)
- ✅ Customer Portal (Next.js)

## 🚀 Access the Applications

### Admin Panel
- **URL:** http://localhost:5173/
- **Login:** 
  - Username: `admin`
  - Password: `admin123`

### Customer Portal
- **URL:** http://localhost:3000
- Browse products, collections, etc.
- Authentication requires Firebase setup

### Backend API
- **URL:** http://127.0.0.1:8000/
- **API Docs:** http://127.0.0.1:8000/api/v1/
- **Django Admin:** http://127.0.0.1:8000/admin/

---

## ⚠️ Known Limitations

### 1. Image Uploads Not Working
**Issue:** Cloudinary credentials not configured  
**Error:** `401 Unauthorized` when uploading images

**Solution:** Configure Cloudinary (see CREDENTIALS.md for detailed steps)

### 2. Customer Authentication Not Working
**Issue:** Firebase credentials not configured  
**Solution:** Set up Firebase project and add credentials to `customer-portal/.env.local`

### 3. WhatsApp Notifications Not Working
**Issue:** WhatsApp API credentials not configured  
**Solution:** Set up Meta WhatsApp Cloud API and add credentials to `backend/.env`

### 4. Email Notifications Not Working
**Issue:** SMTP credentials not configured  
**Solution:** Configure email settings in `backend/.env`

---

## 📝 What You Can Do Now

### Without Additional Setup:

1. **Admin Panel:**
   - ✅ Login and access dashboard
   - ✅ View all management pages
   - ❌ Cannot upload images (needs Cloudinary)
   - ✅ Can create collections, categories, brands (without images)
   - ✅ Can create products (without images)
   - ✅ Can create offers
   - ✅ Can view orders (none yet)
   - ✅ Can manage users and staff

2. **Customer Portal:**
   - ✅ Browse home page
   - ✅ View collections, categories, brands
   - ✅ View products (once added via admin)
   - ✅ Add items to cart
   - ❌ Cannot checkout (needs Firebase auth)
   - ✅ View blog posts
   - ✅ Submit contact form

3. **Backend API:**
   - ✅ All endpoints working
   - ✅ Authentication working
   - ✅ Database operations working
   - ❌ Image uploads need Cloudinary
   - ❌ WhatsApp notifications need API setup

---

## 🎯 Recommended Next Steps

### Priority 1: Enable Image Uploads (Cloudinary)
This is essential for adding products with images.

1. Create free Cloudinary account
2. Get Cloud Name and create Upload Preset
3. Update `.env` files
4. Restart servers
5. Test image upload in admin panel

**Time:** ~10 minutes  
**See:** CREDENTIALS.md for detailed instructions

### Priority 2: Add Sample Data
Start adding data through the admin panel:

1. Create Collections (e.g., "Living Room", "Bedroom")
2. Create Categories under collections
3. Create Brands (e.g., "CAFCO Premium")
4. Create Products with details
5. Create Offers/Promotions

**Time:** ~30 minutes

### Priority 3: Firebase Authentication (Optional)
Only needed if you want to test customer checkout flow.

1. Create Firebase project
2. Enable Phone Authentication
3. Update `customer-portal/.env.local`
4. Restart customer portal

**Time:** ~20 minutes

### Priority 4: WhatsApp Notifications (Optional)
Only needed for production order notifications.

**Time:** ~30 minutes

---

## 🐛 Troubleshooting

### Admin Panel Shows White Screen
- Check browser console for errors
- Clear localStorage: `localStorage.clear()`
- Refresh page

### "Invalid token" Errors
- Logout and login again
- Check backend server is running
- Verify token in localStorage

### Pages Show "No data available"
- This is normal - database is empty
- Start adding data through admin panel forms

### Image Upload Fails
- Configure Cloudinary credentials
- Check `.env` files have correct values
- Restart servers after updating `.env`

### Cannot Login to Admin Panel
- Username: `admin`
- Password: `admin123`
- Check backend server is running
- Check browser console for errors

---

## 📞 Need Help?

1. Check CREDENTIALS.md for login details
2. Check CONFIGURATION_GUIDE.md for setup instructions
3. Check ERROR_HANDLING_IMPLEMENTATION.md files for error details
4. Check browser console for frontend errors
5. Check backend terminal for API errors

---

## 🎉 You're Ready!

The application is fully functional for local development. Configure Cloudinary to enable image uploads, then start adding your product catalog through the admin panel!
