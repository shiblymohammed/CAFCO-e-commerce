# Migration Plan: cafco-test → Production with Backend Integration

## Overview

**Current Situation:**
- `customer-portal/` - Prototype with NextAuth, basic UI, functional backend integration
- `cafco-test/` - Production-ready UI with modern design, animations, mobile-friendly, but using mock data
- `backend/` - Django REST API with complete authentication, products, orders, etc.

**Goal:** Integrate cafco-test's beautiful UI with the working backend API

---

## Key Differences Analysis

### 1. **Authentication**

| Aspect | customer-portal (Prototype) | cafco-test (Production UI) | Backend |
|--------|---------------------------|--------------------------|---------|
| Method | NextAuth (Email/Password + Google) | Phone-based modal (UI only, no logic) | Email/Password + Google OAuth |
| Implementation | Full NextAuth setup | AuthModal component (no backend connection) | Django REST with JWT tokens |
| User Flow | Separate pages (/auth/signin, /auth/register) | Modal popup | API endpoints ready |

**Decision:** Replace cafco-test's phone-based AuthModal with email/password + Google OAuth using NextAuth

### 2. **Data Structure**

| Aspect | cafco-test | Backend API |
|--------|-----------|-------------|
| Products | Static TypeScript data with mock images | PostgreSQL database with real data |
| Categories | Hardcoded in data/categories.ts | Dynamic from /api/v1/products/categories/ |
| Collections | Hardcoded in data/collections.ts | Dynamic from /api/v1/products/collections/ |
| Cart | Local state only | Not implemented yet (needs cart API) |
| Wishlist | Local state only | Not implemented yet (needs wishlist API) |

**Decision:** Create API integration layer to fetch real data from backend

### 3. **Tech Stack**

| Feature | cafco-test | Needs |
|---------|-----------|-------|
| Framework | Next.js 16 (App Router) | ✅ Keep |
| Styling | Tailwind CSS | ✅ Keep |
| Animations | Framer Motion, Lenis | ✅ Keep |
| Icons | Lucide React | ✅ Keep |
| Auth | None | ➕ Add NextAuth |
| API Client | None | ➕ Add Axios/Fetch wrapper |
| State Management | Local useState | ➕ Add Context API or Zustand |

---

## Migration Steps

### Phase 1: Setup & Configuration (30 mins)

1. **Install Dependencies**
   ```bash
   cd cafco-test
   npm install next-auth axios
   ```

2. **Create Environment File**
   ```env
   # .env.local
   NEXT_PUBLIC_API_URL=http://localhost:8000/api
   NEXTAUTH_SECRET=<generate with: openssl rand -base64 32>
   NEXTAUTH_URL=http://localhost:3000
   
   # Optional: Google OAuth
   GOOGLE_CLIENT_ID=your_client_id
   GOOGLE_CLIENT_SECRET=your_client_secret
   ```

3. **Copy NextAuth Configuration**
   - Copy `customer-portal/auth.ts` → `cafco-test/auth.ts`
   - Copy `customer-portal/middleware.ts` → `cafco-test/middleware.ts`

### Phase 2: API Integration Layer (1 hour)

1. **Create API Client**
   ```typescript
   // cafco-test/src/lib/api/client.ts
   - Axios instance with base URL
   - Request/response interceptors
   - Token management
   - Error handling
   ```

2. **Create API Services**
   ```typescript
   // cafco-test/src/lib/api/
   - auth.ts (login, register, google)
   - products.ts (list, detail, search)
   - categories.ts (list, detail)
   - collections.ts (list, detail)
   - orders.ts (create, list, detail)
   - users.ts (profile, update)
   ```

3. **Update Type Definitions**
   ```typescript
   // cafco-test/src/types/
   - Update Product interface to match backend
   - Add User, Order, Category, Collection types
   ```

### Phase 3: Authentication Integration (1.5 hours)

1. **Replace AuthModal Component**
   - Keep the beautiful modal design
   - Replace phone input with email/password fields
   - Add Google OAuth button
   - Connect to NextAuth signIn/signOut

2. **Add Auth Context/Provider**
   ```typescript
   // cafco-test/src/contexts/AuthContext.tsx
   - Wrap app with SessionProvider
   - Provide user state
   - Handle login/logout
   ```

3. **Update Navbar**
   - Show user name when logged in
   - Add dropdown menu (Profile, Orders, Logout)
   - Keep the beautiful design

4. **Create Auth Pages** (fallback for direct access)
   ```
   cafco-test/app/auth/signin/page.tsx
   cafco-test/app/auth/register/page.tsx
   ```

### Phase 4: Data Integration (2 hours)

1. **Replace Mock Data with API Calls**
   
   **Homepage:**
   - Fetch featured products
   - Fetch categories
   - Fetch collections
   - Fetch offers/promotions

   **Product Pages:**
   - Fetch products by category
   - Fetch products by collection
   - Fetch product details
   - Add to cart functionality

   **Category/Collection Pages:**
   - Dynamic routing
   - Fetch from API
   - Pagination support

2. **Add Loading States**
   - Skeleton loaders
   - Suspense boundaries
   - Error boundaries

3. **Add Error Handling**
   - API error messages
   - Retry logic
   - Fallback UI

### Phase 5: Cart & Wishlist (1.5 hours)

**Option A: Local Storage (Quick)**
- Keep current implementation
- Store cart/wishlist in localStorage
- Sync on login (future enhancement)

**Option B: Backend Integration (Better)**
- Create cart/wishlist API endpoints in Django
- Store in database
- Sync across devices

**Recommendation:** Start with Option A, migrate to Option B later

### Phase 6: Checkout & Orders (2 hours)

1. **Checkout Flow**
   - Require authentication
   - Collect shipping address
   - Payment integration (Stripe/Razorpay)
   - Create order via API

2. **Order Management**
   - Order history page
   - Order detail/tracking page
   - Order status updates

### Phase 7: Testing & Polish (1 hour)

1. **Test All Flows**
   - Registration → Login → Browse → Add to Cart → Checkout
   - Google OAuth flow
   - Mobile responsiveness
   - Error scenarios

2. **Performance Optimization**
   - Image optimization
   - API caching
   - Code splitting

---

## File Structure After Migration

```
cafco-test/
├── app/
│   ├── auth/
│   │   ├── signin/page.tsx
│   │   └── register/page.tsx
│   ├── checkout/page.tsx
│   ├── orders/
│   │   ├── page.tsx
│   │   └── [id]/page.tsx
│   └── ... (existing pages)
├── src/
│   ├── components/
│   │   ├── auth/
│   │   │   └── AuthModal.tsx (updated)
│   │   └── ... (existing)
│   ├── contexts/
│   │   └── AuthContext.tsx (new)
│   ├── lib/
│   │   ├── api/
│   │   │   ├── client.ts (new)
│   │   │   ├── auth.ts (new)
│   │   │   ├── products.ts (new)
│   │   │   └── ... (new)
│   │   └── utils.ts (existing)
│   ├── types/
│   │   ├── api.ts (new)
│   │   └── ... (updated)
│   └── data/ (keep for fallback/demo)
├── auth.ts (new)
├── middleware.ts (new)
└── .env.local (new)
```

---

## Backend Requirements

### Existing Endpoints (Ready)
✅ POST /api/v1/auth/register/
✅ POST /api/v1/auth/login/
✅ POST /api/v1/auth/google/
✅ GET /api/v1/products/
✅ GET /api/v1/products/{id}/
✅ GET /api/v1/products/categories/
✅ GET /api/v1/products/collections/
✅ GET /api/v1/orders/
✅ POST /api/v1/orders/

### Missing Endpoints (Need to Create)
❌ Cart Management
❌ Wishlist Management
❌ Product Search/Filter
❌ User Profile Update

---

## Timeline Estimate

| Phase | Time | Priority |
|-------|------|----------|
| Phase 1: Setup | 30 mins | High |
| Phase 2: API Layer | 1 hour | High |
| Phase 3: Auth | 1.5 hours | High |
| Phase 4: Data | 2 hours | High |
| Phase 5: Cart/Wishlist | 1.5 hours | Medium |
| Phase 6: Checkout | 2 hours | Medium |
| Phase 7: Testing | 1 hour | High |
| **Total** | **9.5 hours** | |

---

## Next Steps

**Immediate Actions:**
1. Backup cafco-test folder
2. Install dependencies (NextAuth, Axios)
3. Create .env.local with API URL
4. Start with Phase 1

**Questions to Answer:**
1. Do you want Google OAuth enabled from the start?
2. Should cart/wishlist be local or backend-integrated?
3. Which payment gateway (Stripe, Razorpay, PayPal)?
4. Do you need admin features in customer portal?

---

## Risk Mitigation

1. **Keep customer-portal as reference** - Don't delete until migration complete
2. **Use feature flags** - Toggle between mock data and API
3. **Incremental migration** - One page at a time
4. **Version control** - Commit after each phase
5. **Testing environment** - Test on localhost before production

---

Ready to proceed? I can start with Phase 1 right now!
