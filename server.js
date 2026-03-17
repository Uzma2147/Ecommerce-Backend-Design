const express = require("express");
const app = express();

app.set("view engine", "ejs");

app.use(express.static("public"));

app.get("/", (req,res)=>{
    res.render("home");
});

app.get("/products", (req,res)=>{
    res.render("products");
});

app.get("/products/:id",(req,res)=>{
    res.render("productDetails");
});

app.listen(4000, ()=>{
    console.log("Server running on port 4000");
});