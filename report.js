const express = require('express');
const mysql = require('mysql');
const cors = require('cors');
const app = express();

// MySQL database connection
const db = mysql.createConnection({
  host: 'localhost', // Replace with your MySQL host
  user: 'root', // Replace with your MySQL username
  password: 'Kiran@13', // Replace with your MySQL password
  database: 'campuschoice' // Replace with your MySQL database name
});

db.connect(err => {
  if (err) {
    console.error('Database connection failed: ' + err.stack);
    return;
  }
  console.log('Connected to MySQL database');
});

// Middleware to handle CORS
app.use(cors());

// API route to fetch winner information
app.get('/api/winner', (req, res) => {
  db.query('SELECT * FROM candidates ORDER BY vote_count DESC LIMIT 1', (err, results) => {
    if (err) {
      console.error('Error executing query: ', err);
      return res.status(500).json({ error: err.message });
    }

    if (results.length > 0) {
      const winner = results[0];  // The candidate with the most votes
      res.json(winner);
    } else {
      res.json({ message: "No candidates found." });
    }
  });
});

// Graceful shutdown (close DB connection)
process.on('SIGINT', () => {
  db.end(err => {
    if (err) {
      console.error('Error while closing database connection: ', err);
    }
    console.log('Database connection closed');
    process.exit();
  });
});

// Start server
const port = 3026; // Directly using port 3026
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
