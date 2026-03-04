# Lib Folder Migration Plan

## Current State

### customer-portal/lib (Prototype - Has Backend Integration)
```
lib/
├── api/
│   ├── client.ts          ✅ Full API client with interceptors, retry logic
│   └── index.ts           ✅ Exports
├── auth/
│   ├── index.ts           ✅ Auth utilities
│   └── tokens.ts          ✅ Token management
├── cloudinary/
│   ├── config.ts          ✅ Cloudinary setup
│   ├── index.ts           ✅ Exports
│   └── transformations.ts ✅ Image transformations
├── hooks/
│   └── useAsync.ts        ✅ Async state management hook
├── types/
│   └── index.ts           ✅ Complete TypeScript types for API
└── utils/
    ├── index.ts           ✅ Utility exports
    ├── lazyLoad.ts        ✅ Lazy loading utilities
    ├── network.ts         ✅ Network utilities
    ├── performance.ts     ✅ Performance monitoring
    └── prefetch.ts        ✅ Prefetching utilities
```

### cafco-test/src/lib (Production UI - Minimal)
```
lib/
└── utils.ts               ✅ Just cn() utility for Tailwind
```

---

## Migration Strategy

### ✅ KEEP from cafco-test
- `utils.ts` - The `cn()` utility is essential for Tailwind class merging

### ➕ COPY from customer-portal
All of these are production-ready and will work perfectly:

1. **api/** - Complete API client
   - Already configured for your backend
   - Has interceptors for auth tokens
   - Retry logic built-in
   - Error handling
   - All endpoint methods ready

2. **types/** - TypeScript definitions
   - Matches your backend models
   - Product, Order, Category, Collection, etc.
   - Will prevent type errors

3. **hooks/** - React hooks
   - `useAsync` for API calls with loading/error states

4. **utils/** (merge with existing)
   - Keep cafco-test's `cn()` utility
   - Add network, performance, prefetch utilities

### ⚠️ OPTIONAL (Decide Later)
- **auth/** - Token management (NextAuth handles this differently)
- **cloudinary/** - Only if you're using Cloudinary for images

---

## Step-by-Step Migration

### Step 1: Copy API Client (PRIORITY 1)
```bash
# Copy the entire api folder
cp -r customer-portal/lib/api cafco-test/src/lib/

# Result:
cafco-test/src/lib/
├── api/
│   ├── client.ts
│   └── index.ts
└── utils.ts
```

**What you get:**
- `ApiClient.getProducts()` - Fetch products from backend
- `ApiClient.getCollections()` - Fetch collections
- `ApiClient.getCategories()` - Fetch categories
- `ApiClient.createOrder()` - Create orders
- `ApiClient.getBlogPosts()` - Fetch blog posts
- And more...

### Step 2: Copy Types (PRIORITY 1)
```bash
cp -r customer-portal/lib/types cafco-test/src/lib/

# Result:
cafco-test/src/lib/
├── api/
├── types/
│   └── index.ts
└── utils.ts
```

**What you get:**
- `Product` interface matching backend
- `Order`, `Category`, `Collection` types
- `ProductFilters` for search/filter
- All properly typed for TypeScript

### Step 3: Copy Hooks (PRIORITY 2)
```bash
cp -r customer-portal/lib/hooks cafco-test/src/lib/

# Result:
cafco-test/src/lib/
├── api/
├── hooks/
│   └── useAsync.ts
├── types/
└── utils.ts
```

**What you get:**
```typescript
// Easy API calls with loading/error states
const { data, loading, error } = useAsync(() => 
  ApiClient.getProducts()
);
```

### Step 4: Merge Utils (PRIORITY 2)
```bash
# Copy individual utility files
cp customer-portal/lib/utils/network.ts cafco-test/src/lib/utils/
cp customer-portal/lib/utils/performance.ts cafco-test/src/lib/utils/
cp customer-portal/lib/utils/prefetch.ts cafco-test/src/lib/utils/
cp customer-portal/lib/utils/lazyLoad.ts cafco-test/src/lib/utils/

# Update index.ts to export everything
```

**Result:**
```
cafco-test/src/lib/
├── api/
├── hooks/
├── types/
└── utils/
    ├── index.ts (update to export all)
    ├── network.ts
    ├── performance.ts
    ├── prefetch.ts
    └── lazyLoad.ts
```

### Step 5: Update cafco-test utils.ts
Rename `utils.ts` to `utils/cn.ts` and create new `utils/index.ts`:

```typescript
// cafco-test/src/lib/utils/index.ts
export { cn } from './cn';
export * from './network';
export * from './performance';
export * from './prefetch';
export * from './lazyLoad';
```

---

## Final Structure

```
cafco-test/src/lib/
├── api/
│   ├── client.ts          # API client with all endpoints
│   └── index.ts           # Exports
├── hooks/
│   └── useAsync.ts        # Async state management
├── types/
│   └── index.ts           # TypeScript types for API
└── utils/
    ├── index.ts           # All utility exports
    ├── cn.ts              # Tailwind class merger (from cafco-test)
    ├── network.ts         # Network utilities
    ├── performance.ts     # Performance monitoring
    ├── prefetch.ts        # Prefetching
    └── lazyLoad.ts        # Lazy loading
```

---

## Usage Examples After Migration

### 1. Fetch Products in Homepage
```typescript
// cafco-test/app/page.tsx
import { ApiClient } from '@/src/lib/api';
import { Product } from '@/src/lib/types';

export default async function HomePage() {
  const products = await ApiClient.getProducts({ 
    is_popular: true 
  });
  
  return <Popular products={products} />;
}
```

### 2. Use in Client Component with Hook
```typescript
// cafco-test/src/components/homepage/BestSellers.tsx
'use client';

import { useAsync } from '@/src/lib/hooks/useAsync';
import { ApiClient } from '@/src/lib/api';

export default function BestSellers() {
  const { data: products, loading, error } = useAsync(() =>
    ApiClient.getProducts({ is_hot_selling: true })
  );

  if (loading) return <Skeleton />;
  if (error) return <Error />;
  
  return <ProductGrid products={products} />;
}
```

### 3. Type-Safe Product Component
```typescript
// cafco-test/src/components/ProductCard.tsx
import { Product } from '@/src/lib/types';

interface ProductCardProps {
  product: Product; // Fully typed!
}

export default function ProductCard({ product }: ProductCardProps) {
  return (
    <div>
      <h3>{product.name}</h3>
      <p>{product.collection_name}</p>
      {/* TypeScript will autocomplete all fields */}
    </div>
  );
}
```

---

## Benefits

### ✅ Immediate Benefits
1. **Type Safety** - No more guessing API response structure
2. **Error Handling** - Built-in retry logic and error messages
3. **Auth Integration** - Automatic token injection from NextAuth
4. **Code Reuse** - Don't reinvent the wheel
5. **Production Ready** - Already tested in prototype

### ✅ Developer Experience
1. **Autocomplete** - TypeScript knows all API methods
2. **Consistent** - Same patterns across all API calls
3. **Maintainable** - Centralized API logic
4. **Debuggable** - Clear error messages

---

## Quick Start Commands

```bash
# Navigate to project
cd cafco-test

# Create lib structure
mkdir -p src/lib/{api,hooks,types,utils}

# Copy from prototype
cp -r ../customer-portal/lib/api/* src/lib/api/
cp -r ../customer-portal/lib/types/* src/lib/types/
cp -r ../customer-portal/lib/hooks/* src/lib/hooks/
cp ../customer-portal/lib/utils/network.ts src/lib/utils/
cp ../customer-portal/lib/utils/performance.ts src/lib/utils/
cp ../customer-portal/lib/utils/prefetch.ts src/lib/utils/
cp ../customer-portal/lib/utils/lazyLoad.ts src/lib/utils/

# Rename existing utils
mv src/lib/utils.ts src/lib/utils/cn.ts

# Create utils index
cat > src/lib/utils/index.ts << 'EOF'
export { cn } from './cn';
export * from './network';
export * from './performance';
export * from './prefetch';
export * from './lazyLoad';
EOF

echo "✅ Lib folder migration complete!"
```

---

## What About Cloudinary?

**If you're using Cloudinary for images:**
```bash
cp -r ../customer-portal/lib/cloudinary src/lib/
```

**If you're NOT using Cloudinary:**
- Skip it
- The API client will work fine without it
- You can add it later if needed

---

## Next Steps After Lib Migration

1. ✅ Lib folder copied
2. ➡️ Install NextAuth: `npm install next-auth`
3. ➡️ Copy auth.ts and middleware.ts
4. ➡️ Update AuthModal to use ApiClient
5. ➡️ Replace mock data with API calls

---

Ready to execute? I can run these commands now!
