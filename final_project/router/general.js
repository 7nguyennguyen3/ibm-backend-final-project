const express = require('express');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();


public_users.post("/register", (req,res) => {
    const username = req.body.username;
    const password = req.body.password;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
    }

    const doesExist = users.some(user => user.username === username);

    if (doesExist) {
        return res.status(409).json({ message: "Username already exists" });
    }

    users.push({ "username": username, "password": password });
    return res.status(201).json({ message: "User successfully registered. Now you can login" });
});



public_users.get('/', async function (req, res) {
    try {
        const getBooks = new Promise((resolve, reject) => {
            resolve(books);
        });

        const allBooks = await getBooks;
        return res.status(200).json(allBooks);
    } catch (error) {
        return res.status(500).json({message: "Error fetching books"});
    }
});

public_users.get('/isbn/:isbn', async function (req, res) {
    const isbn = req.params.isbn;
    try {
        const getBookDetails = new Promise((resolve, reject) => {
            const book = books[isbn];
            if (book) {
                resolve(book);
            } else {
                reject({status: 404, message: "Book not found for the given ISBN"});
            }
        });

        const bookDetails = await getBookDetails;
        return res.status(200).json(bookDetails);
    } catch (error) {
        return res.status(error.status || 500).json({message: error.message});
    }
});
  
public_users.get('/author/:author', async function (req, res) {
    const author = req.params.author;
    try {
        const getBooksByAuthor = new Promise((resolve, reject) => {
            const booksByAuthor = [];
            const bookKeys = Object.keys(books);

            for (const key of bookKeys) {
                if (books[key].author.toLowerCase() === author.toLowerCase()) {
                    booksByAuthor.push(books[key]);
                }
            }

            if (booksByAuthor.length > 0) {
                resolve(booksByAuthor);
            } else {
                reject({status: 404, message: "No books found by this author"});
            }
        });

        const authorBooks = await getBooksByAuthor;
        return res.status(200).json(authorBooks);
    } catch (error) {
        return res.status(error.status || 500).json({message: error.message});
    }
});

public_users.get('/title/:title', async function (req, res) {
    const title = req.params.title;
    try {
        const getBooksByTitle = new Promise((resolve, reject) => {
            const booksByTitle = [];
            const bookKeys = Object.keys(books);

            for (const key of bookKeys) {
                if (books[key].title.toLowerCase().includes(title.toLowerCase())) {
                    booksByTitle.push(books[key]);
                }
            }
            if (booksByTitle.length > 0) {
                resolve(booksByTitle);
            } else {
                reject({status: 404, message: "No books found with this title"});
            }
        });
        
        const titleBooks = await getBooksByTitle;
        return res.status(200).json(titleBooks);
    } catch (error) {
        return res.status(error.status || 500).json({message: error.message});
    }
});


// Get book review
public_users.get('/review/:isbn',function (req, res) {
    const isbn = req.params.isbn;
    const book = books[isbn];

    if (book) {
        return res.status(200).json(book.reviews);
    } else {
        return res.status(404).json({ message: "Book not found for the given ISBN" });
    }
});

module.exports.general = public_users;