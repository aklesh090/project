# 📚 InveXa sTacK — API Documentation

Welcome to the internal API reference for InveXa sTacK. This document outlines the core RESTful endpoints.

## 🛡 Authentication

All routes (except `/auth/*`) strictly require a valid JSON Web Token (JWT) sent in the `Authorization` header.

```http
Authorization: Bearer <your_jwt_token_here>
```

The system uses this token to parse your `storeDbName` and route your query to the correct **isolated tenant database**.

---

## 👥 Auth Routes (`/api/auth`)

#### `POST /register`
Creates a brand new store and an Owner user account. Triggers an OTP email.
- **Body:** `{ storeName, fullName, email, password }`
- **Returns:** `{ success: true, email: string, requiresVerification: true }`

#### `POST /verify-otp`
Verifies an email via the 6-digit OTP, generating an active JWT session.
- **Body:** `{ email, otp }`
- **Returns:** `{ success: true, token, user }`

#### `POST /login`
Authenticates a user via email. If `isEmailVerified` is false, automatically triggers a new OTP email and blocks login.
- **Body:** `{ email, password }`
- **Returns:** `{ success: true, token, user }` OR `{ requiresVerification: true, email }`

#### `POST /join`
Allows new staff members to register against an existing store using an `inviteCode`.
- **Body:** `{ inviteCode, fullName, email, password }`
- **Returns:** `{ success: true, email: string, requiresVerification: true }`

---

## 📦 Product Routes (`/api/products`)

> All physical inventory operations.

#### `GET /`
Retrieves all products for the authenticated user's store.

#### `POST /`
Creates a new product tracking entity.
- **Body:** `{ name, category, sku, barcode, price, stock, minStockLimit, location, supplier, expiryDate }`

#### `PATCH /:id/stock`
Adjusts standard inventory counts.
- **Body:** `{ adjustmentType: "add" | "subtract", quantity: Number, reason: String }`

---

## 📊 Sales & Transactions (`/api/sales`)

#### `GET /`
Fetches a list of historical sales, sorted by transaction date.

#### `POST /`
Records a new Point of Sale transaction and automatically deducts stock from the associated products.
- **Body:** 
```json
{
  "items": [
    { "productId": "id", "quantity": 1, "price": 10.50 }
  ],
  "paymentMethod": "cash",
  "customerPhone": "1234567890" // optional
}
```

#### `GET /summary`
Provides aggregated revenue and profit data. Accepts query parameter `days` (default `7`).

---

## 🚚 Suppliers (`/api/suppliers`)

#### `GET /`
Retrieves the vendor directory.

#### `POST /`
Adds a new supplier entity.
- **Body:** `{ name, contactPerson, email, phone, address, categoriesSupplied }`

---

## 🤖 Analytics & Reorder (`/api/reorder`)

These endpoints compute historical sales velocity to determine optimal reordering strategies.

#### `GET /predictions`
Calculates stock depletion trajectories using linear projection against the past 30 days of `Sales` data, yielding "Days Until Empty" metrics.

#### `POST /generate`
Automatically generates drafted Purchase Orders to primary suppliers for items breaching `minStockLimit`.

---

## 🛑 Error Handling

The API adheres to standard HTTP status codes. Payload response format on failure:

```json
{
  "success": false,
  "error": "Human readable error message"
}
```

*Status Codes:*
- `400 Bad Request` - Validation failures
- `401 Unauthorized` - Missing or invalid JWT token
- `403 Forbidden` - Role-Based Access Control violation (e.g., Staff attempting to delete records)
- `404 Not Found` - Resource does not exist in tenant DB
- `500 Internal Server Error` - Database or unhandled application faults
