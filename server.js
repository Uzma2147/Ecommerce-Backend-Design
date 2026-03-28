const express = require("express");
const mongoose = require("mongoose");
const Product = require("./models/Product");
const User = require("./models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();

// ================= DATABASE =================
mongoose.connect("mongodb://127.0.0.1:27017/ecommerce")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log("❌ Mongo Error:", err));

// ================= MIDDLEWARE =================
app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));

// 🔒 AUTH MIDDLEWARE (dummy)
function auth(req, res, next) {
  console.log("✅ Auth middleware working");
  next();
}

// ================= AUTH ROUTES =================

// Signup Page
app.get("/signup", (req, res) => {
  res.render("signup");
});

// Signup Logic
app.post("/signup", async (req, res) => {
  try {
    const { email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    await new User({
      email,
      password: hashedPassword
    }).save();

    res.redirect("/login");
  } catch (error) {
    console.log(error);
    res.send("Error in signup");
  }
});

// Login Page
app.get("/login", (req, res) => {
  res.render("login");
});

// Login Logic
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.send("❌ User not found");

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.send("❌ Wrong password");

    const token = jwt.sign({ id: user._id }, "secretkey");

    console.log("User Token:", token);

    res.redirect("/products");
  } catch (error) {
    console.log(error);
    res.send("Error in login");
  }
});

// ================= PRODUCT ROUTES =================

// 🏠 Home (featured products)
app.get("/", async (req, res) => {
  try {
    const products = await Product.find().limit(4);
    res.render("home", { products });
  } catch (error) {
    console.log(error);
    res.send("Error loading home");
  }
});

// 📦 ALL PRODUCTS (FIXED - missing route)
app.get("/products", async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 6;

    const products = await Product.find()
      .skip((page - 1) * limit)
      .limit(limit);

    res.render("products", { 
      products, 
      page,
      query: ""   // ✅ ADD THIS FIX
    });

  } catch (error) {
    console.log(error);
    res.send("Error loading products");
  }
});

// 🔍 SEARCH PRODUCTS
app.get("/search", async (req, res) => {
  try {
    const query = req.query.q || "";
    const page = parseInt(req.query.page) || 1;
    const limit = 6;

    const products = await Product.find({
      $or: [
        { name: { $regex: query, $options: "i" } },
        { category: { $regex: query, $options: "i" } }
      ]
    })
      .skip((page - 1) * limit)
      .limit(limit);

    res.render("products", { products, page, query });
  } catch (error) {
    console.log(error);
    res.send("Search error");
  }
});

// 📄 PRODUCT DETAILS (FIXED - only ONE route)
app.get("/products/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) return res.send("❌ Product not found");

    res.render("productDetails", { product });
  } catch (error) {
    console.log(error);
    res.send("❌ Invalid product ID");
  }
});

// ➕ Add Product Page (Protected)
app.get("/add-product", auth, (req, res) => {
  res.render("addProduct");
});

// 💾 Add Product (Protected)
app.post("/add-product", auth, async (req, res) => {
  try {
    await new Product(req.body).save();
    res.redirect("/products");
  } catch (error) {
    console.log(error);
    res.send("Error adding product");
  }
});

// ================= SERVER =================
app.listen(4000, () => {
  console.log("🚀 Server running on http://localhost:4000");
});