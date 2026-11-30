const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
const port = 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Set up MySQL connection
const db = mysql.createConnection({
  host: 'localhost',   // MySQL host
  user: 'root',        // Your MySQL username
  password: 'Kiran@13',        // Your MySQL password (empty if none)
  database: 'campuschoice'  // Your database name
});

db.connect(err => {
  if (err) {
    console.error('Error connecting to the database: ' + err.stack);
    return;
  }
  console.log('Connected to the MySQL database');
});

// Endpoint to fetch election data from MySQL database
app.get('/api/elections', (req, res) => {
  db.query('SELECT * FROM supelections', (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Failed to fetch elections data', error: err });
    }
    res.json(results);
  });
});

// Start the server
app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
