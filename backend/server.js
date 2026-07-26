const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();

app.use(cors());
app.use(express.json());

const Book = require("./models/Book");

// MongoDB connect
mongoose.connect("mongodb://127.0.0.1:27017/bookgenie")
.then(() => console.log("MongoDB Connected"))
.catch((err) => console.log(err));

// Home route
app.get("/", (req, res) => {
res.send("BookGenie API Running");
});

// Add book API

app.get("/addBook", async (req, res) => {

  const books = [
    {
      title: "Harry Potter",
      author: "J.K Rowling",
      genre: "Fantasy",
      description: "Wizard boy studying at Hogwarts",
      rating: 4.8,
      price: 499,
      image: "harry.jpg"
    },
    {
      title: "Rich Dad Poor Dad",
      author: "Robert Kiyosaki",
      genre: "Finance",
      description: "Money mindset book",
      rating: 4.7,
      price: 399,
      image: "richdad.jpg"
    }
  ];

  await Book.insertMany(books);

  res.send("Books added successfully");

});
// Get all books
app.get("/books", async (req, res) => {

const books = await Book.find();

res.json(books);

});

// 🔍 Search books API
app.get("/search", async (req, res) => {

const query = req.query.q;

const books = await Book.find({
title: { $regex: query, $options: "i" }
});

res.json(books);

});
// Genre filter API
app.get("/genre/:type", async (req, res) => {

  const genreType = req.params.type;

  const books = await Book.find({
    genre: { $regex: genreType, $options: "i" }
  });

  res.json(books);

});
// Recommend books based on genre
app.get("/recommend/:genre", async (req, res) => {

  const genreType = req.params.genre;

  const books = await Book.find({
    genre: { $regex: genreType, $options: "i" }
  }).limit(5);

  res.json(books);

});
const PORT = 5000;

app.listen(PORT, () => {
console.log("Server running on port 5000");
});
