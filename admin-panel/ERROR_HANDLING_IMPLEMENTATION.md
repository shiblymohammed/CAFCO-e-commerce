# Admin Panel Error Handling Implementation

This document describes the error handling features implemented in the admin panel (React + Vite).

## Overview

Comprehensive error handling has been implemented to provide:
- Global error boundaries for React errors
- Enhanced API client with retry logic
- User-friendly error messages
- Loading states for async operations
- Network error detection

## Components

### 1. Error Boundary (`src/components/ErrorBoundary.tsx`)

Global error boundary that catches React errors and displays a user-friendly fallback UI.

**Features:**
- Catches all React component errors
- Displays user-friendly error page with inline styles
- Provides "Refresh" and "Go to Dashboard" actions
- Shows error details in development mode
- Logs errors to console

**Usage:**
```tsx
import { ErrorBoundary } from './components/ErrorBoundary';

<ErrorBoundary>
  <App />
</ErrorBoundary>
```

### 2. Loading Components (`src/components/LoadingSpinner.tsx`)

Reusable loading indicators for async operations.

**Components:**
- `LoadingSpinner`: Configurable spinner (sm, md, lg sizes)
- `LoadingPage`: Full-page loading state
- `ButtonSpinner`: Inline spinner for buttons

**Usage:**
```tsx
import { LoadingSpinner, LoadingPage, ButtonSpinner } from './components/LoadingSpinner';

// In a component
{isLoading && <LoadingSpinner size="md" text="Loading..." />}

// Full page
<LoadingPage text="Loading dashboard..." />

// In a button
<button disabled={isLoading}>
  {isLoading ? <ButtonSpinner /> : 'Save'}
</button>
```

### 3. Error Messages (`src/components/ErrorMessage.tsx`)

User-friendly error message components.

**Components:**
- `ErrorMessage`: Configurable error/warning/info/success message
- `FieldError`: Form field error display

**Usage:**
```tsx
import { ErrorMessage, FieldError } from './components/ErrorMessage';

// General error
<ErrorMessage 
  message="Failed to save product" 
  type="error"
  onDismiss={() => setError(null)}
/>

// Success message
<ErrorMessage 
  message="Product saved successfully" 
  type="success"
/>

// Form field error
<FieldError error={errors.name} />
```

### 4. Enhanced API Client (`src/utils/api.ts`)

Enhanced axios client with comprehensive error handling.

**Features:**
- Automatic retry logic (max 3 retries)
- Exponential backoff
- Request/response interceptors
- Standardized error handling
- 401 redirect to login
- Network error detection

**Error Class:**
```typescript
class ApiError extends Error {
  statusCode: number;
  code: string;
  message: string;
  details?: Record<string, string[]>;
}
```

**Helper Functions:**
```typescript
// Get user-friendly error message
const message = getErrorMessage(error);

// Check if network error
if (isNetworkError(error)) {
  // Handle network error
}
```

**Usage:**
```typescript
import apiClient, { getErrorMessage, isNetworkError } from './utils/api';

try {
  const response = await apiClient.get('/products');
  setProducts(response.data);
} catch (error) {
  const message = getErrorMessage(error);
  setError(message);
  
  if (isNetworkError(error)) {
    // Show network error UI
  }
}
```

## Error Handling Patterns

### 1. Form Submission

```typescript
const [loading, setLoading] = useState(false);
const [error, setError] = useState<string | null>(null);
const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

const handleSubmit = async (data: FormData) => {
  setLoading(true);
  setError(null);
  setFieldErrors({});
  
  try {
    await apiClient.post('/products', data);
    // Success handling
  } catch (err) {
    const error = err as ApiError;
    
    if (error.code === 'VALIDATION_ERROR' && error.details) {
      // Handle field-specific errors
      setFieldErrors(error.details);
    } else {
      // Handle general error
      setError(getErrorMessage(error));
    }
  } finally {
    setLoading(false);
  }
};
```

### 2. Data Fetching

```typescript
const [data, setData] = useState(null);
const [loading, setLoading] = useState(true);
const [error, setError] = useState<string | null>(null);

useEffect(() => {
  const fetchData = async () => {
    try {
      const response = await apiClient.get('/products');
      setData(response.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };
  
  fetchData();
}, []);

if (loading) return <LoadingSpinner />;
if (error) return <ErrorMessage message={error} type="error" />;
```

### 3. Delete Operations

```typescript
const handleDelete = async (id: string) => {
  if (!confirm('Are you sure you want to delete this item?')) {
    return;
  }
  
  try {
    await apiClient.delete(`/products/${id}`);
    // Success - refresh list
    fetchProducts();
  } catch (err) {
    alert(getErrorMessage(err));
  }
};
```

## Integration

### App Component

The ErrorBoundary is integrated at the root level:

```tsx
// src/App.tsx
<ErrorBoundary>
  <Provider store={store}>
    <BrowserRouter>
      <Routes>
        {/* ... routes ... */}
      </Routes>
    </BrowserRouter>
  </Provider>
</ErrorBoundary>
```

## Error Types

### 1. Network Errors
- Automatic retry with exponential backoff
- User-friendly error messages
- Offline detection

### 2. Validation Errors
- Field-specific error messages
- Displayed near form fields
- Prevents form submission

### 3. Authentication Errors (401)
- Automatic redirect to login
- Token cleanup
- Session expiry handling

### 4. Authorization Errors (403)
- Clear error message
- Redirect to appropriate page

### 5. Not Found Errors (404)
- Resource not found message
- Navigation back to list

### 6. Server Errors (500)
- User-friendly error message
- Retry option
- Error logging

## Best Practices

1. **Always show loading states** during async operations
2. **Provide clear error messages** - avoid technical jargon
3. **Handle validation errors** at field level
4. **Confirm destructive actions** (delete, etc.)
5. **Show success feedback** after successful operations
6. **Log errors appropriately** for debugging
7. **Test error scenarios** thoroughly

## Retry Configuration

The API client automatically retries failed requests:

```typescript
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second
const RETRYABLE_STATUS_CODES = [408, 429, 500, 502, 503, 504];
```

Retries use exponential backoff:
- 1st retry: 1 second delay
- 2nd retry: 2 seconds delay
- 3rd retry: 4 seconds delay

## Testing Error Handling

### Manual Testing

1. **Network Errors:**
   - Disable network in DevTools
   - Try loading data/submitting forms
   - Verify retry functionality

2. **Validation Errors:**
   - Submit forms with invalid data
   - Check field-specific error messages

3. **Authentication:**
   - Remove token from localStorage
   - Try accessing protected routes
   - Verify redirect to login

4. **Server Errors:**
   - Mock 500 errors
   - Verify error messages
   - Test retry logic

### Automated Testing

```typescript
// Example test
describe('Error Handling', () => {
  it('displays error message on API failure', async () => {
    // Mock API failure
    jest.spyOn(apiClient, 'get').mockRejectedValue(
      new ApiError(500, 'INTERNAL_ERROR', 'Server error')
    );
    
    render(<ProductList />);
    
    await waitFor(() => {
      expect(screen.getByText('Server error')).toBeInTheDocument();
    });
  });
});
```

## Common Error Scenarios

### 1. Product Creation Fails
```typescript
try {
  await apiClient.post('/products', productData);
  navigate('/products');
} catch (error) {
  if (error.code === 'VALIDATION_ERROR') {
    setFieldErrors(error.details);
  } else {
    setError('Failed to create product. Please try again.');
  }
}
```

### 2. Image Upload Fails
```typescript
try {
  const imageUrl = await uploadToCloudinary(file);
  setFormData({ ...formData, image_url: imageUrl });
} catch (error) {
  setError('Failed to upload image. Please try again.');
}
```

### 3. Order Update Fails
```typescript
try {
  await apiClient.patch(`/orders/${orderId}/stage`, { stage: newStage });
  fetchOrder(); // Refresh
} catch (error) {
  alert('Failed to update order status. Please try again.');
}
```

## Future Enhancements

- Error tracking service integration (Sentry)
- Toast notifications for errors/success
- Undo functionality for destructive actions
- Bulk operation error handling
- Error analytics
- Accessibility improvements
- Internationalization of error messages
