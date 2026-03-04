# CAFCO Home API Endpoints

Base URL: `http://localhost:8000/api/v1/`

## Authentication Endpoints

### 1. Verify OTP
**POST** `/auth/verify-otp/`

Verify Firebase OTP token and authenticate user.

**Request Body:**
```json
{
  "firebase_token": "string",
  "firebase_uid": "string",
  "phone_number": "string"
}
```

**Response (Existing User):**
```json
{
  "user": {...},
  "token": "string",
  "is_new_user": false
}
```

**Response (New User):**
```json
{
  "is_new_user": true,
  "firebase_uid": "string",
  "phone_number": "string",
  "message": "Please complete your profile"
}
```

### 2. Complete Profile
**POST** `/auth/complete-profile/`

Complete user profile for new users.

**Request Body:**
```json
{
  "firebase_uid": "string",
  "name": "string",
  "address": "string",
  "phone_number": "string"
}
```

### 3. Admin/Staff Login
**POST** `/auth/admin-login/`

Login for admin and staff users.

**Request Body:**
```json
{
  "username": "string",
  "password": "string"
}
```

### 4. Logout
**POST** `/auth/logout/`

Logout current user (requires authentication).

**Headers:**
```
Authorization: Token <token>
```

## Product Catalog Endpoints

### Collections

**GET** `/collections/` - List all collections
**GET** `/collections/{slug}/` - Get collection detail
**POST** `/collections/` - Create collection (admin only)
**PUT** `/collections/{slug}/` - Update collection (admin only)
**DELETE** `/collections/{slug}/` - Delete collection (admin only)

### Categories

**GET** `/categories/` - List all categories
- Query params: `?collection=<id>` - Filter by collection

**GET** `/categories/{slug}/` - Get category detail
**POST** `/categories/` - Create category (admin only)
**PUT** `/categories/{slug}/` - Update category (admin only)
**DELETE** `/categories/{slug}/` - Delete category (admin only)

### Brands

**GET** `/brands/` - List all brands
**GET** `/brands/{slug}/` - Get brand detail with products
**POST** `/brands/` - Create brand (admin only)
**PUT** `/brands/{slug}/` - Update brand (admin only)
**DELETE** `/brands/{slug}/` - Delete brand (admin only)

### Products

**GET** `/products/` - List all products
- Query params:
  - `?collection=<slug or id>` - Filter by collection
  - `?category=<slug or id>` - Filter by category
  - `?brand=<slug or id>` - Filter by brand
  - `?material=<material>` - Filter by material
  - `?color=<color>` - Filter by color
  - `?is_popular=true` - Filter popular products
  - `?is_hot_selling=true` - Filter hot selling products
  - `?search=<query>` - Search by name or description

**GET** `/products/{slug}/` - Get product detail
**POST** `/products/` - Create product (admin only)
**PUT** `/products/{slug}/` - Update product (admin only)
**DELETE** `/products/{slug}/` - Delete product (admin only)

**Note:** Prices are excluded from customer-facing responses. Admin users see prices.

## Order Management Endpoints

### Orders

**GET** `/orders/` - List orders
- Customers see only their orders
- Admin/staff see all orders with filters:
  - `?stage=<stage>` - Filter by stage
  - `?assigned_to=<staff_id>` - Filter by assigned staff
  - `?start_date=<date>` - Filter by start date
  - `?end_date=<date>` - Filter by end date

**POST** `/orders/create/` - Create order (checkout)

**Request Body:**
```json
{
  "delivery_address": "string",
  "phone_number": "string",
  "items": [
    {
      "product_id": 1,
      "quantity": 2
    }
  ]
}
```

**GET** `/orders/{order_number}/` - Get order detail

**PATCH** `/orders/{order_number}/stage/` - Update order stage (admin/staff only)

**Request Body:**
```json
{
  "stage": "processing",
  "notes": "Optional notes"
}
```

Stages: `order_received`, `processing`, `shipped`, `delivered`

**PATCH** `/orders/{order_number}/assign/` - Assign order to staff (admin only)

**Request Body:**
```json
{
  "staff_id": 1
}
```

## Offer Management Endpoints

**GET** `/offers/` - List active offers
- Public sees only active and valid offers
- Admin sees all offers with filter: `?is_active=true/false`

**GET** `/offers/{id}/` - Get offer detail
**POST** `/offers/create/` - Create offer (admin only)

**Request Body:**
```json
{
  "name": "string",
  "description": "string",
  "discount_percentage": 10.00,
  "apply_to": "product|collection|category|brand",
  "products": [1, 2],
  "collections": [],
  "categories": [],
  "brands": [],
  "start_date": "2024-01-01T00:00:00Z",
  "end_date": "2024-12-31T23:59:59Z",
  "is_active": true
}
```

**PUT** `/offers/{id}/update/` - Update offer (admin only)
**DELETE** `/offers/{id}/delete/` - Delete offer (admin only)

## Blog Endpoints

**GET** `/blog/` - List blog posts
- Public sees only published posts
- Admin sees all posts with filter: `?status=draft/published`

**GET** `/blog/{slug}/` - Get blog post detail
**POST** `/blog/create/` - Create blog post (admin only)

**Request Body:**
```json
{
  "title": "string",
  "content": "string (HTML)",
  "excerpt": "string",
  "featured_image_url": "string",
  "meta_title": "string",
  "meta_description": "string",
  "status": "draft|published"
}
```

**PUT** `/blog/{id}/update/` - Update blog post (admin only)
**DELETE** `/blog/{id}/delete/` - Delete blog post (admin only)

## User Management Endpoints

**GET** `/users/` - List all users (admin only)
- Query params:
  - `?is_blocked=true/false` - Filter by blocked status
  - `?search=<query>` - Search by name or phone

**GET** `/users/{id}/` - Get user detail (admin only)
**PATCH** `/users/{id}/block/` - Block user (admin only)
**PATCH** `/users/{id}/unblock/` - Unblock user (admin only)
**DELETE** `/users/{id}/delete/` - Delete user (admin only)

## Staff Management Endpoints

**GET** `/staff/` - List all staff (admin only)
**POST** `/staff/create/` - Create staff account (admin only)

**Request Body:**
```json
{
  "username": "string",
  "password": "string",
  "name": "string",
  "phone_number": "string",
  "role": "admin|staff"
}
```

## Contact Form Endpoint

**POST** `/contact/` - Submit contact form

**Request Body:**
```json
{
  "name": "string",
  "email": "string",
  "phone_number": "string",
  "message": "string"
}
```

## Error Response Format

All errors follow this format:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": {}
  }
}
```

Error codes:
- `VALIDATION_ERROR` - Input validation failed
- `AUTHENTICATION_ERROR` - Invalid credentials or token
- `AUTHORIZATION_ERROR` - Insufficient permissions
- `NOT_FOUND` - Resource not found
- `CONFLICT` - Resource conflict
- `INTERNAL_ERROR` - Server error

## Authentication

Most endpoints require authentication using Token Authentication.

Include the token in the Authorization header:
```
Authorization: Token <your-token-here>
```

## Permissions

- **Public**: No authentication required
- **Authenticated**: Any logged-in user
- **Admin**: Only admin role
- **Admin/Staff**: Admin or staff role
- **IsAdminOrReadOnly**: Public can read, admin can write
