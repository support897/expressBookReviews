# Express Book Reviews — Online Bookstore Server

Server-side application for an online bookstore, built with Node.js
and Express. It provides user authentication with JWT and sessions,
book search, and review management.

## Features

- Retrieve a list of all available books: `GET /`
- Search for a book by ISBN: `GET /isbn/:isbn`
- Search for books by author: `GET /author/:author`
- Search for books by title: `GET /title/:title`
- Access reviews for a specific book: `GET /review/:isbn`
- Register as a new user: `POST /register`
- Login as a registered user: `POST /customer/login`
- Add or modify a review (logged-in users): `PUT /customer/auth/review/:isbn?review=...`
- Delete your review (logged-in users): `DELETE /customer/auth/review/:isbn`

Book retrieval by all books, ISBN, author and title is implemented in
`router/general.js` using Axios with async/await (Promise based).

The book data source is the provided JSON-style data in
`router/booksdb.js`.

## Run

```bash
npm install
npm start
```

The server runs on port 5000 by default.
