// Initialize data structure
let products = JSON.parse(localStorage.getItem('products')) || [];
let sales = JSON.parse(localStorage.getItem('sales')) || [];
let revenueVisible = JSON.parse(localStorage.getItem('revenueVisible')) !== false;

// Switch tabs
function switchTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });

    // Show selected tab
    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');

    // Refresh data when switching tabs
    if (tabName === 'dashboard') {
        updateDashboard();
    } else if (tabName === 'products') {
        displayProducts();
    } else if (tabName === 'sales') {
        displayAvailableProducts();
        populateSaleDropdown();
    } else if (tabName === 'records') {
        displaySalesRecords();
    }
}

// Add Product
function addProduct() {
    const name = document.getElementById('productName').value.trim();
    const price = parseFloat(document.getElementById('productPrice').value);
    const quantity = parseInt(document.getElementById('productQuantity').value);
    const category = document.getElementById('productCategory').value.trim();

    if (!name || !price || !quantity || !category) {
        showMessage('productMessage', 'Please fill all fields', 'error');
        return;
    }

    if (price <= 0 || quantity < 0) {
        showMessage('productMessage', 'Price must be positive and quantity cannot be negative', 'error');
        return;
    }

    const product = {
        id: Date.now(),
        name: name,
        price: price,
        quantity: quantity,
        category: category,
        dateAdded: new Date().toISOString()
    };

    products.push(product);
    saveData();
    
    // Clear form
    document.getElementById('productName').value = '';
    document.getElementById('productPrice').value = '';
    document.getElementById('productQuantity').value = '';
    document.getElementById('productCategory').value = '';

    showMessage('productMessage', 'Product added successfully!', 'success');
    displayProducts();
}

// Display Products
function displayProducts() {
    const container = document.getElementById('productsList');
    
    if (products.length === 0) {
        container.innerHTML = '<div class="no-data">No products added yet. Add your first product above!</div>';
        return;
    }

    let html = `
        <table>
            <thead>
                <tr>
                    <th>Product Name</th>
                    <th>Category</th>
                    <th>Price (Rs.)</th>
                    <th>Quantity</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;

    products.forEach(product => {
        const status = getProductStatus(product.quantity);
        html += `
            <tr>
                <td>${product.name}</td>
                <td>${product.category}</td>
                <td>Rs. ${product.price.toFixed(2)}</td>
                <td>${product.quantity}</td>
                <td><span class="status-badge ${status.class}">${status.text}</span></td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-danger" onclick="deleteProduct(${product.id})">Delete</button>
                    </div>
                </td>
            </tr>
        `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

// Get product status
function getProductStatus(quantity) {
    if (quantity === 0) {
        return { class: 'status-out', text: 'Out of Stock' };
    } else if (quantity < 10) {
        return { class: 'status-low', text: 'Low Stock' };
    } else {
        return { class: 'status-available', text: 'Available' };
    }
}

// Delete Product
function deleteProduct(id) {
    if (confirm('Are you sure you want to delete this product?')) {
        products = products.filter(p => p.id !== id);
        saveData();
        displayProducts();
        showMessage('productMessage', 'Product deleted successfully!', 'success');
    }
}

// Populate Sale Dropdown
function populateSaleDropdown() {
    const select = document.getElementById('saleProduct');
    select.innerHTML = '<option value="">-- Browse Products --</option>';
    
    const availableProducts = products.filter(p => p.quantity > 0);
    
    availableProducts.forEach(product => {
        const option = document.createElement('option');
        option.value = product.id;
        option.textContent = `${product.name} - Rs. ${product.price.toFixed(2)} (Stock: ${product.quantity})`;
        select.appendChild(option);
    });
}

// Update Sale Info
function updateSaleInfo() {
    const productId = parseInt(document.getElementById('saleProduct').value);
    const quantity = parseInt(document.getElementById('saleQuantity').value) || 0;
    
    const product = products.find(p => p.id === productId);
    
    if (product) {
        document.getElementById('availableStock').value = product.quantity;
        document.getElementById('totalPrice').value = 'Rs. ' + (product.price * quantity).toFixed(2);
    } else {
        document.getElementById('availableStock').value = '';
        document.getElementById('totalPrice').value = '';
    }
}

// Process Sale
function processSale() {
    const customerName = document.getElementById('customerName').value.trim();
    const customerPhone = document.getElementById('customerPhone').value.trim();
    const productId = parseInt(document.getElementById('saleProduct').value);
    const quantity = parseInt(document.getElementById('saleQuantity').value);

    // Validate customer information
    if (!customerName || !customerPhone) {
        showMessage('saleMessage', 'Please enter customer name and phone number', 'error');
        return;
    }

    // Validate phone number (basic validation)
    const phoneRegex = /^[0-9]{10,15}$/;
    if (!phoneRegex.test(customerPhone.replace(/[\s\-\(\)]/g, ''))) {
        showMessage('saleMessage', 'Please enter a valid phone number (10-15 digits)', 'error');
        return;
    }

    if (!productId || !quantity) {
        showMessage('saleMessage', 'Please select a product and enter quantity', 'error');
        return;
    }

    const product = products.find(p => p.id === productId);

    if (!product) {
        showMessage('saleMessage', 'Product not found', 'error');
        return;
    }

    if (quantity > product.quantity) {
        showMessage('saleMessage', `Sorry! Only ${product.quantity} units available in stock`, 'error');
        return;
    }

    // Update product quantity
    product.quantity -= quantity;

    // Record sale with customer information
    const sale = {
        id: Date.now(),
        productId: product.id,
        productName: product.name,
        quantity: quantity,
        price: product.price,
        total: product.price * quantity,
        customerName: customerName,
        customerPhone: customerPhone,
        date: new Date().toISOString()
    };

    sales.push(sale);
    saveData();

    // Clear form
    document.getElementById('customerName').value = '';
    document.getElementById('customerPhone').value = '';
    document.getElementById('saleProduct').value = '';
    document.getElementById('saleQuantity').value = '';
    document.getElementById('availableStock').value = '';
    document.getElementById('totalPrice').value = '';

    showMessage('saleMessage', `Purchase completed successfully! Total: Rs. ${sale.total.toFixed(2)}. Thank you ${customerName}!`, 'success');
    displayAvailableProducts();
    populateSaleDropdown();
}

// Display Available Products
function displayAvailableProducts() {
    const container = document.getElementById('availableProductsList');
    const availableProducts = products.filter(p => p.quantity > 0);

    if (availableProducts.length === 0) {
        container.innerHTML = '<div class="no-data">No products available in stock</div>';
        return;
    }

    let html = `
        <table>
            <thead>
                <tr>
                    <th>Product Name</th>
                    <th>Category</th>
                    <th>Price (Rs.)</th>
                    <th>Available Stock</th>
                </tr>
            </thead>
            <tbody>
    `;

    availableProducts.forEach(product => {
        html += `
            <tr>
                <td>${product.name}</td>
                <td>${product.category}</td>
                <td>Rs. ${product.price.toFixed(2)}</td>
                <td>${product.quantity}</td>
            </tr>
        `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

// Display Sales Records
function displaySalesRecords() {
    const container = document.getElementById('salesRecordsList');

    if (sales.length === 0) {
        container.innerHTML = '<div class="no-data">No sales records yet</div>';
        return;
    }

    let html = `
        <table>
            <thead>
                <tr>
                    <th>Date & Time</th>
                    <th>Customer Name</th>
                    <th>Phone Number</th>
                    <th>Product</th>
                    <th>Quantity</th>
                    <th>Unit Price (Rs.)</th>
                    <th>Total (Rs.)</th>
                </tr>
            </thead>
            <tbody>
    `;

    // Sort sales by date (newest first)
    const sortedSales = [...sales].sort((a, b) => new Date(b.date) - new Date(a.date));

    sortedSales.forEach(sale => {
        const date = new Date(sale.date);
        html += `
            <tr>
                <td>${date.toLocaleString()}</td>
                <td>${sale.customerName || 'N/A'}</td>
                <td>${sale.customerPhone || 'N/A'}</td>
                <td>${sale.productName}</td>
                <td>${sale.quantity}</td>
                <td>Rs. ${sale.price.toFixed(2)}</td>
                <td><strong>Rs. ${sale.total.toFixed(2)}</strong></td>
            </tr>
        `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

// Update Dashboard
function updateDashboard() {
    document.getElementById('totalProducts').textContent = products.length;
    document.getElementById('availableProducts').textContent = products.filter(p => p.quantity > 0).length;
    document.getElementById('totalSales').textContent = sales.length;
    
    const totalRevenue = sales.reduce((sum, sale) => sum + sale.total, 0);
const revenueElement = document.getElementById('totalRevenue');

if (revenueVisible) {
    revenueElement.textContent = 'Rs. ' + totalRevenue.toFixed(2);
    document.getElementById('eyeIcon').className = 'fas fa-eye';
} else {
    revenueElement.textContent = 'Rs. ******';
    document.getElementById('eyeIcon').className = 'fas fa-eye-slash';
}
    // Display inventory
    const container = document.getElementById('dashboardInventory');
    
    if (products.length === 0) {
        container.innerHTML = '<div class="no-data">No products in inventory</div>';
        return;
    }

    let html = `
        <table>
            <thead>
                <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Stock</th>
                    <th>Status</th>
                </tr>
            </thead>
            <tbody>
    `;

    products.forEach(product => {
        const status = getProductStatus(product.quantity);
        html += `
            <tr>
                <td>${product.name}</td>
                <td>${product.category}</td>
                <td>${product.quantity}</td>
                <td><span class="status-badge ${status.class}">${status.text}</span></td>
            </tr>
        `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

// Show message
function showMessage(elementId, message, type) {
    const messageEl = document.getElementById(elementId);
    messageEl.textContent = message;
    messageEl.className = `message ${type} show`;
    
    setTimeout(() => {
        messageEl.classList.remove('show');
    }, 3000);
}

// Save data to localStorage
function saveData() {
    localStorage.setItem('products', JSON.stringify(products));
    localStorage.setItem('sales', JSON.stringify(sales));
}

// Initialize on page load
window.onload = function() {
    updateDashboard();
    displayProducts();
};
// Toggle Revenue Visibility
function toggleRevenue() {
    revenueVisible = !revenueVisible;
    localStorage.setItem('revenueVisible', JSON.stringify(revenueVisible));
    updateDashboard();
}