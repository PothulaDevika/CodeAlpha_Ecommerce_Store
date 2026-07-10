# CodeAlpha_Ecommerce_Store

**Full Stack Development Internship — CodeAlpha**
**Task 1: Simple E-commerce Store**

## 📌 Description
A basic full-stack e-commerce web application built with **Node.js + Express.js** (backend) and **HTML, CSS, JavaScript** (frontend). Data is stored using JSON files acting as a lightweight database.

## ✨ Features
- Product listing page with product cards
- Product details view
- Shopping cart (add/remove items, view total)
- User registration and login (passwords hashed with bcrypt)
- Order processing (checkout creates an order tied to the logged-in user)
- Session-based authentication

## 🛠️ Tech Stack
- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** JSON file storage (`data/products.json`, `data/users.json`, `data/orders.json`)
- **Auth:** express-session + bcryptjs

## 🚀 How to Run Locally
```bash
# 1. Clone the repo
git clone https://github.com/<your-username>/CodeAlpha_Ecommerce_Store.git
cd CodeAlpha_Ecommerce_Store

# 2. Install dependencies
npm install

# 3. Start the server
npm start

# 4. Open in browser
http://localhost:3000
```

## 📂 Project Structure
```
CodeAlpha_Ecommerce_Store/
├── data/               # JSON "database" files
│   ├── products.json
│   ├── users.json
│   └── orders.json
├── public/             # Frontend
│   ├── index.html
│   ├── style.css
│   └── script.js
├── server.js           # Express backend
├── package.json
└── README.md
```

## 🎥 Demo
> Add your LinkedIn demo video link here after recording.

## 🙌 Internship
This project was built as part of the **CodeAlpha Full Stack Development Internship**.

#codealpha #internship #fullstackdevelopment
