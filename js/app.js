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