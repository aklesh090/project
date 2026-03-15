# Quick Start Guide: Connect Backend in 5 Minutes

## Method 1: Instant Setup (No Database Required)

### Step 1: Create Backend Folder
```bash
mkdir grocery-backend
cd grocery-backend
```

### Step 2: Install Dependencies
```bash
npm init -y
npm install express cors
```

### Step 3: Copy the Starter Backend
Copy the `starter-backend.js` file (from code_file:13) to your grocery-backend folder and rename it to `server.js`

### Step 4: Start Backend
```bash
node server.js
```

You'll see:
```
🚀 Backend server running on http://localhost:5000
📱 API endpoints available at http://localhost:5000/api
```

### Step 5: Update Your Frontend
In your JavaScript file, find the constructor and add:

```javascript
class GroceryInventoryBI {
    constructor() {
        this.apiBaseUrl = 'http://localhost:5000/api'; // Add this line
        this.products = [];
        // ... rest of your existing code
    }
}
```

### Step 6: Update loadData() Method
Replace your existing `loadData()` method with:

```javascript
async loadData() {
    try {
        // Try to load from API first
        const response = await fetch(`${this.apiBaseUrl}/products`);
        if (response.ok) {
            this.products = await response.json();
            console.log('✅ Loaded data from API');
        } else {
            throw new Error('API not available');
        }
        
        // Load categories and suppliers
        try {
            const [categoriesRes, suppliersRes] = await Promise.all([
                fetch(`${this.apiBaseUrl}/categories`),
                fetch(`${this.apiBaseUrl}/suppliers`)
            ]);
            
            if (categoriesRes.ok) this.categories = await categoriesRes.json();
            if (suppliersRes.ok) this.suppliers = await suppliersRes.json();
        } catch (error) {
            console.log('Using fallback categories/suppliers');
        }
        
    } catch (error) {
        console.log('🔄 API unavailable, using offline data');
        // Keep your existing hardcoded data as fallback
        this.loadFallbackData();
    }
    
    this.initializeReorderRules();
}

// Keep your existing hardcoded data as a fallback method
loadFallbackData() {
    const data = {
        "products": [
            {"id": 1, "name": "Organic Bananas", "category": "Fruits", /* ... your existing data ... */}
            // ... rest of your existing products
        ]
        // ... rest of your existing data
    };
    
    this.products = data.products;
    this.categories = data.categories;
    this.suppliers = data.suppliers;
    this.salesData = data.salesData;
}
```

### Step 7: Add API Methods
Add these methods to your class:

```javascript
// API Methods for CRUD operations
async addProduct(productData) {
    const response = await fetch(`${this.apiBaseUrl}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
    });
    
    if (!response.ok) {
        throw new Error('Failed to add product');
    }
    
    const result = await response.json();
    this.products.push(result);
    return result;
}

async updateProduct(id, productData) {
    const response = await fetch(`${this.apiBaseUrl}/products/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(productData)
    });
    
    if (!response.ok) {
        throw new Error('Failed to update product');
    }
    
    const result = await response.json();
    const index = this.products.findIndex(p => p.id === id);
    if (index !== -1) {
        this.products[index] = result;
    }
    return result;
}

async updateStock(productId, newStock, reason = 'manual') {
    const response = await fetch(`${this.apiBaseUrl}/products/${productId}/stock`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stock: newStock, reason })
    });
    
    if (!response.ok) {
        throw new Error('Failed to update stock');
    }
    
    const result = await response.json();
    const product = this.products.find(p => p.id === productId);
    if (product) {
        product.currentStock = newStock;
    }
    return result;
}

async recordSale(saleData) {
    const response = await fetch(`${this.apiBaseUrl}/sales`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(saleData)
    });
    
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to record sale');
    }
    
    const result = await response.json();
    
    // Update local stock data
    if (saleData.items) {
        saleData.items.forEach(item => {
            const product = this.products.find(p => p.id === parseInt(item.productId));
            if (product) {
                product.currentStock = Math.max(0, product.currentStock - item.quantity);
            }
        });
    }
    
    return result;
}
```

## Method 2: Full MongoDB Setup (Production Ready)

### Step 1: Install MongoDB
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install mongodb

# macOS with Homebrew
brew install mongodb-community

# Windows - Download from mongodb.com
```

### Step 2: Use the Complete Backend
Use the complete Node.js + MongoDB backend from `backend-integration-complete.md` for a production-ready setup with:
- Full database persistence
- Data validation
- Error handling
- Authentication (optional)
- Advanced querying

## Method 3: Deploy to Cloud (Heroku)

### Step 1: Prepare for Deployment
```bash
# Add to package.json
{
  "scripts": {
    "start": "node server.js"
  },
  "engines": {
    "node": "18.x"
  }
}
```

### Step 2: Deploy to Heroku
```bash
# Install Heroku CLI, then:
heroku create your-inventory-api
git add .
git commit -m "Add backend"
git push heroku main
```

### Step 3: Update Frontend API URL
```javascript
// For production
this.apiBaseUrl = 'https://your-inventory-api.herokuapp.com/api';
```

## Testing Your Connection

### 1. Test API Endpoints
Open these URLs in your browser:
- http://localhost:5000/api/health
- http://localhost:5000/api/products
- http://localhost:5000/api/categories

### 2. Test Adding a Product
Use your frontend "Add Product" form - it should now save to the backend!

### 3. Check Browser Console
Look for these messages:
- ✅ "Loaded data from API" = Backend working
- 🔄 "API unavailable, using offline data" = Backend not running

## Folder Structure
```
your-project/
├── grocery-backend/
│   ├── server.js (your backend)
│   ├── package.json
│   ├── database.json (auto-created)
│   └── public/
│       ├── index.html (your frontend)
│       ├── style.css
│       └── app.js
└── README.md
```

## Common Issues & Solutions

### Issue: "Failed to fetch"
**Solution:** Make sure backend is running on http://localhost:5000

### Issue: "CORS error"
**Solution:** Backend includes CORS headers, but check your frontend URL

### Issue: "Data not persisting"
**Solution:** The starter backend saves to `database.json` file automatically

### Issue: "Port already in use"
**Solution:** Change PORT in server.js to 3000 or 8000

## Advanced Features

Once basic connection works, you can add:
- User authentication
- Real-time updates with WebSockets
- Image upload for products
- Export/import functionality
- Advanced reporting
- Mobile app integration

The starter backend gives you everything needed to test your frontend with real API calls!