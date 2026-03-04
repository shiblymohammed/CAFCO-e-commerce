# CAFCO Home E-commerce Platform

A full-stack e-commerce platform for CAFCO Home with customer portal, admin panel, and backend API.

## Project Structure

```
.
├── customer-portal/    # Next.js customer-facing application
├── admin-panel/        # React + Vite admin dashboard
├── backend/            # Django REST Framework API
└── README.md
```

## Tech Stack

### Customer Portal
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4

### Admin Panel
- React 19
- Vite 7
- TypeScript
- ESLint

### Backend API
- Django 5.0
- Django REST Framework 3.14
- PostgreSQL (via psycopg 3.2)
- Python 3.13

## Prerequisites

- Node.js 18+ and npm/yarn
- Python 3.13+
- PostgreSQL 12+

## Setup Instructions

### 1. Database Setup

Create a PostgreSQL database:

```bash
createdb cafcohome_db
```

Or using psql:

```sql
CREATE DATABASE cafcohome_db;
```

### 2. Backend Setup

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your database credentials
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

The API will be available at `http://localhost:8000`

### 3. Customer Portal Setup

```bash
cd customer-portal
npm install
cp .env.example .env.local
# Edit .env.local if needed
npm run dev
```

The customer portal will be available at `http://localhost:3000`

### 4. Admin Panel Setup

```bash
cd admin-panel
npm install
cp .env.example .env
# Edit .env if needed
npm run dev
```

The admin panel will be available at `http://localhost:5173`

## Environment Variables

### Backend (.env)
- `SECRET_KEY`: Django secret key
- `DEBUG`: Debug mode (True/False)
- `DB_NAME`: Database name
- `DB_USER`: Database user
- `DB_PASSWORD`: Database password
- `DB_HOST`: Database host
- `DB_PORT`: Database port
- `CORS_ALLOWED_ORIGINS`: Comma-separated list of allowed origins

### Customer Portal (.env.local)
- `NEXT_PUBLIC_API_URL`: Backend API URL

### Admin Panel (.env)
- `VITE_API_URL`: Backend API URL

## Development

- Backend API: `http://localhost:8000`
- Customer Portal: `http://localhost:3000`
- Admin Panel: `http://localhost:5173`

## Git Repository

The project is initialized with Git. To make your first commit:

```bash
git add .
git commit -m "Initial project setup"
```
