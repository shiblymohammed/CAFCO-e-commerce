# Admin Panel - Setup and Usage

## Overview

The CAFCO Admin Panel is a React + Vite application for managing the furniture eCommerce platform. It provides interfaces for managing products, orders, users, and content.

## Features Implemented

### Task 13: Layout and Authentication

#### 13.1 Admin Layout Components
- **AdminLayout**: Main layout wrapper with sidebar and header
- **Sidebar**: Navigation menu with role-based filtering
  - Responsive design with mobile drawer
  - Active route highlighting
  - Admin-only menu items hidden for staff users
- **Header**: Top navigation bar
  - User menu with name and role badge
  - Logout functionality
  - Mobile hamburger menu

#### 13.2 Admin Authentication
- **Login Page**: Username/password authentication
- **Redux Store**: Centralized state management with Redux Toolkit
  - Auth slice with login/logout actions
  - Persistent authentication (localStorage)
  - Automatic token management
- **API Client**: Axios instance with interceptors
  - Automatic token injection
  - 401 redirect to login
  - Error handling

#### 13.3 Routing and Navigation
- **Protected Routes**: Authentication and role-based access control
- **Route Structure**:
  - `/login` - Login page (public)
  - `/dashboard` - Dashboard overview
  - `/collections` - Collections management (admin only)
  - `/categories` - Categories management (admin only)
  - `/brands` - Brands management (admin only)
  - `/products` - Products management (admin only)
  - `/offers` - Offers management (admin only)
  - `/orders` - Orders management (staff & admin)
  - `/users` - Users management (admin only)
  - `/staff` - Staff management (admin only)
  - `/blog` - Blog management (admin only)

## Technology Stack

- **React 19** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **React Router DOM** - Client-side routing
- **Redux Toolkit** - State management
- **Axios** - HTTP client

## Setup Instructions

### 1. Install Dependencies

```bash
cd admin-panel
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` and update the API URL:

```bash
cp .env.example .env
```

Edit `.env`:
```
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

### 3. Run Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### 4. Build for Production

```bash
npm run build
```

The production build will be in the `dist` directory.

## Project Structure

```
admin-panel/
├── src/
│   ├── components/
│   │   ├── layout/
│   │   │   ├── AdminLayout.tsx    # Main layout wrapper
│   │   │   ├── Header.tsx         # Top navigation
│   │   │   └── Sidebar.tsx        # Side navigation
│   │   └── ProtectedRoute.tsx     # Route protection HOC
│   ├── pages/
│   │   ├── Login.tsx              # Login page
│   │   ├── Dashboard.tsx          # Dashboard page
│   │   └── [other pages]          # Placeholder pages
│   ├── store/
│   │   ├── index.ts               # Redux store config
│   │   └── slices/
│   │       └── authSlice.ts       # Auth state management
│   ├── utils/
│   │   └── api.ts                 # Axios client
│   ├── App.tsx                    # Main app component
│   └── main.tsx                   # Entry point
├── .env                           # Environment variables
└── package.json
```

## Authentication Flow

1. User enters username and password on login page
2. Credentials sent to `/api/v1/auth/admin-login/`
3. Backend returns user object and token
4. Token stored in localStorage
5. Token automatically added to all API requests
6. On 401 response, user redirected to login

## Role-Based Access Control

- **Admin**: Full access to all features
- **Staff**: Limited access (orders only)

The sidebar automatically hides admin-only menu items for staff users. Protected routes show an "Access Denied" message if a staff user tries to access admin-only pages.

## API Integration

The API client (`src/utils/api.ts`) is configured with:
- Base URL from environment variable
- Request interceptor to add auth token
- Response interceptor for error handling
- Automatic 401 redirect

Example usage:
```typescript
import apiClient from '../utils/api';

const response = await apiClient.get('/products/');
```

## Next Steps

The following tasks will implement the actual functionality for each page:
- Task 14: Product catalog management
- Task 15: Offer management
- Task 16: Order management
- Task 17: User and staff management
- Task 18: Blog management
- Task 19: Dashboard analytics

## Notes

- All placeholder pages show "This page will be implemented in a future task"
- The dashboard shows placeholder metrics
- Mobile responsive design is implemented throughout
- TypeScript strict mode is enabled for type safety
