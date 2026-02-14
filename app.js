const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
const navIcon = document.getElementById("navIcon");

if (navToggle && navLinks && navIcon) {
    navToggle.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("open");
        navToggle.setAttribute("aria-expanded", String(isOpen));
        navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
        navIcon.textContent = isOpen ? "close" : "menu";
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 760 && navLinks.classList.contains("open")) {
            navLinks.classList.remove("open");
            navToggle.setAttribute("aria-expanded", "false");
            navToggle.setAttribute("aria-label", "Open menu");
            navIcon.textContent = "menu";
        }
    });
}

const searchBtn = document.querySelector(".search-btn");

function clearSearchHighlights() {
    const hits = document.querySelectorAll("mark.search-hit");
    hits.forEach((mark) => {
        const textNode = document.createTextNode(mark.textContent || "");
        mark.replaceWith(textNode);
    });
}

function highlightFirstMatch(query) {
    const lowerQuery = query.toLowerCase();
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();

    while (node) {
        const value = node.nodeValue || "";
        const lowerValue = value.toLowerCase();
        const index = lowerValue.indexOf(lowerQuery);

        if (
            index !== -1 &&
            node.parentElement &&
            !node.parentElement.closest("script, style")
        ) {
            const before = value.slice(0, index);
            const match = value.slice(index, index + query.length);
            const after = value.slice(index + query.length);

            const fragment = document.createDocumentFragment();
            if (before) {
                fragment.appendChild(document.createTextNode(before));
            }

            const mark = document.createElement("mark");
            mark.className = "search-hit";
            mark.textContent = match;
            fragment.appendChild(mark);

            if (after) {
                fragment.appendChild(document.createTextNode(after));
            }

            node.parentNode.replaceChild(fragment, node);
            mark.scrollIntoView({ behavior: "smooth", block: "center" });
            return true;
        }

        node = walker.nextNode();
    }

    return false;
}

if (searchBtn) {
    searchBtn.addEventListener("click", () => {
        const input = window.prompt("Search on this page:");
        if (!input) {
            return;
        }

        const query = input.trim();
        if (!query) {
            return;
        }

        clearSearchHighlights();
        const found = highlightFirstMatch(query);
        if (!found) {
            window.alert("No match found.");
        }
    });
}

const cartBtn = document.querySelector(".cart-btn");
const cartCount = document.getElementById("cartCount");
const addCartButtons = document.querySelectorAll(".add-cart-btn");
const cartStorageKey = "as_luxe_haven_cart";

function loadCart() {
    try {
        return JSON.parse(localStorage.getItem(cartStorageKey) || "[]");
    } catch {
        return [];
    }
}

function saveCart(cartItems) {
    localStorage.setItem(cartStorageKey, JSON.stringify(cartItems));
}

function updateCartCount(cartItems) {
    if (!cartCount) {
        return;
    }
    const totalQty = cartItems.reduce((sum, item) => sum + item.qty, 0);
    cartCount.textContent = String(totalQty);
}

function addToCart(name, price) {
    const cartItems = loadCart();
    const existing = cartItems.find((item) => item.name === name);

    if (existing) {
        existing.qty += 1;
    } else {
        cartItems.push({ name, price, qty: 1 });
    }

    saveCart(cartItems);
    updateCartCount(cartItems);
}

function viewCart() {
    const cartItems = loadCart();
    if (cartItems.length === 0) {
        window.alert("Your cart is empty.");
        return;
    }

    const lines = cartItems.map((item) => {
        const itemTotal = item.price * item.qty;
        return `${item.name} x${item.qty} = Rs ${itemTotal}`;
    });
    const total = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);

    window.alert(`${lines.join("\n")}\n\nTotal: Rs ${total}`);
}

if (addCartButtons.length > 0) {
    const currentCart = loadCart();
    updateCartCount(currentCart);

    addCartButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const name = button.dataset.name || "Item";
            const price = Number(button.dataset.price || "0");
            addToCart(name, price);
        });
    });
}

if (cartBtn) {
    cartBtn.addEventListener("click", viewCart);
}

const productSliders = document.querySelectorAll("[data-slider]");

productSliders.forEach((slider) => {
    const track = slider.querySelector(".product-slider-track");
    const cards = Array.from(slider.querySelectorAll(".product-slide-card"));
    const prevBtn = slider.querySelector(".slider-prev");
    const nextBtn = slider.querySelector(".slider-next");

    if (!track || cards.length === 0 || !prevBtn || !nextBtn) {
        return;
    }

    let index = 0;

    const getGap = () => {
        const styles = window.getComputedStyle(track);
        return parseFloat(styles.columnGap || styles.gap || "0");
    };

    const getCardsPerView = () => {
        if (window.innerWidth <= 760) {
            return 1;
        }
        if (window.innerWidth <= 960) {
            return 2;
        }
        return 4;
    };

    const updateSlider = () => {
        const cardWidth = cards[0].getBoundingClientRect().width;
        const gap = getGap();
        const maxIndex = Math.max(0, cards.length - getCardsPerView());
        index = Math.min(index, maxIndex);
        const moveX = index * (cardWidth + gap);
        track.style.transform = `translateX(-${moveX}px)`;

        prevBtn.disabled = index <= 0;
        nextBtn.disabled = index >= maxIndex;
    };

    prevBtn.addEventListener("click", () => {
        index -= 1;
        updateSlider();
    });

    nextBtn.addEventListener("click", () => {
        index += 1;
        updateSlider();
    });

    window.addEventListener("resize", updateSlider);
    updateSlider();
});
