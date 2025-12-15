function loadFavorites() {
    const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
    const favoritesList = document.getElementById('favorites-list');
    const emptyFavorites = document.getElementById('empty-favorites');
    const favoritesCards = document.getElementById('favorites-cards');
    const favoritesCount = document.getElementById('favorites-count');

    if (favoritesCount) {
        favoritesCount.textContent = favorites.length;
    }

    if (favorites.length === 0) {
        emptyFavorites.style.display = 'block';
        favoritesCards.style.display = 'none';
        return;
    }

    emptyFavorites.style.display = 'none';
    favoritesCards.style.display = 'block';

    favoritesList.innerHTML = favorites.map(item => `
        <div class="card" data-product-id="${item.id}" data-product-name="${item.name}" data-product-price="${item.price}">
            <div class="favorite-btn active">❤️</div>
            <img src="${item.image}" alt="${item.name}">
            <h3>${item.name}</h3>
            <p>Qiymət: ${item.price} AZN</p>
            <button class="add-to-cart">Sebete elave et</button>
        </div>
    `).join('');

    const addToCartButtons = favoritesList.querySelectorAll(".add-to-cart");
    addToCartButtons.forEach(btn => {
        btn.addEventListener("click", (e) => {
            const card = e.target.closest(".card");
            const productId = card.getAttribute("data-product-id");
            const productName = card.getAttribute("data-product-name");
            const productPrice = parseFloat(card.getAttribute("data-product-price"));
            const productImage = card.querySelector("img").src;

            let currentCart = JSON.parse(localStorage.getItem('cart') || '[]');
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

            localStorage.setItem('cart', JSON.stringify(currentCart));
            
            if (typeof cart !== 'undefined') {
                cart = currentCart;
            }
            
            if (typeof updateCartCount === 'function') {
                updateCartCount();
            } else {
                const cartCount = document.getElementById("cart-count");
                if (cartCount) {
                    const uniqueItems = currentCart.length;
                    cartCount.textContent = uniqueItems;
                }
            }
            
            if (typeof showNotification === 'function') {
                showNotification("Məhsul səbətə əlavə edildi!");
            } else {
                alert("Məhsul səbətə əlavə edildi!");
            }
        });
    });

    const favoriteButtons = favoritesList.querySelectorAll(".favorite-btn");
    favoriteButtons.forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.stopPropagation();
            const card = e.target.closest(".card");
            const productId = card.getAttribute("data-product-id");
            
            let favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
            const favoriteIndex = favorites.findIndex(item => item.id === productId);
            
            if (favoriteIndex > -1) {
                favorites.splice(favoriteIndex, 1);
                localStorage.setItem('favorites', JSON.stringify(favorites));
                loadFavorites();
                
                if (typeof showNotification === 'function') {
                    showNotification("Məhsul sevimlilərdən silindi");
                }
            }
        });
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadFavorites);
} else {
    loadFavorites();
}

