// server.js

const express = require('express');
const mysql = require('mysql');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const app = express();
const port = 3010;

// Enable CORS for all origins (you can restrict this in a production environment)
app.use(cors());

// Middleware to parse JSON bodies
app.use(bodyParser.json());

// Serve static files (for HTML, CSS, JS if needed)
app.use(express.static(path.join(__dirname, 'public')));

// Create a MySQL database connection
const db = mysql.createConnection({
  host: 'localhost',      // Change if you're using a different host
  user: 'root',           // Replace with your MySQL username
  password: 'Kiran@13',   // Replace with your MySQL password
  database: 'campuschoice' // The database you're using for this project
});

// Connect to MySQL
db.connect((err) => {
  if (err) {
    console.error('Error connecting to database:', err);
    return;
  }
  console.log('Connected to MySQL database');
});

// POST route to add a new user
app.post('/addusers', (req, res) => {
  const { name, email, status } = req.body;

  // Validate the data
  if (!name || !email || !status) {
    return res.status(400).json({ error: 'All fields are required!' });
  }

  // Basic email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }

  // Create the query to insert data into the addusers table
  const query = 'INSERT INTO addusers (name, email, status) VALUES (?, ?, ?)';

  db.query(query, [name, email, status], (err, result) => {
    if (err) {
      console.error('Error inserting data into database:', err);
      return res.status(500).json({ error: 'Failed to add user' });
    }

    // Respond with success message
    res.status(200).json({ message: 'User added successfully!' });
  });
});

// GET route to fetch all users (optional, useful for listing users in your UI)
app.get('/users', (req, res) => {
  const query = 'SELECT * FROM addusers';
  
  db.query(query, (err, result) => {
    if (err) {
      console.error('Error fetching data from database:', err);
      return res.status(500).json({ error: 'Failed to fetch users' });
    }
    res.status(200).json({ users: result });
  });
});

// Start the server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
