const fallbackGradients = {
    'Agri Care': 'linear-gradient(135deg, #11998e, #38ef7d)',
    'Capsule': 'linear-gradient(135deg, #f857a6, #ff5858)',
    'Clothing': 'linear-gradient(135deg, #11998e, #38ef7d)',
    'Color Cosmetic': 'linear-gradient(135deg, #ff9966, #ff5e62)',
    'Deo & Perfume': 'linear-gradient(135deg, #4ea1d3, #485461)',
    'Face Care': 'linear-gradient(135deg, #ff758c, #ff7eb3)',
    'Facial Kit & Bleach': 'linear-gradient(135deg, #fc00ff, #00dbde)',
    'Hair Care': 'linear-gradient(135deg, #1a2a6c, #b21f1f, #fdbb2d)',
    'Hand & Body Care': 'linear-gradient(135deg, #11998e, #38ef7d)',
    'Herbal Oil & Ointment': 'linear-gradient(135deg, #e1eec3, #f05053)',
    'Home Care': 'linear-gradient(135deg, #2b5876, #4e4376)',
    'Juice Concentrate': 'linear-gradient(135deg, #ffe259, #ffa751)',
    'Lips': 'linear-gradient(135deg, #ff0844, #ffb199)',
    'Liquid Extract': 'linear-gradient(135deg, #2193b0, #6dd5ed)',
    'Marketing Tool': 'linear-gradient(135deg, #2c3e50, #000000)',
    'Mens Grooming': 'linear-gradient(135deg, #00c6ff, #0072ff)',
    'Moisturizer': 'linear-gradient(135deg, #fe8c00, #f83600)'
};

const storageKeys = {
    cart: "altosCart",
    buyNow: "altosBuyNow",
    adminToken: "altosAdminToken"
};

const API_BASE = (window.location.protocol === "file:" || window.location.href.startsWith("file:")) ? "https://altos-mou-mukherjee.onrender.com" : "";

function applyDeviceDetection() {
    const ua = navigator.userAgent.toLowerCase();
    const width = window.innerWidth;

    document.body.classList.remove('device-mobile', 'device-tablet', 'device-desktop', 'is-android-app');

    if (window.location.protocol === "file:" || window.location.href.startsWith("file:")) {
        document.body.classList.add('is-android-app');
    }

    if (width <= 576 || (/mobile|android|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(ua) && width <= 768)) {
        document.body.classList.add('device-mobile');
    } else if (width <= 1024 || /ipad|tablet/i.test(ua)) {
        document.body.classList.add('device-tablet');
    } else {
        document.body.classList.add('device-desktop');
    }
}

function getImageUrl(url) {
    if (!url || typeof url !== 'string' || url.trim() === "") return "";
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
    return API_BASE + (url.startsWith('/') ? url : '/' + url);
}

let products = Array.isArray(window.products) ? window.products : [];
let adminOrders = [];

function getCart() {
    return JSON.parse(localStorage.getItem(storageKeys.cart) || "[]");
}

function saveCart(cart) {
    localStorage.setItem(storageKeys.cart, JSON.stringify(cart));
}

function setBuyNow(productId, qty = 1) {
    localStorage.setItem(storageKeys.buyNow, JSON.stringify({ id: productId, qty: Number(qty) || 1 }));
}

function clearBuyNow() {
    localStorage.removeItem(storageKeys.buyNow);
}

function getBuyNowProduct() {
    const raw = localStorage.getItem(storageKeys.buyNow);
    if (!raw) return null;
    try {
        return JSON.parse(raw);
    } catch (e) {
        return { id: raw, qty: 1 };
    }
}

function updateCartBadge() {
    const badgeElements = document.querySelectorAll("#cart-badge");
    const cart = getCart();
    const total = cart.reduce((sum, item) => sum + item.quantity, 0);
    badgeElements.forEach(el => {
        el.textContent = total;
    });
}

async function loadProducts() {
    try {
        const response = await fetch(API_BASE + "/api/products");
        if (!response.ok) throw new Error("Unable to load products");
        products = await response.json();
        window.products = products;
    } catch (error) {
        console.error("Unable to load products", error);
        products = window.products || [];
        window.products = products;
    }
}

function renderProducts() {
    const grid = document.getElementById("product-grid");
    if (!grid) return;

    const categorySelect = document.getElementById("category-select");
    const searchInput = document.getElementById("search-input");
    const selectedCategory = categorySelect?.value || "all";
    const searchTerm = searchInput?.value.trim().toLowerCase() || "";

    const filtered = products.filter(product => {
        const categoryMatch = selectedCategory === "all" || product.category === selectedCategory;
        const searchMatch = product.name.toLowerCase().includes(searchTerm) || product.id.toLowerCase().includes(searchTerm);
        return categoryMatch && searchMatch;
    });

    grid.innerHTML = filtered.map(product => {
        const gradient = fallbackGradients[product.category] || 'linear-gradient(135deg, #667eea, #764ba2)';
        const hasImage = product.image_url && product.image_url.trim() !== "";

        return `<article class="product-card">
            <div class="product-card-image-container" style="background: ${hasImage ? 'var(--surface-strong)' : gradient};">
                ${hasImage ? 
                    `<img src="${getImageUrl(product.image_url)}" alt="${product.name}" class="product-card-image" loading="lazy" />` :
                    `<div class="product-card-image-placeholder">${product.name.substring(0, 2).toUpperCase()}</div>`
                }
            </div>
            <div class="product-card-body">
                <span class="product-category-tag">${product.category}</span>
                <h3>${product.name}</h3>
                <div class="product-meta">Code: ${product.id} • Unit: ${product.unit}</div>
                <p class="product-description">${product.description || "No description available."}</p>
                ${product.usage ? `<div class="product-card-usage"><strong>💡 Usage:</strong> ${product.usage}</div>` : ''}

                <div class="price-row">
                    <div class="price-wrapper">
                        <span class="price-sell">₹${product.mrp.toFixed(2)}</span>
                    </div>
                </div>
                <div class="action-row">
                    <div class="qty-stepper">
                        <button type="button" class="stepper-btn minus" onclick="decrementQty('${product.id}')">−</button>
                        <input id="qty-${product.id}" class="product-qty-input" type="number" min="1" value="1" readonly />
                        <button type="button" class="stepper-btn plus" onclick="incrementQty('${product.id}')">+</button>
                    </div>
                    <div class="button-wrapper">
                        <button class="button button-secondary" onclick="addToCart('${product.id}', parseInt(document.getElementById('qty-${product.id}').value || '1', 10))">Add</button>
                        <button class="button button-primary" onclick="buyNow('${product.id}', parseInt(document.getElementById('qty-${product.id}').value || '1', 10))">Buy Now</button>
                    </div>
                </div>
            </div>
        </article>`;
    }).join("");

    if (filtered.length === 0) {
        grid.innerHTML = `<div class="product-card no-results"><p>No products found. Try a different keyword or category.</p></div>`;
    }
}

function initializeFilters() {
    const select = document.getElementById("category-select");
    if (!select) return;

    const uniqueCategories = [...new Set(products.map(item => item.category))].sort();
    const categories = ["all", ...uniqueCategories];
    select.innerHTML = categories.map(cat => {
        const label = cat === "all" ? "All Categories" : cat;
        return `<option value="${cat}">${label}</option>`;
    }).join("");

    select.addEventListener("change", renderProducts);
    const search = document.getElementById("search-input");
    search?.addEventListener("input", renderProducts);
}

function incrementQty(productId) {
    const input = document.getElementById(`qty-${productId}`);
    if (input) {
        let val = parseInt(input.value || '1', 10);
        input.value = val + 1;
    }
}

function decrementQty(productId) {
    const input = document.getElementById(`qty-${productId}`);
    if (input) {
        let val = parseInt(input.value || '1', 10);
        if (val > 1) {
            input.value = val - 1;
        }
    }
}

function addToCart(productId, quantity = 1) {
    const qty = Number(quantity) || 1;
    const product = products.find(item => item.id === productId);
    if (!product) return;

    const cart = getCart();
    const existing = cart.find(item => item.id === productId);
    if (existing) {
        existing.quantity += qty;
    } else {
        cart.push({ ...product, quantity: qty });
    }
    saveCart(cart);
    updateCartBadge();
    alert(`${product.name} (x${qty}) added to cart.`);
}

function buyNow(productId, quantity = 1) {
    setBuyNow(productId, quantity);
    window.location.href = "checkout.html";
}

function renderCartPage() {
    const container = document.getElementById("cart-items");
    const summaryCount = document.getElementById("summary-count");
    const summaryTotal = document.getElementById("summary-total");
    const button = document.getElementById("checkout-button");
    if (!container || !summaryCount || !summaryTotal || !button) return;

    const cart = getCart();
    if (cart.length === 0) {
        container.innerHTML = `<div class="product-card"><p>Your cart is empty. Browse the shop to add products.</p></div>`;
        summaryCount.textContent = "0";
        summaryTotal.textContent = "0.00";
        button.classList.add("button-secondary");
        button.classList.remove("button-primary");
        button.textContent = "Continue shopping";
        button.href = "index.html";
        return;
    } else {
        button.classList.remove("button-secondary");
        button.classList.add("button-primary");
        button.textContent = "Proceed to Checkout";
        button.href = "checkout.html";
        button.onclick = () => {
            clearBuyNow();
        };
    }

    container.innerHTML = cart.map(item => {
        const gradient = fallbackGradients[item.category] || 'linear-gradient(135deg, #667eea, #764ba2)';
        const hasImage = item.image_url && item.image_url.trim() !== "";
        return `<div class="cart-item">
            <div class="cart-item-image-container" style="background: ${hasImage ? '#ffffff' : gradient};">
                ${hasImage ? 
                    `<img src="${getImageUrl(item.image_url)}" alt="${item.name}" class="cart-item-image" />` :
                    `<div class="cart-item-image-placeholder">${item.name.substring(0, 2).toUpperCase()}</div>`
                }
            </div>
            <div class="cart-item-details">
                <h3 class="cart-item-title">${item.name}</h3>
                <div class="cart-item-meta">Code: ${item.id} • ${item.unit}</div>
                <div class="cart-item-meta">Price: ₹${item.mrp.toFixed(2)}</div>
            </div>
            <div class="cart-item-actions">
                <div class="qty-selector">
                    <button onclick="changeCartQuantity('${item.id}', -1)">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="changeCartQuantity('${item.id}', 1)">+</button>
                </div>
                <strong>₹${(item.mrp * item.quantity).toFixed(2)}</strong>
                <button class="button button-secondary" onclick="removeFromCart('${item.id}')">Remove</button>
            </div>
        </div>`;
    }).join("");

    const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalAmount = cart.reduce((sum, item) => sum + item.mrp * item.quantity, 0);
    summaryCount.textContent = totalQuantity;
    summaryTotal.textContent = totalAmount.toFixed(2);
}

function changeCartQuantity(productId, delta) {
    const cart = getCart();
    const item = cart.find(entry => entry.id === productId);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity < 1) {
        const index = cart.findIndex(entry => entry.id === productId);
        cart.splice(index, 1);
    }
    saveCart(cart);
    renderCartPage();
    updateCartBadge();
}

function removeFromCart(productId) {
    const cart = getCart().filter(item => item.id !== productId);
    saveCart(cart);
    renderCartPage();
    updateCartBadge();
}

function renderCheckoutPage() {
    const itemsContainer = document.getElementById("checkout-items");
    const totalNode = document.getElementById("checkout-total");
    const form = document.getElementById("checkout-form");
    if (!itemsContainer || !totalNode || !form) return;

    let checkoutItems = [];
    const buyNow = getBuyNowProduct();
    if (buyNow && buyNow.id) {
        const product = products.find(item => item.id === buyNow.id);
        if (product) {
            checkoutItems = [{ ...product, quantity: buyNow.qty || 1 }];
        }
    } else {
        checkoutItems = getCart();
    }

    if (checkoutItems.length === 0) {
        itemsContainer.innerHTML = `<p>Your cart is empty. Add products before checkout.</p>`;
        totalNode.textContent = "0.00";
        form.querySelector("button[type=submit]").disabled = true;
        return;
    }

    itemsContainer.innerHTML = checkoutItems.map(item => {
        const rate = item.mrp;
        const gradient = fallbackGradients[item.category] || 'linear-gradient(135deg, #667eea, #764ba2)';
        const hasImage = item.image_url && item.image_url.trim() !== "";
        return `<div class="checkout-item-card">
            <div class="cart-item-image-container" style="background: ${hasImage ? '#ffffff' : gradient}; flex-shrink: 0;">
                ${hasImage ? 
                    `<img src="${getImageUrl(item.image_url)}" alt="${item.name}" class="cart-item-image" />` :
                    `<div class="cart-item-image-placeholder">${item.name.substring(0, 2).toUpperCase()}</div>`
                }
            </div>
            <div class="checkout-item-info">
                <h3>${item.name}</h3>
                <p>Code: ${item.id} • Qty: ${item.quantity}</p>
                <p>Price: ₹${rate.toFixed(2)} each</p>
                <strong>Subtotal: ₹${(rate * item.quantity).toFixed(2)}</strong>
            </div>
        </div>`;
    }).join("");

    const total = checkoutItems.reduce((sum, item) => sum + item.mrp * item.quantity, 0);
    totalNode.textContent = total.toFixed(2);

    const radios = form.querySelectorAll("input[name='paymentMethod']");
    const codFeeRow = document.getElementById("cod-fee-row");
    const upiSection = document.getElementById("upi-section");
    const upiTxInput = document.getElementById("upi-transaction-id");

    function updatePaymentUI(selectedMethod, skipConfirm = false) {
        if (selectedMethod === "upi") {
            if (upiSection) upiSection.style.display = "block";
            if (codFeeRow) codFeeRow.style.display = "none";
            totalNode.textContent = total.toFixed(2);
            if (upiTxInput) upiTxInput.setAttribute("required", "required");
        } else if (selectedMethod === "cod") {
            let confirmed = true;
            if (!skipConfirm) {
                confirmed = confirm("Are you sure you want to select Cash on Delivery? There is an extra ₹30.00 convenience fee for COD orders.");
            }
            if (confirmed) {
                if (upiSection) upiSection.style.display = "none";
                if (codFeeRow) codFeeRow.style.display = "flex";
                totalNode.textContent = (total + 30).toFixed(2);
                if (upiTxInput) upiTxInput.removeAttribute("required");
                const codRadio = form.querySelector("input[name='paymentMethod'][value='cod']");
                if (codRadio) codRadio.checked = true;
            } else {
                const defaultRadio = form.querySelector("input[name='paymentMethod'][value='upi']");
                if (defaultRadio) {
                    defaultRadio.checked = true;
                    updatePaymentUI(defaultRadio.value, true);
                }
            }
        }
    }

    radios.forEach(radio => {
        radio.addEventListener("change", e => {
            updatePaymentUI(e.target.value);
        });
    });

    const checkedRadio = form.querySelector("input[name='paymentMethod']:checked");
    updatePaymentUI(checkedRadio ? checkedRadio.value : "upi", true);

    if (form.dataset.bound !== "true") {
        form.dataset.bound = "true";
        form.addEventListener("submit", event => {
            event.preventDefault();
            submitCheckout(checkoutItems, total);
        });
    }
}

let isSubmittingCheckout = false;

async function submitCheckout(items, baseTotal) {
    if (isSubmittingCheckout) return;
    const submitBtn = document.getElementById("submit-order-button");

    const name = document.getElementById("customer-name").value.trim();
    const email = document.getElementById("customer-email").value.trim();
    const phone = document.getElementById("customer-phone").value.trim();
    const address = document.getElementById("customer-address").value.trim();
    const method = document.querySelector("input[name='paymentMethod']:checked").value;

    if (!name || !email || !phone || !address) {
        alert("Please complete all customer details before placing the order.");
        return;
    }

    let transactionId = null;
    let finalTotal = baseTotal;

    if (method === "upi") {
        const txInput = document.getElementById("upi-transaction-id");
        transactionId = txInput ? txInput.value.trim() : "";
        if (!/^\d{12}$/.test(transactionId)) {
            alert("Please enter a valid 12-digit UPI Transaction ID / UTR.");
            if (txInput) txInput.focus();
            return;
        }
    } else if (method === "cod") {
        finalTotal = baseTotal + 30;
    }

    isSubmittingCheckout = true;
    const originalBtnText = submitBtn ? submitBtn.textContent : "";
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Placing Order...";
    }

    const orderId = `ORD-${Date.now()}`;
    const newOrder = {
        id: orderId,
        createdAt: new Date().toISOString(),
        customerName: name,
        customerEmail: email,
        customerPhone: phone,
        customerAddress: address,
        paymentMethod: method,
        total: finalTotal,
        status: "pending",
        transactionId: transactionId,
        items: items.map(item => ({
            id: item.id || item.productId || 'N/A',
            productId: item.id || item.productId || 'N/A',
            name: item.name,
            unit: item.unit,
            price: item.mrp,
            mrp: item.mrp,
            quantity: item.quantity
        }))
    };

    let confirmedOrderId = orderId;
    try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 10000);
        const resp = await fetch(API_BASE + "/api/orders", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newOrder),
            signal: controller.signal
        });
        clearTimeout(timer);
        if (resp.ok) {
            const payload = await resp.json().catch(() => ({}));
            if (payload && payload.orderId) {
                confirmedOrderId = payload.orderId;
                newOrder.id = confirmedOrderId;
            }
        }
    } catch (err) {
        console.log("Order server sync failed, saved locally", err);
    }

    const localRaw = localStorage.getItem("altos_local_orders");
    let localOrders = localRaw ? JSON.parse(localRaw) : [];
    localOrders = localOrders.filter(o => o && o.id !== confirmedOrderId);
    localOrders.unshift(newOrder);
    localStorage.setItem("altos_local_orders", JSON.stringify(localOrders));

    isSubmittingCheckout = false;
    if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
    }

    finalizeOrder(confirmedOrderId, method === "upi", phone, items, finalTotal, method, transactionId);
}

function finalizeOrder(orderId, paid = false, customerPhone = '', items = [], total = 0, method = 'upi', transactionId = null) {
    clearBuyNow();
    saveCart([]);
    updateCartBadge();
    
    alert(`Order placed successfully! Order ID: ${orderId}`);
    window.location.href = "index.html";
}

function getAdminToken() {
    return localStorage.getItem(storageKeys.adminToken);
}

function setAdminToken(token) {
    localStorage.setItem(storageKeys.adminToken, token);
}

function clearAdminToken() {
    localStorage.removeItem(storageKeys.adminToken);
}

function getWhatsAppConfig() {
    try {
        const raw = localStorage.getItem("altos_whatsapp_config");
        if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {
        name: "Mou Mukherjee",
        id: "3875042",
        phone: "9830959157"
    };
}

function saveWhatsAppConfig(cfg) {
    localStorage.setItem("altos_whatsapp_config", JSON.stringify(cfg));
}

let adminProducts = [];

function normalizeOrderPhone(phone) {
    return String(phone || "").replace(/\D/g, "").slice(-10);
}

function isSameOrderSignature(a, b) {
    if (!a || !b) return false;
    if (a.id && b.id && a.id === b.id) return true;
    const phoneA = normalizeOrderPhone(a.customerPhone);
    const phoneB = normalizeOrderPhone(b.customerPhone);
    const totalA = Math.round((Number(a.total) || 0) * 100);
    const totalB = Math.round((Number(b.total) || 0) * 100);
    const timeA = new Date(a.createdAt || 0).getTime();
    const timeB = new Date(b.createdAt || 0).getTime();
    return Boolean(
        phoneA &&
        phoneA === phoneB &&
        totalA === totalB &&
        (a.paymentMethod || "") === (b.paymentMethod || "") &&
        Math.abs(timeA - timeB) < 300000
    );
}

async function fetchAdminOrders() {
    const token = getAdminToken();
    if (!token) throw new Error("Not authenticated as admin. Please log in.");

    let serverOrders = [];
    let serverFetchOk = false;
    try {
        const response = await fetch(API_BASE + "/api/orders", {
            headers: { Authorization: `Bearer ${token}` }
        });
        if (response.ok) {
            serverOrders = await response.json();
            serverFetchOk = true;
        }
    } catch (e) {
        console.warn("Server orders fetch failed, using local storage", e);
    }

    const defaultSampleOrders = [
        {
            id: "ORD-1715012345678",
            createdAt: "2026-07-06T10:30:00.000Z",
            customerName: "Rahul Sharma",
            customerEmail: "rahul@example.com",
            customerPhone: "9876543210",
            customerAddress: "12 Park Street, Kolkata, West Bengal 700016",
            paymentMethod: "upi",
            total: 878.00,
            status: "completed",
            transactionId: "405612345678",
            items: [
                { id: "36033", productId: "36033", name: "Vitamin C Tablets", unit: "60 tabs", price: 350.00, quantity: 2 },
                { id: "23009", productId: "23009", name: "Ore Amla Juice", unit: "500 ml", price: 178.00, quantity: 1 }
            ]
        },
        {
            id: "ORD-1715098765432",
            createdAt: "2026-07-05T14:15:00.000Z",
            customerName: "Priya Singh",
            customerEmail: "priya@example.com",
            customerPhone: "9123456789",
            customerAddress: "45 MG Road, Mumbai, Maharashtra 400001",
            paymentMethod: "cod",
            total: 625.00,
            status: "pending",
            transactionId: null,
            items: [
                { id: "19112", productId: "19112", name: "Onion Black Seed Hair Oil", unit: "100 ml", price: 295.00, quantity: 2 }
            ]
        },
        {
            id: "ORD-1715123456789",
            createdAt: "2026-07-04T09:45:00.000Z",
            customerName: "Amit Kumar",
            customerEmail: "amit@example.com",
            customerPhone: "9988776655",
            customerAddress: "78 Sector 18, Noida, Uttar Pradesh 201301",
            paymentMethod: "upi",
            total: 1250.00,
            status: "completed",
            transactionId: "405698765432",
            items: [
                { id: "23027", productId: "23027", name: "Altos Noni Juice", unit: "1000 ml", price: 850.00, quantity: 1 },
                { id: "36018", productId: "36018", name: "Spirulina Tablets", unit: "100 tabs", price: 400.00, quantity: 1 }
            ]
        }
    ];

    const localRaw = localStorage.getItem("altos_local_orders");
    let localOrders = [];
    if (localRaw) {
        try {
            localOrders = JSON.parse(localRaw) || [];
        } catch (e) {
            localOrders = [];
        }
    } else if (!serverFetchOk) {
        localOrders = defaultSampleOrders;
        localStorage.setItem("altos_local_orders", JSON.stringify(defaultSampleOrders));
    }

    const orderMap = new Map();
    serverOrders.forEach(o => {
        if (o && o.id) {
            orderMap.set(o.id, o);
        }
    });

    const cleanedLocalOrders = [];
    localOrders.forEach(localOrd => {
        if (!localOrd || !localOrd.id) return;
        const matchedServer = serverOrders.find(srvOrd => isSameOrderSignature(srvOrd, localOrd));
        if (matchedServer) {
            // Server already has this order (possibly with a different generated ID); keep server version
            cleanedLocalOrders.push(matchedServer);
            return;
        }
        if (!orderMap.has(localOrd.id)) {
            orderMap.set(localOrd.id, localOrd);
        }
        cleanedLocalOrders.push(localOrd);
    });

    if (localRaw) {
        const dedupedLocal = Array.from(new Map(cleanedLocalOrders.map(o => [o.id, o])).values());
        localStorage.setItem("altos_local_orders", JSON.stringify(dedupedLocal));
    }

    const combined = Array.from(orderMap.values()).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    adminOrders = combined;
    window.adminOrders = combined;
    return combined;
}

async function fetchAdminProducts() {
    let items = [];
    try {
        const response = await fetch(API_BASE + "/api/products");
        if (response.ok) {
            items = await response.json();
        }
    } catch (e) {
        console.warn("Server products fetch failed, using local fallback", e);
    }

    if (!items || !items.length) {
        const localProd = localStorage.getItem("altos_products");
        if (localProd) {
            try { items = JSON.parse(localProd); } catch (e) {}
        }
    }

    if (!items || !items.length) {
        items = window.products || [];
    }

    adminProducts = items;
    window.adminProducts = items;
    return items;
}

function updateAdminSummary(orders) {
    const totalOrdersEl = document.getElementById("summary-total-orders");
    const totalRevenueEl = document.getElementById("summary-total-revenue");
    const upiRevenueEl = document.getElementById("summary-upi-revenue");
    const codRevenueEl = document.getElementById("summary-cod-revenue");

    if (!totalOrdersEl || !totalRevenueEl || !upiRevenueEl || !codRevenueEl) return;

    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const upiRevenue = orders.filter(o => o.paymentMethod === 'upi').reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const codRevenue = orders.filter(o => o.paymentMethod === 'cod').reduce((sum, o) => sum + (Number(o.total) || 0), 0);

    totalOrdersEl.textContent = totalOrders;
    totalRevenueEl.textContent = `₹${totalRevenue.toFixed(2)}`;
    upiRevenueEl.textContent = `₹${upiRevenue.toFixed(2)}`;
    codRevenueEl.textContent = `₹${codRevenue.toFixed(2)}`;
}

function renderOrders(listElement, orders) {
    if (!listElement) return;

    const searchInput = document.getElementById("order-search-input");
    const statusFilter = document.getElementById("order-status-filter");
    const paymentFilter = document.getElementById("order-payment-filter");

    const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const selectedStatus = statusFilter ? statusFilter.value : "all";
    const selectedPayment = paymentFilter ? paymentFilter.value : "all";

    const filtered = (orders || []).filter(order => {
        const matchesQuery = !query ||
            (order.id && order.id.toLowerCase().includes(query)) ||
            (order.customerName && order.customerName.toLowerCase().includes(query)) ||
            (order.customerPhone && order.customerPhone.includes(query)) ||
            (order.customerEmail && order.customerEmail.toLowerCase().includes(query));

        const matchesStatus = selectedStatus === "all" || (order.status && order.status.toLowerCase() === selectedStatus.toLowerCase());
        const matchesPayment = selectedPayment === "all" || (order.paymentMethod && order.paymentMethod.toLowerCase() === selectedPayment.toLowerCase());

        return matchesQuery && matchesStatus && matchesPayment;
    });

    if (!filtered.length) {
        listElement.innerHTML = `<div class="admin-card" style="text-align: center; color: #94a3b8; padding: 40px;"><p style="font-size: 1.1rem; margin: 0;">No matching orders found.</p></div>`;
        return;
    }

    listElement.innerHTML = filtered.map(order => {
        const orderStatus = (order.status || "pending").toLowerCase();
        const badgeClass = orderStatus === 'completed' ? 'status-completed' :
                           orderStatus === 'shipped' ? 'status-shipped' :
                           orderStatus === 'processing' ? 'status-processing' :
                           orderStatus === 'cancelled' ? 'status-cancelled' : 'status-pending';

        const itemsHtml = (order.items || []).map(item => {
            const rate = item.mrp ?? item.price ?? 0;
            const unit = item.unit || "";
            return `<li><strong>${item.name}</strong> ${unit ? `(${unit})` : ''} × ${item.quantity} — ₹${(Number(rate) * Number(item.quantity)).toFixed(2)}</li>`;
        }).join("");

        const codFeeLine = order.paymentMethod === 'cod' ?
            `<li style="list-style-type: none; margin-top: 6px; padding-top: 6px; border-top: 1px dashed #334155; color: #94a3b8; font-size: 0.88rem;">Convenience Fee (COD) — ₹30.00</li>` : '';

        return `<div class="order-card" id="order-card-${order.id}">
            <div class="order-card-header">
                <div>
                    <h3>${order.customerName || 'Customer'}</h3>
                    <span style="font-size: 0.82rem; color: #94a3b8;">Order ID: <strong>${order.id}</strong></span>
                </div>
                <div class="order-status-control">
                    <span class="status-badge ${badgeClass}" id="badge-${order.id}">${orderStatus}</span>
                    <select class="order-status-select" onchange="updateOrderStatus('${order.id}', this.value)" aria-label="Change status">
                        <option value="pending" ${orderStatus === 'pending' ? 'selected' : ''}>Pending</option>
                        <option value="processing" ${orderStatus === 'processing' ? 'selected' : ''}>Processing</option>
                        <option value="shipped" ${orderStatus === 'shipped' ? 'selected' : ''}>Shipped</option>
                        <option value="completed" ${orderStatus === 'completed' ? 'selected' : ''}>Completed</option>
                        <option value="cancelled" ${orderStatus === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                    </select>
                </div>
            </div>

            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 8px 16px; margin-bottom: 12px; font-size: 0.88rem;">
                <p><strong>WhatsApp / Phone:</strong> <a href="https://wa.me/91${String(order.customerPhone || '').replace(/\D/g, '').replace(/^91/, '')}" target="_blank" style="color: #25d366; text-decoration: underline;">${order.customerPhone || 'N/A'}</a></p>
                <p><strong>Email:</strong> ${order.customerEmail || 'N/A'}</p>
                <p><strong>Payment:</strong> ${order.paymentMethod === 'upi' ? `UPI (Txn ID: ${order.transactionId || 'N/A'})` : 'Cash on Delivery (COD)'}</p>
                <p><strong>Date:</strong> ${new Date(order.createdAt).toLocaleString()}</p>
            </div>

            <p style="font-size: 0.88rem;"><strong>Delivery Address:</strong> ${order.customerAddress || 'N/A'}</p>

            <div style="background: #0f172a; padding: 12px 16px; border-radius: var(--radius-md); margin: 12px 0;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 0.9rem; font-weight: 700; color: #f8fafc;">
                    <span>Order Items:</span>
                    <span>Total: ₹${Number(order.total || 0).toFixed(2)}</span>
                </div>
                <ul style="margin: 0; padding-left: 18px;">${itemsHtml}${codFeeLine}</ul>
            </div>

            <div class="order-card-actions no-print">
                <button class="button button-whatsapp" type="button" onclick="sendAdminWhatsApp('${order.id}')">💬 Send WhatsApp</button>
                <button class="button button-primary" type="button" onclick="downloadReceipt('${order.id}')">📄 Download PDF</button>
                <button class="button button-print" type="button" onclick="viewOrderInvoice('${order.id}')">🖨️ View/Print Bill</button>
                <button class="button button-danger" type="button" onclick="deleteOrder('${order.id}')">🗑️ Delete</button>
            </div>
        </div>`;
    }).join("");
}

async function updateOrderStatus(orderId, newStatus) {
    const order = (adminOrders || []).find(o => o.id === orderId);
    if (order) {
        order.status = newStatus;
    }

    const localRaw = localStorage.getItem("altos_local_orders");
    if (localRaw) {
        let localOrders = JSON.parse(localRaw);
        localOrders = localOrders.map(o => o.id === orderId ? { ...o, status: newStatus } : o);
        localStorage.setItem("altos_local_orders", JSON.stringify(localOrders));
    }

    const token = getAdminToken();
    if (token) {
        try {
            await fetch(API_BASE + `/api/orders/${orderId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ status: newStatus })
            });
        } catch (e) {
            console.warn("Server status update failed", e);
        }
    }

    const badge = document.getElementById(`badge-${orderId}`);
    if (badge) {
        badge.textContent = newStatus;
        badge.className = `status-badge ${
            newStatus === 'completed' ? 'status-completed' :
            newStatus === 'shipped' ? 'status-shipped' :
            newStatus === 'processing' ? 'status-processing' :
            newStatus === 'cancelled' ? 'status-cancelled' : 'status-pending'
        }`;
    }
}

async function refreshAdminOrders() {
    try {
        const orders = await fetchAdminOrders();
        updateAdminSummary(orders);
        renderOrders(document.getElementById("orders-list"), orders);
    } catch (e) {
        const el = document.getElementById("orders-list");
        if (el) el.innerHTML = `<div class="admin-card"><p style="color: #f87171;">${e.message}</p></div>`;
    }
}

function normalizeWhatsAppPhone(phone) {
    let raw = String(phone || '').replace(/\D/g, '').replace(/^0+/, '');
    if (raw.length === 10) raw = '91' + raw;
    return raw;
}

function openWhatsAppUrl(waLink) {
    try {
        if (window.AndroidInterface || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
            window.location.href = waLink;
            return;
        }
        const win = window.open(waLink, '_blank', 'noopener,noreferrer');
        if (!win || win.closed || typeof win.closed === 'undefined') {
            const a = document.createElement('a');
            a.href = waLink;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            document.body.appendChild(a);
            a.click();
            a.remove();
        }
    } catch (e) {
        window.location.href = waLink;
    }
}

function sendAdminWhatsApp(orderIdOrData) {
    let order = null;
    if (typeof orderIdOrData === 'object' && orderIdOrData !== null) {
        order = orderIdOrData;
    } else {
        order = (window.adminOrders || adminOrders || []).find(o => o.id === orderIdOrData);
    }

    if (!order) {
        alert("Order details not found! Please refresh.");
        return;
    }

    const orderId = order.id || `ORD-${Date.now()}`;
    let customerPhone = order.customerPhone || order.phone || '';
    let raw = normalizeWhatsAppPhone(customerPhone);

    if (!raw || raw.length < 10) {
        const entered = prompt(`Customer WhatsApp number missing for Order ${orderId}. Please enter 10-digit phone number:`, "");
        if (!entered) return;
        raw = normalizeWhatsAppPhone(entered);
        if (!raw || raw.length < 10) {
            alert("Please enter a valid 10-digit WhatsApp number.");
            return;
        }
        order.customerPhone = raw;
    }

    const cfg = getWhatsAppConfig();
    const lines = [];
    lines.push(`🌟 *ALTOS DISTRIBUTOR ORDER INVOICE* 🌟`);
    lines.push(`Thank you for choosing Altos! Your order will be delivered soon.`);
    lines.push(`---------------------------------`);
    lines.push(`*Order ID:* ${orderId}`);
    lines.push(`*Date:* ${new Date(order.createdAt || Date.now()).toLocaleDateString()}`);
    lines.push(`*Customer:* ${order.customerName || 'Customer'}`);
    lines.push(`*Address:* ${order.customerAddress || 'N/A'}`);
    lines.push(`---------------------------------`);
    lines.push(`*Ordered Items:*`);

    if (order.items && order.items.length > 0) {
        order.items.forEach((it, idx) => {
            const rate = Number(it.price ?? it.mrp ?? 0);
            const qty = Number(it.quantity || 1);
            const unit = it.unit || 'unit';
            lines.push(`${idx + 1}. ${it.name} (${unit}) × ${qty} = ₹${(rate * qty).toFixed(2)}`);
        });
    }

    if (order.paymentMethod === 'cod') {
        lines.push(`COD Convenience Fee: ₹30.00`);
    }

    lines.push(`---------------------------------`);
    lines.push(`*Total Amount Payable:* ₹${Number(order.total || 0).toFixed(2)}`);
    lines.push(`*Payment Method:* ${order.paymentMethod === 'upi' ? 'UPI' : 'Cash on Delivery (COD)'}`);
    if (order.paymentMethod === 'upi' && order.transactionId) {
        lines.push(`*UPI Transaction ID:* ${order.transactionId}`);
    }
    lines.push(`---------------------------------`);
    lines.push(`*Distributor Details:*`);
    lines.push(`${cfg.name}`);
    lines.push(`Distributor ID: ${cfg.id}`);
    lines.push(`Contact: +91 ${cfg.phone}`);
    lines.push(`Altos Official Distributor Storefront`);

    const message = encodeURIComponent(lines.join('\n'));
    const waLink = `https://wa.me/${raw}?text=${message}`;
    openWhatsAppUrl(waLink);
}

async function deleteOrder(orderId) {
    if (!confirm(`Are you sure you want to permanently delete Order ${orderId}?`)) return;

    const localRaw = localStorage.getItem("altos_local_orders");
    if (localRaw) {
        let localOrders = JSON.parse(localRaw);
        localOrders = localOrders.filter(o => o.id !== orderId);
        localStorage.setItem("altos_local_orders", JSON.stringify(localOrders));
    }

    adminOrders = (adminOrders || []).filter(o => o.id !== orderId);
    window.adminOrders = adminOrders;

    const token = getAdminToken();
    if (token) {
        try {
            await fetch(API_BASE + `/api/orders/${orderId}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });
        } catch (e) {
            console.warn("Server order delete failed", e);
        }
    }

    updateAdminSummary(adminOrders);
    renderOrders(document.getElementById("orders-list"), adminOrders);
    renderBillingPanel();
    renderWhatsAppPanel();
}

function escapePdfText(text) {
    return String(text || "")
        .replace(/[^\x20-\x7E]/g, " ")
        .replace(/\\/g, "\\\\")
        .replace(/\(/g, "\\(")
        .replace(/\)/g, "\\)");
}

function createOfflineReceiptPdfBlob(order) {
    const cfg = getWhatsAppConfig();
    const orderId = order.id || `ORD-${Date.now()}`;
    const lines = [
        { text: "ALTOS DISTRIBUTOR - ORDER RECEIPT", bold: true, size: 15 },
        { text: `Distributor: ${cfg.name} (ID: ${cfg.id}) | WhatsApp: +91 ${cfg.phone}`, bold: false, size: 9 },
        { text: "--------------------------------------------------------------------------------", bold: false, size: 9 },
        { text: `Order ID: ${orderId}   |   Status: ${String(order.status || "pending").toUpperCase()}`, bold: true, size: 10 },
        { text: `Date: ${new Date(order.createdAt || Date.now()).toLocaleString()}`, bold: false, size: 10 },
        { text: `Payment: ${order.paymentMethod === 'upi' ? `UPI (Txn: ${order.transactionId || 'N/A'})` : 'Cash on Delivery (COD)'}`, bold: false, size: 10 },
        { text: "--------------------------------------------------------------------------------", bold: false, size: 9 },
        { text: `Customer: ${order.customerName || "Customer"}`, bold: true, size: 10 },
        { text: `Phone: ${order.customerPhone || "N/A"}   |   Email: ${order.customerEmail || "N/A"}`, bold: false, size: 10 },
        { text: `Address: ${order.customerAddress || "N/A"}`, bold: false, size: 10 },
        { text: "--------------------------------------------------------------------------------", bold: false, size: 9 },
        { text: "ITEMS:", bold: true, size: 10 }
    ];

    let subtotal = 0;
    (order.items || []).forEach((item, idx) => {
        const rate = Number(item.price ?? item.mrp ?? 0);
        const qty = Number(item.quantity || 1);
        const lineTotal = rate * qty;
        subtotal += lineTotal;
        lines.push({
            text: `${idx + 1}. ${item.name || "Item"} (${item.unit || "-"}) x ${qty} @ Rs. ${rate.toFixed(2)} = Rs. ${lineTotal.toFixed(2)}`,
            bold: false,
            size: 10
        });
    });

    const codFee = order.paymentMethod === 'cod' ? 30 : 0;
    const total = Number(order.total ?? (subtotal + codFee));
    lines.push({ text: "--------------------------------------------------------------------------------", bold: false, size: 9 });
    lines.push({ text: `Items Subtotal: Rs. ${subtotal.toFixed(2)}`, bold: false, size: 10 });
    if (codFee > 0) {
        lines.push({ text: "COD Convenience Fee: Rs. 30.00", bold: false, size: 10 });
    }
    lines.push({ text: `Grand Total: Rs. ${total.toFixed(2)}`, bold: true, size: 12 });
    lines.push({ text: "--------------------------------------------------------------------------------", bold: false, size: 9 });
    lines.push({ text: "Thank you for buying from Altos Distributor Storefront!", bold: false, size: 9 });

    let stream = "BT\n";
    let y = 760;
    for (const ln of lines) {
        if (y < 50) break;
        const font = ln.bold ? "/F2" : "/F1";
        stream += `${font} ${ln.size} Tf\n1 0 0 1 45 ${y} Tm\n(${escapePdfText(ln.text)}) Tj\n`;
        y -= ln.size + 6;
    }
    stream += "ET\n";

    const objects = [
        "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
        "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
        "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>\nendobj\n",
        `4 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}endstream\nendobj\n`,
        "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
        "6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n"
    ];

    let pdf = "%PDF-1.4\n";
    const offsets = [0];
    for (const obj of objects) {
        offsets.push(pdf.length);
        pdf += obj;
    }
    const xrefStart = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objects.length; i++) {
        pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

    return new Blob([pdf], { type: "application/pdf" });
}

function savePdfBlob(blob, filename) {
    if (window.AndroidInterface && typeof window.AndroidInterface.downloadFile === 'function') {
        const reader = new FileReader();
        reader.onloadend = function() {
            const base64data = reader.result.split(',')[1];
            window.AndroidInterface.downloadFile(base64data, filename, 'application/pdf');
        };
        reader.readAsDataURL(blob);
        return;
    }

    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => window.URL.revokeObjectURL(url), 5000);
}

async function downloadReceipt(orderIdOrData) {
    const token = getAdminToken();
    if (!token) {
        alert('Admin not logged in. Please login to download receipts.');
        return;
    }

    const isOrderObj = typeof orderIdOrData === 'object' && orderIdOrData !== null;
    const orderId = isOrderObj ? (orderIdOrData.id || `ORD-${Date.now()}`) : orderIdOrData;
    const orderObj = isOrderObj
        ? orderIdOrData
        : (window.adminOrders || adminOrders || []).find(o => o.id === orderId);

    const filename = `receipt-${orderId}.pdf`;

    // 1. If we only have an orderId, try server GET endpoint first
    if (!isOrderObj) {
        try {
            const response = await fetch(API_BASE + `/api/orders/${encodeURIComponent(orderId)}/receipt`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.ok) {
                const blob = await response.blob();
                savePdfBlob(blob, filename);
                return;
            }
        } catch (error) {
            console.warn("Server GET receipt failed, trying POST fallback", error);
        }
    }

    // 2. Try server POST endpoint with full order data (handles Bill Generator & local-only orders)
    if (orderObj) {
        try {
            const response = await fetch(API_BASE + `/api/orders/receipt-pdf`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(orderObj)
            });
            if (response.ok) {
                const blob = await response.blob();
                savePdfBlob(blob, filename);
                return;
            }
        } catch (error) {
            console.warn("Server POST receipt failed, falling back to offline PDF generator", error);
        }

        // 3. Offline pure-JS PDF fallback so Download PDF always works
        const offlineBlob = createOfflineReceiptPdfBlob(orderObj);
        savePdfBlob(offlineBlob, filename);
        return;
    }

    alert("Order details not found! Please refresh.");
}

function viewOrderInvoice(orderIdOrData) {
    let order = null;
    if (typeof orderIdOrData === 'object' && orderIdOrData !== null) {
        order = orderIdOrData;
    } else {
        order = (window.adminOrders || adminOrders || []).find(o => o.id === orderIdOrData);
    }

    if (!order) {
        alert("Order details not found!");
        return;
    }

    const cfg = getWhatsAppConfig();
    const modal = document.getElementById("invoice-modal");
    if (!modal) return;

    document.getElementById("inv-distributor-info").textContent = `Distributor: ${cfg.name} (ID: ${cfg.id}) • WhatsApp: +91 ${cfg.phone}`;
    document.getElementById("inv-modal-id").textContent = order.id;
    document.getElementById("inv-modal-date").textContent = new Date(order.createdAt || Date.now()).toLocaleDateString();

    document.getElementById("inv-modal-customer-name").innerHTML = `<strong>Name:</strong> ${order.customerName || 'N/A'}`;
    document.getElementById("inv-modal-customer-phone").innerHTML = `<strong>Phone:</strong> ${order.customerPhone || 'N/A'}`;
    document.getElementById("inv-modal-customer-email").innerHTML = `<strong>Email:</strong> ${order.customerEmail || 'N/A'}`;
    document.getElementById("inv-modal-customer-address").innerHTML = `<strong>Address:</strong> ${order.customerAddress || 'N/A'}`;

    const paymentMethodStr = order.paymentMethod === 'upi' ? `UPI (Txn ID: ${order.transactionId || 'N/A'})` : 'Cash on Delivery (COD)';
    document.getElementById("inv-modal-payment-method").innerHTML = `<strong>Payment:</strong> ${paymentMethodStr}`;
    document.getElementById("inv-modal-payment-status").innerHTML = `<strong>Status:</strong> ${(order.status || 'pending').toUpperCase()}`;
    document.getElementById("inv-modal-txn-id").innerHTML = `<strong>Txn ID:</strong> ${order.transactionId || 'N/A'}`;

    let subtotal = 0;
    const tbody = document.getElementById("inv-modal-tbody");
    if (tbody) {
        tbody.innerHTML = (order.items || []).map(item => {
            const price = Number(item.mrp ?? item.price ?? 0);
            const qty = Number(item.quantity || 1);
            const lineTotal = price * qty;
            subtotal += lineTotal;

            return `<tr>
                <td><strong>${item.name}</strong></td>
                <td style="text-align: center;">${item.unit || '-'}</td>
                <td style="text-align: right;">₹${price.toFixed(2)}</td>
                <td style="text-align: center;">${qty}</td>
                <td style="text-align: right;">₹${lineTotal.toFixed(2)}</td>
            </tr>`;
        }).join("");
    }

    const codRow = document.getElementById("inv-modal-cod-row");
    const codFee = order.paymentMethod === 'cod' ? 30 : 0;
    if (codRow) codRow.style.display = codFee > 0 ? 'table-row' : 'none';

    document.getElementById("inv-modal-subtotal").textContent = `₹${subtotal.toFixed(2)}`;
    document.getElementById("inv-modal-total").textContent = `₹${Number(order.total || (subtotal + codFee)).toFixed(2)}`;

    const pdfBtn = document.getElementById("inv-modal-pdf-btn");
    if (pdfBtn) {
        pdfBtn.onclick = () => downloadReceipt(order);
    }

    const waBtn = document.getElementById("inv-modal-wa-btn");
    if (waBtn) {
        waBtn.onclick = () => sendAdminWhatsApp(order);
    }

    const printBtn = document.getElementById("inv-modal-print-btn");
    if (printBtn) {
        printBtn.onclick = () => window.print();
    }

    modal.classList.remove("hidden");
}

function closeInvoiceModal() {
    document.getElementById("invoice-modal")?.classList.add("hidden");
}

function showAdminTab(tab, options = {}) {
    const tabs = ["orders", "products", "whatsapp", "billing"];
    if (!tabs.includes(tab)) tab = "orders";
    sessionStorage.setItem("altos_admin_tab", tab);

    tabs.forEach(t => {
        const btn = document.getElementById(`tab-${t}`);
        const panel = document.getElementById(`${t}-panel`);
        if (btn) {
            btn.classList.toggle("button-primary", t === tab);
            btn.classList.toggle("button-secondary", t !== tab);
        }
        if (panel) {
            panel.classList.toggle("hidden", t !== tab);
        }
    });

    if (tab === "orders" && !options.skipOrdersRefresh) {
        refreshAdminOrders();
    } else if (tab === "products" && !options.skipProductsRefresh) {
        renderProductsManagement();
    } else if (tab === "whatsapp") {
        renderWhatsAppPanel();
    } else if (tab === "billing") {
        renderBillingPanel();
    }
}

function renderProductList(listElement, productsData) {
    if (!listElement) return;

    const searchInput = document.getElementById("admin-product-search");
    const categorySelect = document.getElementById("admin-product-category");
    const countBadge = document.getElementById("product-count-badge");

    const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const category = categorySelect ? categorySelect.value : "all";

    const filtered = (productsData || []).filter(product => {
        const matchesCategory = category === "all" || product.category === category;
        const matchesSearch = !query ||
            (product.name && product.name.toLowerCase().includes(query)) ||
            (product.id && product.id.toLowerCase().includes(query));
        return matchesCategory && matchesSearch;
    });

    if (countBadge) {
        countBadge.textContent = `Showing ${filtered.length} of ${(productsData || []).length} products`;
    }

    if (!filtered.length) {
        listElement.innerHTML = `<div class="admin-card" style="text-align: center; color: #94a3b8; padding: 40px;"><p style="font-size: 1.1rem; margin: 0;">No products match your search.</p></div>`;
        return;
    }

    listElement.innerHTML = filtered.map(product => {
        const gradient = fallbackGradients[product.category] || 'linear-gradient(135deg, #667eea, #764ba2)';
        const hasImage = product.image_url && product.image_url.trim() !== "";
        const rate = Number(product.mrp ?? product.price ?? 0);

        return `<div class="admin-product-row">
            <div class="cart-item-image-container" style="background: ${hasImage ? '#ffffff' : gradient}; flex-shrink: 0;">
                ${hasImage ? 
                    `<img src="${getImageUrl(product.image_url)}" alt="${product.name}" class="cart-item-image" loading="lazy" />` :
                    `<div class="cart-item-image-placeholder">${product.name.substring(0, 2).toUpperCase()}</div>`
                }
            </div>
            <div class="admin-product-details">
                <h3>${product.name}</h3>
                <div class="admin-product-meta-grid">
                    <div><strong>Code:</strong> ${product.id}</div>
                    <div><strong>Category:</strong> ${product.category}</div>
                    <div><strong>Unit:</strong> ${product.unit}</div>
                    <div><strong>MRP:</strong> ₹${rate.toFixed(2)}</div>
                </div>
                <p class="admin-product-desc-preview">${product.description || "No description available."}</p>
                ${product.usage ? `<p style="font-size: 0.8rem; color: #38bdf8; margin: 4px 0 0 0;">💡 <em>${product.usage}</em></p>` : ''}
            </div>
            <div class="admin-product-actions no-print">
                <button class="button button-primary-light" type="button" onclick="editProduct('${product.id}')">✏️ Edit</button>
                <button class="button button-danger" type="button" onclick="deleteProduct('${product.id}')">🗑️ Delete</button>
            </div>
        </div>`;
    }).join("");
}

async function renderProductsManagement() {
    const listElement = document.getElementById("product-list");
    if (!listElement) return;

    try {
        const items = await fetchAdminProducts();

        const catSelect = document.getElementById("admin-product-category");
        if (catSelect && catSelect.children.length <= 1) {
            const categories = Array.from(new Set(items.map(p => p.category))).filter(Boolean).sort();
            catSelect.innerHTML = `<option value="all">All Categories (${items.length})</option>` +
                categories.map(c => `<option value="${c}">${c}</option>`).join("");

            const datalist = document.getElementById("category-datalist");
            if (datalist) {
                datalist.innerHTML = categories.map(c => `<option value="${c}">`).join("");
            }
        }

        renderProductList(listElement, items);
    } catch (error) {
        listElement.innerHTML = `<div class="admin-card"><p style="color: #f87171;">${error.message}</p></div>`;
    }
}

function openProductForm(product = null) {
    const formModal = document.getElementById("product-form");
    const title = document.getElementById("product-form-title");
    const formElement = document.getElementById("product-edit-form");
    if (!formModal || !title || !formElement) return;

    formModal.classList.remove("hidden");
    title.textContent = product ? "Edit Product" : "Add New Product";

    formElement.elements.id.value = product?.id || "";
    formElement.elements.name.value = product?.name || "";
    formElement.elements.category.value = product?.category || "";
    formElement.elements.unit.value = product?.unit || "";
    formElement.elements.mrp.value = product?.mrp ?? product?.price ?? "";
    formElement.elements.description.value = product?.description || "";
    if (formElement.elements.usage) {
        formElement.elements.usage.value = product?.usage || "";
    }
    formElement.elements.image_url.value = product?.image_url || "";

    const fileInput = document.getElementById("product-image-file");
    if (fileInput) fileInput.value = "";

    const previewContainer = document.getElementById("image-preview-container");
    const previewImg = document.getElementById("product-image-preview");
    if (previewContainer && previewImg) {
        if (product && product.image_url) {
            previewImg.src = getImageUrl(product.image_url);
            previewContainer.classList.remove("hidden");
        } else {
            previewImg.src = "";
            previewContainer.classList.add("hidden");
        }
    }

    formElement.dataset.bv = product?.bv || 0;
    formElement.dataset.pv = product?.pv || 0;

    if (product) {
        formElement.elements.id.setAttribute("readonly", "readonly");
        formElement.elements.id.style.opacity = "0.7";
    } else {
        formElement.elements.id.removeAttribute("readonly");
        formElement.elements.id.style.opacity = "1";
    }
}

function closeProductForm() {
    document.getElementById("product-form")?.classList.add("hidden");
}

async function editProduct(productId) {
    let product = (adminProducts || []).find(item => item.id === productId);
    if (!product) {
        try {
            const items = await fetchAdminProducts();
            product = items.find(item => item.id === productId);
        } catch (e) {}
    }

    if (product) {
        openProductForm(product);
    } else {
        alert("Unable to find product for editing.");
    }
}

async function deleteProduct(productId) {
    const product = (adminProducts || []).find(item => item.id === productId);
    const prodName = product ? product.name : productId;

    if (!confirm(`Are you sure you want to permanently delete product "${prodName}" (Code: ${productId})?`)) return;

    adminProducts = (adminProducts || []).filter(p => p.id !== productId);
    window.adminProducts = adminProducts;
    window.products = adminProducts;
    localStorage.setItem("altos_products", JSON.stringify(adminProducts));

    const token = getAdminToken();
    if (token) {
        try {
            await fetch(API_BASE + `/api/products/${productId}`, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` }
            });
        } catch (error) {
            console.warn("Server product delete failed", error);
        }
    }

    renderProductsManagement();
}

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}

async function handleProductSubmit(event) {
    event.preventDefault();
    const form = event.target;

    let base64Image = null;
    const fileInput = document.getElementById("product-image-file");
    if (fileInput && fileInput.files && fileInput.files.length > 0) {
        try {
            base64Image = await fileToBase64(fileInput.files[0]);
        } catch (e) {
            alert("Error reading image file.");
            return;
        }
    }

    const mrpVal = parseFloat(form.elements.mrp.value) || 0;
    const data = {
        id: form.elements.id.value.trim(),
        name: form.elements.name.value.trim(),
        category: form.elements.category.value.trim(),
        unit: form.elements.unit.value.trim(),
        price: mrpVal,
        mrp: mrpVal,
        bv: parseFloat(form.dataset.bv) || 0,
        pv: parseFloat(form.dataset.pv) || 0,
        image_url: form.elements.image_url.value.trim(),
        image_data: base64Image,
        description: form.elements.description.value.trim(),
        usage: form.elements.usage ? form.elements.usage.value.trim() : ""
    };

    if (!data.id || !data.name || !data.category || !data.unit || !data.mrp) {
        alert("Please complete the required product fields (Code, Name, Category, Unit, MRP).");
        return;
    }

    const isEdit = form.elements.id.hasAttribute("readonly");
    const existingIndex = (adminProducts || []).findIndex(p => p.id === data.id);
    if (existingIndex >= 0) {
        adminProducts[existingIndex] = { ...adminProducts[existingIndex], ...data };
    } else {
        adminProducts.unshift(data);
    }
    window.adminProducts = adminProducts;
    window.products = adminProducts;
    localStorage.setItem("altos_products", JSON.stringify(adminProducts));

    const token = getAdminToken();
    if (token) {
        const url = isEdit ? `/api/products/${data.id}` : "/api/products";
        const method = isEdit ? "PUT" : "POST";
        try {
            const response = await fetch(API_BASE + url, {
                method,
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify(data)
            });
            if (!response.ok) {
                const payload = await response.json().catch(() => ({}));
                console.warn("Server save error", payload.error);
            }
        } catch (e) {
            console.warn("Server save network error, saved to local cache", e);
        }
    }

    closeProductForm();
    renderProductsManagement();
    alert(`Product "${data.name}" saved successfully!`);
}

function renderWhatsAppPanel() {
    const cfg = getWhatsAppConfig();
    const nameInput = document.getElementById("wa-distributor-name");
    const idInput = document.getElementById("wa-distributor-id");
    const phoneInput = document.getElementById("wa-distributor-phone");

    if (nameInput) nameInput.value = cfg.name || "";
    if (idInput) idInput.value = cfg.id || "";
    if (phoneInput) phoneInput.value = cfg.phone || "";

    const orderSelect = document.getElementById("wa-select-order");
    if (orderSelect) {
        const orders = window.adminOrders || adminOrders || [];
        orderSelect.innerHTML = `<option value="">-- Choose an order to auto-fill --</option>` +
            orders.map(o => `<option value="${o.id}">${o.customerName} (${o.id} - ₹${Number(o.total||0).toFixed(2)})</option>`).join("");
    }

    updateWhatsAppMessagePreview();
}

function updateWhatsAppMessagePreview(forcePhoneUpdate = false) {
    const templateSelect = document.getElementById("wa-template-select");
    const orderSelect = document.getElementById("wa-select-order");
    const phoneInput = document.getElementById("wa-recipient-phone");
    const messageText = document.getElementById("wa-message-text");

    if (!templateSelect || !messageText) return;

    const template = templateSelect.value;
    const orderId = orderSelect ? orderSelect.value : "";
    const order = orderId ? (window.adminOrders || adminOrders || []).find(o => o.id === orderId) : null;
    const cfg = getWhatsAppConfig();

    if (order && phoneInput && (forcePhoneUpdate || !phoneInput.value || phoneInput.dataset.autoFilled === "true")) {
        phoneInput.value = order.customerPhone || "";
        phoneInput.dataset.autoFilled = "true";
    }

    const customerName = order ? order.customerName : "Valued Customer";
    const ordId = order ? order.id : "ORD-XXXXX";
    const total = order ? `₹${Number(order.total || 0).toFixed(2)}` : "your order total";

    if (template === "order_confirmation") {
        messageText.value = `Dear ${customerName},\n\nThank you for choosing Altos! Your order (${ordId}) for ${total} has been received and is being prepared for dispatch.\n\nWarm regards,\n${cfg.name} (Distributor ID: ${cfg.id})\nAltos Distributor`;
    } else if (template === "payment_received") {
        messageText.value = `Dear ${customerName},\n\nWe have received your payment for order ${ordId}. Thank you for purchasing authentic Altos Health & Wellness products!\n\nBest wishes,\n${cfg.name}\nAltos Distributor`;
    } else if (template === "order_shipped") {
        messageText.value = `Hello ${customerName},\n\nGreat news! Your Altos order ${ordId} has been packed and is out for delivery. You will receive it shortly at your doorstep.\n\nThanks,\n${cfg.name}\nWhatsApp: +91 ${cfg.phone}`;
    } else if (template === "order_completed") {
        messageText.value = `Dear ${customerName},\n\nYour Altos order ${ordId} has been successfully delivered! We hope you love our natural wellness products. Please reach out if you need dosage or usage guidance.\n\nThank you,\n${cfg.name} (ID: ${cfg.id})`;
    } else if (template === "promotional") {
        messageText.value = `Hello ${customerName},\n\nLooking for natural wellness and herbal healthcare? Explore authentic Altos products direct from our official distributor store. Feel free to message for catalog or health queries!\n\nRegards,\n${cfg.name}\nAltos Distributor (ID: ${cfg.id})`;
    } else if (template === "custom" && !messageText.value) {
        messageText.value = `Hello ${customerName},\n\n`;
    }
}

function renderBillingPanel() {
    const orderSelect = document.getElementById("bill-load-order-select");
    if (orderSelect) {
        const orders = window.adminOrders || adminOrders || [];
        orderSelect.innerHTML = `<option value="">-- Select Order to Load --</option>` +
            orders.map(o => `<option value="${o.id}">${o.customerName} (${o.id} - ₹${Number(o.total || 0).toFixed(2)})</option>`).join("");
    }

    const invoiceIdInput = document.getElementById("bill-invoice-id");
    const dateInput = document.getElementById("bill-date");
    if (invoiceIdInput && !invoiceIdInput.value) {
        invoiceIdInput.value = `ORD-${Date.now()}`;
    }
    if (dateInput && !dateInput.value) {
        dateInput.value = new Date().toISOString().split('T')[0];
    }

    const tbody = document.getElementById("bill-items-tbody");
    if (tbody && tbody.children.length === 0) {
        addBillingItemRow();
    } else if (tbody) {
        const productsList = window.adminProducts || adminProducts || window.products || [];
        if (productsList.length > 0) {
            tbody.querySelectorAll("select.bill-item-select").forEach(sel => {
                if (sel.options.length <= 1) {
                    sel.innerHTML = `<option value="">-- Choose from Catalog --</option>` +
                        productsList.map(p => {
                            const rate = Number(p.mrp ?? p.price ?? 0);
                            return `<option value="${p.id}" data-name="${p.name}" data-unit="${p.unit}" data-price="${rate}">${p.name} (${p.unit}) - ₹${rate.toFixed(2)}</option>`;
                        }).join("");
                }
            });
        }
    }

    calculateBillTotals();
}

function addBillingItemRow(item = null) {
    const tbody = document.getElementById("bill-items-tbody");
    if (!tbody) return;

    const row = document.createElement("tr");
    const products = window.adminProducts || adminProducts || window.products || [];
    const optionsHtml = products.map(p => {
        const rate = Number(p.mrp ?? p.price ?? 0);
        const selected = item && (item.name === p.name || item.id === p.id) ? 'selected' : '';
        return `<option value="${p.id}" data-name="${p.name}" data-unit="${p.unit}" data-price="${rate}" ${selected}>${p.name} (${p.unit}) - ₹${rate.toFixed(2)}</option>`;
    }).join("");

    const initialName = item ? item.name : (products[0]?.name || "");
    const initialUnit = item ? item.unit : (products[0]?.unit || "1 pc");
    const initialPrice = item ? Number(item.price ?? item.mrp ?? 0) : Number(products[0]?.mrp ?? products[0]?.price ?? 100);
    const initialQty = item ? Number(item.quantity || 1) : 1;
    const initialTotal = initialPrice * initialQty;

    row.innerHTML = `
        <td>
            <select class="bill-item-select" style="margin-bottom: 4px;">
                <option value="">-- Choose from Catalog --</option>
                ${optionsHtml}
            </select>
            <input type="text" class="bill-item-name" value="${initialName}" placeholder="Or type custom product name" required />
        </td>
        <td><input type="text" class="bill-item-unit" value="${initialUnit}" placeholder="Unit" /></td>
        <td><input type="number" step="0.01" class="bill-item-price" value="${initialPrice.toFixed(2)}" required /></td>
        <td><input type="number" min="1" class="bill-item-qty" value="${initialQty}" required /></td>
        <td style="font-weight: 700; text-align: right;" class="bill-item-total">₹${initialTotal.toFixed(2)}</td>
        <td style="text-align: center;"><button type="button" class="button button-danger" style="padding: 4px 8px; font-size: 0.8rem;" onclick="this.closest('tr').remove(); calculateBillTotals();">✕</button></td>
    `;

    const selectEl = row.querySelector(".bill-item-select");
    const nameEl = row.querySelector(".bill-item-name");
    const unitEl = row.querySelector(".bill-item-unit");
    const priceEl = row.querySelector(".bill-item-price");
    const qtyEl = row.querySelector(".bill-item-qty");
    const totalEl = row.querySelector(".bill-item-total");

    selectEl.addEventListener("change", () => {
        const selectedOption = selectEl.options[selectEl.selectedIndex];
        if (selectedOption && selectedOption.value) {
            nameEl.value = selectedOption.dataset.name;
            unitEl.value = selectedOption.dataset.unit;
            priceEl.value = Number(selectedOption.dataset.price).toFixed(2);
            updateRowTotal();
        }
    });

    const updateRowTotal = () => {
        const p = parseFloat(priceEl.value) || 0;
        const q = parseInt(qtyEl.value, 10) || 1;
        totalEl.textContent = `₹${(p * q).toFixed(2)}`;
        calculateBillTotals();
    };

    priceEl.addEventListener("input", updateRowTotal);
    qtyEl.addEventListener("input", updateRowTotal);

    tbody.appendChild(row);
    calculateBillTotals();
}

function calculateBillTotals() {
    const tbody = document.getElementById("bill-items-tbody");
    if (!tbody) return;

    let subtotal = 0;
    const rows = tbody.querySelectorAll("tr");
    rows.forEach(row => {
        const p = parseFloat(row.querySelector(".bill-item-price")?.value) || 0;
        const q = parseInt(row.querySelector(".bill-item-qty")?.value, 10) || 1;
        subtotal += (p * q);
    });

    const paymentSelect = document.getElementById("bill-payment-method");
    const isCod = paymentSelect && paymentSelect.value === "cod";
    const codFee = isCod ? 30 : 0;
    const grandTotal = subtotal + codFee;

    const subtotalEl = document.getElementById("bill-summary-subtotal");
    const codRow = document.getElementById("bill-summary-cod-row");
    const codEl = document.getElementById("bill-summary-cod");
    const grandtotalEl = document.getElementById("bill-summary-grandtotal");

    if (subtotalEl) subtotalEl.textContent = `₹${subtotal.toFixed(2)}`;
    if (codRow) codRow.style.display = isCod ? 'flex' : 'none';
    if (codEl) codEl.textContent = `₹${codFee.toFixed(2)}`;
    if (grandtotalEl) grandtotalEl.textContent = `₹${grandTotal.toFixed(2)}`;
}

function getBillingFormData() {
    const invoiceId = document.getElementById("bill-invoice-id")?.value.trim() || `ORD-${Date.now()}`;
    const date = document.getElementById("bill-date")?.value || new Date().toISOString().split('T')[0];
    const name = document.getElementById("bill-customer-name")?.value.trim() || "Customer";
    const phone = document.getElementById("bill-customer-phone")?.value.trim() || "";
    const email = document.getElementById("bill-customer-email")?.value.trim() || "";
    const address = document.getElementById("bill-customer-address")?.value.trim() || "";
    const paymentMethod = document.getElementById("bill-payment-method")?.value || "upi";

    const items = [];
    const rows = document.querySelectorAll("#bill-items-tbody tr");
    let subtotal = 0;
    rows.forEach(row => {
        const itemName = row.querySelector(".bill-item-name")?.value.trim() || "Product Item";
        const unit = row.querySelector(".bill-item-unit")?.value.trim() || "";
        const price = parseFloat(row.querySelector(".bill-item-price")?.value) || 0;
        const quantity = parseInt(row.querySelector(".bill-item-qty")?.value, 10) || 1;
        const total = price * quantity;
        subtotal += total;
        items.push({ name: itemName, unit, price, mrp: price, quantity, total });
    });

    const codFee = paymentMethod === 'cod' ? 30 : 0;
    const grandTotal = subtotal + codFee;

    return {
        id: invoiceId,
        createdAt: new Date(date).toISOString(),
        customerName: name,
        customerPhone: phone,
        customerEmail: email,
        customerAddress: address,
        paymentMethod,
        items,
        total: grandTotal,
        status: "completed"
    };
}

function loadOrderIntoBillingForm(orderId) {
    const order = (window.adminOrders || adminOrders || []).find(o => o.id === orderId);
    if (!order) return;

    document.getElementById("bill-invoice-id").value = order.id;
    if (order.createdAt) {
        document.getElementById("bill-date").value = new Date(order.createdAt).toISOString().split('T')[0];
    }
    document.getElementById("bill-customer-name").value = order.customerName || "";
    document.getElementById("bill-customer-phone").value = order.customerPhone || "";
    document.getElementById("bill-customer-email").value = order.customerEmail || "";
    document.getElementById("bill-customer-address").value = order.customerAddress || "";
    document.getElementById("bill-payment-method").value = order.paymentMethod || "upi";

    const tbody = document.getElementById("bill-items-tbody");
    if (tbody) {
        tbody.innerHTML = "";
        if (order.items && order.items.length) {
            order.items.forEach(it => addBillingItemRow(it));
        } else {
            addBillingItemRow();
        }
    }
    calculateBillTotals();
}

function setAdminUIState(authenticated) {
    const loginCard = document.getElementById("login-card");
    const adminContent = document.getElementById("admin-content");
    if (!loginCard || !adminContent) return;
    loginCard.classList.toggle("hidden", authenticated);
    adminContent.classList.toggle("hidden", !authenticated);
}

function bindLoginForm() {
    const loginForm = document.getElementById("admin-login-form");
    const logoutButton = document.getElementById("logout-button");
    const errorBox = document.getElementById("admin-login-error");
    if (!loginForm || !logoutButton) return;

    if (loginForm.dataset.bound === "true") return;
    loginForm.dataset.bound = "true";

    async function performAdminLogin(username, password) {
        if (errorBox) {
            errorBox.classList.add("hidden");
            errorBox.textContent = "";
        }

        let serverRespondedAuthError = false;
        try {
            const response = await fetch(API_BASE + "/api/admin/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password })
            });

            if (response.ok) {
                const payload = await response.json();
                setAdminToken(payload.token);
                renderAdminPage();
                return;
            }
            if (response.status === 401 || response.status === 403) {
                serverRespondedAuthError = true;
            }
        } catch (e) {
            console.warn("Backend login failed or offline, checking local credentials", e);
        }

        if (!serverRespondedAuthError && (
            (username === "NIROTYAY" && password === "NALTOS") ||
            (username.toLowerCase() === "admin" && (password === "NALTOS" || password === "admin" || password === "admin123"))
        )) {
            setAdminToken("demo-admin-token");
            renderAdminPage();
            return;
        }

        const msg = "Invalid admin username or password. Please try again.";
        if (errorBox) {
            errorBox.textContent = msg;
            errorBox.classList.remove("hidden");
        } else {
            alert(msg);
        }
    }

    loginForm.addEventListener("submit", async event => {
        event.preventDefault();
        const username = document.getElementById("admin-username").value.trim();
        const password = document.getElementById("admin-password").value.trim();
        await performAdminLogin(username, password);
    });

    logoutButton.addEventListener("click", () => {
        clearAdminToken();
        loginForm.reset();
        if (errorBox) {
            errorBox.classList.add("hidden");
            errorBox.textContent = "";
        }
        setAdminUIState(false);
    });
}

function bindAdminEvents() {
    const root = document.getElementById("admin-content");
    if (!root || root.dataset.eventsBound === "true") return;
    root.dataset.eventsBound = "true";

    // Tab buttons
    document.getElementById("tab-orders")?.addEventListener("click", () => showAdminTab("orders"));
    document.getElementById("tab-products")?.addEventListener("click", () => showAdminTab("products"));
    document.getElementById("tab-whatsapp")?.addEventListener("click", () => showAdminTab("whatsapp"));
    document.getElementById("tab-billing")?.addEventListener("click", () => showAdminTab("billing"));

    // Orders panel events
    document.getElementById("refresh-orders-btn")?.addEventListener("click", refreshAdminOrders);
    document.getElementById("order-search-input")?.addEventListener("input", () => {
        renderOrders(document.getElementById("orders-list"), adminOrders);
    });
    document.getElementById("order-status-filter")?.addEventListener("change", () => {
        renderOrders(document.getElementById("orders-list"), adminOrders);
    });
    document.getElementById("order-payment-filter")?.addEventListener("change", () => {
        renderOrders(document.getElementById("orders-list"), adminOrders);
    });

    // Products panel events
    document.getElementById("new-product-button")?.addEventListener("click", () => openProductForm());
    document.getElementById("cancel-product")?.addEventListener("click", closeProductForm);
    document.getElementById("close-product-modal")?.addEventListener("click", closeProductForm);
    document.getElementById("product-edit-form")?.addEventListener("submit", handleProductSubmit);

    document.getElementById("admin-product-search")?.addEventListener("input", () => {
        renderProductList(document.getElementById("product-list"), adminProducts);
    });
    document.getElementById("admin-product-category")?.addEventListener("change", () => {
        renderProductList(document.getElementById("product-list"), adminProducts);
    });

    // Image preview events in product form
    const fileInput = document.getElementById("product-image-file");
    const imageUrlInput = document.getElementById("product-image-url");
    const previewContainer = document.getElementById("image-preview-container");
    const previewImg = document.getElementById("product-image-preview");
    const removeBtn = document.getElementById("remove-image-button");

    fileInput?.addEventListener("change", async () => {
        if (fileInput.files && fileInput.files[0]) {
            try {
                const base64 = await fileToBase64(fileInput.files[0]);
                if (previewImg && previewContainer) {
                    previewImg.src = base64;
                    previewContainer.classList.remove("hidden");
                }
            } catch (err) {
                alert("Error previewing image file");
            }
        }
    });

    imageUrlInput?.addEventListener("input", () => {
        const val = imageUrlInput.value.trim();
        if (val) {
            if (previewImg && previewContainer) {
                previewImg.src = val;
                previewContainer.classList.remove("hidden");
            }
        } else if (!fileInput.files || fileInput.files.length === 0) {
            if (previewContainer) previewContainer.classList.add("hidden");
        }
    });

    removeBtn?.addEventListener("click", () => {
        if (imageUrlInput) imageUrlInput.value = "";
        if (fileInput) fileInput.value = "";
        if (previewContainer) previewContainer.classList.add("hidden");
        if (previewImg) previewImg.src = "";
    });

    // WhatsApp Panel events
    document.getElementById("whatsapp-settings-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("wa-distributor-name").value.trim();
        const id = document.getElementById("wa-distributor-id").value.trim();
        const phone = document.getElementById("wa-distributor-phone").value.trim();
        saveWhatsAppConfig({ name, id, phone });
        alert("WhatsApp settings saved successfully!");
    });

    document.getElementById("test-whatsapp-btn")?.addEventListener("click", () => {
        const cfg = getWhatsAppConfig();
        const raw = normalizeWhatsAppPhone(cfg.phone);
        if (!raw || raw.length < 10) {
            alert("Please enter a valid 10-digit WhatsApp number in Distributor Settings.");
            return;
        }
        const waLink = `https://wa.me/${raw}?text=${encodeURIComponent(`Hello ${cfg.name}! Testing Altos WhatsApp gateway connection.`)}`;
        openWhatsAppUrl(waLink);
    });

    document.getElementById("wa-select-order")?.addEventListener("change", () => updateWhatsAppMessagePreview(true));
    document.getElementById("wa-template-select")?.addEventListener("change", () => updateWhatsAppMessagePreview(false));

    document.getElementById("quick-whatsapp-form")?.addEventListener("submit", (e) => {
        e.preventDefault();
        const phone = document.getElementById("wa-recipient-phone").value.trim();
        const text = document.getElementById("wa-message-text").value.trim();
        const raw = normalizeWhatsAppPhone(phone);
        if (!raw || raw.length < 10) {
            alert("Please enter a valid recipient phone number.");
            return;
        }
        const waLink = `https://wa.me/${raw}?text=${encodeURIComponent(text)}`;
        openWhatsAppUrl(waLink);
    });

    // Billing Panel events
    document.getElementById("bill-load-order-select")?.addEventListener("change", (e) => {
        if (e.target.value) {
            loadOrderIntoBillingForm(e.target.value);
        }
    });

    document.getElementById("new-custom-bill-btn")?.addEventListener("click", () => {
        document.getElementById("bill-load-order-select").value = "";
        document.getElementById("bill-invoice-id").value = `ORD-${Date.now()}`;
        document.getElementById("bill-date").value = new Date().toISOString().split('T')[0];
        document.getElementById("bill-customer-name").value = "";
        document.getElementById("bill-customer-phone").value = "";
        document.getElementById("bill-customer-email").value = "";
        document.getElementById("bill-customer-address").value = "";
        document.getElementById("bill-payment-method").value = "upi";
        const tbody = document.getElementById("bill-items-tbody");
        if (tbody) {
            tbody.innerHTML = "";
            addBillingItemRow();
        }
        calculateBillTotals();
    });

    document.getElementById("bill-add-item-btn")?.addEventListener("click", () => addBillingItemRow());
    document.getElementById("bill-payment-method")?.addEventListener("change", calculateBillTotals);

    document.getElementById("bill-download-pdf-btn")?.addEventListener("click", () => {
        const billData = getBillingFormData();
        downloadReceipt(billData);
    });

    document.getElementById("bill-print-btn")?.addEventListener("click", () => {
        const billData = getBillingFormData();
        viewOrderInvoice(billData);
    });

    document.getElementById("bill-whatsapp-btn")?.addEventListener("click", () => {
        const billData = getBillingFormData();
        sendAdminWhatsApp(billData);
    });

    document.getElementById("billing-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const billData = getBillingFormData();
        const existingIdx = adminOrders.findIndex(o => o.id === billData.id);
        const isExisting = existingIdx >= 0;

        if (isExisting) {
            adminOrders[existingIdx] = billData;
        } else {
            adminOrders.unshift(billData);
        }
        window.adminOrders = adminOrders;

        const localRaw = localStorage.getItem("altos_local_orders");
        let localOrders = localRaw ? JSON.parse(localRaw) : [];
        localOrders = localOrders.filter(o => o.id !== billData.id);
        localOrders.unshift(billData);
        localStorage.setItem("altos_local_orders", JSON.stringify(localOrders));

        const token = getAdminToken();
        if (token) {
            try {
                if (isExisting) {
                    const putResp = await fetch(API_BASE + `/api/orders/${encodeURIComponent(billData.id)}`, {
                        method: "PUT",
                        headers: {
                            "Content-Type": "application/json",
                            Authorization: `Bearer ${token}`
                        },
                        body: JSON.stringify(billData)
                    });
                    if (putResp.status === 404) {
                        await fetch(API_BASE + "/api/orders", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify(billData)
                        });
                    }
                } else {
                    await fetch(API_BASE + "/api/orders", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(billData)
                    });
                }
            } catch (err) {
                console.warn("Server bill save failed, stored locally", err);
            }
        }

        updateAdminSummary(adminOrders);
        renderOrders(document.getElementById("orders-list"), adminOrders);
        renderWhatsAppPanel();
        renderBillingPanel();
        alert(`Bill saved as Order ID: ${billData.id}`);
        showAdminTab("orders", { skipOrdersRefresh: true });
    });

    // Invoice Modal events
    document.getElementById("inv-modal-close-btn")?.addEventListener("click", closeInvoiceModal);
    document.getElementById("invoice-modal")?.addEventListener("click", (e) => {
        if (e.target.id === "invoice-modal") {
            closeInvoiceModal();
        }
    });
}

async function renderAdminPage() {
    bindLoginForm();
    const token = getAdminToken();
    setAdminUIState(Boolean(token));
    if (!token) return;

    bindAdminEvents();

    try {
        adminOrders = await fetchAdminOrders();
        updateAdminSummary(adminOrders);
        renderOrders(document.getElementById("orders-list"), adminOrders);
    } catch (error) {
        const listEl = document.getElementById("orders-list");
        if (listEl) listEl.innerHTML = `<div class="admin-card"><p style="color: #f87171;">${error.message}</p></div>`;
    }

    await renderProductsManagement();
    renderWhatsAppPanel();
    renderBillingPanel();

    const savedTab = sessionStorage.getItem("altos_admin_tab") || "orders";
    showAdminTab(savedTab, { skipOrdersRefresh: true, skipProductsRefresh: true });
}

// Global window bindings for cross-framework & WebView reliability
window.getAdminToken = getAdminToken;
window.setAdminToken = setAdminToken;
window.clearAdminToken = clearAdminToken;
window.showAdminTab = showAdminTab;
window.sendAdminWhatsApp = sendAdminWhatsApp;
window.downloadReceipt = downloadReceipt;
window.viewOrderInvoice = viewOrderInvoice;
window.closeInvoiceModal = closeInvoiceModal;
window.deleteOrder = deleteOrder;
window.updateOrderStatus = updateOrderStatus;
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.openProductForm = openProductForm;
window.closeProductForm = closeProductForm;
window.calculateBillTotals = calculateBillTotals;
window.adminOrders = adminOrders;
window.adminProducts = adminProducts;


function injectWhatsAppButton() {
    if (document.getElementById("floating-whatsapp-btn")) return;
    const btn = document.createElement("a");
    btn.id = "floating-whatsapp-btn";
    btn.href = "https://wa.me/919830959157?text=Hi%2C%20I%20want%20to%20know%20more%20about%20Altos.";
    btn.target = "_blank";
    btn.rel = "noopener noreferrer";
    btn.className = "floating-whatsapp";
    btn.setAttribute("aria-label", "Contact us on WhatsApp");
    btn.innerHTML = `
        <span class="whatsapp-tooltip">Chat on WhatsApp</span>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 448 512" width="28" height="28" fill="currentColor">
            <path d="M380.9 97.1C339 55.1 283.2 32 223.9 32c-122.4 0-222 99.6-222 222 0 39.1 10.2 77.3 29.6 111L32 503l138.2-36.2c32.5 17.7 68.9 27 106.1 27h.1c122.3 0 224.1-99.6 224.1-222 0-59.3-25.2-115-67.1-157zm-157 341.6c-33.2 0-65.7-8.9-94-25.7l-6.7-4-82 21.5 21.9-80-4.4-7c-18.5-29.4-28.2-63.3-28.2-98.2 0-101.7 82.8-184.5 184.6-184.5 49.3 0 95.6 19.2 130.4 54.1 34.8 34.9 56.2 81.2 56.1 130.5 0 101.8-84.9 184.6-186.6 184.6zm101.2-138.2c-5.5-2.8-32.8-16.2-37.9-18-5.1-1.9-8.8-2.8-12.5 2.8-3.7 5.6-14.3 18-17.6 21.8-3.2 3.7-6.5 4.2-12 1.4-32.6-16.3-54-29.1-75.5-66-5.7-9.8 5.7-9.1 16.3-30.3 1.8-3.7 .9-6.9-.5-9.7-1.4-2.8-12.5-30.1-17.1-41.2-4.5-10.8-9.1-9.3-12.5-9.5-3.2-.2-6.9-.2-10.6-.2-3.7 0-9.7 1.4-14.8 6.9-5.1 5.6-19.4 19-19.4 46.3 0 27.3 19.9 53.7 22.6 57.4 2.8 3.7 39.1 59.7 94.8 83.8 35.2 15.2 49 16.5 66.6 13.9 10.7-1.6 32.8-13.4 37.4-26.4 4.6-13 4.6-24.1 3.2-26.4-1.3-2.5-5-3.9-10.5-6.6z"/>
        </svg>
    `;
    document.body.appendChild(btn);
}

function showLandingPopup() {
    if (sessionStorage.getItem("altos_popup_shown")) return;
    const overlay = document.createElement("div");
    overlay.id = "landing-popup-overlay";
    overlay.className = "popup-overlay";
    overlay.innerHTML = `
        <div class="popup-card">
            <button class="popup-close-btn" aria-label="Close popup">&times;</button>
            <div class="popup-header">
                <div class="popup-logo">ALTOS</div>
            </div>
            <div class="popup-body">
                <h2>Build a Healthier Life <br>with <span class="highlight">Altos Products</span></h2>
                <p class="subtitle">Premium health, wellness, and personal care products.</p>
                
                <ul class="usp-list">
                    <li>
                        <span class="icon">✅</span>
                        <div>
                            <strong>Genuine Products</strong>
                            <p>Direct from Altos distributor</p>
                        </div>
                    </li>
                    <li>
                        <span class="icon">✅</span>
                        <div>
                            <strong>Home Delivery</strong>
                            <p>Convenient delivery to your doorstep</p>
                        </div>
                    </li>
                    <li>
                        <span class="icon">✅</span>
                        <div>
                            <strong>Natural Wellness</strong>
                            <p>100% safe and effective health care</p>
                        </div>
                    </li>
                </ul>
            </div>
            <div class="popup-actions">
                <button id="popup-shop-now" class="button button-primary popup-btn">Shop Now</button>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);
    
    const closePopup = () => {
        overlay.classList.remove("active");
        overlay.classList.add("fade-out");
        setTimeout(() => {
            overlay.remove();
        }, 350);
        sessionStorage.setItem("altos_popup_shown", "true");
    };
    
    overlay.querySelector(".popup-close-btn").addEventListener("click", closePopup);
    overlay.querySelector("#popup-shop-now").addEventListener("click", () => {
        closePopup();
        const catalog = document.getElementById("catalog");
        if (catalog) {
            catalog.scrollIntoView({ behavior: "smooth" });
        }
    });
    
    setTimeout(() => {
        overlay.classList.add("active");
    }, 100);
}

window.addEventListener("resize", applyDeviceDetection);

window.addEventListener("DOMContentLoaded", async () => {
    applyDeviceDetection();

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('payment_success')) {
        const orderId = urlParams.get('orderId');
        clearBuyNow();
        saveCart([]);
        updateCartBadge();
        alert(`Order placed successfully! Order ID: ${orderId}`);
        window.history.replaceState({}, document.title, window.location.pathname);
    } else if (urlParams.has('payment_failed')) {
        const orderId = urlParams.get('orderId');
        alert(`Payment failed or was cancelled for Order ID: ${orderId}. Please try again.`);
        window.history.replaceState({}, document.title, window.location.pathname);
    }

    updateCartBadge();
    injectWhatsAppButton();

    if (document.body.id === "page-home") {
        await loadProducts();
        initializeFilters();
        
        const searchQuery = urlParams.get('search');
        if (searchQuery) {
            const searchInput = document.getElementById("search-input");
            if (searchInput) {
                searchInput.value = searchQuery;
            }
        }
        
        renderProducts();
        showLandingPopup();
    }
    if (document.body.id === "page-cart") {
        renderCartPage();
    }
    if (document.body.id === "page-checkout") {
        await loadProducts();
        renderCheckoutPage();
    }
    if (document.body.id === "page-admin") {
        renderAdminPage();
    }
});
