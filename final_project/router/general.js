
const express = require('express');
const axios = require('axios');

let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;

const public_users = express.Router();

const BASE_URL = "http://localhost:5000";

// ==========================================
// REGISTRAR NUEVO USUARIO
// ==========================================

public_users.post("/register", (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({
            message: "Username and password are required."
        });
    }

    if (isValid(username)) {
        return res.status(409).json({
            message: "User already exists."
        });
    }

    users.push({ username, password });

    return res.status(201).json({
        message: "User successfully registered. Now you can login."
    });
});

// ==========================================
// CONSULTAR TODOS LOS LIBROS
// ==========================================

public_users.get('/', (req, res) => {
    return res.status(200).json(books);
});

// ==========================================
// BUSCAR LIBRO POR ISBN
// ==========================================

public_users.get('/isbn/:isbn', (req, res) => {
    const isbn = req.params.isbn;

    if (books[isbn]) {
        return res.status(200).json(books[isbn]);
    }

    return res.status(404).json({
        message: "Book not found."
    });
});

// ==========================================
// BUSCAR LIBROS POR AUTOR
// ==========================================

public_users.get('/author/:author', (req, res) => {
    const author = req.params.author.toLowerCase();

    const result = Object.values(books).filter(book => {
        if (Array.isArray(book.author)) {
            return book.author.some(name =>
                name.toLowerCase().includes(author)
            );
        }

        return book.author &&
            book.author.toLowerCase().includes(author);
    });

    if (result.length > 0) {
        return res.status(200).json(result);
    }

    return res.status(404).json({
        message: "No books found for this author."
    });
});

// ==========================================
// BUSCAR LIBROS POR TÍTULO
// ==========================================

public_users.get('/title/:title', (req, res) => {
    const title = req.params.title.toLowerCase();

    const result = Object.values(books).filter(book =>
        book.title &&
        book.title.toLowerCase().includes(title)
    );

    if (result.length > 0) {
        return res.status(200).json(result);
    }

    return res.status(404).json({
        message: "No books found with this title."
    });
});

// ==========================================
// CONSULTAR RESEÑAS
// ==========================================

public_users.get('/review/:isbn', (req, res) => {
    const isbn = req.params.isbn;

    if (!books[isbn]) {
        return res.status(404).json({
            message: "Book not found."
        });
    }

    const reviews = books[isbn].reviews;

    if (!reviews || Object.keys(reviews).length === 0) {
        return res.status(200).json({
            message: "No reviews found for this book."
        });
    }

    return res.status(200).json(reviews);
});

// ==========================================
// AXIOS Y ASYNC/AWAIT
// CUATRO FUNCIONES SOLICITADAS
// ==========================================

// 1. Obtener todos los libros
async function getAllBooks() {
    try {
        const response = await axios.get(BASE_URL + "/");
        return response.data;
    } catch (error) {
        console.error("Error getting all books:", error.message);
        throw error;
    }
}

// 2. Buscar libro por ISBN
async function getBookByISBN(isbn) {
    try {
        const response = await axios.get(
            `${BASE_URL}/isbn/${encodeURIComponent(isbn)}`
        );
        return response.data;
    } catch (error) {
        console.error("Error searching by ISBN:", error.message);
        throw error;
    }
}

// 3. Buscar libros por autor
async function getBooksByAuthor(author) {
    try {
        const response = await axios.get(
            `${BASE_URL}/author/${encodeURIComponent(author)}`
        );
        return response.data;
    } catch (error) {
        console.error("Error searching by author:", error.message);
        throw error;
    }
}

// 4. Buscar libros por título
async function getBooksByTitle(title) {
    try {
        const response = await axios.get(
            `${BASE_URL}/title/${encodeURIComponent(title)}`
        );
        return response.data;
    } catch (error) {
        console.error("Error searching by title:", error.message);
        throw error;
    }
}

// Exportar las rutas y las cuatro funciones
module.exports.general = public_users;
module.exports.getAllBooks = getAllBooks;
module.exports.getBookByISBN = getBookByISBN;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;
