const express = require('express');
const jwt = require('jsonwebtoken');
let books = require('./booksdb.js');
const regd_users = express.Router();

let users = [];

// Returns true when the username is valid for registration,
// i.e. no existing user already has that username.
const isValid = (username) => {
  return !users.some((user) => user.username === username);
};

// Returns true when the username and password match a registered user.
const authenticatedUser = (username, password) => {
  return users.some(
    (user) => user.username === username && user.password === password
  );
};

// Only registered users can login.
regd_users.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }
  if (!authenticatedUser(username, password)) {
    return res
      .status(401)
      .json({ message: 'Invalid username or password. Please register first.' });
  }
  const accessToken = jwt.sign({ username: username }, 'access', {
    expiresIn: 60 * 60,
  });
  req.session.authorization = {
    accessToken: accessToken,
    username: username,
  };
  return res.status(200).json({
    message: 'User successfully logged in',
    accessToken: accessToken,
  });
});

// Add or modify a book review. Only the logged-in user can add or
// modify their own review for a book.
regd_users.put('/auth/review/:isbn', (req, res) => {
  const isbn = req.params.isbn;
  const review = req.query.review || (req.body && req.body.review);
  const username = req.session.authorization.username;
  if (!books[isbn]) {
    return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
  }
  if (!review) {
    return res.status(400).json({ message: 'Review text is required' });
  }
  const alreadyReviewed = Object.prototype.hasOwnProperty.call(
    books[isbn].reviews,
    username
  );
  books[isbn].reviews[username] = review;
  return res.status(200).json({
    message: alreadyReviewed
      ? `The review for the book with ISBN ${isbn} has been updated`
      : `The review for the book with ISBN ${isbn} has been added`,
    reviews: books[isbn].reviews,
  });
});

// Delete a book review. A user can only delete their own review.
regd_users.delete('/auth/review/:isbn', (req, res) => {
  const isbn = req.params.isbn;
  const username = req.session.authorization.username;
  if (!books[isbn]) {
    return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
  }
  if (!Object.prototype.hasOwnProperty.call(books[isbn].reviews, username)) {
    return res
      .status(404)
      .json({ message: `No review by ${username} for ISBN ${isbn} to delete` });
  }
  delete books[isbn].reviews[username];
  return res.status(200).json({
    message: `Review for ISBN ${isbn} posted by ${username} deleted`,
    reviews: books[isbn].reviews,
  });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.authenticatedUser = authenticatedUser;
module.exports.users = users;
