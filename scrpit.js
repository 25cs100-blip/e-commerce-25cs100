
// 1. Product data
const products = [
    {
        id: 1,
        name: "Notebook",
        price: 120,
        category: "Stationery",
        emoji: "📓"
    },
    {
        id: 2,
        name: "Pen Pack",
        price: 80,
        category: "Stationery",
        emoji: "🖊️"
    },
    {
        id: 3,
        name: "Desk Lamp",
        price: 650,
        category: "Electronics",
        emoji: "💡"
    },
    {
        id: 4,
        name: "Backpack",
        price: 850,
        category: "Accessories",
        emoji: "🎒"
    },
    {
        id: 5,
        name: "Water Bottle",
        price: 250,
        category: "Accessories",
        emoji: "🧴"
    },
    {
        id: 6,
        name: "Pencil Set",
        price: 100,
        category: "Stationery",
        emoji: "✏️"
    },
    {
        id: 7,
        name: "Stapler",
        price: 180,
        category: "Stationery",
        emoji: "📎"
    },
    {
        id: 8,
        name: "Sticky Notes",
        price: 90,
        category: "Stationery",
        emoji: "🗒️"
    },
    {
        id: 9,
        name: "Eraser",
        price: 40,
        category: "Stationery",
        emoji: "🧽"
    },
    {
        id: 10,
        name: "Scientific Calculator",
        price: 450,
        category: "Electronics",
        emoji: "🧮"
    }
];

// 2. Get HTML elements
const productsContainer = document.getElementById("products");
const cartContainer = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");

const subtotalElement = document.getElementById("subtotal");
const deliveryElement = document.getElementById("delivery");
const totalElement = document.getElementById("total");

const checkoutButton = document.getElementById("checkout-btn");
const checkoutDialog = document.getElementById("checkout-dialog");
const orderSummary = document.getElementById("order-summary");
const closeDialogButton = document.getElementById("close-dialog");

// 3. Format prices in Indian Rupees
function formatPrice(amount) {
    return amount.toLocaleString("en-IN", {
        style: "currency",
        currency: "INR"
    });
}

// 4. Load cart from LocalStorage
function loadCart() {
    try {
        const savedCart = JSON.parse(
            localStorage.getItem("miniShopCart") || "{}"
        );

        const cleanCart = {};

        for (const [id, quantity] of Object.entries(savedCart)) {
            const product = products.find(
                item => item.id === Number(id)
            );

            if (
                product &&
                Number.isInteger(quantity) &&
                quantity > 0
            ) {
                cleanCart[id] = quantity;
            }
        }

        return cleanCart;
    } catch (error) {
        return {};
    }
}

let cart = loadCart();

// 5. Save cart
function saveCart() {
    try {
        localStorage.setItem("miniShopCart", JSON.stringify(cart));
    } catch (error) {
        alert("Could not save your cart in this browser.");
    }

    renderCart();
}

// 6. Render products from the array
function renderProducts() {
    productsContainer.replaceChildren();

    products.forEach(product => {
        const card = document.createElement("div");
        card.className = "product-card";

        const emoji = document.createElement("div");
        emoji.className = "emoji";
        emoji.textContent = product.emoji;

        const name = document.createElement("h3");
        name.textContent = product.name;

        const category = document.createElement("p");
        category.className = "category";
        category.textContent = product.category;

        const price = document.createElement("p");
        price.className = "price";
        price.textContent = formatPrice(product.price);

        const button = document.createElement("button");
        button.className = "add-btn";
        button.textContent = "Add to Cart";
        button.dataset.id = product.id;
        button.dataset.action = "add";

        card.append(emoji, name, category, price, button);
        productsContainer.appendChild(card);
    });
}

// 7. Add product to cart
function addToCart(id) {
    const product = products.find(
        item => item.id === Number(id)
    );

    if (!product) return;

    cart[id] = (cart[id] || 0) + 1;

    saveCart();
}

// 8. Change product quantity
function changeQuantity(id, delta) {
    if (!cart[id]) return;

    cart[id] += delta;

    if (cart[id] <= 0) {
        delete cart[id];
    }

    saveCart();
}

// 9. Remove product completely
function removeItem(id) {
    delete cart[id];
    saveCart();
}

// 10. Calculate subtotal, delivery and total
function calculateTotals() {
    const subtotal = Object.entries(cart).reduce(
        (sum, [id, quantity]) => {
            const product = products.find(
                item => item.id === Number(id)
            );

            return product
                ? sum + product.price * quantity
                : sum;
        },
        0
    );

    // Delivery is ₹40 for orders below ₹500.
    // Delivery is free for orders of ₹500 or more.
    const delivery = subtotal > 0 && subtotal < 500 ? 40 : 0;

    return {
        subtotal,
        delivery,
        total: subtotal + delivery
    };
}

// 11. Render shopping cart
function renderCart() {
    cartContainer.replaceChildren();

    const entries = Object.entries(cart);

    const itemCount = entries.reduce(
        (sum, [, quantity]) => sum + quantity,
        0
    );

    cartCount.textContent =
        `${itemCount} ${itemCount === 1 ? "item" : "items"}`;

    if (entries.length === 0) {
        const message = document.createElement("p");
        message.className = "empty-cart";
        message.textContent = "Your cart is empty. Add some products!";

        cartContainer.appendChild(message);
    }

    entries.forEach(([id, quantity]) => {
        const product = products.find(
            item => item.id === Number(id)
        );

        if (!product) return;

        const row = document.createElement("div");
        row.className = "cart-row";

        const details = document.createElement("div");

        const name = document.createElement("p");
        name.className = "cart-name";
        name.textContent = product.name;

        const price = document.createElement("p");
        price.className = "cart-details";
        price.textContent =
            `${formatPrice(product.price)} × ${quantity} = ` +
            formatPrice(product.price * quantity);

        details.append(name, price);

        const controls = document.createElement("div");
        controls.className = "quantity-controls";

        const minusButton = document.createElement("button");
        minusButton.textContent = "−";
        minusButton.dataset.action = "decrease";
        minusButton.dataset.id = id;
        minusButton.setAttribute("aria-label", `Decrease ${product.name}`);

        const quantityText = document.createElement("span");
        quantityText.textContent = quantity;

        const plusButton = document.createElement("button");
        plusButton.textContent = "+";
        plusButton.dataset.action = "increase";
        plusButton.dataset.id = id;
        plusButton.setAttribute("aria-label", `Increase ${product.name}`);

        const removeButton = document.createElement("button");
        removeButton.textContent = "Remove";
        removeButton.className = "remove-btn";
        removeButton.dataset.action = "remove";
        removeButton.dataset.id = id;

        controls.append(
            minusButton,
            quantityText,
            plusButton,
            removeButton
        );

        row.append(details, controls);
        cartContainer.appendChild(row);
    });

    const totals = calculateTotals();

    subtotalElement.textContent = formatPrice(totals.subtotal);
    deliveryElement.textContent = formatPrice(totals.delivery);
    totalElement.textContent = formatPrice(totals.total);

    checkoutButton.disabled = entries.length === 0;
}

// 12. Handle product buttons
productsContainer.addEventListener("click", function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    if (button.dataset.action === "add") {
        addToCart(button.dataset.id);
    }
});

// 13. Handle cart buttons
cartContainer.addEventListener("click", function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;

    if (button.dataset.action === "increase") {
        changeQuantity(id, 1);
    }

    if (button.dataset.action === "decrease") {
        changeQuantity(id, -1);
    }

    if (button.dataset.action === "remove") {
        removeItem(id);
    }
});

// 14. Show checkout preview
checkoutButton.addEventListener("click", function() {
    if (Object.keys(cart).length === 0) return;

    orderSummary.replaceChildren();

    Object.entries(cart).forEach(([id, quantity]) => {
        const product = products.find(
            item => item.id === Number(id)
        );

        if (!product) return;

        const row = document.createElement("p");
        row.className = "summary-row";
        row.textContent =
            `${product.name} × ${quantity} — ` +
            formatPrice(product.price * quantity);

        orderSummary.appendChild(row);
    });

    const totals = calculateTotals();

    const subtotal = document.createElement("p");
    subtotal.className = "summary-row";
    subtotal.textContent = `Subtotal: ${formatPrice(totals.subtotal)}`;

    const delivery = document.createElement("p");
    delivery.className = "summary-row";
    delivery.textContent = `Delivery: ${formatPrice(totals.delivery)}`;

    const total = document.createElement("h3");
    total.className = "summary-row";
    total.textContent = `Total: ${formatPrice(totals.total)}`;

    orderSummary.append(subtotal, delivery, total);

    checkoutDialog.showModal();
});

// 15. Close checkout preview
closeDialogButton.addEventListener("click", function() {
    checkoutDialog.close();
});

// 16. Start the shop
renderProducts();
renderCart();
