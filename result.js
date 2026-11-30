const express = require('express');
const mysql = require('mysql');
const WebSocket = require('ws');

// Initialize the express app and WebSocket server
const app = express();
const port = 3021;
const wss = new WebSocket.Server({ port: 3022 });

// MySQL connection
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root', // replace with your MySQL username
  password: 'Kiran@13', // replace with your MySQL password
  database: 'campuschoice' // replace with your database name
});

// Connect to the MySQL database
db.connect((err) => {
  if (err) throw err;
  console.log('Connected to MySQL');
});

// WebSocket connection handling
wss.on('connection', (ws) => {
  console.log('New client connected');

  // Send the initial candidates list and results
  getCandidatesAndBroadcast();

  // Listen for vote messages from clients
  ws.on('message', (message) => {
    const { candidateId, candidateName } = JSON.parse(message);

    // Update the vote count in the database
    db.query(
      'UPDATE candidates SET vote_count = vote_count + 1 WHERE id = ?',
      [candidateId],
      (err, result) => {
        if (err) throw err;

        console.log(`Vote cast for ${candidateName}`);
        getCandidatesAndBroadcast(); // After voting, send updated results to all clients
      }
    );
  });

  // Function to fetch candidates and broadcast to all clients
  function getCandidatesAndBroadcast() {
    db.query('SELECT * FROM candidates', (err, results) => {
      if (err) throw err;

      // Broadcast the updated results to all clients
      wss.clients.forEach((client) => {
        if (client.readyState === WebSocket.OPEN) {
          client.send(JSON.stringify({ results }));
        }
      });
    });
  }
});

// Express route to serve the candidates list
app.get('/vote', (req, res) => {
  db.query('SELECT * FROM candidates', (err, results) => {
    if (err) throw err;
    res.json({ candidates: results });
  });
});

// Start the server
app.listen(port, () => {
  console.log(`Voting system server is running on http://localhost:${port}`);
});
