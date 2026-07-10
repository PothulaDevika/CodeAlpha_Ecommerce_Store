let products = [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];

const productGrid = document.getElementById("productGrid");
const cartCount = document.getElementById("cartCount");

// ---------- Load products ----------
async function loadProducts() {
  const res = await fetch("/api/products");
  products = await res.json();
  renderProducts();
}

function renderProducts() {
  productGrid.innerHTML = products
    .map(
      (p) => `
    <div class="card">
      <img src="${p.image}" alt="${p.name}" />
      <h3>${p.name}</h3>
      <p class="price">₹${p.price}</p>
      <button class="secondary" onclick="viewProduct(${p.id})">View Details</button>
      <button onclick="addToCart(${p.id})">Add to Cart</button>
    </div>`
    )
    .join("");
}

// ---------- Product details ----------
function viewProduct(id) {
  const p = products.find((x) => x.id === id);
  document.getElementById("productDetail").innerHTML = `
    <img src="${p.image}" style="width:100%;border-radius:8px;max-height:280px;object-fit:cover;" />
    <h2>${p.name}</h2>
    <p class="price">₹${p.price}</p>
    <p>${p.description}</p>
    <button onclick="addToCart(${p.id})">Add to Cart</button>
  `;
  openModal("productModal");
}

// ---------- Cart ----------
function addToCart(id) {
  const p = products.find((x) => x.id === id);
  const existing = cart.find((x) => x.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: p.id, name: p.name, price: p.price, qty: 1 });
  }
  saveCart();
  alert(`${p.name} added to cart.`);
}

function saveCart() {
  localStorage.setItem("cart", JSON.stringify(cart));
  cartCount.textContent = cart.reduce((sum, i) => sum + i.qty, 0);
}

function renderCart() {
  const cartItems = document.getElementById("cartItems");
  if (cart.length === 0) {
    cartItems.innerHTML = "<p>Your cart is empty.</p>";
  } else {
    cartItems.innerHTML = cart
      .map(
        (item) => `
      <div class="cart-item">
        <span>${item.name} x ${item.qty}</span>
        <span>₹${item.price * item.qty} <button onclick="removeFromCart(${item.id})">Remove</button></span>
      </div>`
      )
      .join("");
  }
  const total = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
  document.getElementById("cartTotal").textContent = total;
}

function removeFromCart(id) {
  cart = cart.filter((i) => i.id !== id);
  saveCart();
  renderCart();
}

// ---------- Checkout ----------
document.getElementById("checkoutBtn").addEventListener("click", async () => {
  if (cart.length === 0) return alert("Cart is empty.");

  const res = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cart })
  });
  const data = await res.json();

  if (res.ok) {
    alert("Order placed successfully! Order ID: " + data.order.orderId);
    cart = [];
    saveCart();
    renderCart();
    closeModal("cartModal");
  } else {
    alert(data.error || "Something went wrong. Please log in first.");
  }
});

// ---------- Auth ----------
async function checkAuth() {
  const res = await fetch("/api/me");
  const data = await res.json();
  const authGate = document.getElementById("authGate");
  const appArea = document.getElementById("appArea");
  const greeting = document.getElementById("userGreeting");

  if (data.loggedIn) {
    authGate.classList.add("hidden");
    appArea.classList.remove("hidden");
    greeting.textContent = `Hi, ${data.name}`;
    greeting.classList.remove("hidden");
  } else {
    authGate.classList.remove("hidden");
    appArea.classList.add("hidden");
  }
}

// ---------- Login/Register tab switching (on the gate screen) ----------
document.getElementById("tabLoginBtn").addEventListener("click", () => {
  document.getElementById("tabLoginBtn").classList.add("active");
  document.getElementById("tabRegisterBtn").classList.remove("active");
  document.getElementById("loginForm").classList.remove("hidden");
  document.getElementById("registerForm").classList.add("hidden");
});

document.getElementById("tabRegisterBtn").addEventListener("click", () => {
  document.getElementById("tabRegisterBtn").classList.add("active");
  document.getElementById("tabLoginBtn").classList.remove("active");
  document.getElementById("registerForm").classList.remove("hidden");
  document.getElementById("loginForm").classList.add("hidden");
});

document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;

  const res = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  document.getElementById("loginMsg").textContent = data.message || data.error;
  if (res.ok) {
    checkAuth();
  }
});

document.getElementById("registerForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = document.getElementById("registerName").value;
  const email = document.getElementById("registerEmail").value;
  const password = document.getElementById("registerPassword").value;

  const res = await fetch("/api/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password })
  });
  const data = await res.json();
  document.getElementById("registerMsg").textContent = data.message || data.error;
  if (res.ok) {
    setTimeout(() => {
      document.getElementById("tabLoginBtn").click();
    }, 800);
  }
});

document.getElementById("logoutBtn").addEventListener("click", async () => {
  await fetch("/api/logout", { method: "POST" });
  checkAuth();
});

// ---------- Modal helpers ----------
function openModal(id) {
  document.getElementById(id).classList.remove("hidden");
  if (id === "cartModal") renderCart();
}
function closeModal(id) {
  document.getElementById(id).classList.add("hidden");
}

document.getElementById("cartBtn").addEventListener("click", () => openModal("cartModal"));

document.querySelectorAll(".close").forEach((btn) => {
  btn.addEventListener("click", () => closeModal(btn.dataset.close));
});

// ---------- Init ----------
loadProducts();
checkAuth();
saveCart();
