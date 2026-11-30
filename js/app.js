/* Core config, filter state, and category filtering */
const STORAGE_KEYS = {
    favorites: "northStarFavorites",
    draft: "northStarRequestDraft"
};

const filterState = {
    activeCategory: "all"
};

function handleFilterClick(button) {
    const selectedCategory = button.dataset.filter || "all";
    filterState.activeCategory = selectedCategory;

    const filterButtons = document.querySelectorAll(".filter-btn");
    filterButtons.forEach((btn) => {
        const isSelected = btn === button;
        btn.setAttribute("aria-pressed", String(isSelected));
        btn.classList.toggle("is-active", isSelected);
    });

    applyCategoryFilter(selectedCategory);
}

function applyCategoryFilter(selectedCategory) {
    const productCards = document.querySelectorAll(".product-card");

    productCards.forEach((card) => {
        const cardCategory = card.dataset.category || "";
        const matches = selectedCategory === "all" || cardCategory === selectedCategory;
        card.hidden = !matches;
    });
}

function initProductsFilter() {
    const filterButtons = document.querySelectorAll(".filter-btn");
    if (!filterButtons.length) {
        return;
    }

    filterButtons.forEach((button) => {
        button.addEventListener("click", () => handleFilterClick(button));
    });
}

document.addEventListener("DOMContentLoaded", () => {
    initProductsFilter();
});

/* Saved favorites array and localStorage persistence */
let favoriteItems = [];

function loadSavedFavorites() {
    try {
        const raw = localStorage.getItem(STORAGE_KEYS.favorites);
        const parsed = raw ? JSON.parse(raw) : [];
        favoriteItems = Array.isArray(parsed) ? parsed : [];
    } catch {
        favoriteItems = [];
    }

    syncFavoriteButtons();
    updateFavoritesCount();
}

function saveFavoritesToStorage() {
    try {
        localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favoriteItems));
    } catch {
        // Ignore storage errors
    }
}

function toggleFavorite(itemName) {
    if (!itemName) {
        return;
    }

    const existingIndex = favoriteItems.indexOf(itemName);
    if (existingIndex >= 0) {
        favoriteItems.splice(existingIndex, 1);
    } else {
        favoriteItems.push(itemName);
    }

    saveFavoritesToStorage();
    syncFavoriteButtons();
    updateFavoritesCount();
}

function syncFavoriteButtons() {
    const productCards = document.querySelectorAll(".product-card");

    productCards.forEach((card) => {
        const itemName = card.dataset.itemName || card.querySelector("h3")?.textContent.trim() || "";
        const button = card.querySelector(".favorite-btn");
        if (!button) {
            return;
        }

        const isSaved = favoriteItems.includes(itemName);
        button.setAttribute("aria-pressed", String(isSaved));
        button.classList.toggle("is-saved", isSaved);
        button.innerHTML = isSaved
            ? '<span aria-hidden="true">&#9733;</span> Saved'
            : '<span aria-hidden="true">&#9734;</span> Save item';
    });
}

function updateFavoritesCount() {
    const countElement = document.querySelector(".wishlist-count");
    if (countElement) {
        countElement.textContent = String(favoriteItems.length);
    }
}

function initProductsFavorites() {
    const productCards = document.querySelectorAll(".product-card");
    const savedBar = document.querySelector(".saved-favorites-bar");

    if (!productCards.length && !savedBar) {
        return;
    }

    loadSavedFavorites();

    productCards.forEach((card) => {
        const favoriteButton = card.querySelector(".favorite-btn");
        const itemName = card.dataset.itemName || card.querySelector("h3")?.textContent.trim() || "";

        if (favoriteButton) {
            favoriteButton.addEventListener("click", () => toggleFavorite(itemName));
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    initProductsFilter();
    initProductsFavorites();
});