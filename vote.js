const express = require('express');
const app = express();
const bodyParser = require('body-parser');

// In-memory candidates list (replace with your actual data source)
let candidates = [
    { id: 1, name: "Candidate A", votes: 10 },
    { id: 2, name: "Candidate B", votes: 15 },
    { id: 3, name: "Candidate C", votes: 5 }
];

// Middleware to parse JSON bodies
app.use(bodyParser.urlencoded({ extended: true }));

// Route to get the list of candidates
app.get('/candidates', (req, res) => {
    res.json(candidates);
});

// Route to submit a vote
app.post('/vote', (req, res) => {
    const candidateId = parseInt(req.body.candidate_id);
    const candidate = candidates.find(c => c.id === candidateId);

    if (candidate) {
        candidate.votes += 1;
        res.json({ message: 'Vote submitted successfully!' });
    } else {
        res.status(400).json({ message: 'Invalid candidate!' });
    }
});

// Start the server
app.listen(3001, () => {
    console.log('Server running on http://127.0.0.1:3001');
});
