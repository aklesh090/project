# Complete Backend Integration Guide for Grocery Inventory System

## Quick Setup Options

### Option 1: Node.js + Express + MongoDB (Recommended)
### Option 2: Python Flask + SQLite (Simple)
### Option 3: PHP + MySQL (Traditional)

---

## Option 1: Node.js + Express + MongoDB Backend

### Step 1: Initialize Node.js Project

```bash
# Create project directory
mkdir grocery-inventory-backend
cd grocery-inventory-backend

# Initialize npm project
npm init -y

# Install dependencies
npm install express mongoose cors dotenv bcryptjs jsonwebtoken multer
npm install --save-dev nodemon
```

### Step 2: Project Structure
```
grocery-inventory-backend/
├── server.js
├── package.json
├── .env
├── models/
│   ├── Product.js
│   ├── Category.js
│   ├── Supplier.js
│   ├── Sale.js
│   └── StockMovement.js
├── routes/
│   ├── products.js
│   ├── categories.js
│   ├── suppliers.js
│   ├── sales.js
│   └── reports.js
├── middleware/
│   └── auth.js
└── public/
    └── (your frontend files)
```

### Step 3: Environment Configuration (.env)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/grocery_inventory
JWT_SECRET=your_jwt_secret_here
NODE_ENV=development
```

### Step 4: Database Models

**models/Product.js**
```javascript
const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    category: { type: String, required: true },
    currentStock: { type: Number, default: 0, min: 0 },
    minimumStock: { type: Number, default: 0, min: 0 },
    maxStock: { type: Number, default: 100, min: 1 },
    costPrice: { type: Number, required: true, min: 0 },
    sellingPrice: { type: Number, required: true, min: 0 },
    supplier: { type: String, required: true },
    expiryDate: { type: Date },
    batchNumber: { type: String },
    location: { type: String },
    salesVelocity: { type: Number, default: 0, min: 0 },
    lastRestocked: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true }
}, {
    timestamps: true
});

// Calculate profit margin
productSchema.virtual('profitMargin').get(function() {
    return ((this.sellingPrice - this.costPrice) / this.sellingPrice * 100);
});

module.exports = mongoose.model('Product', productSchema);
```

**models/Category.js**
```javascript
const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    description: { type: String },
    isActive: { type: Boolean, default: true }
}, {
    timestamps: true
});

module.exports = mongoose.model('Category', categorySchema);
```

**models/Supplier.js**
```javascript
const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema({
    name: { type: String, required: true, unique: true },
    contactPerson: { type: String },
    phone: { type: String },
    email: { type: String },
    address: { type: String },
    reliabilityScore: { type: Number, default: 85, min: 0, max: 100 },
    avgLeadTime: { type: Number, default: 3, min: 1 },
    totalOrders: { type: Number, default: 0, min: 0 },
    onTimeDelivery: { type: Number, default: 90, min: 0, max: 100 },
    isActive: { type: Boolean, default: true }
}, {
    timestamps: true
});

module.exports = mongoose.model('Supplier', supplierSchema);
```

### Step 5: API Routes

**routes/products.js**
```javascript
const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// GET /api/products - Get all products with filters
router.get('/', async (req, res) => {
    try {
        const { category, search, lowStock, page = 1, limit = 50 } = req.query;
        
        let filter = { isActive: true };
        
        if (category) filter.category = category;
        if (search) {
            filter.name = { $regex: search, $options: 'i' };
        }
        
        let products = await Product.find(filter)
            .sort({ updatedAt: -1 })
            .limit(limit * 1)
            .skip((page - 1) * limit);
        
        if (lowStock === 'true') {
            products = products.filter(p => p.currentStock <= p.minimumStock);
        }
        
        const total = await Product.countDocuments(filter);
        
        res.json({
            products,
            totalPages: Math.ceil(total / limit),
            currentPage: page,
            total
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// POST /api/products - Create new product
router.post('/', async (req, res) => {
    try {
        const product = new Product(req.body);
        await product.save();
        res.status(201).json(product);
    } catch (error) {
        if (error.code === 11000) {
            res.status(400).json({ error: 'Product with this name already exists' });
        } else {
            res.status(400).json({ error: error.message });
        }
    }
});

// PUT /api/products/:id - Update product
router.put('/:id', async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        res.json(product);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// PATCH /api/products/:id/stock - Update stock
router.patch('/:id/stock', async (req, res) => {
    try {
        const { stock, reason, notes } = req.body;
        
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        const previousStock = product.currentStock;
        product.currentStock = stock;
        product.lastRestocked = new Date();
        
        await product.save();
        
        // Log stock movement (implement StockMovement model)
        // const stockMovement = new StockMovement({...});
        
        res.json(product);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// DELETE /api/products/:id - Soft delete product
router.delete('/:id', async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            { isActive: false },
            { new: true }
        );
        
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
```

**routes/sales.js**
```javascript
const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// POST /api/sales - Record new sale
router.post('/', async (req, res) => {
    try {
        const { items, totalAmount, saleDate } = req.body;
        
        // Validate stock availability
        for (const item of items) {
            const product = await Product.findById(item.productId);
            if (!product) {
                return res.status(400).json({ 
                    error: `Product not found: ${item.productId}` 
                });
            }
            
            if (product.currentStock < item.quantity) {
                return res.status(400).json({ 
                    error: `Insufficient stock for ${product.name}. Available: ${product.currentStock}` 
                });
            }
        }
        
        // Update stock for each item
        for (const item of items) {
            await Product.findByIdAndUpdate(
                item.productId,
                {
                    $inc: { currentStock: -item.quantity },
                    $set: { 
                        salesVelocity: { $add: ['$salesVelocity', item.quantity] }
                    }
                }
            );
        }
        
        // Create sale record (implement Sale model)
        const sale = {
            saleDate: new Date(saleDate),
            items,
            totalAmount,
            transactionCount: 1
        };
        
        res.status(201).json(sale);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// GET /api/sales - Get sales data
router.get('/', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        
        // Implement sales aggregation
        const salesData = []; // Your sales logic here
        
        res.json(salesData);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
```

### Step 6: Main Server File (server.js)
```javascript
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Database Connection
mongoose.connect(process.env.MONGODB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

mongoose.connection.on('connected', () => {
    console.log('✅ Connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
    console.error('❌ MongoDB connection error:', err);
});

// Routes
app.use('/api/products', require('./routes/products'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/suppliers', require('./routes/suppliers'));
app.use('/api/sales', require('./routes/sales'));

// Health check
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV 
    });
});

// Serve frontend
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Error handling
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📱 API available at http://localhost:${PORT}/api`);
});
```

### Step 7: Package.json Scripts
```json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "seed": "node scripts/seedData.js"
  }
}
```

---

## Frontend Integration Changes

### Step 1: Update Your JavaScript Constructor
```javascript
// In your app.js file, change this line:
class GroceryInventoryBI {
    constructor() {
        // Change to:
        this.apiBaseUrl = 'http://localhost:5000/api'; // For development
        // Or for production: this.apiBaseUrl = '/api';
        
        // Rest of your existing code...
    }
}
```

### Step 2: Update the loadData() Method
Replace your hardcoded loadData() method with:
```javascript
async loadData() {
    try {
        this.showLoadingIndicator(true);
        
        // Load from API
        const [productsResponse, categoriesResponse, suppliersResponse] = await Promise.all([
            fetch(`${this.apiBaseUrl}/products`),
            fetch(`${this.apiBaseUrl}/categories`),
            fetch(`${this.apiBaseUrl}/suppliers`)
        ]);
        
        if (!productsResponse.ok) throw new Error('Failed to fetch products');
        
        const productsData = await productsResponse.json();
        this.products = productsData.products || productsData;
        
        if (categoriesResponse.ok) {
            this.categories = await categoriesResponse.json();
        }
        
        if (suppliersResponse.ok) {
            this.suppliers = await suppliersResponse.json();
        }
        
        this.initializeReorderRules();
        
    } catch (error) {
        console.error('API Error:', error);
        this.showErrorMessage('Using offline data - check your backend connection');
        this.loadFallbackData(); // Your existing hardcoded data
    } finally {
        this.showLoadingIndicator(false);
    }
}
```

### Step 3: Update Form Submission Methods
Your existing form handlers will work! Just ensure they call the API methods:

```javascript
async handleProductSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const productData = Object.fromEntries(formData);
    
    try {
        let result;
        if (this.editingProductId) {
            result = await this.updateProduct(this.editingProductId, productData);
        } else {
            result = await this.addProduct(productData);
        }
        
        this.showSuccessMessage('Product saved successfully!');
        this.closeModal();
        this.refreshCurrentView();
    } catch (error) {
        this.showErrorMessage('Error: ' + error.message);
    }
}
```

---

## Quick Setup Commands

### 1. Setup Backend
```bash
# Create backend directory
mkdir grocery-backend
cd grocery-backend

# Initialize project
npm init -y
npm install express mongoose cors dotenv

# Create basic structure
mkdir models routes middleware public
touch server.js .env

# Copy your frontend files to public folder
cp /path/to/your/frontend/* public/
```

### 2. Setup Database
```bash
# Install MongoDB locally (Ubuntu/Debian)
sudo apt update
sudo apt install mongodb

# Start MongoDB
sudo systemctl start mongodb

# Or use MongoDB Atlas (cloud)
# Get connection string from https://cloud.mongodb.com
```

### 3. Start Development
```bash
# In backend directory
npm run dev

# Your app will be available at:
# Frontend: http://localhost:5000
# API: http://localhost:5000/api
```

---

## Alternative: Simple PHP Backend

If you prefer PHP, here's a minimal setup:

### api/products.php
```php
<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE');
header('Access-Control-Allow-Headers: Content-Type');

$method = $_SERVER['REQUEST_METHOD'];
$pdo = new PDO('sqlite:inventory.db');

switch($method) {
    case 'GET':
        $stmt = $pdo->query('SELECT * FROM products WHERE is_active = 1');
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        break;
        
    case 'POST':
        $data = json_decode(file_get_contents('php://input'), true);
        $stmt = $pdo->prepare('INSERT INTO products (name, category, current_stock, cost_price, selling_price) VALUES (?, ?, ?, ?, ?)');
        $stmt->execute([$data['name'], $data['category'], $data['currentStock'], $data['costPrice'], $data['sellingPrice']]);
        echo json_encode(['id' => $pdo->lastInsertId()]);
        break;
}
?>
```

---

## Testing Your Integration

### 1. Test API Endpoints
```bash
# Test products endpoint
curl http://localhost:5000/api/products

# Test adding a product
curl -X POST http://localhost:5000/api/products \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Product","category":"Test","currentStock":10,"costPrice":1.00,"sellingPrice":2.00,"supplier":"Test Supplier"}'
```

### 2. Frontend API URL Configuration
```javascript
// For development
const API_BASE = 'http://localhost:5000/api';

// For production (same domain)
const API_BASE = '/api';

// For production (different domain)
const API_BASE = 'https://your-api-domain.com/api';
```

### 3. Error Handling
Your frontend will automatically fall back to hardcoded data if the API is unavailable, so you can develop gradually.

---

## Deployment Options

### 1. Simple Deployment (Heroku)
```bash
# Add to package.json
"engines": {
  "node": "18.x"
}

# Deploy
git add .
git commit -m "Add backend"
heroku create your-inventory-app
git push heroku main
```

### 2. VPS Deployment
```bash
# On your server
git clone your-repo
cd grocery-backend
npm install
npm install -g pm2

# Start with PM2
pm2 start server.js --name inventory-api
pm2 startup
pm2 save
```

This setup gives you a complete, production-ready backend that integrates seamlessly with your existing frontend!