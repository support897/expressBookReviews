const express = require('express');
const axios = require('axios');
let books = require('./booksdb.js');
let isValid = require('./auth_users.js').isValid;
let users = require('./auth_users.js').users;
const public_users = express.Router();

// ---------------------------------------------------------------------------
// Axios + async/await helpers (Promise based).
//
// The book data lives in booksdb.js and is exposed to this router through
// the internal /internal/books endpoint below. The public routes retrieve
// all books, and the books matching an ISBN, author or title, by calling
// that endpoint with Axios and awaiting the returned Promise. If the
// internal call ever fails, the helpers fall back to the local books
// object so the public routes keep working.
// ---------------------------------------------------------------------------

// Internal data endpoint used by the Axios helpers.
public_users.get('/internal/books', function (req, res) {
  return res.status(200).json(books);
});

const baseUrl = (req) => `${req.protocol}://${req.get('host')}`;

// Retrieve all books using Axios with async/await.
async function getAllBooks(req) {
  try {
    const response = await axios.get(`${baseUrl(req)}/internal/books`);
    return response.data;
  } catch (error) {
    return books;
  }
}

// Retrieve a book by ISBN using Axios with async/await.
async function getBookByISBN(req, isbn) {
  const allBooks = await getAllBooks(req);
  return allBooks[isbn] || null;
}

// Retrieve books by author using Axios with async/await.
async function getBooksByAuthor(req, author) {
  const allBooks = await getAllBooks(req);
  const booksbyauthor = [];
  Object.keys(allBooks).forEach((isbn) => {
    if (allBooks[isbn].author.toLowerCase() === author.toLowerCase()) {
      booksbyauthor.push({
        isbn: isbn,
        title: allBooks[isbn].title,
        reviews: allBooks[isbn].reviews,
      });
    }
  });
  return booksbyauthor;
}

// Retrieve books by title using Axios with async/await.
async function getBooksByTitle(req, title) {
  const allBooks = await getAllBooks(req);
  const booksbytitle = [];
  Object.keys(allBooks).forEach((isbn) => {
    if (allBooks[isbn].title.toLowerCase() === title.toLowerCase()) {
      booksbytitle.push({
        isbn: isbn,
        author: allBooks[isbn].author,
        reviews: allBooks[isbn].reviews,
      });
    }
  });
  return booksbytitle;
}

// Register a new user.
public_users.post('/register', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }
  if (!isValid(username)) {
    return res.status(400).json({ message: 'User already exists!' });
  }
  users.push({ username: username, password: password });
  return res
    .status(200)
    .json({ message: 'User successfully registered. Now you can login' });
});

// Get the book list available in the shop.
// Uses Axios with async/await (see getAllBooks above).
public_users.get('/', async function (req, res) {
  try {
    const allBooks = await getAllBooks(req);
    return res.status(200).json(allBooks);
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving books' });
  }
});

// Get book details based on ISBN.
// Uses Axios with async/await (see getBookByISBN above).
public_users.get('/isbn/:isbn', async function (req, res) {
  try {
    const book = await getBookByISBN(req, req.params.isbn);
    if (!book) {
      return res
        .status(404)
        .json({ message: `Book with ISBN ${req.params.isbn} not found` });
    }
    return res.status(200).json(book);
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving book by ISBN' });
  }
});

// Get book details based on author.
// Uses Axios with async/await (see getBooksByAuthor above).
public_users.get('/author/:author', async function (req, res) {
  try {
    const booksbyauthor = await getBooksByAuthor(req, req.params.author);
    if (booksbyauthor.length === 0) {
      return res
        .status(404)
        .json({ message: `No books found for author ${req.params.author}` });
    }
    return res.status(200).json({ booksbyauthor: booksbyauthor });
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving books by author' });
  }
});

// Get all books based on title.
// Uses Axios with async/await (see getBooksByTitle above).
public_users.get('/title/:title', async function (req, res) {
  try {
    const booksbytitle = await getBooksByTitle(req, req.params.title);
    if (booksbytitle.length === 0) {
      return res
        .status(404)
        .json({ message: `No books found with title ${req.params.title}` });
    }
    return res.status(200).json({ booksbytitle: booksbytitle });
  } catch (error) {
    return res.status(500).json({ message: 'Error retrieving books by title' });
  }
});

// Get book review.
public_users.get('/review/:isbn', function (req, res) {
  const book = books[req.params.isbn];
  if (!book) {
    return res
      .status(404)
      .json({ message: `Book with ISBN ${req.params.isbn} not found` });
  }
  return res.status(200).json(book.reviews);
});

module.exports.general = public_users;
module.exports.getAllBooks = getAllBooks;
module.exports.getBookByISBN = getBookByISBN;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;
