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

/* Contact form field validation and inline error feedback */
const fieldRules = {
    fullName: {
        inputId: "full-name",
        errorId: "full-name-error",
        required: true,
        message: "Please enter your full name."
    },
    email: {
        inputId: "email-address",
        errorId: "email-error",
        required: true,
        pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        message: "Please enter a valid email address."
    },
    pickupDate: {
        inputId: "pickup-date",
        errorId: "pickup-date-error",
        required: true,
        message: "Please select a pickup date."
    },
    itemDetails: {
        inputId: "item-details",
        errorId: "item-details-error",
        required: true,
        message: "Please tell us which bakes and quantities you would like."
    }
};

function getFormValues(form) {
    return {
        fullName: form.querySelector("#full-name")?.value ?? "",
        email: form.querySelector("#email-address")?.value ?? "",
        pickupDate: form.querySelector("#pickup-date")?.value ?? "",
        requestType: form.querySelector("#request-type")?.value ?? "pre-order",
        itemDetails: form.querySelector("#item-details")?.value ?? "",
        dietaryNotes: form.querySelector("#dietary-notes")?.value ?? ""
    };
}

function validateField(fieldKey, rawValue) {
    const rule = fieldRules[fieldKey];
    if (!rule) {
        return "";
    }

    const value = typeof rawValue === "string" ? rawValue.trim() : "";

    if (rule.required && value === "") {
        return rule.message;
    }

    if (rule.pattern && value !== "" && !rule.pattern.test(value)) {
        return rule.message;
    }

    return "";
}

function showFieldError(fieldKey, message) {
    const rule = fieldRules[fieldKey];
    if (!rule) {
        return;
    }

    const inputEl = document.getElementById(rule.inputId);
    const errorEl = document.getElementById(rule.errorId);

    if (errorEl) {
        errorEl.textContent = message;
    }

    if (inputEl) {
        inputEl.setAttribute("aria-invalid", String(Boolean(message)));
    }
}

function validateAllFields(values) {
    let allValid = true;
    let firstInvalidInput = null;

    Object.keys(fieldRules).forEach((fieldKey) => {
        const errorMessage = validateField(fieldKey, values[fieldKey]);
        showFieldError(fieldKey, errorMessage);

        if (errorMessage) {
            allValid = false;
            if (!firstInvalidInput) {
                firstInvalidInput = document.getElementById(fieldRules[fieldKey].inputId);
            }
        }
    });

    if (firstInvalidInput) {
        firstInvalidInput.focus();
    }

    return allValid;
}

function initContactValidation() {
    const form = document.getElementById("bakery-request-form");
    if (!form) {
        return;
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const confirmationEl = form.querySelector(".form-confirmation");
        const values = getFormValues(form);
        const isValid = validateAllFields(values);

        if (!isValid) {
            if (confirmationEl) {
                confirmationEl.textContent = "Please fix the highlighted fields above before submitting.";
            }
            return;
        }

        if (confirmationEl) {
            confirmationEl.textContent = `Request ready for ${values.fullName.trim()} (${values.requestType}) — pickup date ${values.pickupDate}.`;
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    initProductsFilter();
    initProductsFavorites();
    initContactValidation();
});

/* Form draft persistence in localStorage and full app init */
function saveFormDraft(values) {
    try {
        localStorage.setItem(STORAGE_KEYS.draft, JSON.stringify(values));
    } catch {
        // Ignore storage errors
    }
}

function restoreFormDraft(form) {
    const statusEl = form.querySelector(".restore-status");

    try {
        const raw = localStorage.getItem(STORAGE_KEYS.draft);
        if (!raw) {
            return;
        }

        const draft = JSON.parse(raw);
        if (!draft || typeof draft !== "object") {
            return;
        }

        const fieldMap = {
            fullName: "#full-name",
            email: "#email-address",
            pickupDate: "#pickup-date",
            requestType: "#request-type",
            itemDetails: "#item-details",
            dietaryNotes: "#dietary-notes"
        };

        let restoredAny = false;
        Object.entries(fieldMap).forEach(([key, selector]) => {
            const el = form.querySelector(selector);
            if (el && typeof draft[key] === "string" && draft[key] !== "") {
                el.value = draft[key];
                restoredAny = true;
            }
        });

        if (restoredAny && statusEl) {
            statusEl.textContent = "Restored your saved request details from this browser.";
        }
    } catch {
        // Ignore malformed storage data
    }
}

function initContactDraftStorage() {
    const form = document.getElementById("bakery-request-form");
    if (!form) {
        return;
    }

    restoreFormDraft(form);

    form.addEventListener("input", () => {
        saveFormDraft(getFormValues(form));
    });

    form.addEventListener("change", () => {
        saveFormDraft(getFormValues(form));
    });
}

document.addEventListener("DOMContentLoaded", () => {
    initProductsFilter();
    initProductsFavorites();
    initContactValidation();
    initContactDraftStorage();
});