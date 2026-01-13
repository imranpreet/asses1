// User Authentication
let currentUser = null;
let cart = [];

// Load cart and check login on all pages
window.addEventListener('DOMContentLoaded', () => {
    loadCart();
    checkLoginStatus();
    updateCartDisplay();
    
    // Page-specific initializations
    const currentPage = window.location.pathname.split('/').pop();
    
    if (currentPage === 'cart.html') {
        displayCartPage();
    } else if (currentPage === 'checkout.html') {
        initCheckout();
    } else if (currentPage === 'login.html') {
        initLoginPage();
    } else {
        initProductPage();
    }
});

// Check Login Status
function checkLoginStatus() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        updateLoginDisplay();
    }
}

// Update Login Display
function updateLoginDisplay() {
    const loginBtn = document.getElementById('loginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    
    if (currentUser) {
        if (loginBtn) {
            loginBtn.style.display = 'none';
        }
        if (logoutBtn) {
            logoutBtn.style.display = 'flex';
            logoutBtn.querySelector('span').textContent = currentUser.name;
        }
    } else {
        if (loginBtn) {
            loginBtn.style.display = 'flex';
        }
        if (logoutBtn) {
            logoutBtn.style.display = 'none';
        }
    }
}

// Logout
function setupLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            currentUser = null;
            localStorage.removeItem('currentUser');
            updateLoginDisplay();
            showSuccessMessage('Logged out successfully!');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        });
    }
}

setupLogout();

// Initialize Product Page (Home and Products pages)
function initProductPage() {
    const addToCartBtns = document.querySelectorAll('.add-to-cart-btn');
    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            if (!currentUser) {
                showErrorMessage('Please login to add items to cart');
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 1500);
                return;
            }
            const id = btn.getAttribute('data-id');
            const name = btn.getAttribute('data-name');
            const price = parseFloat(btn.getAttribute('data-price'));
            addToCart(id, name, price);
            showCartNotification(`${name} added to cart!`);
        });
    });

    // Buy Now modal logic
    const buyNowBtns = document.querySelectorAll('.buy-now-btn');
    buyNowBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const productCard = btn.closest('.product-card');
            if (!productCard) return;
            const img = productCard.querySelector('.product-image img').src;
            const name = productCard.querySelector('.product-name').textContent;
            const desc = productCard.querySelector('.product-description').textContent;
            const price = productCard.querySelector('.product-price').textContent;
            const id = btn.getAttribute('data-id');
            showProductModal({ id, img, name, desc, price });
        });
    });
    // Modal close logic
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            closeProductModal();
        }
        if (e.target.classList.contains('modal-close')) {
            closeProductModal();
        }
    });
}

function showProductModal(product) {
    const modal = document.getElementById('productModal');
    const modalContent = document.getElementById('modalContent');
    modalContent.innerHTML = `
        <button class="modal-close">&times;</button>
        <img src="${product.img}" alt="${product.name}" />
        <h3>${product.name}</h3>
        <p>${product.desc}</p>
        <div class="modal-price">${product.price}</div>
        <button class="add-to-cart-btn" data-id="${product.id}" data-name="${product.name}" data-price="${parseFloat(product.price.replace(/[^\d.]/g, ''))}">
            <i class="fas fa-cart-plus"></i> Add to Cart
        </button>
    `;
    modal.classList.add('show');
    // Add event for modal's add to cart
    const modalAddBtn = modalContent.querySelector('.add-to-cart-btn');
    if (modalAddBtn) {
        modalAddBtn.addEventListener('click', (e) => {
            if (!currentUser) {
                showErrorMessage('Please login to add items to cart');
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 1500);
                return;
            }
            const id = modalAddBtn.getAttribute('data-id');
            const name = modalAddBtn.getAttribute('data-name');
            const price = parseFloat(modalAddBtn.getAttribute('data-price'));
            addToCart(id, name, price);
            showCartNotification(`${name} added to cart!`);
            closeProductModal();
        });
    }
}

function closeProductModal() {
    const modal = document.getElementById('productModal');
    modal.classList.remove('show');
}

function showCartNotification(message) {
    const notif = document.getElementById('cartNotification');
    notif.textContent = message;
    notif.classList.add('show');
    setTimeout(() => {
        notif.classList.remove('show');
    }, 1800);
}


// Add to Cart
function addToCart(id, name, price) {
    const existingItem = cart.find(item => item.id === id);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ id, name, price, quantity: 1 });
    }
    
    saveCart();
    updateCartDisplay();
    showSuccessMessage(`${name} added to cart!`);
}

// Update Cart Display (badge)
function updateCartDisplay() {
    const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountElements = document.querySelectorAll('.cart-count');
    cartCountElements.forEach(el => {
        el.textContent = cartCount;
    });
}

// Display Cart Page
function displayCartPage() {
    const cartItemsList = document.getElementById('cartItemsList');
    
    if (cart.length === 0) {
        cartItemsList.innerHTML = `
            <div class="empty-cart-message">
                <i class="fas fa-shopping-cart"></i>
                <h3>Your cart is empty</h3>
                <p>Add some delicious honey to your cart!</p>
                <a href="products.html" class="cta-btn" style="display: inline-block; margin-top: 1rem;">
                    Browse Products
                </a>
            </div>
        `;
        updateCartTotals(0);
        return;
    }
    
    let html = '';
    cart.forEach(item => {
        html += `
            <div class="cart-item" data-id="${item.id}">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <div class="cart-item-price">$${item.price.toFixed(2)} each</div>
                </div>
                <div class="cart-item-actions">
                    <div class="quantity-controls">
                        <button class="quantity-btn decrease-btn" data-id="${item.id}">-</button>
                        <span class="quantity-display">${item.quantity}</span>
                        <button class="quantity-btn increase-btn" data-id="${item.id}">+</button>
                    </div>
                    <button class="remove-btn" data-id="${item.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    });
    
    cartItemsList.innerHTML = html;
    
    // Add event listeners
    document.querySelectorAll('.increase-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            increaseQuantity(btn.getAttribute('data-id'));
            displayCartPage();
        });
    });
    
    document.querySelectorAll('.decrease-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            decreaseQuantity(btn.getAttribute('data-id'));
            displayCartPage();
        });
    });
    
    document.querySelectorAll('.remove-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            removeFromCart(btn.getAttribute('data-id'));
            displayCartPage();
        });
    });
    
    updateCartTotals();
}

// Update Cart Totals
function updateCartTotals(subtotal = null) {
    if (subtotal === null) {
        subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }
    
    const shipping = subtotal > 0 ? 5.99 : 0;
    const tax = subtotal * 0.08; // 8% tax
    const total = subtotal + shipping + tax;
    
    const subtotalEl = document.getElementById('subtotal');
    const shippingEl = document.getElementById('shipping');
    const taxEl = document.getElementById('tax');
    const totalEl = document.getElementById('totalAmount');
    
    if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;
    if (shippingEl) shippingEl.textContent = subtotal > 0 ? `$${shipping.toFixed(2)}` : 'FREE';
    if (taxEl) taxEl.textContent = `$${tax.toFixed(2)}`;
    if (totalEl) totalEl.textContent = `$${total.toFixed(2)}`;
}

// Increase Quantity
function increaseQuantity(id) {
    const item = cart.find(item => item.id === id);
    if (item) {
        item.quantity++;
        saveCart();
        updateCartDisplay();
    }
}

// Decrease Quantity
function decreaseQuantity(id) {
    const item = cart.find(item => item.id === id);
    if (item && item.quantity > 1) {
        item.quantity--;
        saveCart();
        updateCartDisplay();
    }
}

// Remove from Cart
function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCartDisplay();
    showSuccessMessage('Item removed from cart');
}

// Save Cart to localStorage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Load Cart from localStorage
function loadCart() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
}

// Initialize Checkout Page
function initCheckout() {
    if (!currentUser) {
        showErrorMessage('Please login to checkout');
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 1500);
        return;
    }
    
    if (cart.length === 0) {
        showErrorMessage('Your cart is empty!');
        setTimeout(() => {
            window.location.href = 'products.html';
        }, 1500);
        return;
    }
    
    // Fill user email
    const emailInput = document.getElementById('emailCheckout');
    if (emailInput && currentUser) {
        emailInput.value = currentUser.email;
    }
    
    // Display checkout items
    displayCheckoutItems();
    
    // Payment method toggle
    const paymentRadios = document.querySelectorAll('input[name="paymentMethod"]');
    const cardDetails = document.getElementById('cardDetails');
    
    paymentRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.value === 'card') {
                cardDetails.style.display = 'block';
            } else {
                cardDetails.style.display = 'none';
            }
        });
    });
    
    // Handle form submission
    const checkoutForm = document.getElementById('checkoutForm');
    checkoutForm.addEventListener('submit', handleCheckoutSubmit);
}

// Display Checkout Items
function displayCheckoutItems() {
    const checkoutCartItems = document.getElementById('checkoutCartItems');
    
    let html = '';
    cart.forEach(item => {
        html += `
            <div class="checkout-item">
                <div class="checkout-item-info">
                    <h4>${item.name}</h4>
                    <p>Qty: ${item.quantity} × $${item.price.toFixed(2)}</p>
                </div>
                <div class="checkout-item-price">
                    $${(item.price * item.quantity).toFixed(2)}
                </div>
            </div>
        `;
    });
    
    checkoutCartItems.innerHTML = html;
    
    // Update totals
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 5.99;
    const tax = subtotal * 0.08;
    const total = subtotal + shipping + tax;
    
    document.getElementById('checkoutSubtotal').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('checkoutShipping').textContent = `$${shipping.toFixed(2)}`;
    document.getElementById('checkoutTax').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('checkoutTotal').textContent = `$${total.toFixed(2)}`;
}

// Handle Checkout Submit
function handleCheckoutSubmit(e) {
    e.preventDefault();
    
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;
    const total = document.getElementById('checkoutTotal').textContent;
    
    // Create order
    const order = {
        user: currentUser,
        items: cart,
        total: total,
        paymentMethod: paymentMethod,
        date: new Date().toISOString()
    };
    
    // Save to orders history
    let orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
    
    // Clear cart
    cart = [];
    saveCart();
    updateCartDisplay();
    
    // Show success and redirect
    showSuccessMessage(`Order placed successfully! Total: ${total}`);
    
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 2000);
}

// Initialize Login Page
function initLoginPage() {
    // Toggle between login and signup
    const showSignup = document.getElementById('showSignup');
    const showLogin = document.getElementById('showLogin');
    const loginBox = document.getElementById('loginBox');
    const signupBox = document.getElementById('signupBox');
    
    if (showSignup) {
        showSignup.addEventListener('click', (e) => {
            e.preventDefault();
            loginBox.style.display = 'none';
            signupBox.style.display = 'block';
        });
    }
    
    if (showLogin) {
        showLogin.addEventListener('click', (e) => {
            e.preventDefault();
            signupBox.style.display = 'none';
            loginBox.style.display = 'block';
        });
    }
    
    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Signup form
    const signupForm = document.getElementById('signupForm');
    if (signupForm) {
        signupForm.addEventListener('submit', handleSignup);
    }
}

// Handle Login
function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        currentUser = {
            name: user.name,
            email: user.email
        };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        showSuccessMessage(`Welcome back, ${user.name}!`);
        
        setTimeout(() => {
            window.location.href = 'products.html';
        }, 1000);
    } else {
        showErrorMessage('Invalid email or password. Please try again.');
    }
}

// Handle Signup
function handleSignup(e) {
    e.preventDefault();
    
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    
    const users = JSON.parse(localStorage.getItem('users')) || [];
    
    if (users.find(u => u.email === email)) {
        showErrorMessage('Email already registered. Please login instead.');
        return;
    }
    
    users.push({ name, email, password });
    localStorage.setItem('users', JSON.stringify(users));
    
    currentUser = { name, email };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    showSuccessMessage(`Account created! Welcome, ${name}!`);
    
    setTimeout(() => {
        window.location.href = 'products.html';
    }, 1000);
}

// Success Message
function showSuccessMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'success-message';
    messageDiv.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
    document.body.appendChild(messageDiv);
    
    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
}

// Error Message
function showErrorMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'success-message';
    messageDiv.style.background = '#f44336';
    messageDiv.innerHTML = `<i class="fas fa-exclamation-circle"></i> ${message}`;
    document.body.appendChild(messageDiv);
    
    setTimeout(() => {
        messageDiv.remove();
    }, 3000);
}
