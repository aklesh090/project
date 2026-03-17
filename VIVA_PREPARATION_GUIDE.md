# InveXa sTacK - Viva Preparation & Concept Guide

This document explains the core technologies, architecture, and programming concepts used in the **InveXa sTacK** project. It is structured to help you understand the "why" and "how" behind the code for your project viva or presentation.

---

## 1. Project Architecture (The "MERN-like" Stack)

The project follows a modern client-server architecture, specifically using **Node.js, Express, MongoDB, and Vanilla HTML/CSS/JS**. 

### 🟢 Frontend (Client-Side)
* **Vanilla JavaScript (ES6+)**: We chose not to use a framework like React or Angular, opting instead for raw JavaScript using modern ES6+ features (like `Classes`, `Arrow Functions`, `async/await`, and `Destructuring`). This proves a strong foundational understanding of DOM manipulation without relying on heavy abstractions.
* **Component-Based Logic**: The `app.js` file is stVructured around a central `InventoryManager` class, encapsulating all methods (methods are functions inside a class) and properties (variables like `this.products`).
* **CSS Variables**: Used extensively in `style.css` (e.g., `var(--color-bg)`) to manage the application's theme (Dark Mode) consistently across all pages.
* **Local Storage**: Used to save settings persistently on the user's browser without needing a database call, specifically the Google Gemini AI API key (`localStorage.getItem('gemini_api_key')`).

### 🔵 Backend (Server-Side)
* **Node.js**: The runtime environment that allows us to run JavaScript on the server.
* **Express.js**: A minimal web framework for Node.js used to build the REST API. It handles routing (e.g., handling what happens when the frontend requests `GET /api/products`) and middleware.
* **REST APIs**: The backend exposes **Representational State Transfer (REST)** endpoints. These are URLs (like `/api/sales`) that return JSON data instead of HTML pages. The frontend consumes these using the `fetch()` API.

### 🟡 Database
* **MongoDB (NoSQL)**: A document-based database where data is stored in flexible JSON-like formats (BSON). 
* **Mongoose**: An Object Data Modeling (ODM) library for MongoDB and Node.js. It allows us to define strict schemas (rules for what data a Product or Sale must have) in a flexible NoSQL database.
* **Multi-Store Architecture (Multi-Tenancy)**: A highly advanced concept used in this project. Instead of putting all users in one database (which risks mixing up shop data), the backend uses `storeDb.js` to dynamically create and switch to a **separate MongoDB database for every unique user/store** based on their user ID.

---

## 2. Core JavaScript Concepts Used

Be prepared to explain these specific JavaScript features you used extensively:

### `async` / `await` and `Promises`
* **What it is**: Modern way to handle asynchronous operations (tasks that take time, like fetching data from a database or API) without blocking the rest of the code.
* **Example in project**: When loading products (`this.loadData()`), the code says `await fetch('/api/products')`. The code pauses execution on that line until the server responds, rather than freezing the entire webpage.

### The `fetch()` API
* **What it is**: The browser's native function for making network requests (AJAX). 
* **Example in project**: We use `fetch` with different HTTP methods: `GET` (retrieve data), `POST` (create new sale/product), `PUT` (update), and `DELETE` (remove). We also pass JWT tokens in the `Headers` for security.

### Object-Oriented Programming (OOP)
* **What it is**: Organizing code into Objects that contain data and functions.
* **Example in project**: The entire frontend logic is wrapped in `class InventoryManager { ... }`. We instantiate it at the bottom of the file with `const app = new InventoryManager();`. The `this` keyword is used constantly to refer to the current instance of the class.

### Array Methods (`map`, `filter`, `reduce`)
* **What it is**: Functional programming methods to manipulate arrays cleanly without traditional `for` loops.
* **Examples in project**:
  * `filter()`: Finding low stock items -> `products.filter(p => p.currentStock < p.minimumStock)`
  * `reduce()`: Calculating total sales -> `sales.reduce((sum, sale) => sum + sale.totalAmount, 0)`
  * `map()`: Transforming data to render HTML lists or extracting data for charts.

---

## 3. Advanced Features & Integrations

### 🧠 Artificial Intelligence (Google Gemini 2.5 API)
* **How it works**: The project integrates **Generative AI** for business intelligence. Instead of just showing numbers, the app gathers the store's current metrics (average revenue, top products, low stock) into a text prompt.
* **The Call**: It uses `fetch` to send this prompt to Google's REST API endpoint (`generativelanguage.googleapis.com`). The AI processes the data and returns 4 specific, actionable business strategy bullet points.

### 📷 Barcode Scanning & Open Food Facts API
* **WebRTC & QuaggaJS**: To scan barcodes using a webcam, the app requests webcam permissions via the browser's `navigator.mediaDevices.getUserMedia` API. The video stream is then analyzed in real-time by the **QuaggaJS** library, which detects the visual patterns of a barcode and converts it to a number string.
* **Open Food Facts API**: A completely free, public REST API. When you scan/type a barcode in the "Add Product" screen, the app makes an HTTP GET request to `https://world.openfoodfacts.org/api/v2/product/[BARCODE].json`. If found, it automatically autofills the product name and brand.

### 📊 Advanced Data Analytics (Math & Stats)
The system doesn't just display data; it calculates insights:
* **Time Series Forecasting**: The app predicts future sales by analyzing historical data. It uses concepts similar to moving averages and linear regression to draw the trend lines on the prediction charts.
* **Anomaly Detection**: It calculates the **Standard Deviation** of daily sales. If a particular day's sales are significantly higher or lower than the average (mean ± 2 standard deviations), it flags it as an "Anomaly" (e.g., an unexpected spike in sales).
* **Chart.js**: An open-source HTML5 Canvas chart library used to render the beautiful, interactive graphs (Sales Trend, Profit Margins, Stock Distribution).

### 🖨️ PDF Generation (jsPDF)
* **How it works**: The app generates Invoices and Reports entirely on the client-side (in the browser). It uses the **jsPDF** library to draw text, lines, and data tables onto a virtual PDF canvas, and then triggers a download prompt for the user. 

---

## 4. Security Concepts

### JSON Web Tokens (JWT)
* **What it is**: A secure way to transmit information between the frontend and backend as a JSON object.
* **How it's used in InveXa**: 
  1. User logs in with email/password.
  2. Server verifies credentials, signs a JWT using a secret key, and sends it back.
  3. Frontend stores the JWT securely via the `localStorage` or memory.
  4. For every subsequent request (like deleting a product), the frontend includes the JWT in the HTTP `Authorization: Bearer <TOKEN>` header.
  5. The backend middleware intercepts the request, verifies the token's mathematical signature, and extracts the user's ID before allowing the database operation.

### Password Hashing (bcryptjs)
* **What it is**: Never storing raw passwords in a database.
* **How it works**: When a user registers, the server uses the `bcrypt` algorithm to hash the password. The hash is a one-way mathematical function and includes a "salt" (random data) to protect against dictionary attacks. When checking a login, the server hashes the entered password and compares it to the stored hash.

---

## 5. Potential Viva Questions & Answers

**Q: Why did you use MongoDB instead of MySQL/SQL?**
*Answer:* "We chose MongoDB because its flexible, document-based schema fits perfectly with our multi-tenant architecture. Furthermore, storing JSON-like documents pairs naturally with a Node.js/JavaScript stack, eliminating the need for complex ORM mapping."

**Q: How do you handle multiple shops using the same app? Can they see each other's data?**
*Answer:* "No. We implemented a dynamic multi-store architecture. Every authenticated user gets their own dedicated MongoDB connection string built dynamically in the backend based on their user ID. The data is entirely logically separated at the database level."

**Q: How does the AI feature work without paying for expensive tools?**
*Answer:* "We integrated Google's Gemini 2.5 Flash model through their free-tier REST API. We generate a dynamic prompt containing calculated aggregates (like weekly revenue and top margin items) and send it as a JSON payload to Google's API, which returns contextual business advice."

**Q: What happens if the Open Food Facts API doesn't find the barcode?**
*Answer:* "Our application handles the error gracefully. It catches the 404 response or JSON error, displays a notification to the user that the product wasn't found in the global database, and simply leaves the input fields empty for the user to type manually, without crashing the app."
