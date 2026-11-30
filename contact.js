const express = require('express');
const mysql = require('mysql2');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcrypt'); // Import bcrypt for password hashing

// Create an Express application
const app = express();

// Use middleware to parse JSON bodies
app.use(bodyParser.json());
app.use(cors());

// MySQL connection setup
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',  // Use your MySQL username
    password: 'Kiran@13',  // Use your MySQL password
    database: 'campuschoice'
});

// Check database connection
db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err.stack);
        return;
    }
    console.log('Connected to MySQL database');
});

// Middleware to authenticate JWT token
const authenticateJWT = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1]; // Bearer token

    if (!token) {
        return res.status(403).send('JWT token is required');
    }

    jwt.verify(token, 'Loginusers', (err, user) => {
        if (err) {
            return res.status(403).send('Invalid token');
        }
        req.user = user;
        next();
    });
};

// Example: POST /logins to authenticate a user and issue a JWT token
app.post('/logins', (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }

    // Query the database to find the user by email
    const query = 'SELECT * FROM users WHERE email = ?';
    db.query(query, [email], (err, results) => {
        if (err) {
            console.error('Database error:', err);
            return res.status(500).json({ message: 'Error checking credentials' });
        }

        if (results.length === 0) {
            return res.status(401).json({ message: 'User not found' });
        }

        const user = results[0]; // Get the first user (should only be one if the email is unique)

        // Compare the entered password with the stored hash using bcrypt
        bcrypt.compare(password, user.password, (err, match) => {
            if (err) {
                console.error('Error comparing passwords:', err);
                return res.status(500).json({ message: 'Error processing password' });
            }

            if (!match) {
                return res.status(401).json({ message: 'Invalid credentials' });
            }

            // Generate a JWT token if the password matches
            const token = jwt.sign({ email: user.email }, 'Loginusers', { expiresIn: '1h' });

            // Send the token back to the client
            res.json({ token });
        });
    });
});

// POST endpoint to handle contact form submissions
app.post('/submit_contact_form', authenticateJWT, (req, res) => {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
        return res.status(400).json({ message: 'All fields are required' });
    }

    // SQL query to insert data into the database
    const query = 'INSERT INTO contact_form (name, email, message) VALUES (?, ?, ?)';
    db.query(query, [name, email, message], (err, result) => {
        if (err) {
            console.error('Error inserting data:', err);
            return res.status(500).json({ message: 'Error submitting your message' });
        }
        res.json({ message: 'Your message has been sent successfully!' });
    });
});

// Set up the server to listen on a port
const PORT = process.env.PORT || 3025;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
