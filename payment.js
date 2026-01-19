// Payment page functionality
document.addEventListener('DOMContentLoaded', function() {
    // Get cart data from localStorage or session
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Display cart items in order summary
    renderOrderSummary(cart);
    
    // Set up payment method selection
    setupPaymentMethods();
    
    // Handle form submission
    document.getElementById('deliveryForm').addEventListener('submit', handlePaymentSubmit);
});

// Render order summary
function renderOrderSummary(cart) {
    const summaryItemsContainer = document.getElementById('summaryItems');
    const subtotalElement = document.getElementById('subtotal');
    const taxElement = document.getElementById('tax');
    const totalElement = document.getElementById('total');
    
    if (cart.length === 0) {
        summaryItemsContainer.innerHTML = '<p>Your cart is empty</p>';
        return;
    }
    
    let subtotal = 0;
    let html = '';
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        html += `
            <div class="summary-item">
                <div class="summary-item-info">
                    <h4>${item.name}</h4>
                    <p>Qty: ${item.quantity} × $${item.price.toFixed(2)}</p>
                </div>
                <div class="summary-item-price">
                    $${itemTotal.toFixed(2)}
                </div>
            </div>
        `;
    });
    
    summaryItemsContainer.innerHTML = html;
    
    const deliveryFee = 2.99;
    const tax = subtotal * 0.08; // 8% tax
    const total = subtotal + deliveryFee + tax;
    
    subtotalElement.textContent = `$${subtotal.toFixed(2)}`;
    taxElement.textContent = `$${tax.toFixed(2)}`;
    totalElement.textContent = `$${total.toFixed(2)}`;
}

// Set up payment methods
function setupPaymentMethods() {
    const paymentOptions = document.querySelectorAll('.payment-option');
    const cardDetails = document.getElementById('cardDetails');
    const paypalDetails = document.getElementById('paypalDetails');
    const cashDetails = document.getElementById('cashDetails');
    
    paymentOptions.forEach(option => {
        option.addEventListener('click', function() {
            // Remove active class from all options
            paymentOptions.forEach(opt => opt.classList.remove('active'));
            // Add active class to clicked option
            this.classList.add('active');
            
            // Show/hide payment details based on selection
            const method = this.dataset.method;
            cardDetails.style.display = method === 'card' ? 'block' : 'none';
            paypalDetails.style.display = method === 'paypal' ? 'block' : 'none';
            cashDetails.style.display = method === 'cash' ? 'block' : 'none';
        });
    });
}

// Handle payment form submission
function handlePaymentSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const paymentMethod = document.querySelector('.payment-option.active').dataset.method;
    
    // Validate form fields based on payment method
    if (!validateForm(form, paymentMethod)) {
        return;
    }
    
    // Process payment based on method
    processPayment(paymentMethod);
}

// Validate form fields
function validateForm(form, paymentMethod) {
    const fullName = form.querySelector('input[type="text"]').value;
    const email = form.querySelector('input[type="email"]').value;
    const phone = form.querySelector('input[type="tel"]').value;
    const address = form.querySelector('textarea').value;
    
    // Basic validation for delivery information
    if (!fullName || !email || !phone || !address) {
        alert('Please fill in all delivery information fields.');
        return false;
    }
    
    // Validation for payment method details
    if (paymentMethod === 'card') {
        const cardNumber = document.querySelector('#cardDetails input[type="text"]').value;
        const expiry = document.querySelector('#cardDetails input[type="text"][placeholder="MM/YY"]').value;
        const cvv = document.querySelector('#cardDetails input[type="text"][placeholder="CVV"]').value;
        
        if (!cardNumber || !expiry || !cvv) {
            alert('Please fill in all card details.');
            return false;
        }
        
        // Basic validation for card number (16 digits)
        if (!/^\d{16,19}$/.test(cardNumber.replace(/\s/g, ''))) {
            alert('Please enter a valid card number.');
            return false;
        }
        
        // Basic validation for expiry date (MM/YY format)
        if (!/^\d{2}\/\d{2}$/.test(expiry)) {
            alert('Please enter a valid expiry date (MM/YY).');
            return false;
        }
        
        // Basic validation for CVV (3-4 digits)
        if (!/^\d{3,4}$/.test(cvv)) {
            alert('Please enter a valid CVV.');
            return false;
        }
    } else if (paymentMethod === 'paypal') {
        const paypalEmail = document.querySelector('#paypalDetails input[type="email"]').value;
        const paypalPassword = document.querySelector('#paypalDetails input[type="password"]').value;
        
        if (!paypalEmail || !paypalPassword) {
            alert('Please fill in your PayPal credentials.');
            return false;
        }
    }
    
    return true;
}

// Process payment
function processPayment(method) {
    // Show loading state
    const submitBtn = document.querySelector('.checkout-form button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Processing...';
    submitBtn.disabled = true;
    
    // Simulate payment processing
    setTimeout(() => {
        // Payment successful
        showConfirmation();
        
        // Reset button
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }, 2000);
}

// Show order confirmation
function showConfirmation() {
    // Clear cart
    localStorage.removeItem('cart');
    
    // Show confirmation message
    alert('Your order has been placed successfully! You will receive a confirmation email shortly.');
    
    // Redirect to home page
    window.location.href = 'index.html';
}

// Add some CSS for payment page specific styles
const paymentStyles = `
.checkout-container {
    display: grid;
    grid-template-columns: 2fr 1fr;
    gap: 2rem;
    margin-top: 2rem;
}

.checkout-form {
    background: white;
    padding: 2rem;
    border-radius: 10px;
    box-shadow: 0 5px 15px rgba(0,0,0,0.1);
}

.form-row {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1rem;
    margin-bottom: 1rem;
}

.checkout-form input,
.checkout-form textarea {
    width: 100%;
    padding: 12px;
    border: 1px solid #ddd;
    border-radius: 5px;
    font-size: 1rem;
    margin-bottom: 1rem;
}

.payment-options {
    display: flex;
    gap: 1rem;
    margin-bottom: 1.5rem;
    flex-wrap: wrap;
}

.payment-option {
    flex: 1;
    padding: 1rem;
    border: 2px solid #ddd;
    border-radius: 8px;
    text-align: center;
    cursor: pointer;
    transition: all 0.3s;
}

.payment-option:hover,
.payment-option.active {
    border-color: #ff6b35;
    background: #fff5f2;
}

.payment-option i {
    font-size: 1.5rem;
    margin-bottom: 0.5rem;
    color: #ff6b35;
}

.payment-details {
    background: #f8f9fa;
    padding: 1.5rem;
    border-radius: 8px;
    margin-bottom: 1.5rem;
}

.payment-details input {
    margin-bottom: 1rem;
}

.order-summary {
    background: white;
    padding: 1.5rem;
    border-radius: 10px;
    box-shadow: 0 5px 15px rgba(0,0,0,0.1);
    height: fit-content;
}

.summary-item {
    display: flex;
    justify-content: space-between;
    padding: 1rem 0;
    border-bottom: 1px solid #eee;
}

.summary-item:last-child {
    border-bottom: none;
}

.summary-item-info h4 {
    margin-bottom: 0.5rem;
    font-size: 1rem;
}

.summary-item-info p {
    color: #666;
    font-size: 0.9rem;
}

.summary-totals {
    margin-top: 1rem;
}

.summary-row {
    display: flex;
    justify-content: space-between;
    margin-bottom: 0.5rem;
}

.summary-divider {
    height: 1px;
    background: #ddd;
    margin: 0.5rem 0;
}

.total-row {
    font-weight: bold;
    font-size: 1.1rem;
    margin-top: 0.5rem;
}

.payment-section {
    padding: 100px 0 2rem;
    background: #f8f9fa;
}

@media (max-width: 768px) {
    .checkout-container {
        grid-template-columns: 1fr;
    }
    
    .payment-options {
        flex-direction: column;
    }
    
    .form-row {
        grid-template-columns: 1fr;
    }
}
`;

// Add the payment styles to the page
const styleSheet = document.createElement('style');
styleSheet.textContent = paymentStyles;
document.head.appendChild(styleSheet);