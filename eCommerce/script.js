let cart = [];
let favorites = [];

if (typeof localStorage !== 'undefined') {
    if (localStorage.getItem('cart')) {
        cart = JSON.parse(localStorage.getItem('cart'));
    }
    
    if (localStorage.getItem('favorites')) {
        favorites = JSON.parse(localStorage.getItem('favorites'));
    }
}

let cartIcon, basketModal, basketItems, basketTotal, closeBasket;

function initCartElements() {
    cartIcon = document.getElementById("cart-icon");
    basketModal = document.getElementById("basket-modal");
    basketItems = document.getElementById("basket-items");
    basketTotal = document.getElementById("basket-total");
    closeBasket = document.querySelector(".close-basket");
}

const addToCartButtons = document.querySelectorAll(".add-to-cart");
addToCartButtons.forEach(btn => {
    btn.addEventListener("click", (e) => {
        const card = e.target.closest(".card");
        const productId = card.getAttribute("data-product-id");
        const productName = card.getAttribute("data-product-name");
        const productPrice = parseFloat(card.getAttribute("data-product-price"));
        const productImage = card.querySelector("img").src;

        const currentCart = JSON.parse(localStorage.getItem('cart') || '[]');
        const existingItem = currentCart.find(item => item.id === productId);
        
        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            currentCart.push({
                id: productId,
                name: productName,
                price: productPrice,
                image: productImage,
                quantity: 1
            });
        }

        cart = currentCart;
        saveCart();
        updateCartCount();
        showNotification("Məhsul səbətə əlavə edildi!");
    });
});

const favoriteButtons = document.querySelectorAll(".favorite-btn");
favoriteButtons.forEach(btn => {
    btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const card = e.target.closest(".card");
        const productId = card.getAttribute("data-product-id");
        const productName = card.getAttribute("data-product-name");
        const productPrice = parseFloat(card.getAttribute("data-product-price"));
        const productImage = card.querySelector("img").src;

        const favoriteIndex = favorites.findIndex(item => item.id === productId);
        
        if (favoriteIndex > -1) {
            favorites.splice(favoriteIndex, 1);
            btn.textContent = "🤍";
            btn.classList.remove("active");
            showNotification("Məhsul sevimlilərdən silindi");
        } else {
            favorites.push({
                id: productId,
                name: productName,
                price: productPrice,
                image: productImage
            });
            btn.textContent = "❤️";
            btn.classList.add("active");
            showNotification("Məhsul sevimlilərə əlavə edildi!");
        }

        saveFavorites();
    });
});

function updateFavoriteButtons() {
    favoriteButtons.forEach(btn => {
        const card = btn.closest(".card");
        const productId = card.getAttribute("data-product-id");
        const isFavorite = favorites.some(item => item.id === productId);
        
        if (isFavorite) {
            btn.textContent = "❤️";
            btn.classList.add("active");
        } else {
            btn.textContent = "🤍";
            btn.classList.remove("active");
        }
    });
}

function updateCartCount() {
    const cartCountElement = document.getElementById("cart-count");
    if (cartCountElement) {
        const currentCart = JSON.parse(localStorage.getItem('cart') || '[]');
        const uniqueItems = currentCart.length;
        cartCountElement.textContent = uniqueItems;
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function saveFavorites() {
    localStorage.setItem('favorites', JSON.stringify(favorites));
}

function setupCartIcon() {
    initCartElements();
    if (!cartIcon) {
        cartIcon = document.getElementById("cart-icon");
    }
    if (cartIcon && !cartIcon.hasAttribute('data-listener')) {
        cartIcon.setAttribute('data-listener', 'true');
        cartIcon.addEventListener("click", () => {
            openBasket();
        });
    }

    if (closeBasket) {
        closeBasket.addEventListener("click", () => {
            closeBasketModal();
        });
    }

    if (basketModal) {
        basketModal.addEventListener("click", (e) => {
            if (e.target === basketModal) {
                closeBasketModal();
            }
        });
    }
}

function openBasket() {
    initCartElements();
    if (!basketModal) return;
    renderBasketItems();
    basketModal.style.display = "block";
    document.body.style.overflow = "hidden";
}

function closeBasketModal() {
    if (!basketModal) return;
    basketModal.style.display = "none";
    document.body.style.overflow = "auto";
}

function renderBasketItems() {
    if (!basketItems) return;
    
    const currentCart = JSON.parse(localStorage.getItem('cart') || '[]');
    cart = currentCart;
    
    if (cart.length === 0) {
        basketItems.innerHTML = `
            <div class="empty-basket">
                <p>Səbətiniz boşdur</p>
            </div>
        `;
        if (basketTotal) {
            basketTotal.textContent = "0";
        }
        return;
    }

    basketItems.innerHTML = cart.map(item => `
        <div class="basket-item" data-product-id="${item.id}">
            <img src="${item.image}" alt="${item.name}">
            <div class="basket-item-info">
                <h4>${item.name}</h4>
                <p>${item.price} AZN</p>
            </div>
            <div class="basket-item-controls">
                <button class="quantity-btn minus" onclick="decreaseQuantity('${item.id}')">-</button>
                <span class="quantity">${item.quantity}</span>
                <button class="quantity-btn plus" onclick="increaseQuantity('${item.id}')">+</button>
                <button class="remove-item" onclick="removeFromCart('${item.id}')">🗑️</button>
            </div>
            <div class="basket-item-total">
                <strong>${(item.price * item.quantity).toFixed(2)} AZN</strong>
            </div>
        </div>
    `).join('');

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    if (basketTotal) {
        basketTotal.textContent = total.toFixed(2);
    }
}

function increaseQuantity(productId) {
    const currentCart = JSON.parse(localStorage.getItem('cart') || '[]');
    const item = currentCart.find(item => item.id === productId);
    if (item) {
        item.quantity += 1;
        cart = currentCart;
        saveCart();
        updateCartCount();
        renderBasketItems();
    }
}

function decreaseQuantity(productId) {
    const currentCart = JSON.parse(localStorage.getItem('cart') || '[]');
    const item = currentCart.find(item => item.id === productId);
    if (item) {
        if (item.quantity > 1) {
            item.quantity -= 1;
            cart = currentCart;
            saveCart();
            updateCartCount();
            renderBasketItems();
        } else {
            removeFromCart(productId);
            return;
        }
    }
}

function removeFromCart(productId) {
    const currentCart = JSON.parse(localStorage.getItem('cart') || '[]');
    cart = currentCart.filter(item => item.id !== productId);
    saveCart();
    updateCartCount();
    renderBasketItems();
    showNotification("Məhsul səbətdən silindi");
}

const checkoutBtn = document.querySelector(".checkout-btn");
if (checkoutBtn) {
    checkoutBtn.addEventListener("click", () => {
        if (cart.length === 0) {
            alert("Səbətiniz boşdur!");
            return;
        }
        alert("Sifariş uğurla tamamlandı! (Demo versiya)");
        cart = [];
        saveCart();
        updateCartCount();
        renderBasketItems();
        closeBasketModal();
    });
}

function showNotification(message) {
    const existingNotification = document.querySelector(".notification");
    if (existingNotification) {
        existingNotification.remove();
    }

    const notification = document.createElement("div");
    notification.className = "notification";
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.classList.add("show");
    }, 10);

    setTimeout(() => {
        notification.classList.remove("show");
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 2000);
}

document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    updateFavoriteButtons();
    setupCartIcon();
});

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        updateCartCount();
        updateFavoriteButtons();
        setupCartIcon();
    });
} else {
    updateCartCount();
    updateFavoriteButtons();
    setupCartIcon();
}
