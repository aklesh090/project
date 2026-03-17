<div align="center">
  <img src="public/logo.png" alt="InveXa sTacK Logo" width="120" style="border-radius:20px; box-shadow: 0 4px 14px rgba(0,0,0,0.1); margin-bottom: 20px;">

  <h1>InveXa sTacK – Multi-Store Inventory Intelligence</h1>

  <p>
    <strong>Next-Generation Grocery Management System with isolated multi-tenant architecture, email OTP verification, and AI-powered intelligence.</strong>
  </p>

  <p>
    <a href="#features">Features</a> •
    <a href="#architecture">Architecture</a> •
    <a href="#tech-stack">Tech Stack</a> •
    <a href="#getting-started">Getting Started</a> •
    <a href="#api-reference">API Reference</a>
  </p>
  
  <br>
</div>

## 🌟 Features

- **Multi-Store Architecture (SaaS):** Isolated MongoDB databases per store using dynamic connection middleware.
- **Advanced Authentication:** Secure Email-based registration with 6-digit OTP verification.
- **Role-Based Access Control (RBAC):** Granular permissions for Owners, Admins, Managers, and Staff.
- **Smart Inventory Control:** Real-time tracking of products, stock adjustments, and auto-reorder algorithms.
- **AI Intelligence:** Automated reorder recommendations and expiry tracking based on sales velocity.
- **Premium UI/UX:** Stunning glassmorphism design, dark mode, responsive layout, and robust data visualizations using Chart.js.

## 🏗 Architecture

InveXa sTacK employs a **Database-per-Tenant** architecture for absolute data isolation:

1. **Shared Database:** 
   Handles global entities: `users` and `stores`. Used exclusively for authentication, mapping users to their respective stores via `storeCode`.
2. **Tenant Databases:** 
   Upon successful authentication, the custom `storeDb.js` middleware parses the JWT, extracts the tenant's `dbName`, and dynamically switches the MongoDB connection for the lifecycle of that request. 
3. **Data Localization:** 
   Products, Categories, Suppliers, Sales, and Logs are strictly stored in the tenant-specific database, ensuring robust security and performance scale.

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | Vanilla JS, HTML5, Vanilla CSS (Glassmorphism), Chart.js |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB (Mongoose ORM) |
| **Authentication** | JWT (JSON Web Tokens), bcryptjs |
| **Email Service** | Nodemailer (SMTP) |

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB Atlas cluster URL
- SMTP Email Account (e.g., Gmail with App Passwords enabled)

### Local Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd invexa-stack
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Configure Environment Variables**
   Create a `.env` file in the root directory:
   ```env
   PORT=5000
   MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/grocery_inventory
   JWT_SECRET=your_super_secret_jwt_key_here
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASS=your_16_char_gmail_app_password
   EMAIL_FROM=InveXa Support <your-email@gmail.com>
   MANAGER_EMAIL=manager@example.com
   ```

4. **Start the Server**
   ```bash
   # Development Server with Nodemon
   npm run dev
   # OR Production Server
   node server.js
   ```

5. **Access the Application**
   Navigate to `http://localhost:5000/login.html` via your web browser to create your first store.

## 🔐 Authentication Flow

1. **Store Creation:** Owner registers → Backend creates Store + User → Sends OTP via Nodemailer.
2. **OTP Verification:** Owner enters 6-digit OTP → `isEmailVerified` set to true → JWT issued.
3. **Staff Invites:** Owner shares the 6-character `inviteCode` → Staff joins store using code → OTP validation → Account linked.

## 📦 Deployment Guide

### Backend (Render)
1. Push project to GitHub.
2. Create a new **Web Service** on Render.com linked to the repo.
3. Set the build command: `npm install`
4. Set the start command: `node server.js`
5. Add all `.env` variables in Render's Environment tab.

### Frontend (Netlify)
1. Deploy the `public/` directory to Netlify.
2. Update the `API_BASE` in frontend scripts to point to your live Render backend URL, or utilize `netlify.toml` proxy configurations.

---

<div align="center">
  <p>Built for scale. Designed for performance.</p>
  <p><strong>&copy; 2026 InveXa sTacK Team</strong></p>
</div>
