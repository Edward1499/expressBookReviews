const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

// Task 7: Register a new user
public_users.post("/register", (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required" });
  }

  if (!isValid(username)) {
    return res.status(409).json({ message: "User already exists!" });
  }

  users.push({ username, password });
  return res
    .status(200)
    .json({ message: "Customer successfully registered. Now you can login" });
});

// Task 2: Get the book list available in the shop
public_users.get('/', async function (req, res) {
  try {
    const getAllBooks = () =>
      new Promise((resolve) => resolve(books));
    const bookList = await getAllBooks();
    return res.status(200).send(JSON.stringify(bookList, null, 4));
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books" });
  }
});

// Task 3: Get book details based on ISBN
public_users.get('/isbn/:isbn', async function (req, res) {
  try {
    const isbn = req.params.isbn;
    const getBookByISBN = (id) =>
      new Promise((resolve, reject) => {
        if (books[id]) resolve(books[id]);
        else reject(new Error("Book not found"));
      });
    const book = await getBookByISBN(isbn);
    return res.status(200).json(book);
  } catch (error) {
    return res.status(404).json({ message: error.message });
  }
});

// Task 4: Get book details based on author
public_users.get('/author/:author', async function (req, res) {
  try {
    const author = req.params.author.toLowerCase();
    const getBooksByAuthor = () =>
      new Promise((resolve) => {
        const filtered = Object.values(books).filter(
          (book) => book.author.toLowerCase() === author
        );
        resolve(filtered);
      });
    const result = await getBooksByAuthor();
    if (result.length > 0) {
      return res.status(200).json({ booksbyauthor: result });
    }
    return res.status(404).json({ message: "No books found for this author" });
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books by author" });
  }
});

// Task 5: Get all books based on title
public_users.get('/title/:title', async function (req, res) {
  try {
    const title = req.params.title.toLowerCase();
    const getBooksByTitle = () =>
      new Promise((resolve) => {
        const filtered = Object.values(books).filter(
          (book) => book.title.toLowerCase() === title
        );
        resolve(filtered);
      });
    const result = await getBooksByTitle();
    if (result.length > 0) {
      return res.status(200).json({ booksbytitle: result });
    }
    return res.status(404).json({ message: "No books found with this title" });
  } catch (error) {
    return res.status(500).json({ message: "Error retrieving books by title" });
  }
});

// Task 6: Get book review
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  if (books[isbn]) {
    return res.status(200).json(books[isbn].reviews);
  }
  return res.status(404).json({ message: "Book not found" });
});

// --- Task 11: Async/Await with Axios client helper functions ---
const BASE_URL = "http://localhost:5000";

// Get all books using async/await & Axios
async function fetchAllBooks() {
  const response = await axios.get(`${BASE_URL}/`);
  return response.data;
}

// Get book by ISBN using Promise & Axios
function fetchBookByISBN(isbn) {
  return axios.get(`${BASE_URL}/isbn/${isbn}`).then((res) => res.data);
}

// Get books by Author using async/await & Axios
async function fetchBooksByAuthor(author) {
  const response = await axios.get(
    `${BASE_URL}/author/${encodeURIComponent(author)}`
  );
  return response.data;
}

// Get books by Title using async/await & Axios
async function fetchBooksByTitle(title) {
  const response = await axios.get(
    `${BASE_URL}/title/${encodeURIComponent(title)}`
  );
  return response.data;
}

module.exports.general = public_users;
module.exports.fetchAllBooks = fetchAllBooks;
module.exports.fetchBookByISBN = fetchBookByISBN;
module.exports.fetchBooksByAuthor = fetchBooksByAuthor;
module.exports.fetchBooksByTitle = fetchBooksByTitle;