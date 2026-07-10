const express = require("express");
const bodyParser = require("body-parser");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Middleware ----------
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));
app.use(
  session({
    secret: "codealpha_secret_key",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 2 } // 2 hours
  })
);

// ---------- Helpers (JSON file "database") ----------
const productsPath = path.join(__dirname, "data", "products.json");
const usersPath = path.join(__dirname, "data", "users.json");
const ordersPath = path.join(__dirname, "data", "orders.json");

function readJSON(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
}
function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// ---------- Auth Middleware ----------
function requireLogin(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Please log in first." });
  }
  next();
}

// ---------- PRODUCT ROUTES ----------
app.get("/api/products", (req, res) => {
  const products = readJSON(productsPath);
  res.json(products);
});

app.get("/api/products/:id", (req, res) => {
  const products = readJSON(productsPath);
  const product = products.find((p) => p.id === parseInt(req.params.id));
  if (!product) return res.status(404).json({ error: "Product not found" });
  res.json(product);
});

// ---------- AUTH ROUTES ----------
app.post("/api/register", (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: "All fields are required." });
  }

  const users = readJSON(usersPath);
  const exists = users.find((u) => u.email === email);
  if (exists) return res.status(400).json({ error: "Email already registered." });

  const hashedPassword = bcrypt.hashSync(password, 8);
  const newUser = {
    id: Date.now(),
    name,
    email,
    password: hashedPassword
  };
  users.push(newUser);
  writeJSON(usersPath, users);

  res.json({ message: "Registration successful. Please log in." });
});

app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  const users = readJSON(usersPath);
  const user = users.find((u) => u.email === email);

  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  req.session.userId = user.id;
  req.session.userName = user.name;
  res.json({ message: "Login successful.", name: user.name });
});

app.post("/api/logout", (req, res) => {
  req.session.destroy(() => {
    res.json({ message: "Logged out." });
  });
});

app.get("/api/me", (req, res) => {
  if (req.session.userId) {
    res.json({ loggedIn: true, name: req.session.userName });
  } else {
    res.json({ loggedIn: false });
  }
});

// ---------- ORDER ROUTES ----------
app.post("/api/orders", requireLogin, (req, res) => {
  const { cart } = req.body; // array of {id, name, price, qty}
  if (!cart || cart.length === 0) {
    return res.status(400).json({ error: "Cart is empty." });
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const orders = readJSON(ordersPath);
  const newOrder = {
    orderId: Date.now(),
    userId: req.session.userId,
    userName: req.session.userName,
    items: cart,
    total,
    date: new Date().toISOString()
  };
  orders.push(newOrder);
  writeJSON(ordersPath, orders);

  res.json({ message: "Order placed successfully!", order: newOrder });
});

app.get("/api/orders", requireLogin, (req, res) => {
  const orders = readJSON(ordersPath);
  const myOrders = orders.filter((o) => o.userId === req.session.userId);
  res.json(myOrders);
});

// ---------- START SERVER ----------
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
