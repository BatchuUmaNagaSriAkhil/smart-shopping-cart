// --- DATA LAYER ---
// Task 1a: Array of 10 products with updated Indian Rupee pricing
const products = [
    { id: 101, name: "Wireless Mouse", category: "Electronics", price: 1299.00 },
    { id: 102, name: "Mechanical Keyboard", category: "Electronics", price: 4500.00 },
    { id: 103, name: "Leather Backpack", category: "Accessories", price: 2499.00 },
    { id: 104, name: "Hardbound Notebook", category: "Stationery", price: 250.00 },
    { id: 105, name: "Gel Pens (10 Pack)", category: "Stationery", price: 150.00 },
    { id: 106, name: "Bluetooth Headphones", category: "Electronics", price: 3999.00 },
    { id: 107, name: "Minimalist Wallet", category: "Accessories", price: 999.00 },
    { id: 108, name: "Desk Mat / Pad", category: "Stationery", price: 750.00 },
    { id: 109, name: "USB-C Hub Multiport", category: "Electronics", price: 1899.00 },
    { id: 110, name: "Stainless Water Bottle", category: "Accessories", price: 650.00 }
];

// Global App States
let cart = [];
let activeDiscountRate = 0; 
const validCoupons = { "SAVE10": 0.10, "SAVE20": 0.20 };

// DOM Targets
const productsGrid = document.getElementById('products-grid');
const searchBox = document.getElementById('search-box');
const filterSelect = document.getElementById('filter-select');
const cartItemsContainer = document.getElementById('cart-items-container');

// --- TASK 1: PRODUCT CATALOG LOGIC ---
function renderProducts(filterCategory = "All", searchTerm = "") {
    productsGrid.innerHTML = "";
    
    const filtered = products.filter(product => {
        const matchesCategory = filterCategory === "All" || product.category === filterCategory;
        const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {
        productsGrid.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: #888; padding: 20px;">No products found.</p>`;
        return;
    }

    filtered.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div>
                <div class="product-cat">${product.category}</div>
                <div class="product-name">${product.name}</div>
            </div>
            <div>
                <div class="product-price">₹${product.price.toFixed(2)}</div>
                <button class="btn" onclick="addToCart(${product.id})">Add to Cart</button>
            </div>
        `;
        productsGrid.appendChild(card);
    });
}

// Search and Filter Observers
searchBox.addEventListener('input', () => renderProducts(filterSelect.value, searchBox.value));
filterSelect.addEventListener('change', () => renderProducts(filterSelect.value, searchBox.value));


// --- TASK 2: SHOPPING CART LOGIC ---
window.addToCart = function(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...product, quantity: 1 });
    }
    updateCartUI();
};

window.changeQuantity = function(productId, delta) {
    const item = cart.find(item => item.id === productId);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
        removeFromCart(productId);
    } else {
        updateCartUI();
    }
};

window.removeFromCart = function(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCartUI();
};

function updateCartUI() {
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `<p style="color: #777; text-align: center; padding: 20px 0;">Your cart is empty.</p>`;
        document.getElementById('cart-count-badge').innerText = "(0)";
        document.getElementById('summary-items').innerText = "0";
        document.getElementById('summary-subtotal').innerText = "0.00";
        document.getElementById('summary-discount').innerText = "0.00";
        document.getElementById('discount-row').style.display = 'none';
        document.getElementById('summary-total').innerText = "0.00";
        return;
    }

    cartItemsContainer.innerHTML = "";
    let totalItems = 0;
    let subtotal = 0;

    cart.forEach(item => {
        totalItems += item.quantity;
        subtotal += item.price * item.quantity;

        const itemRow = document.createElement('div');
        itemRow.className = 'cart-item';
        itemRow.innerHTML = `
            <div class="cart-item-details">
                <div><strong>${item.name}</strong></div>
                <div style="color: #666; font-size:0.85rem;">₹${item.price.toFixed(2)} each</div>
                <div class="qty-controls">
                    <button class="qty-btn" onclick="changeQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button class="qty-btn" onclick="changeQuantity(${item.id}, 1)">+</button>
                </div>
            </div>
            <div style="text-align: right;">
                <div><strong>₹${(item.price * item.quantity).toFixed(2)}</strong></div>
                <button class="remove-btn" onclick="removeFromCart(${item.id})">Remove</button>
            </div>
        `;
        cartItemsContainer.appendChild(itemRow);
    });

    let discountAmount = subtotal * activeDiscountRate;
    let grandTotal = subtotal - discountAmount;

    document.getElementById('cart-count-badge').innerText = `(${totalItems})`;
    document.getElementById('summary-items').innerText = totalItems;
    document.getElementById('summary-subtotal').innerText = subtotal.toFixed(2);
    
    if (discountAmount > 0) {
        document.getElementById('summary-discount').innerText = discountAmount.toFixed(2);
        document.getElementById('discount-row').style.display = 'flex';
    } else {
        document.getElementById('discount-row').style.display = 'none';
    }
    document.getElementById('summary-total').innerText = grandTotal.toFixed(2);
}

// --- TASK 3: COUPON & CHECKOUT LOGIC ---
document.getElementById('coupon-btn').addEventListener('click', () => {
    const code = document.getElementById('coupon-input').value.trim().toUpperCase();
    const msgEl = document.getElementById('coupon-msg');

    if (validCoupons.hasOwnProperty(code)) {
        activeDiscountRate = validCoupons[code];
        msgEl.innerText = `Coupon ${code} applied successfully (${activeDiscountRate * 100}% off)!`;
        msgEl.className = "coupon-msg success";
        updateCartUI();
    } else {
        activeDiscountRate = 0;
        msgEl.innerText = "Invalid coupon code. Try SAVE10 or SAVE20.";
        msgEl.className = "coupon-msg error";
        updateCartUI();
    }
});

document.getElementById('checkout-btn').addEventListener('click', () => {
    if (cart.length === 0) {
        alert("Your cart is empty. Add products before checking out!");
        return;
    }

    let subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    let discount = subtotal * activeDiscountRate;
    let totalAfterDiscount = subtotal - discount;
    let gstTax = totalAfterDiscount * 0.18; // 18% GST calculation
    let grandTotal = totalAfterDiscount + gstTax;

    // Populate Invoice Elements
    document.getElementById('inv-number').innerText = "INV-" + Math.floor(100000 + Math.random() * 900000);
    document.getElementById('inv-date').innerText = new Date().toLocaleString();
    
    const invItemsBody = document.getElementById('invoice-items');
    invItemsBody.innerHTML = "";
    
    cart.forEach(item => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.name}</td>
            <td>${item.quantity}</td>
            <td style="text-align: right;">₹${(item.price * item.quantity).toFixed(2)}</td>
        `;
        invItemsBody.appendChild(row);
    });

    document.getElementById('inv-tax').innerText = gstTax.toFixed(2);
    document.getElementById('inv-discount').innerText = discount.toFixed(2);
    document.getElementById('inv-grand-total').innerText = grandTotal.toFixed(2);

    // Toggle Panels
    document.getElementById('invoice-panel').classList.remove('hidden');
    document.getElementById('cart-panel').classList.add('hidden');

    // Reset State (Clear Cart Automatically)
    cart = [];
    activeDiscountRate = 0;
    document.getElementById('coupon-input').value = "";
    document.getElementById('coupon-msg').innerText = "";
    updateCartUI();
});

document.getElementById('close-invoice-btn').addEventListener('click', () => {
    document.getElementById('invoice-panel').classList.add('hidden');
    document.getElementById('cart-panel').classList.remove('hidden');
});

// Run Initial Build
renderProducts();