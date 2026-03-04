# Design Document

## Overview

cafcohome.com is a three-tier furniture eCommerce platform consisting of:
1. **Customer Portal** (Next.js) - SEO-optimized frontend for browsing and cart management
2. **Admin Panel** (React + Vite) - Management interface for products, orders, and users
3. **Backend API** (Django REST Framework) - Business logic, data persistence, and integrations

The system uses a quotation-based model where customers browse without seeing prices, add items to cart, and receive personalized quotes via WhatsApp. Order tracking is automated with WhatsApp notifications at each stage.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "Client Layer"
        CP[Customer Portal<br/>Next.js]
        AP[Admin Panel<br/>React + Vite]
    end
    
    subgraph "API Layer"
        API[Django REST API]
    end
    
    subgraph "External Services"
        FB[Firebase Auth<br/>OTP]
        WA[WhatsApp Cloud API<br/>Quotations & Notifications]
        CL[Cloudinary<br/>Image Storage]
    end
    
    subgraph "Data Layer"
        DB[(PostgreSQL<br/>Database)]
    end
    
    CP -->|REST API| API
    AP -->|REST API| API
    CP -->|OTP Auth| FB
    API -->|Store/Retrieve| DB
    API -->|Send Messages| WA
    CP -->|Upload Images| CL
    AP -->|Upload Images| CL
    API -->|Image URLs| CL
```

### Technology Stack Rationale

**Frontend (Next.js)**
- Server-side rendering for SEO optimization
- Built-in image optimization and lazy loading
- API routes for serverless functions
- Static generation for blog content
- Fast page transitions with prefetching

**Admin Panel (React + Vite)**
- Lightweight and fast development experience
- Separate deployment from customer portal
- Simple SPA architecture suitable for internal tools
- No SEO requirements

**Backend (Django REST Framework)**
- Robust ORM for complex data relationships
- Built-in admin interface for debugging
- Excellent REST API support
- Strong security features
- Easy integration with PostgreSQL

**Database (PostgreSQL)**
- Relational data model fits product catalog structure
- ACID compliance for order management
- JSON field support for flexible attributes
- Excellent performance for read-heavy workloads

**External Services**
- Firebase: Proven OTP authentication without backend complexity
- WhatsApp Cloud API: Direct customer communication channel
- Cloudinary: CDN, image optimization, and transformations

### Deployment Architecture

```mermaid
graph LR
    subgraph "Vercel"
        NX[Next.js App]
    end
    
    subgraph "Render/Railway"
        DJ[Django API]
    end
    
    subgraph "Supabase"
        PG[(PostgreSQL)]
    end
    
    CDN[Cloudinary CDN]
    
    NX -->|API Calls| DJ
    DJ -->|Queries| PG
    NX -->|Images| CDN
    DJ -->|Upload| CDN
```

## Components and Interfaces

### Customer Portal (Next.js)

#### Page Structure

```
/                           # Home page with hero, collections, categories
/collections/[slug]         # Collection listing page
/categories/[slug]          # Category listing page
/products                   # All products page
/products/[slug]            # Product detail page
/brands/[slug]              # Brand page
/offers                     # Offers page
/cart                       # Shopping cart
/checkout                   # Checkout form
/orders                     # Order history
/orders/[id]                # Order tracking page
/blog                       # Blog listing
/blog/[slug]                # Blog post detail
/about                      # About page
/contact                    # Contact page
```

#### Key Components

**Layout Components**
- `Header`: Navigation, search, cart icon, user menu
- `Footer`: Links, contact info, social media
- `MobileNav`: Responsive mobile navigation drawer

**Product Components**
- `ProductCard`: Thumbnail, name, "Get Quote" button (no price)
- `ProductGrid`: Responsive grid layout with pagination
- `ProductFilter`: Material, color, brand filters
- `ProductGallery`: Image carousel with zoom
- `RelatedProducts`: Horizontal scrollable product list

**Cart Components**
- `CartItem`: Product info, quantity selector, remove button
- `CartSummary`: Item count, "Request Quotation" CTA
- `CheckoutForm`: Address, phone validation

**Tracking Components**
- `OrderTimeline`: Visual 4-stage progress indicator
- `OrderCard`: Order summary with products

**SEO Components**
- `MetaTags`: Dynamic meta tags per page
- `StructuredData`: JSON-LD schema markup
- `Breadcrumbs`: Navigation breadcrumbs

#### State Management

```typescript
// Context-based state management
interface CartContext {
  items: CartItem[]
  addItem: (product: Product) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
}

interface AuthContext {
  user: User | null
  isAuthenticated: boolean
  login: (phoneNumber: string) => Promise<void>
  verifyOTP: (otp: string) => Promise<void>
  logout: () => void
}
```

#### API Integration

```typescript
// API client structure
class ApiClient {
  // Products
  getProducts(filters?: ProductFilters): Promise<Product[]>
  getProductBySlug(slug: string): Promise<Product>
  
  // Collections & Categories
  getCollections(): Promise<Collection[]>
  getCategories(collectionId?: string): Promise<Category[]>
  
  // Brands
  getBrands(): Promise<Brand[]>
  getBrandBySlug(slug: string): Promise<Brand>
  
  // Orders
  createOrder(orderData: OrderCreate): Promise<Order>
  getOrders(): Promise<Order[]>
  getOrderById(id: string): Promise<Order>
  
  // Blog
  getBlogPosts(): Promise<BlogPost[]>
  getBlogPostBySlug(slug: string): Promise<BlogPost>
  
  // Contact
  submitContactForm(data: ContactForm): Promise<void>
}
```

### Admin Panel (React + Vite)

#### Route Structure

```
/login                      # Admin/staff login
/dashboard                  # Overview stats
/collections                # Collection management
/categories                 # Category management
/brands                     # Brand management
/products                   # Product listing
/products/new               # Add product
/products/[id]/edit         # Edit product
/offers                     # Offer management
/orders                     # Order listing
/orders/[id]                # Order detail & tracking
/users                      # User management
/staff                      # Staff management
/blog                       # Blog management
/blog/new                   # Create blog post
/blog/[id]/edit             # Edit blog post
```

#### Key Components

**Layout Components**
- `AdminLayout`: Sidebar navigation, header with user menu
- `Sidebar`: Role-based navigation menu
- `ProtectedRoute`: Authorization wrapper

**Data Management Components**
- `DataTable`: Sortable, filterable table with pagination
- `FormBuilder`: Reusable form with validation
- `ImageUploader`: Cloudinary integration with preview
- `RichTextEditor`: Blog content editor

**Product Management**
- `ProductForm`: Multi-step form (basic info, images, pricing, attributes)
- `ProductList`: Table with search, filter, bulk actions
- `CategorySelector`: Hierarchical collection/category picker

**Order Management**
- `OrderList`: Filterable order table
- `OrderDetail`: Full order information
- `OrderStageTracker`: 4-stage checklist with WhatsApp trigger
- `StaffAssignment`: Dropdown to assign orders

**User Management**
- `UserList`: Customer table with actions
- `UserDetail`: Profile and order history
- `StaffForm`: Create/edit staff accounts

#### State Management

```typescript
// Redux Toolkit slices
interface AdminState {
  auth: {
    user: AdminUser | null
    role: 'admin' | 'staff'
    token: string | null
  }
  products: {
    items: Product[]
    loading: boolean
    filters: ProductFilters
  }
  orders: {
    items: Order[]
    loading: boolean
    selectedOrder: Order | null
  }
  // ... other slices
}
```

### Backend API (Django REST Framework)

#### App Structure

```
cafcohome_backend/
├── config/                 # Django settings
├── apps/
│   ├── accounts/          # User, Staff models & auth
│   ├── products/          # Product, Collection, Category, Brand
│   ├── orders/            # Order, OrderItem, OrderTracking
│   ├── offers/            # Offer model & logic
│   ├── blog/              # BlogPost model
│   └── notifications/     # WhatsApp integration
├── api/
│   ├── v1/
│   │   ├── serializers/   # DRF serializers
│   │   ├── views/         # API viewsets
│   │   └── urls.py        # API routing
└── utils/
    ├── whatsapp.py        # WhatsApp client
    ├── cloudinary.py      # Image upload helpers
    └── email.py           # Email utilities
```

#### API Endpoints

**Authentication**
```
POST   /api/v1/auth/verify-otp/          # Verify Firebase OTP token
POST   /api/v1/auth/complete-profile/    # Complete user profile
POST   /api/v1/auth/admin-login/         # Admin/staff login
POST   /api/v1/auth/logout/              # Logout
```

**Products**
```
GET    /api/v1/products/                 # List products (with filters)
GET    /api/v1/products/{slug}/          # Product detail
POST   /api/v1/products/                 # Create product (admin)
PUT    /api/v1/products/{id}/            # Update product (admin)
DELETE /api/v1/products/{id}/            # Delete product (admin)
```

**Collections & Categories**
```
GET    /api/v1/collections/              # List collections
GET    /api/v1/collections/{slug}/       # Collection detail
POST   /api/v1/collections/              # Create collection (admin)
GET    /api/v1/categories/               # List categories
POST   /api/v1/categories/               # Create category (admin)
```

**Brands**
```
GET    /api/v1/brands/                   # List brands
GET    /api/v1/brands/{slug}/            # Brand detail with products
POST   /api/v1/brands/                   # Create brand (admin)
```

**Orders**
```
GET    /api/v1/orders/                   # List orders (user: own, admin: all)
POST   /api/v1/orders/                   # Create order (checkout)
GET    /api/v1/orders/{id}/              # Order detail
PATCH  /api/v1/orders/{id}/stage/        # Update order stage (admin/staff)
PATCH  /api/v1/orders/{id}/assign/       # Assign to staff (admin)
```

**Offers**
```
GET    /api/v1/offers/                   # List active offers
POST   /api/v1/offers/                   # Create offer (admin)
PUT    /api/v1/offers/{id}/              # Update offer (admin)
DELETE /api/v1/offers/{id}/              # Delete offer (admin)
```

**Blog**
```
GET    /api/v1/blog/                     # List blog posts
GET    /api/v1/blog/{slug}/              # Blog post detail
POST   /api/v1/blog/                     # Create post (admin)
PUT    /api/v1/blog/{id}/                # Update post (admin)
```

**Users & Staff**
```
GET    /api/v1/users/                    # List users (admin)
PATCH  /api/v1/users/{id}/block/         # Block user (admin)
DELETE /api/v1/users/{id}/               # Delete user (admin)
POST   /api/v1/staff/                    # Create staff (admin)
GET    /api/v1/staff/                    # List staff (admin)
```

**Contact**
```
POST   /api/v1/contact/                  # Submit contact form
```

## Data Models

### Core Models

#### User Model
```python
class User(AbstractBaseUser):
    phone_number = CharField(unique=True)  # Primary identifier
    firebase_uid = CharField(unique=True)  # Firebase UID
    name = CharField()
    address = TextField()
    is_blocked = BooleanField(default=False)
    created_at = DateTimeField(auto_now_add=True)
    
    # Relations
    orders = reverse relation to Order
```

#### Staff Model
```python
class Staff(AbstractBaseUser):
    username = CharField(unique=True)
    password = CharField()  # Hashed
    name = CharField()
    phone_number = CharField()
    role = CharField(choices=['admin', 'staff'])
    created_at = DateTimeField(auto_now_add=True)
    
    # Relations
    assigned_orders = reverse relation to Order
```

#### Collection Model
```python
class Collection(Model):
    name = CharField(max_length=100)
    slug = SlugField(unique=True)
    description = TextField()
    image_url = URLField()
    display_order = IntegerField(default=0)
    is_active = BooleanField(default=True)
    created_at = DateTimeField(auto_now_add=True)
    
    # Relations
    categories = reverse relation to Category
    products = reverse relation to Product
```

#### Category Model
```python
class Category(Model):
    name = CharField(max_length=100)
    slug = SlugField(unique=True)
    description = TextField()
    collection = ForeignKey(Collection)
    display_order = IntegerField(default=0)
    is_active = BooleanField(default=True)
    created_at = DateTimeField(auto_now_add=True)
    
    # Relations
    products = reverse relation to Product
```

#### Brand Model
```python
class Brand(Model):
    name = CharField(max_length=100)
    slug = SlugField(unique=True)
    description = TextField()
    logo_url = URLField()
    is_active = BooleanField(default=True)
    created_at = DateTimeField(auto_now_add=True)
    
    # Relations
    products = reverse relation to Product
```

#### Product Model
```python
class Product(Model):
    name = CharField(max_length=200)
    slug = SlugField(unique=True)
    description = TextField()
    dimensions = JSONField()  # {length, width, height, unit}
    colors = JSONField()  # [color1, color2, ...]
    materials = JSONField()  # [material1, material2, ...]
    
    # Pricing (hidden from frontend)
    mrp = DecimalField(max_digits=10, decimal_places=2)
    price = DecimalField(max_digits=10, decimal_places=2)
    
    # Relations
    collection = ForeignKey(Collection)
    category = ForeignKey(Category)
    brand = ForeignKey(Brand, null=True)
    
    # Images
    images = JSONField()  # [{url, alt, order}, ...]
    
    # Flags
    is_popular = BooleanField(default=False)
    is_hot_selling = BooleanField(default=False)
    is_active = BooleanField(default=True)
    
    # Metadata
    created_at = DateTimeField(auto_now_add=True)
    updated_at = DateTimeField(auto_now=True)
    
    # Relations
    offers = ManyToManyField(Offer)
```

#### Offer Model
```python
class Offer(Model):
    name = CharField(max_length=200)
    description = TextField()
    discount_percentage = DecimalField(max_digits=5, decimal_places=2)
    
    # Applicability
    apply_to = CharField(choices=['product', 'collection', 'category', 'brand'])
    
    # Relations (nullable based on apply_to)
    products = ManyToManyField(Product, blank=True)
    collections = ManyToManyField(Collection, blank=True)
    categories = ManyToManyField(Category, blank=True)
    brands = ManyToManyField(Brand, blank=True)
    
    # Validity
    start_date = DateTimeField()
    end_date = DateTimeField()
    is_active = BooleanField(default=True)
    
    created_at = DateTimeField(auto_now_add=True)
```

#### Order Model
```python
class Order(Model):
    order_number = CharField(unique=True)  # Auto-generated
    user = ForeignKey(User)
    
    # Delivery info
    delivery_address = TextField()
    phone_number = CharField()
    
    # Status
    stage = CharField(choices=[
        'order_received',
        'processing',
        'shipped',
        'delivered'
    ], default='order_received')
    
    # Assignment
    assigned_to = ForeignKey(Staff, null=True)
    
    # Totals (calculated)
    subtotal = DecimalField(max_digits=10, decimal_places=2)
    discount = DecimalField(max_digits=10, decimal_places=2, default=0)
    total = DecimalField(max_digits=10, decimal_places=2)
    
    # Timestamps
    created_at = DateTimeField(auto_now_add=True)
    updated_at = DateTimeField(auto_now=True)
    
    # Relations
    items = reverse relation to OrderItem
    tracking_history = reverse relation to OrderTracking
```

#### OrderItem Model
```python
class OrderItem(Model):
    order = ForeignKey(Order)
    product = ForeignKey(Product)
    product_snapshot = JSONField()  # Store product details at order time
    quantity = IntegerField(default=1)
    unit_price = DecimalField(max_digits=10, decimal_places=2)
    discount = DecimalField(max_digits=10, decimal_places=2, default=0)
    total = DecimalField(max_digits=10, decimal_places=2)
```

#### OrderTracking Model
```python
class OrderTracking(Model):
    order = ForeignKey(Order)
    stage = CharField(choices=[...])  # Same as Order.stage
    updated_by = ForeignKey(Staff)
    notes = TextField(blank=True)
    timestamp = DateTimeField(auto_now_add=True)
```

#### BlogPost Model
```python
class BlogPost(Model):
    title = CharField(max_length=200)
    slug = SlugField(unique=True)
    content = TextField()  # Rich text HTML
    excerpt = TextField()
    featured_image_url = URLField()
    author = ForeignKey(Staff)
    
    # SEO
    meta_title = CharField(max_length=60)
    meta_description = CharField(max_length=160)
    
    # Status
    status = CharField(choices=['draft', 'published'], default='draft')
    published_at = DateTimeField(null=True)
    
    created_at = DateTimeField(auto_now_add=True)
    updated_at = DateTimeField(auto_now=True)
```

### Database Relationships Diagram

```mermaid
erDiagram
    User ||--o{ Order : places
    Staff ||--o{ Order : manages
    Staff ||--o{ BlogPost : writes
    
    Collection ||--o{ Category : contains
    Collection ||--o{ Product : groups
    Category ||--o{ Product : categorizes
    Brand ||--o{ Product : manufactures
    
    Product }o--o{ Offer : has
    Collection }o--o{ Offer : has
    Category }o--o{ Offer : has
    Brand }o--o{ Offer : has
    
    Order ||--o{ OrderItem : contains
    Product ||--o{ OrderItem : ordered_as
    Order ||--o{ OrderTracking : tracks
```

## Error Handling

### Frontend Error Handling

**Network Errors**
- Display user-friendly error messages
- Retry mechanism for failed API calls (max 3 attempts)
- Offline detection with appropriate messaging
- Loading states for all async operations

**Validation Errors**
- Real-time form validation with inline error messages
- Server-side validation errors displayed near relevant fields
- Prevent form submission until all errors resolved

**Authentication Errors**
- Redirect to login on 401 responses
- Clear session and show "session expired" message
- Handle blocked user accounts gracefully

**404 Handling**
- Custom 404 page with navigation back to home
- Suggest similar products for missing product pages

### Backend Error Handling

**API Error Responses**
```python
# Standard error response format
{
    "error": {
        "code": "VALIDATION_ERROR",
        "message": "Invalid input data",
        "details": {
            "phone_number": ["This field is required"]
        }
    }
}
```

**Error Codes**
- `VALIDATION_ERROR`: Input validation failed
- `AUTHENTICATION_ERROR`: Invalid credentials or token
- `AUTHORIZATION_ERROR`: Insufficient permissions
- `NOT_FOUND`: Resource not found
- `CONFLICT`: Resource conflict (e.g., duplicate slug)
- `EXTERNAL_SERVICE_ERROR`: Third-party service failure
- `INTERNAL_ERROR`: Unexpected server error

**Logging Strategy**
- Log all errors with stack traces
- Log external API calls (WhatsApp, Cloudinary)
- Log authentication attempts
- Log order creation and status changes
- Use structured logging with context (user_id, order_id, etc.)

**Graceful Degradation**
- If WhatsApp API fails, log error and queue for retry
- If Cloudinary fails, allow URL input as fallback
- If email fails, log and notify admin through dashboard

## Testing Strategy

### Frontend Testing (Next.js)

**Unit Tests (Jest + React Testing Library)**
- Component rendering and props
- User interactions (clicks, form inputs)
- State management (Context providers)
- Utility functions (formatters, validators)

**Integration Tests**
- API client methods with mocked responses
- Form submission flows
- Cart operations
- Authentication flows

**E2E Tests (Playwright)**
- Critical user journeys:
  - Browse products → Add to cart → Checkout
  - OTP login flow
  - Order tracking
- Cross-browser testing (Chrome, Firefox, Safari)
- Mobile responsive testing

**Visual Regression Tests**
- Screenshot comparison for key pages
- Component library visual testing

### Admin Panel Testing (React + Vite)

**Unit Tests (Vitest + React Testing Library)**
- Component rendering
- Form validation
- Data table operations
- Role-based rendering

**Integration Tests**
- CRUD operations with mocked API
- Image upload flow
- Order stage updates

### Backend Testing (Django)

**Unit Tests (pytest-django)**
- Model methods and properties
- Serializer validation
- Business logic functions
- WhatsApp message formatting

**API Tests**
- Endpoint responses and status codes
- Authentication and authorization
- Query filtering and pagination
- Error handling

**Integration Tests**
- Order creation flow with WhatsApp trigger
- Offer application logic
- Image upload to Cloudinary
- Email sending

**Database Tests**
- Model relationships
- Query performance
- Data integrity constraints

### Testing Coverage Goals
- Backend: 80% code coverage
- Frontend: 70% code coverage
- Admin Panel: 60% code coverage
- E2E: All critical user paths

## Security Considerations

### Authentication & Authorization

**Customer Authentication**
- Firebase OTP verification
- JWT tokens with short expiration (1 hour)
- Refresh token mechanism
- Secure token storage (httpOnly cookies)

**Admin/Staff Authentication**
- Password hashing with bcrypt
- Session-based authentication
- Role-based access control (RBAC)
- Password complexity requirements

### API Security

**Request Validation**
- Input sanitization for all user inputs
- SQL injection prevention (ORM parameterized queries)
- XSS prevention (escape HTML in responses)
- CSRF protection for state-changing operations

**Rate Limiting**
- API endpoint rate limits (100 requests/minute per IP)
- OTP request limits (3 per phone number per hour)
- Login attempt limits (5 failed attempts = 15 min lockout)

**CORS Configuration**
- Whitelist specific origins (Vercel domains)
- Restrict allowed methods and headers

### Data Protection

**Sensitive Data**
- Never expose prices in customer-facing API responses
- Encrypt sensitive fields in database (if needed)
- Mask phone numbers in logs
- Secure admin credentials storage

**HTTPS Enforcement**
- All traffic over HTTPS
- HSTS headers
- Secure cookie flags

### Third-Party Security

**API Keys**
- Store in environment variables
- Never commit to version control
- Rotate keys periodically
- Use separate keys for dev/staging/production

**Cloudinary**
- Signed upload URLs
- Restrict upload file types and sizes
- Validate image dimensions

**WhatsApp API**
- Verify webhook signatures
- Rate limit message sending
- Handle API errors gracefully

## Performance Optimization

### Frontend Performance

**Next.js Optimizations**
- Static generation for blog posts and product pages
- Incremental static regeneration (ISR) for product catalog
- Image optimization with next/image
- Code splitting and lazy loading
- Prefetching for navigation links

**Asset Optimization**
- WebP images with fallbacks
- Responsive images with srcset
- Lazy load images below fold
- Minify CSS and JavaScript
- Tree shaking unused code

**Caching Strategy**
- Browser caching for static assets (1 year)
- CDN caching for images
- API response caching (5 minutes for product lists)
- Service worker for offline support (optional)

### Backend Performance

**Database Optimization**
- Indexes on frequently queried fields (slug, created_at)
- Select related/prefetch related for joins
- Database connection pooling
- Query result caching for expensive queries

**API Optimization**
- Pagination for list endpoints (20 items per page)
- Field filtering (only return needed fields)
- Compression (gzip) for responses
- Async tasks for WhatsApp sending (no blocking)

**Caching**
- Cache product catalog (5 minutes)
- Cache collections and categories (1 hour)
- Cache brand list (1 hour)
- Invalidate cache on updates

### Monitoring

**Performance Metrics**
- Page load time (target: < 3 seconds)
- Time to first byte (target: < 600ms)
- Largest contentful paint (target: < 2.5s)
- First input delay (target: < 100ms)
- Cumulative layout shift (target: < 0.1)

**Monitoring Tools**
- Vercel Analytics for frontend
- Django logging for backend
- Database query monitoring
- Error tracking (Sentry or similar)

## SEO Implementation

### Technical SEO

**Meta Tags**
```typescript
// Dynamic meta tags per page
<Head>
  <title>{product.name} | CAFCO Home</title>
  <meta name="description" content={product.description} />
  <meta property="og:title" content={product.name} />
  <meta property="og:description" content={product.description} />
  <meta property="og:image" content={product.images[0].url} />
  <meta property="og:type" content="product" />
  <link rel="canonical" href={`https://cafcohome.com/products/${product.slug}`} />
</Head>
```

**Structured Data**
```json
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Modern 3-Seater Sofa",
  "image": ["https://..."],
  "description": "...",
  "brand": {
    "@type": "Brand",
    "name": "CAFCO"
  },
  "offers": {
    "@type": "Offer",
    "availability": "https://schema.org/InStock",
    "priceSpecification": {
      "@type": "PriceSpecification",
      "priceCurrency": "INR",
      "price": "Contact for quote"
    }
  }
}
```

**Sitemap Generation**
- Auto-generate sitemap.xml on build
- Include all products, collections, categories, brands, blog posts
- Update frequency hints
- Priority values

**Robots.txt**
```
User-agent: *
Allow: /
Disallow: /admin
Disallow: /cart
Disallow: /checkout
Disallow: /orders

Sitemap: https://cafcohome.com/sitemap.xml
```

### Content SEO

**URL Structure**
- Clean, descriptive URLs
- Kebab-case slugs
- Hierarchical structure where appropriate
- No unnecessary parameters

**Content Strategy**
- Unique product descriptions (no duplicates)
- Alt text for all images
- Heading hierarchy (H1 → H2 → H3)
- Internal linking between related products
- Blog content targeting furniture keywords

**Page Speed**
- Optimize Core Web Vitals
- Minimize JavaScript execution time
- Reduce server response time
- Eliminate render-blocking resources

## Deployment Strategy

### Environment Configuration

**Development**
- Local PostgreSQL database
- Mock WhatsApp API responses
- Cloudinary test account
- Firebase test project

**Staging**
- Supabase PostgreSQL
- WhatsApp test number
- Cloudinary production account
- Firebase production project
- Deployed on Vercel (preview) + Render (staging)

**Production**
- Supabase PostgreSQL with backups
- WhatsApp production number
- Cloudinary production account
- Firebase production project
- Deployed on Vercel (production) + Render (production)

### CI/CD Pipeline

**Frontend (Next.js)**
1. Push to GitHub
2. Vercel auto-deploys preview for PRs
3. Run tests and linting
4. Merge to main → auto-deploy to production
5. Automatic cache invalidation

**Admin Panel (React + Vite)**
1. Push to GitHub
2. Build and test on CI
3. Deploy to Vercel or Netlify
4. Environment-specific builds

**Backend (Django)**
1. Push to GitHub
2. Run tests and linting on CI
3. Build Docker image
4. Deploy to Render/Railway
5. Run database migrations
6. Health check verification

### Database Migrations

**Strategy**
- Version-controlled migrations
- Test migrations on staging first
- Backup before production migrations
- Rollback plan for each migration

### Monitoring & Rollback

**Health Checks**
- API health endpoint: `/api/health`
- Database connectivity check
- External service checks (WhatsApp, Cloudinary)

**Rollback Procedure**
- Keep previous deployment version
- One-click rollback on Vercel/Render
- Database migration rollback scripts
- Notify team of rollback

## Future Enhancements

**Phase 2 Features**
- Wishlist functionality
- Product reviews and ratings
- Advanced search with Elasticsearch
- Multi-language support
- Currency selection

**Phase 3 Features**
- AR furniture preview
- 3D product models
- Live chat support
- Loyalty program
- Referral system

**Scalability Considerations**
- Redis caching layer when traffic increases
- CDN for API responses
- Database read replicas
- Microservices architecture for high-traffic modules
