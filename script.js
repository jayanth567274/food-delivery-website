// Sample menu data
const menuData = [
    {
        id: 1,
        name: "Margherita Pizza",
        description: "Classic pizza with tomato sauce and mozzarella cheese",
        price: 12.99,
        category: "pizza",
        image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 2,
        name: "Pepperoni Pizza",
        description: "Delicious pepperoni with melted cheese and herbs",
        price: 14.99,
        category: "pizza",
        image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 3,
        name: "Cheese Burger",
        description: "Juicy beef burger with cheese, lettuce, and tomato",
        price: 9.99,
        category: "burger",
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 4,
        name: "Chicken Burger",
        description: "Crispy chicken breast with special sauce and vegetables",
        price: 10.99,
        category: "burger",
        image: "https://images.unsplash.com/photo-1553979459-22210c79fb1e?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 5,
        name: "Greek Salad",
        description: "Fresh salad with feta cheese, olives, and vinaigrette",
        price: 8.99,
        category: "salad",
        image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 6,
        name: "Caesar Salad",
        description: "Romaine lettuce with Caesar dressing and croutons",
        price: 9.49,
        category: "salad",
        image: "https://images.unsplash.com/photo-1551218808-94e220e084d2?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 7,
        name: "Chocolate Cake",
        description: "Rich chocolate cake with chocolate ganache",
        price: 6.99,
        category: "dessert",
        image: "https://images.unsplash.com/photo-1499636136210-6f4ee91be041?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 8,
        name: "Ice Cream Sundae",
        description: "Vanilla ice cream with hot fudge and cherries",
        price: 5.99,
        category: "dessert",
        image: "https://images.unsplash.com/photo-1574210541933-90a5410a1e8a?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80"
    }
];

// Cart functionality
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

// DOM Elements
const menuItemsContainer = document.getElementById('menuItems');
const cartItemsContainer = document.getElementById('cartItems');
const totalAmountElement = document.getElementById('totalAmount');
const cartCountElement = document.querySelector('.cart-count');
const loginModal = document.getElementById('loginModal');
const cartModal = document.getElementById('cartModal');
const loginBtn = document.getElementById('loginBtn');

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    renderMenuItems();
    setupEventListeners();
});

// Render menu items
function renderMenuItems(category = 'all') {
    menuItemsContainer.innerHTML = '';
    
    const filteredItems = category === 'all' 
        ? menuData 
        : menuData.filter(item => item.category === category);
    
    filteredItems.forEach(item => {
        const menuItemElement = document.createElement('div');
        menuItemElement.className = 'menu-item';
        menuItemElement.innerHTML = `
            <img src="${item.image}" alt="${item.name}">
            <div class="menu-item-content">
                <h3>${item.name}</h3>
                <p>${item.description}</p>
                <div class="menu-item-price">
                    <span>$${item.price.toFixed(2)}</span>
                    <button class="add-to-cart" onclick="addToCart(${item.id})">Add to Cart</button>
                </div>
            </div>
        `;
        menuItemsContainer.appendChild(menuItemElement);
    });
}

// Add item to cart
function addToCart(itemId) {
    const item = menuData.find(item => item.id === itemId);
    if (!item) return;
    
    const existingItem = cart.find(cartItem => cartItem.id === itemId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...item,
            quantity: 1
        });
    }
    
    updateCartDisplay();
    saveCartToLocalStorage();
    showNotification(`${item.name} added to cart!`);
}

// Remove item from cart
function removeFromCart(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    updateCartDisplay();
    saveCartToLocalStorage();
}

// Update item quantity in cart
function updateQuantity(itemId, change) {
    const item = cart.find(item => item.id === itemId);
    if (!item) return;
    
    item.quantity += change;
    if (item.quantity <= 0) {
        removeFromCart(itemId);
        return;
    }
    
    updateCartDisplay();
}

// Update cart display
function updateCartDisplay() {
    // Update cart count
    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountElement.textContent = totalCount;
    
    // Update cart items
    cartItemsContainer.innerHTML = '';
    cart.forEach(item => {
        const cartItemElement = document.createElement('div');
        cartItemElement.className = 'cart-item';
        cartItemElement.innerHTML = `
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>$${item.price.toFixed(2)} x ${item.quantity}</p>
            </div>
            <div class="cart-item-actions">
                <div class="cart-item-quantity">
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                </div>
                <span class="remove-item" onclick="removeFromCart(${item.id})">
                    <i class="fas fa-trash"></i>
                </span>
            </div>
        `;
        cartItemsContainer.appendChild(cartItemElement);
    });
    
    // Update total
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    totalAmountElement.textContent = total.toFixed(2);
    
    // Update login button text if user is logged in
    if (currentUser) {
        loginBtn.textContent = currentUser.name;
    }
}

// Save cart to localStorage
function saveCartToLocalStorage() {
    localStorage.setItem('cart', JSON.stringify(cart));
    
    if (currentUser) {
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
    }
}

// Show notification
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #4CAF50;
        color: white;
        padding: 15px 20px;
        border-radius: 5px;
        z-index: 3000;
        animation: slideIn 0.3s ease-in-out;
    `;
    notification.textContent = message;
    
    // Add animation style if not exists
    if (!document.querySelector('#notification-style')) {
        const style = document.createElement('style');
        style.id = 'notification-style';
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
    }
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Set up event listeners
function setupEventListeners() {
    // Modal close buttons
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', function() {
            this.closest('.modal').style.display = 'none';
        });
    });

    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.style.display = 'none';
        }
    });

    // Category filters
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            renderMenuItems(this.dataset.category);
        });
    });

    // Auth tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const tab = this.dataset.tab;
            document.getElementById('loginForm').style.display = tab === 'login' ? 'block' : 'none';
            document.getElementById('signupForm').style.display = tab === 'signup' ? 'block' : 'none';
        });
    });

    // Login form submission
    document.getElementById('loginForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const email = this.querySelector('input[type="email"]').value;
        const password = this.querySelector('input[type="password"]').value;
        
        // Simple validation
        if (email && password) {
            currentUser = { email, name: email.split('@')[0] };
            showNotification('Login successful!');
            loginModal.style.display = 'none';
            loginBtn.textContent = currentUser.name;
        } else {
            showNotification('Please enter valid credentials');
        }
    });

    // Signup form submission
    document.getElementById('signupForm').addEventListener('submit', function(e) {
        e.preventDefault();
        const name = this.querySelector('input[type="text"]').value;
        const email = this.querySelectorAll('input[type="email"]')[1].value;
        const password = this.querySelectorAll('input[type="password"]')[0].value;
        const confirmPassword = this.querySelectorAll('input[type="password"]')[1].value;
        
        if (password !== confirmPassword) {
            showNotification('Passwords do not match');
            return;
        }
        
        if (name && email && password) {
            currentUser = { email, name };
            showNotification('Account created successfully!');
            loginModal.style.display = 'none';
            loginBtn.textContent = currentUser.name;
        } else {
            showNotification('Please fill all fields');
        }
    });

    // Cart icon click
    document.querySelector('.cart-icon').addEventListener('click', function() {
        if (cart.length === 0) {
            showNotification('Your cart is empty');
            return;
        }
        cartModal.style.display = 'block';
    });
}

// Scroll to section
function scrollToSection(sectionId) {
    document.getElementById(sectionId).scrollIntoView({ behavior: 'smooth' });
}

// Proceed to checkout
function proceedToCheckout() {
    if (!currentUser) {
        showNotification('Please log in first');
        loginModal.style.display = 'block';
        return;
    }
    
    if (cart.length === 0) {
        showNotification('Your cart is empty');
        return;
    }
    
    // Hide cart modal and show payment page
    cartModal.style.display = 'none';
    showPaymentPage();
}

// Show payment page
function showPaymentPage() {
    // Save cart to localStorage before redirecting
    saveCartToLocalStorage();
    
    // Redirect to payment page
    window.location.href = 'payment.html';
}

// Close payment page
function closePaymentPage() {
    const paymentPage = document.querySelector('.payment-page');
    if (paymentPage) {
        paymentPage.remove();
    }
}

// Complete order
function completeOrder() {
    const address = document.getElementById('address').value;
    if (!address) {
        showNotification('Please enter your delivery address');
        return;
    }
    
    // Show confirmation
    showNotification('Order placed successfully! Your food will be delivered soon.');
    
    // Clear cart
    // Clear cart
    cart = [];
    updateCartDisplay();
    saveCartToLocalStorage();
    
    // Show success message
    alert('Order placed successfully! Your food will be delivered soon.');
    
    // Redirect to home page
    window.location.href = 'index.html';
}

// Make functions available globally
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.scrollToSection = scrollToSection;
window.proceedToCheckout = proceedToCheckout;