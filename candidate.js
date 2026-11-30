const express = require('express');
const mysql = require('mysql');
const cors = require('cors'); // CORS middleware

const app = express();
const port = 3008;

// Middleware
app.use(express.json()); // Body parsing middleware
app.use(cors()); // Allow cross-origin requests

// MySQL database connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'Kiran@13',
  database: 'campuschoice'
});

// Check if the database connection is successful
db.connect((err) => {
  if (err) {
    console.error('Error connecting to the database: ', err.stack);
    return;
  }
  console.log('Connected to MySQL');
});

// Handle form submission
app.post('/submit-candidate', (req, res) => {
  const { name, studentId, dob, gender, phone, email, year, department, position, slogan, website, socialMedia } = req.body;

  // Check if all required fields are provided
  if (!name || !studentId || !dob || !gender || !phone || !email || !year || !department || !position) {
    return res.status(400).json({ message: 'All required fields must be filled out.' });
  }

  // Prepare SQL query to insert the candidate data
  const query = 'INSERT INTO candidates (name, studentId, dob, gender, phone, email, year, department, position, slogan, website, socialMedia) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';

  db.query(query, [name, studentId, dob, gender, phone, email, year, department, position, slogan, website, socialMedia], (err, result) => {
    if (err) {
      console.error('Error saving data:', err);
      return res.status(500).json({ message: 'Error saving data to the database' });
    }

    return res.status(200).json({ message: 'Form submitted successfully' });
  });
});

// Start the server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
