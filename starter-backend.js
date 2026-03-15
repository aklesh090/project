
// Quick Starter Backend - server.js
// Copy this file and run: npm install express cors && node server.js

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Put your frontend files in public folder

// In-memory database (for quick testing)
let database = {
    products: [
        {
            id: 1,
            name: "Organic Bananas",
            category: "Fruits",
            currentStock: 45,
            minimumStock: 20,
            maxStock: 100,
            costPrice: 1.20,
            sellingPrice: 2.99,
            supplier: "Fresh Farms Co",
            expiryDate: "2025-08-20",
            batchNumber: "BN001",
            lastRestocked: "2025-08-10",
            salesVelocity: 15,
            location: "Aisle 1-A"
        },
        {
            id: 2,
            name: "Whole Milk 1L",
            category: "Dairy",
            currentStock: 8,
            minimumStock: 25,
            maxStock: 80,
            costPrice: 2.10,
            sellingPrice: 3.49,
            supplier: "Dairy Fresh Ltd",
            expiryDate: "2025-08-18",
            batchNumber: "ML045",
            lastRestocked: "2025-08-12",
            salesVelocity: 25,
            location: "Cooler 2-B"
        }
    ],
    categories: [
        { id: 1, name: "Fruits", description: "Fresh fruits" },
        { id: 2, name: "Dairy", description: "Dairy products" },
        { id: 3, name: "Bakery", description: "Baked goods" },
        { id: 4, name: "Meat", description: "Fresh meat products" }
    ],
    suppliers: [
        {
            id: 1,
            name: "Fresh Farms Co",
            contactPerson: "John Smith",
            phone: "(555) 123-4567",
            email: "orders@freshfarms.com",
            reliabilityScore: 95,
            avgLeadTime: 2
        },
        {
            id: 2,
            name: "Dairy Fresh Ltd",
            contactPerson: "Sarah Johnson",
            phone: "(555) 234-5678",
            email: "supply@dairyfresh.com",
            reliabilityScore: 88,
            avgLeadTime: 1
        }
    ],
    sales: [],
    nextId: { products: 3, categories: 5, suppliers: 3, sales: 1 }
};

// Helper function to save data (optional - for persistence)
const saveData = () => {
    try {
        fs.writeFileSync('database.json', JSON.stringify(database, null, 2));
    } catch (error) {
        console.log('Note: Could not save to file, data will be lost on restart');
    }
};

// Load data on startup (optional)
const loadData = () => {
    try {
        if (fs.existsSync('database.json')) {
            database = JSON.parse(fs.readFileSync('database.json', 'utf8'));
            console.log('✅ Loaded existing data from database.json');
        }
    } catch (error) {
        console.log('Using default data');
    }
};

// PRODUCTS ROUTES
app.get('/api/products', (req, res) => {
    const { category, search, lowStock } = req.query;
    let products = database.products;

    if (category) {
        products = products.filter(p => p.category === category);
    }

    if (search) {
        products = products.filter(p => 
            p.name.toLowerCase().includes(search.toLowerCase())
        );
    }

    if (lowStock === 'true') {
        products = products.filter(p => p.currentStock <= p.minimumStock);
    }

    res.json(products);
});

app.post('/api/products', (req, res) => {
    const product = {
        id: database.nextId.products++,
        ...req.body,
        lastRestocked: new Date().toISOString().split('T')[0]
    };

    database.products.push(product);
    saveData();

    res.status(201).json(product);
});

app.put('/api/products/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = database.products.findIndex(p => p.id === id);

    if (index === -1) {
        return res.status(404).json({ error: 'Product not found' });
    }

    database.products[index] = { ...database.products[index], ...req.body };
    saveData();

    res.json(database.products[index]);
});

app.patch('/api/products/:id/stock', (req, res) => {
    const id = parseInt(req.params.id);
    const { stock, reason } = req.body;
    const product = database.products.find(p => p.id === id);

    if (!product) {
        return res.status(404).json({ error: 'Product not found' });
    }

    product.currentStock = parseInt(stock);
    product.lastRestocked = new Date().toISOString().split('T')[0];
    saveData();

    res.json(product);
});

app.delete('/api/products/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = database.products.findIndex(p => p.id === id);

    if (index === -1) {
        return res.status(404).json({ error: 'Product not found' });
    }

    database.products.splice(index, 1);
    saveData();

    res.json({ message: 'Product deleted successfully' });
});

// CATEGORIES ROUTES
app.get('/api/categories', (req, res) => {
    res.json(database.categories);
});

app.post('/api/categories', (req, res) => {
    const category = {
        id: database.nextId.categories++,
        ...req.body
    };

    database.categories.push(category);
    saveData();

    res.status(201).json(category);
});

// SUPPLIERS ROUTES
app.get('/api/suppliers', (req, res) => {
    res.json(database.suppliers);
});

app.post('/api/suppliers', (req, res) => {
    const supplier = {
        id: database.nextId.suppliers++,
        ...req.body
    };

    database.suppliers.push(supplier);
    saveData();

    res.status(201).json(supplier);
});

// SALES ROUTES
app.post('/api/sales', (req, res) => {
    const { items, totalAmount } = req.body;

    // Validate stock availability
    for (const item of items) {
        const product = database.products.find(p => p.id === parseInt(item.productId));
        if (!product) {
            return res.status(400).json({ error: `Product not found: ${item.productId}` });
        }

        if (product.currentStock < item.quantity) {
            return res.status(400).json({ 
                error: `Insufficient stock for ${product.name}. Available: ${product.currentStock}` 
            });
        }
    }

    // Update stock for each item
    for (const item of items) {
        const product = database.products.find(p => p.id === parseInt(item.productId));
        product.currentStock -= item.quantity;
        product.salesVelocity = Math.max(1, product.salesVelocity + 1);
    }

    const sale = {
        id: database.nextId.sales++,
        saleDate: new Date().toISOString().split('T')[0],
        items,
        totalAmount,
        timestamp: new Date().toISOString()
    };

    database.sales.push(sale);
    saveData();

    res.status(201).json(sale);
});

app.get('/api/sales', (req, res) => {
    res.json(database.sales);
});

// HEALTH CHECK
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        timestamp: new Date().toISOString(),
        products: database.products.length,
        categories: database.categories.length,
        suppliers: database.suppliers.length 
    });
});

// Error handling
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

// Start server
loadData();
app.listen(PORT, () => {
    console.log(`🚀 Backend server running on http://localhost:${PORT}`);
    console.log(`📱 API endpoints available at http://localhost:${PORT}/api`);
    console.log(`📊 Test API: http://localhost:${PORT}/api/health`);
    console.log(`\n💡 To connect your frontend:`);
    console.log(`   1. Put your HTML/CSS/JS files in the 'public' folder`);
    console.log(`   2. Update your frontend API URL to: http://localhost:${PORT}/api`);
    console.log(`   3. Open http://localhost:${PORT} to see your app`);
});
