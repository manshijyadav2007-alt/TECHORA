
const products = [
  {
    id: 1,
    name: "Studio Pro Headphones",
    category: "Audio",
    price: 4999,
    description: "Immersive sound, made for your everyday.",
    tag: "BESTSELLER",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=85"
  },
  {
    id: 2,
    name: "AirBeat Wireless Earbuds",
    category: "Audio",
    price: 2499,
    description: "Small in size. Big on sound.",
    tag: "POPULAR",
    image: "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=800&q=85"
  },
  {
    id: 3,
    name: "Chrono Smart Watch",
    category: "Wearables",
    price: 3999,
    description: "A little more connected, every day.",
    tag: "NEW",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=85"
  },
  {
    id: 4,
    name: "UltraBook Laptop",
    category: "Workspace",
    price: 54999,
    description: "A better space to think and create.",
    tag: "FEATURED",
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=85"
  },
  {
    id: 5,
    name: "Sonic Bluetooth Speaker",
    category: "Audio",
    price: 3299,
    description: "Bring your favourite sounds to life.",
    tag: "POPULAR",
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=800&q=85"
  },
  {
    id: 6,
    name: "Mechanical Keyboard",
    category: "Workspace",
    price: 2799,
    description: "A satisfying touch for every keystroke.",
    tag: "ESSENTIAL",
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=85"
  },
  {
    id: 7,
    name: "PowerCore Power Bank",
    category: "Accessories",
    price: 1499,
    description: "A little extra power, wherever you go.",
    tag: "ESSENTIAL",
    image: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=800&q=85"
  },
  {
    id: 8,
    name: "Instax Mini Camera",
    category: "Photography",
    price: 6999,
    description: "Keep the moments worth remembering.",
    tag: "NEW",
    image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=85"
  }
];

const $ = id => document.getElementById(id);

const productGrid = $("productGrid");
const categoryFilters = $("categoryFilters");
const searchInput = $("productSearch");
const searchForm = $("searchForm");
const searchBox = document.querySelector(".search-box");
const clearSearch = $("clearSearch");
const sortSelect = $("sortProducts");

const cartDrawer = $("cartDrawer");
const cartOverlay = $("cartOverlay");
const cartItems = $("cartItems");
const checkoutDialog = $("checkoutDialog");
const toast = $("toast");

let selectedCategory = "All";
let searchTerm = "";
let sortMode = "featured";
let toastTimer;

// CURRENCY
function formatMoney(amount) {
  return amount.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  });
}

// IMAGE FALLBACK
function attachImageFallback(img) {
  img.addEventListener("error", () => {
    if (img.dataset.fallback) return;

    img.dataset.fallback = "true";
    img.src = "https://placehold.co/800x650/eeece6/77746d?text=TECHORA";
  });
}

// CART STORAGE
function loadCart() {
  try {
    const stored = JSON.parse(localStorage.getItem("techora_cart") || "{}");

    if (!stored || typeof stored !== "object" || Array.isArray(stored)) {
      return {};
    }

    const result = {};

    Object.entries(stored).forEach(([id, quantity]) => {
      const product = products.find(p => p.id === Number(id));

      if (
        product &&
        Number.isSafeInteger(quantity) &&
        quantity > 0 &&
        quantity <= 99
      ) {
        result[id] = quantity;
      }
    });

    return result;
  } catch {
    return {};
  }
}

let cart = loadCart();

function saveCart() {
  try {
    localStorage.setItem("techora_cart", JSON.stringify(cart));
  } catch {
    showToast("Unable to save your bag in this browser.");
  }

  renderCart();
}

// NOTIFICATIONS
function showToast(message) {
  clearTimeout(toastTimer);

  toast.textContent = message;
  toast.classList.add("show");

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}

// PRODUCT FILTERING
function getFilteredProducts() {
  let result = products.filter(product => {
    const matchesCategory =
      selectedCategory === "All" ||
      product.category === selectedCategory;

    const searchableText = [
      product.name,
      product.category,
      product.description,
      product.tag
    ].join(" ").toLowerCase();

    const matchesSearch =
      searchableText.includes(searchTerm.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  if (sortMode === "low") {
    result.sort((a, b) => a.price - b.price);
  } else if (sortMode === "high") {
    result.sort((a, b) => b.price - a.price);
  } else if (sortMode === "name") {
    result.sort((a, b) => a.name.localeCompare(b.name));
  }

  return result;
}

// PRODUCT CARD
function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";

  const imageArea = document.createElement("div");
  imageArea.className = "product-image";

  const tag = document.createElement("span");
  tag.className = "product-tag";
  tag.textContent = product.tag;

  const img = document.createElement("img");
  img.src = product.image;
  img.alt = product.name;
  img.loading = "lazy";
  img.decoding = "async";

  attachImageFallback(img);

  const addButton = document.createElement("button");
  addButton.className = "quick-add";
  addButton.dataset.add = product.id;
  addButton.setAttribute("aria-label", `Add ${product.name} to bag`);
  addButton.innerHTML = '<i class="fa-solid fa-plus"></i>';

  imageArea.append(tag, img, addButton);

  const info = document.createElement("div");
  info.className = "product-info";

  const category = document.createElement("p");
  category.className = "product-category";
  category.textContent = product.category;

  const name = document.createElement("h3");
  name.className = "product-name";
  name.textContent = product.name;

  const description = document.createElement("p");
  description.className = "product-description";
  description.textContent = product.description;

  const bottom = document.createElement("div");
  bottom.className = "product-bottom";

  const price = document.createElement("span");
  price.className = "product-price";
  price.textContent = formatMoney(product.price);

  const rating = document.createElement("span");
  rating.className = "product-rating";
  rating.textContent = "★★★★★";

  bottom.append(price, rating);
  info.append(category, name, description, bottom);
  card.append(imageArea, info);

  return card;
}

// RENDER PRODUCTS
function renderProducts() {
  const filtered = getFilteredProducts();

  productGrid.innerHTML = "";

  filtered.forEach(product => {
    productGrid.appendChild(createProductCard(product));
  });

  $("emptyProducts").hidden = filtered.length > 0;

  $("productTotal").textContent =
    `${String(filtered.length).padStart(2, "0")} PIECES`;

  const searchResults = $("searchResults");

  if (searchTerm) {
    searchResults.hidden = false;
    searchResults.textContent =
      `${filtered.length} result${filtered.length === 1 ? "" : "s"} for "${searchTerm}"`;
  } else {
    searchResults.hidden = true;
  }

  searchBox.classList.toggle("has-value", Boolean(searchTerm));
}

// CATEGORY FILTER
categoryFilters.addEventListener("click", event => {
  const button = event.target.closest("[data-category]");

  if (!button) return;

  selectedCategory = button.dataset.category;

  categoryFilters.querySelectorAll("[data-category]").forEach(item => {
    item.classList.toggle("active", item === button);
  });

  renderProducts();
});

// SEARCH
searchInput.addEventListener("input", () => {
  searchTerm = searchInput.value.trim();

  // Search the complete catalogue instead of combining
  // search with an old category selection.
  if (searchTerm) {
    selectedCategory = "All";

    categoryFilters.querySelectorAll("[data-category]").forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.category === "All"
      );
    });
  }

  renderProducts();
});

searchForm.addEventListener("submit", event => {
  event.preventDefault();

  searchTerm = searchInput.value.trim();

  if (searchTerm) {
    selectedCategory = "All";

    categoryFilters.querySelectorAll("[data-category]").forEach(button => {
      button.classList.toggle(
        "active",
        button.dataset.category === "All"
      );
    });
  }

  renderProducts();
  $("products").scrollIntoView({ behavior: "smooth" });
});

clearSearch.addEventListener("click", () => {
  searchInput.value = "";
  searchTerm = "";
  renderProducts();
  searchInput.focus();
});

$("resetFilters").addEventListener("click", () => {
  selectedCategory = "All";
  searchTerm = "";
  searchInput.value = "";

  categoryFilters.querySelectorAll("[data-category]").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.category === "All"
    );
  });

  renderProducts();
});

sortSelect.addEventListener("change", () => {
  sortMode = sortSelect.value;
  renderProducts();
});

// ADD TO BAG
function addToCart(id) {
  const product = products.find(p => p.id === Number(id));

  if (!product) return;

  if ((cart[id] || 0) >= 99) {
    showToast("Maximum quantity reached.");
    return;
  }

  cart[id] = (cart[id] || 0) + 1;

  saveCart();
  showToast(`${product.name} added to your bag.`);
}

productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");

  if (button) {
    addToCart(button.dataset.add);
  }
});

// CHANGE QUANTITY
function changeQuantity(id, change) {
  if (!cart[id]) return;

  const next = cart[id] + change;

  if (next <= 0) {
    delete cart[id];
  } else if (next <= 99) {
    cart[id] = next;
  }

  saveCart();
}

function removeItem(id) {
  if (!cart[id]) return;

  delete cart[id];

  saveCart();
  showToast("Removed from your bag.");
}

// CART TOTALS
function calculateTotals() {
  const subtotal = Object.entries(cart).reduce((sum, [id, quantity]) => {
    const product = products.find(p => p.id === Number(id));

    return product ? sum + product.price * quantity : sum;
  }, 0);

  const delivery = subtotal === 0 ? 0 : subtotal >= 2000 ? 0 : 99;

  return {
    subtotal,
    delivery,
    total: subtotal + delivery
  };
}

// RENDER CART
function renderCart() {
  const entries = Object.entries(cart);

  const count = entries.reduce(
    (sum, [, quantity]) => sum + quantity,
    0
  );

  $("cartCount").textContent = count;
  $("drawerCount").textContent = `(${count})`;

  cartItems.innerHTML = "";

  if (entries.length === 0) {
    const empty = document.createElement("div");
    empty.className = "empty-cart";
    empty.textContent = "Your bag is empty. Find something you love.";
    cartItems.appendChild(empty);
  }

  entries.forEach(([id, quantity]) => {
    const product = products.find(p => p.id === Number(id));

    if (!product) return;

    const item = document.createElement("div");
    item.className = "cart-item";

    const image = document.createElement("img");
    image.src = product.image;
    image.alt = product.name;
    attachImageFallback(image);

    const details = document.createElement("div");

    const name = document.createElement("h3");
    name.textContent = product.name;

    const price = document.createElement("p");
    price.className = "item-price";
    price.textContent = formatMoney(product.price * quantity);

    const controls = document.createElement("div");
    controls.className = "quantity-control";

    const minus = document.createElement("button");
    minus.textContent = "−";
    minus.dataset.change = id;
    minus.dataset.delta = "-1";
    minus.setAttribute("aria-label", "Decrease quantity");

    const number = document.createElement("span");
    number.textContent = quantity;

    const plus = document.createElement("button");
    plus.textContent = "+";
    plus.dataset.change = id;
    plus.dataset.delta = "1";
    plus.setAttribute("aria-label", "Increase quantity");

    controls.append(minus, number, plus);
    details.append(name, price, controls);

    const remove = document.createElement("button");
    remove.className = "remove-item";
    remove.dataset.remove = id;
    remove.setAttribute("aria-label", `Remove ${product.name}`);
    remove.innerHTML = '<i class="fa-solid fa-trash"></i>';

    item.append(image, details, remove);
    cartItems.appendChild(item);
  });

  const totals = calculateTotals();

  $("subtotal").textContent = formatMoney(totals.subtotal);

  $("delivery").textContent =
    totals.subtotal > 0 && totals.delivery === 0
      ? "FREE"
      : formatMoney(totals.delivery);

  $("grandTotal").textContent = formatMoney(totals.total);
  $("checkoutButton").disabled = count === 0;
}

// CART CONTROLS
cartItems.addEventListener("click", event => {
  const changeButton = event.target.closest("[data-change]");
  const removeButton = event.target.closest("[data-remove]");

  if (changeButton) {
    changeQuantity(
      Number(changeButton.dataset.change),
      Number(changeButton.dataset.delta)
    );
  }

  if (removeButton) {
    removeItem(Number(removeButton.dataset.remove));
  }
});

// OPEN AND CLOSE CART
function openCart() {
  cartDrawer.classList.add("active");
  cartOverlay.classList.add("active");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
}

function closeCart() {
  cartDrawer.classList.remove("active");
  cartOverlay.classList.remove("active");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
}

$("cartToggle").addEventListener("click", openCart);
$("closeCart").addEventListener("click", closeCart);
cartOverlay.addEventListener("click", closeCart);

// CHECKOUT PREVIEW
$("checkoutButton").addEventListener("click", () => {
  if (Object.keys(cart).length === 0) return;

  const container = $("checkoutItems");
  container.innerHTML = "";

  Object.entries(cart).forEach(([id, quantity]) => {
    const product = products.find(p => p.id === Number(id));

    if (!product) return;

    const line = document.createElement("div");
    line.className = "checkout-line";

    const label = document.createElement("span");
    label.textContent = `${product.name} × ${quantity}`;

    const amount = document.createElement("strong");
    amount.textContent = formatMoney(product.price * quantity);

    line.append(label, amount);
    container.appendChild(line);
  });

  const totals = calculateTotals();

  const deliveryLine = document.createElement("div");
  deliveryLine.className = "checkout-line";

  const deliveryLabel = document.createElement("span");
  deliveryLabel.textContent = "Delivery";

  const deliveryAmount = document.createElement("strong");
  deliveryAmount.textContent =
    totals.delivery === 0 ? "FREE" : formatMoney(totals.delivery);

  deliveryLine.append(deliveryLabel, deliveryAmount);
  container.appendChild(deliveryLine);

  $("checkoutTotal").textContent = formatMoney(totals.total);

  closeCart();
  checkoutDialog.showModal();
});

$("closeDialog").addEventListener("click", () => {
  checkoutDialog.close();
});

checkoutDialog.addEventListener("click", event => {
  if (event.target === checkoutDialog) {
    checkoutDialog.close();
  }
});

$("finishDemo").addEventListener("click", () => {
  cart = {};
  saveCart();
  checkoutDialog.close();
  showToast("Thank you for exploring TECHORA!");
});

// MOBILE MENU
const navigation = $("navigation");
const menuToggle = $("menuToggle");

menuToggle.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("open");

  menuToggle.innerHTML = isOpen
    ? '<i class="fa-solid fa-xmark"></i>'
    : '<i class="fa-solid fa-bars"></i>';
});

navigation.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navigation.classList.remove("open");
    menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
  });
});

// KEYBOARD
document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeCart();
    navigation.classList.remove("open");
  }
});

// INITIALIZE
const heroImage = $("heroProductImage");
attachImageFallback(heroImage);

renderProducts();
renderCart();
