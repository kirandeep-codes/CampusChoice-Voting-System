const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const bcrypt = require('bcryptjs');
const cors = require('cors');  // CORS middleware

const app = express();
const port = 3016;

// Enable CORS for all requests
app.use(cors());  // Allow cross-origin requests

// Create a connection to the MySQL database
const db = mysql.createConnection({
    host: 'localhost', // Your database host
    user: 'root',      // Your MySQL username
    password: 'Kiran@13', // Your MySQL password
    database: 'campuschoice' // The database you created
});

// Connect to the MySQL database
db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err);
        return;
    }
    console.log('Connected to the MySQL database');
});

// Middleware
app.use(bodyParser.json());

// Route to add a new user
app.post('/add-newuser', (req, res) => {
    const { username, email, role, password, confirmPassword } = req.body;

    // Log received data for debugging
    console.log("Received form data:", req.body);

    // Basic validation
    if (!username || !email || !role || !password || !confirmPassword) {
        return res.status(400).json({ error: 'All fields are required.' });
    }

    if (password !== confirmPassword) {
        return res.status(400).json({ error: 'Passwords do not match.' });
    }

    // Hash the password using bcrypt
    bcrypt.hash(password, 10, (err, hashedPassword) => {
        if (err) {
            console.error("Error hashing password:", err);
            return res.status(500).json({ error: 'Error hashing password.' });
        }

        // Insert the new user into the database
        const insertQuery = 'INSERT INTO adduserss (username, email, role, password) VALUES (?, ?, ?, ?)';
        db.query(insertQuery, [username, email, role, hashedPassword], (err, results) => {
            if (err) {
                console.error("Database error during user creation:", err);
                return res.status(500).json({ error: 'Database error during user creation.' });
            }

            console.log("User added successfully:", results);
            return res.status(200).json({ success: 'User added successfully.' });
        });
    });
});

// Start the server
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
