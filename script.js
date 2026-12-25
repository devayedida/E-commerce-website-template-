
/* =====================================================
   FRAMEON - COMPLETE SHOPPING CART SYSTEM
   ===================================================== */

// 1. LOAD SAVED CART

function loadCart() {
    try {
        const saved = JSON.parse(localStorage.getItem("frameonCart"));
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        console.error("Cart loading error:", error);
        return [];
    }
}

let cart = loadCart();


// 2. SAVE CART

function saveCart() {
    localStorage.setItem("frameonCart", JSON.stringify(cart));
}


// 3. FORMAT PRICE

function formatPrice(price) {
    return "$" + Number(price).toFixed(2);
}


// 4. SAFE HTML TEXT

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function(char) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };
        return entities[char];
    });
}


// 5. UPDATE CART COUNT

function updateCartCount() {
    const count = cart.reduce(function(total, item) {
        return total + item.quantity;
    }, 0);

    const desktop = document.getElementById("cart-count");
    const mobile = document.getElementById("mobile-cart-count");

    if (desktop) desktop.textContent = count;
    if (mobile) mobile.textContent = count;
}


// 6. ADD PRODUCT TO CART

function addToCart(product) {
    const existing = cart.find(function(item) {
        return item.id === product.id;
    });

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            quantity: 1
        });
    }

    saveCart();
    updateCartCount();
    renderCart();
    showCartAnimation(product.name);
}


// 7. GET PRODUCT DETAILS

function getProduct(button) {
    const card = button.closest(".pro");

    const imageElement = card ? card.querySelector("img") : null;
    const nameElement = card ? card.querySelector(".des h5") : null;
    const priceElement = card ? card.querySelector(".des h4") : null;

    const name = button.dataset.name ||
        (nameElement ? nameElement.textContent.trim() : "FRAMEON Product");

    const image = button.dataset.image ||
        (imageElement ? imageElement.getAttribute("src") : "");

    const priceValue = button.dataset.price ||
        (priceElement ? priceElement.textContent : "");

    const price = Number(String(priceValue).replace(/[^0-9.]/g, ""));

    const id = button.dataset.id ||
        image ||
        name.toLowerCase().replace(/\s+/g, "-");

    return { id, name, image, price };
}


// 8. ADD TO CART BUTTON CLICK

document.addEventListener("click", function(event) {

    const button = event.target.closest(".add-to-cart");

    if (!button) return;

    event.preventDefault();

    const product = getProduct(button);

    if (
        !product.id ||
        !product.image ||
        !Number.isFinite(product.price) ||
        product.price <= 0
    ) {
        console.error("Invalid product details:", product);
        alert("Product information is missing. Check the product button.");
        return;
    }

    addToCart(product);

    // Keep the original cart icon unchanged
    button.classList.add("added");

    setTimeout(function() {
        button.classList.remove("added");
    }, 700);

});

// 9. PREMIUM CART NOTIFICATION

let toastTimer;

function showCartAnimation(productName) {
    let toast = document.getElementById("cart-toast");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "cart-toast";
        document.body.appendChild(toast);
    }

    toast.innerHTML = `
        <div class="toast-icon">
            <i class="fas fa-check"></i>
        </div>

        <div class="toast-content">
            <strong>Added to your bag</strong>
            <span>${escapeHTML(productName)}</span>
        </div>

        <a href="cart.html" class="toast-link">View Bag →</a>
    `;

    toast.classList.remove("show");
    void toast.offsetWidth;
    toast.classList.add("show");

    const icon = document.querySelector(
        "#lg-bag, #cart-icon, .header-cart"
    );

    if (icon) {
        icon.classList.remove("cart-bounce");
        void icon.offsetWidth;
        icon.classList.add("cart-bounce");
    }

    clearTimeout(toastTimer);

    toastTimer = setTimeout(function() {
        toast.classList.remove("show");
    }, 3000);
}


// 10. DISPLAY CART PRODUCTS

function renderCart() {
    const container = document.getElementById("cart-items");

    if (!container) return;

    container.innerHTML = "";

    const emptyMessage = document.getElementById("empty-cart");

    if (cart.length === 0) {
        if (emptyMessage) emptyMessage.style.display = "block";
        updateCartTotals();
        return;
    }

    if (emptyMessage) emptyMessage.style.display = "none";

    cart.forEach(function(item, index) {
        const row = document.createElement("div");

        row.className = "cart-item";

        row.innerHTML = `
            <img
                src="${escapeHTML(item.image)}"
                alt="${escapeHTML(item.name)}"
                class="cart-product-image"
            >

            <div class="cart-product-details">
                <h4>${escapeHTML(item.name)}</h4>
                <p>${formatPrice(item.price)}</p>
            </div>

            <div class="cart-quantity">
                <button type="button"
                    class="quantity-btn"
                    data-action="decrease"
                    data-index="${index}">−</button>

                <span>${item.quantity}</span>

                <button type="button"
                    class="quantity-btn"
                    data-action="increase"
                    data-index="${index}">+</button>
            </div>

            <strong class="cart-item-total">
                ${formatPrice(item.price * item.quantity)}
            </strong>

            <button type="button"
                class="remove-cart-item"
                data-action="remove"
                data-index="${index}">
                <i class="fas fa-trash"></i>
            </button>
        `;

        container.appendChild(row);
    });

    updateCartTotals();
}


// 11. UPDATE TOTAL PRICE

function updateCartTotals() {
    const subtotal = cart.reduce(function(total, item) {
        return total + item.price * item.quantity;
    }, 0);

    const subtotalElement = document.getElementById("cart-subtotal");
    const totalElement = document.getElementById("cart-total");

    if (subtotalElement) {
        subtotalElement.textContent = formatPrice(subtotal);
    }

    if (totalElement) {
        totalElement.textContent = formatPrice(subtotal);
    }
}


// 12. QUANTITY AND REMOVE BUTTONS

document.addEventListener("click", function(event) {
    const button = event.target.closest("[data-action]");

    if (!button) return;

    const action = button.dataset.action;
    const index = Number(button.dataset.index);

    if (!Number.isInteger(index) || !cart[index]) return;

    if (action === "increase") {
        cart[index].quantity++;
    }

    else if (action === "decrease") {
        cart[index].quantity--;

        if (cart[index].quantity <= 0) {
            cart.splice(index, 1);
        }
    }

    else if (action === "remove") {
        cart.splice(index, 1);
    }

    else {
        return;
    }

    saveCart();
    updateCartCount();
    renderCart();
});


// 13. CLEAR CART

document.addEventListener("click", function(event) {
    const button = event.target.closest("#clear-cart");

    if (!button) return;

    cart = [];

    saveCart();
    updateCartCount();
    renderCart();
});


// 14. INITIALIZE CART

function initializeCart() {
    updateCartCount();
    renderCart();

    console.log("FRAMEON cart system loaded successfully!");
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeCart);
} else {
    initializeCart();
}
