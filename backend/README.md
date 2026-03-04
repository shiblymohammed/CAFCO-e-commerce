# CAFCO Home Backend API

Django REST Framework backend for the CAFCO Home furniture eCommerce platform.

## Features

### Authentication & Authorization
- Firebase OTP authentication for customers
- Username/password authentication for admin/staff
- Token-based API authentication
- Role-based access control (Admin, Staff, Customer)

### Product Catalog
- Collections, Categories, and Brands management
- Product management with images, dimensions, colors, materials
- Advanced filtering and search
- Price visibility control (hidden from customers)

### Order Management
- Order creation with cart items
- 4-stage order tracking (Order Received → Processing → Shipped → Delivered)
- Staff assignment
- Order history and tracking
- Product snapshots at order time

### Offers & Promotions
- Flexible discount system
- Apply offers to products, collections, categories, or brands
- Date-based validity
- Automatic discount calculation

### Blog & Content
- Blog post management with rich text
- Draft/published status
- SEO optimization (meta tags)
- Author attribution

### User Management
- Customer account management
- User blocking/unblocking
- Staff account creation
- User search and filtering

### Contact Form
- Email-based contact form
- Admin notification

## Quick Start

```bash
# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your settings

# Run migrations
python manage.py migrate

# Create admin user
python manage.py createsuperuser

# Run server
python manage.py runserver
```

## API Documentation

See [API_ENDPOINTS.md](./API_ENDPOINTS.md) for complete API documentation.

Base URL: `http://localhost:8000/api/v1/`

### Key Endpoints

**Authentication:**
- `POST /auth/verify-otp/` - Verify Firebase OTP
- `POST /auth/complete-profile/` - Complete user profile
- `POST /auth/admin-login/` - Admin/staff login
- `POST /auth/logout/` - Logout

**Products:**
- `GET /products/` - List products (with filtering)
- `GET /products/{slug}/` - Product detail
- `GET /collections/` - List collections
- `GET /categories/` - List categories
- `GET /brands/` - List brands

**Orders:**
- `POST /orders/create/` - Create order
- `GET /orders/` - List orders
- `GET /orders/{order_number}/` - Order detail
- `PATCH /orders/{order_number}/stage/` - Update stage
- `PATCH /orders/{order_number}/assign/` - Assign to staff

**Offers:**
- `GET /offers/` - List active offers
- `POST /offers/create/` - Create offer (admin)

**Blog:**
- `GET /blog/` - List blog posts
- `GET /blog/{slug}/` - Blog post detail
- `POST /blog/create/` - Create post (admin)

**Users:**
- `GET /users/` - List users (admin)
- `PATCH /users/{id}/block/` - Block user (admin)

**Contact:**
- `POST /contact/` - Submit contact form

**Health Check:**
- `GET /api/health/` - API health status

## Project Structure

```
backend/
├── accounts/              # User authentication & management
│   ├── models.py         # User and Staff models
│   ├── serializers.py    # Auth serializers
│   ├── views.py          # Auth and user management views
│   ├── backends.py       # Custom auth backends
│   └── urls.py           # Auth endpoints
├── products/             # Product catalog
│   ├── models.py         # Collection, Category, Brand, Product
│   ├── serializers.py    # Product serializers
│   ├── views.py          # Product views
│   └── urls.py           # Product endpoints
├── orders/               # Order management
│   ├── models.py         # Order, OrderItem, OrderTracking
│   ├── serializers.py    # Order serializers
│   ├── views.py          # Order views
│   └── urls.py           # Order endpoints
├── offers/               # Discount offers
│   ├── models.py         # Offer model
│   ├── serializers.py    # Offer serializers
│   ├── views.py          # Offer views
│   └── urls.py           # Offer endpoints
├── blog/                 # Blog management
│   ├── models.py         # BlogPost model
│   ├── serializers.py    # Blog serializers
│   ├── views.py          # Blog views
│   └── urls.py           # Blog endpoints
├── utils/                # Utilities
│   ├── whatsapp.py       # WhatsApp integration
│   ├── cloudinary.py     # Image upload utilities
│   └── email.py          # Email utilities
├── cafcohome_api/        # Django project
│   ├── settings.py       # Project settings
│   ├── urls.py           # Main URL configuration
│   └── health.py         # Health check endpoint
├── manage.py
├── requirements.txt
└── API_ENDPOINTS.md      # Complete API documentation
```

## Technology Stack

- **Framework:** Django 5.0
- **API:** Django REST Framework 3.14
- **Database:** PostgreSQL (via psycopg)
- **Authentication:** Token-based (DRF) + Firebase
- **Image Storage:** Cloudinary
- **Messaging:** WhatsApp Cloud API
- **Email:** Django email backend

## Dependencies

See [requirements.txt](./requirements.txt) for complete list.

Key packages:
- Django 5.0.0
- djangorestframework 3.14.0
- psycopg[binary] 3.2.12
- django-cors-headers 4.3.1
- django-filter 24.2
- python-decouple 3.8
- cloudinary 1.41.0

## Environment Variables

Required environment variables (see `.env.example`):

```env
# Django
SECRET_KEY=your-secret-key
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database
DB_NAME=cafcohome_db
DB_USER=postgres
DB_PASSWORD=your-password
DB_HOST=localhost
DB_PORT=5432

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173

# Email
EMAIL_BACKEND=django.core.mail.backends.console.EmailBackend
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password
DEFAULT_FROM_EMAIL=noreply@cafcohome.com
ADMIN_EMAIL=admin@cafcohome.com
```

## Security Features

- Token-based authentication
- Role-based access control
- Password hashing (bcrypt)
- CORS protection
- Input validation
- SQL injection prevention (ORM)
- XSS prevention
- Blocked user account handling

## Performance Optimizations

- Database query optimization (select_related, prefetch_related)
- Pagination (20 items per page)
- Indexed database fields
- Efficient filtering with django-filter

## Error Handling

All API errors follow a consistent format:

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
- `AUTHENTICATION_ERROR` - Invalid credentials
- `AUTHORIZATION_ERROR` - Insufficient permissions
- `NOT_FOUND` - Resource not found
- `CONFLICT` - Resource conflict
- `INTERNAL_ERROR` - Server error



## Deployment

### Production Checklist

1. Set `DEBUG=False` in production
2. Configure proper `SECRET_KEY`
3. Set up PostgreSQL database
4. Configure email backend (SMTP)
5. Set up Cloudinary account
6. Configure WhatsApp Cloud API
7. Set proper `ALLOWED_HOSTS`
8. Enable HTTPS
9. Set up static file serving
10. Configure logging

### Recommended Platforms

- **API:** Render, Railway, Heroku
- **Database:** Supabase, AWS RDS, Heroku Postgres
- **Media:** Cloudinary CDN

## Next Steps

1. **Task 5:** Implement order quotation and notification system
   - WhatsApp quotation on order creation
   - WhatsApp tracking notifications
   - Apply offer discounts in order creation

2. **Frontend Integration:**
   - Customer portal (Next.js)
   - Admin panel (React + Vite)

3. **Production Setup:**
   - Deploy to production environment
   - Set up CI/CD pipeline
   - Configure monitoring and logging

## Support

For issues or questions:
1. Check [API_ENDPOINTS.md](./API_ENDPOINTS.md) for API documentation
2. Review the code documentation and comments

## License

Proprietary - CAFCO Home
