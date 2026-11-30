const express = require('express');
const mysql = require('mysql');
const cors = require('cors');
const app = express();
const port = 3011;

// Create the database connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Kiran@13', // Make sure this is correct for your MySQL setup
    database: 'campuschoice'
});

// Connect to the MySQL database
db.connect(err => {
    if (err) {
        console.error('Error connecting to the database: ', err);
        process.exit(1); // Exit the process if the database connection fails
    }
    console.log('Connected to the MySQL database');
});

// Middleware setup
app.use(cors()); // Enable CORS for cross-origin requests
app.use(express.json()); // Middleware to parse JSON request bodies

// Fetch all elections
app.get('/api/elections', (req, res) => {
    const query = 'SELECT * FROM supelections ORDER BY election_date DESC';
    db.query(query, (err, results) => {
        if (err) {
            console.error('Error fetching elections:', err);
            return res.status(500).json({ message: 'Error fetching elections.' });
        }
        res.json(results);
    });
});

// Add a new election
app.post('/api/elections', (req, res) => {
    const { election_name, description, election_date } = req.body;

    // Validate input fields
    if (!election_name || !description || !election_date) {
        return res.status(400).json({ message: 'All fields are required.' });
    }

    // Insert new election into the database
    const query = 'INSERT INTO supelections (election_name, description, election_date) VALUES (?, ?, ?)';
    db.query(query, [election_name, description, election_date], (err, result) => {
        if (err) {
            console.error('Error adding election:', err);
            return res.status(500).json({ message: 'Error adding election.' });
        }
        res.status(200).json({ message: 'Election added successfully' });
    });
});

// Delete an election
app.delete('/api/elections/:id', (req, res) => {
    const electionId = req.params.id;

    // Ensure election ID is a valid number
    if (isNaN(electionId)) {
        return res.status(400).json({ message: 'Invalid election ID.' });
    }

    const query = 'DELETE FROM supelections WHERE id = ?';
    db.query(query, [electionId], (err, result) => {
        if (err) {
            console.error('Error deleting election:', err);
            return res.status(500).json({ message: 'Error deleting election.' });
        }

        // Check if any row was affected (i.e., if election exists)
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Election not found.' });
        }

        res.status(200).json({ message: 'Election deleted successfully' });
    });
});

// Start the server
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
