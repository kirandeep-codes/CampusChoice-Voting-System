// server.js
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const app = express();
const PORT = 3027;

// Enable CORS for front-end
app.use(cors());

// Create a MySQL connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root', // Replace with your MySQL username
    password: 'Kiran@13', // Replace with your MySQL password
    database: 'campuschoice'
});

// Check MySQL connection
db.connect((err) => {
    if (err) throw err;
    console.log('Connected to MySQL database!');
});

// API to get voting report
app.get('/api/votingReport', (req, res) => {
    const query = `
        SELECT name, 
               vote_count,
               ROUND((vote_count / (SELECT SUM(vote_count) FROM candidates)) * 100, 2) AS percentage
        FROM candidates
        ORDER BY vote_count DESC;
    `;
    
    db.query(query, (err, results) => {
        if (err) {
            console.error('Error fetching report:', err);
            return res.status(500).send('Server error');
        }
        res.json(results);
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
