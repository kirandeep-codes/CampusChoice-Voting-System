// Import required modules
const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcryptjs');
const bodyParser = require('body-parser');
const cors = require('cors'); // Add CORS support
require('dotenv').config();

// Create an Express app
const app = express();

// Middleware to parse JSON bodies
app.use(bodyParser.json());

// Enable CORS for specific frontend origins
app.use(cors({
    origin: ['http://127.0.0.1:5500', 'http://localhost:3001'], // Adjust origins as needed
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true // Allow credentials (cookies, authorization headers, etc.)
}));

// MySQL connection pool (recommended for production)
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectionLimit: 10, // Adjust connection pool size as needed
});

// Test the database connection
db.getConnection((err, connection) => {
    if (err) {
        console.error('Error connecting to the database:', err);
        return;
    }
    console.log('Connected to the MySQL database.');
    connection.release(); // Release the connection back to the pool
});

// POST route to handle user registration
app.post('/register', async (req, res) => {
    const { fullName, email, phone, studentID, password } = req.body;

    // Basic validation for required fields
    if (!fullName || !email || !phone || !studentID || !password) {
        return res.status(400).json({
            success: false,
            message: 'All fields are required.',
        });
    }

    // Regex to validate email and phone number
    const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
    const phoneRegex = /^[0-9]{10}$/; // Assuming the phone number must be exactly 10 digits

    if (!email.match(emailRegex)) {
        return res.status(400).json({
            success: false,
            message: 'Invalid email format.',
        });
    }

    if (!phone.match(phoneRegex)) {
        return res.status(400).json({
            success: false,
            message: 'Phone number must be exactly 10 digits.',
        });
    }

    // Check if the email or studentID already exists
    const checkQuery = 'SELECT * FROM users WHERE email = ? OR studentID = ?';
    db.query(checkQuery, [email, studentID], (err, result) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({
                success: false,
                message: 'Error checking for existing user.',
            });
        }

        // Check if either the email or studentID already exists
        if (result.length > 0) {
            const existingUser = result[0]; // If result array has any rows, the user exists
            const errorMessage = existingUser.email === email
                ? 'Email already exists.'
                : 'Student ID already exists.';
            return res.status(400).json({
                success: false,
                message: errorMessage,
            });
        }

        // If no duplicates, proceed to hash the password
        bcrypt.genSalt(10, (err, salt) => {
            if (err) {
                console.error('Error generating salt:', err);
                return res.status(500).json({
                    success: false,
                    message: 'Error processing your request.',
                });
            }

            bcrypt.hash(password, salt, (err, hashedPassword) => {
                if (err) {
                    console.error('Error hashing password:', err);
                    return res.status(500).json({
                        success: false,
                        message: 'Error processing your request.',
                    });
                }

                // Insert the new user into the 'users' table
                const query = 'INSERT INTO users (fullName, email, phone, studentID, password) VALUES (?, ?, ?, ?, ?)';
                db.query(query, [fullName, email, phone, studentID, hashedPassword], (err, result) => {
                    if (err) {
                        console.error('Database error:', err);
                        return res.status(500).json({
                            success: false,
                            message: 'Error registering user.',
                        });
                    }

                    res.status(201).json({
                        success: true,
                        message: 'Registration successful!',
                    });
                });
            });
        });
    });
});

// Start the server
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
