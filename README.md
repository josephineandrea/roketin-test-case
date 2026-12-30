# MiniShop — Product Catalog & Cart

MiniShop is a minimalist e-commerce web application built for a Fullstack Engineer case study. It provides a responsive product catalog with server-side search and category filtering, shopping cart with live stock validation, checkout with shipping address and order confirmation summary, customer order history, and a role-protected admin dashboard to manage categories, products, and orders.

## Tech Stack

- **Frontend:** React (Vite), Tailwind CSS v4, Axios, React Router DOM
  - *Reason:* Fast development server, utility-first styling for responsive layouts, and clean component reusability.
- **Backend:** Laravel 12 REST API, Laravel Sanctum
  - *Reason:* Mature MVC structure, built-in validation, database migrations/seeders, middleware-based RBAC, and straightforward token-based authentication.
- **Database:** SQLite / MySQL (configurable via `.env`)

## Features

- **Customer:**
  - Browse product catalog, server-side search by name, filter by category, view product details in a modal.
  - Self-registration (`/register`) and login (`/login`).
  - Shopping cart persisted in `localStorage` with live stock sync, per-item subtotal, and quantity limits.
  - Checkout form with recipient name, phone number, and shipping address, followed by an **Order Placed Successfully** confirmation summary.
  - Order history scoped to the authenticated customer's own orders, including shipping info and itemized details.
- **Admin (Role-Protected):**
  - **Dashboard:** Revenue, total orders, product/category counts, recent orders, and low-stock alerts.
  - **Categories (CRUD):** Displays product count per category and prevents deleting categories with existing products.
  - **Products (CRUD):** Search, category filter, live image URL preview, pagination, and safe delete protection for ordered products.
  - **Orders:** Search, detailed shipping/customer view, and itemized breakdown.
- **Security:**
  - Token-based authentication using Laravel Sanctum.
  - Admin-only API routes protected by `auth:sanctum` + `admin` middleware.
  - Frontend route guard (`AdminRoute`) preventing unauthenticated or customer users from accessing `/admin/*`.

## Getting Started (Local Setup)

### 1. Backend (Laravel)

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Configure your database in `.env` (default is SQLite), then run migrations and seeders (includes dummy categories, 20 products, and demo accounts):

```bash
php artisan migrate --seed
php artisan serve
```

Backend will run at `http://127.0.0.1:8000`.

### 2. Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

Make sure the `baseURL` in `src/services/api.js` points to `http://127.0.0.1:8000/api`. Frontend will run at `http://localhost:5173`.

## Demo Accounts (Seeded)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@gmail.com` | `password` |
| **Customer** | `vale@gmail.com` | `password` |

## API Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/login` | Public | Authenticate user and return Sanctum token |
| `POST` | `/api/register` | Public | Register a new customer account |
| `POST` | `/api/logout` | Sanctum | Revoke current access token |
| `GET` | `/api/user` | Sanctum | Get current authenticated user |
| `GET` | `/api/categories` | Public | List all categories (with `products_count`) |
| `GET` | `/api/categories/{id}` | Public | Get single category (with `products_count`) |
| `POST` | `/api/categories` | Admin | Create a new category |
| `PUT/PATCH` | `/api/categories/{id}` | Admin | Update a category |
| `DELETE` | `/api/categories/{id}` | Admin | Delete a category (blocked if it has products) |
| `GET` | `/api/products` | Public | List products with category & `order_details_count` (supports `?search=` & `?category_id=`) |
| `GET` | `/api/products/{id}` | Public | Get single product with category & `order_details_count` |
| `POST` | `/api/products` | Admin | Create a new product |
| `PUT/PATCH` | `/api/products/{id}` | Admin | Update a product |
| `DELETE` | `/api/products/{id}` | Admin | Delete a product (blocked if referenced in orders) |
| `GET` | `/api/orders` | Sanctum | List orders (admin sees all; customer sees own; supports `?search=`) |
| `GET` | `/api/orders/{id}` | Sanctum | Get single order (owner or admin only) |
| `POST` | `/api/orders` | Sanctum | Place a new order and decrease product stock |
| `GET` | `/api/admin/summary` | Admin | Dashboard stats, recent orders, and low-stock products |

### Example Request / Response

**`POST /api/orders`** (Auth: `Bearer <token>`)

Request:
```json
{
  "customer_name": "Vale",
  "customer_phone": "081234567890",
  "shipping_address": "Jl. Kopo Mas Regency Blok A-3, Bandung",
  "items": [
    { "product_id": 1, "quantity": 2 }
  ]
}
```

Response (`201 Created`):
```json
{
  "message": "Order successfully created",
  "data": {
    "id": 1,
    "customer_name": "Vale",
    "customer_phone": "081234567890",
    "shipping_address": "Jl. Kopo Mas Regency Blok A-3, Bandung",
    "total": 900000,
    "status": "completed",
    "order_details": [
      {
        "id": 1,
        "product_id": 1,
        "quantity": 2,
        "price": 450000,
        "subtotal": 900000,
        "product": { "id": 1, "name": "Mechanical Keyboard Wireless" }
      }
    ]
  }
}
```

## Known Limitations

- **No Payment Gateway:** Checkout records orders directly to the database without real payment processing.
- **Client-Side Cart:** Shopping cart state is stored in `localStorage` and only persisted to the database upon checkout (though stock/prices are synced from the server when opening the cart and validated in a DB transaction on checkout).
- **External Image URLs:** Seeded products use external image URLs rather than uploaded local files.
