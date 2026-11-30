const express = require('express');
const bcrypt = require('bcryptjs');
const mysql = require('mysql2');
const cors = require('cors');  // CORS middleware
const jwt = require('jsonwebtoken'); // JWT for session management

const app = express();
const port = 3002;

// Secret key for JWT (keep this secret)
const JWT_SECRET_KEY = 'Loginuser'; // Change this to a secret value

// Middleware
app.use(cors());  // Allow all origins or configure CORS as needed
app.use(express.json());  // Middleware to parse JSON request bodies

// MySQL connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Kiran@13',  // Your MySQL password
    database: 'campuschoice'
});

db.connect(err => {
    if (err) {
        console.error('Database connection error:', err);
        process.exit(1);
    }
    console.log('Connected to the database');
});

// Handle root URL (GET /)
app.get('/', (req, res) => {
    res.send('Welcome to the CampusChoice Voting System!');
});

// Handle login route
app.post('/logins', (req, res) => {
    const { email, password } = req.body;

    // Check if email and password are provided
    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }

    console.log(`Received login request for email: ${email}`);

    // Query the database for the user by email
    db.query('SELECT * FROM users WHERE email = ?', [email], (err, results) => {
        if (err) {
            console.error('Database query error:', err);
            return res.status(500).json({ message: 'An error occurred. Please try again later.' });
        }

        // If no user is found
        if (results.length === 0) {
            console.log(`No user found with email: ${email}`);
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        const user = results[0];
        console.log(`User found: ${user.email}`);

        // Compare password with the hashed password stored in the database
        bcrypt.compare(password, user.password, (err, isMatch) => {
            if (err) {
                console.error('Error comparing passwords:', err);
                return res.status(500).json({ message: 'An error occurred. Please try again later.' });
            }

            // If password matches
            if (isMatch) {
                console.log(`Password matches for email: ${email}`);

                // Create a JWT token
                const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET_KEY, { expiresIn: '1h' });

                // Return token to the client
                return res.status(200).json({
                    message: 'Login successful!',
                    token: token
                });
            } else {
                console.log(`Password mismatch for email: ${email}`);
                return res.status(400).json({ message: 'Invalid email or password' });
            }
        });
    });
});

// Start the server
app.listen(port, () => {
    console.log(`Login server is running on http://localhost:${port}`);
});
