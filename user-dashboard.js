const express = require('express');
const mysql = require('mysql2');
const jwt = require('jsonwebtoken');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
require('dotenv').config(); // Load environment variables

// Initialize the app
const app = express();
const port = 3006;

// Middlewares
app.use(cors());
app.use(express.json()); // Using Express's built-in JSON parser
app.use(express.static(path.join(__dirname, 'pages')));

// Set up MySQL connection
const db = mysql.createConnection({
	host: 'localhost',
	user: 'root',
	password: 'Kiran@13',
	database: 'campuschoice'
});

// Connect to the database
db.connect(err => {
	if (err) {
		console.error('Database connection failed:', err);
		process.exit(1); // Exit if the connection fails
	}
	console.log('Connected to the database');
});

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
	const token = req.header('Authorization')?.replace('Bearer ', '');
	if (!token) return res.status(403).json({ message: 'Access denied. No token provided.' });

	jwt.verify(token, process.env.JWT_SECRET || 'Loginuser', (err, user) => {
		if (err) return res.status(403).json({ message: 'Invalid token' });
		req.user = user;
		next();
	});
};

// Route to handle user login
app.post('/login', async (req, res) => {
	const { email, password } = req.body;

	if (!email || !password) {
		return res.status(400).json({ error: 'Email and password are required' });
	}

	const query = 'SELECT user_id, full_name, email, status, password FROM users WHERE email = ?';
	db.query(query, [email], async (err, results) => {
		if (err) {
			console.error('Login failed:', err);
			return res.status(500).json({ error: 'Login failed' });
		}

		if (results.length > 0) {
			const user = results[0];

			try {
				const isMatch = await bcrypt.compare(password, user.password);
				if (!isMatch) {
					return res.status(401).json({ error: 'Invalid email or password' });
				}

				// Create a JWT token for the logged-in user
				const token = jwt.sign({ userId: user.user_id }, process.env.JWT_SECRET || 'Loginuser', { expiresIn: '1h' });
				res.json({
					userId: user.user_id,
					fullName: user.full_name,
					email: user.email,
					status: user.status,
					token: token // Send the token back to the client
				});
			} catch (err) {
				console.error('Error comparing passwords:', err);
				return res.status(500).json({ error: 'Error comparing passwords' });
			}
		} else {
			res.status(401).json({ error: 'Invalid email or password' });
		}
	});
});

// Route to handle user logout (Optional)
app.post('/logout', (req, res) => {
	res.json({ success: 'Logged out successfully' });
});

// Route to handle voting (Update voting status)
app.post('/vote', authenticateToken, (req, res) => {
	const userId = req.user.userId;
	const { electionId, voteData } = req.body;

	// Ensure electionId and voteData are provided
	if (!electionId || !voteData) {
		return res.status(400).json({ error: 'Election ID and vote data are required' });
	}

	// Step 1: Check if the user has already voted
	const checkUserStatusQuery = 'SELECT status, current_election FROM users WHERE id = ?';
	db.query(checkUserStatusQuery, [userId], (err, results) => {
		if (err) {
			console.error('Error checking user status:', err);
			return res.status(500).json({ error: 'Error checking user status' });
		}

		if (results.length === 0) {
			return res.status(404).json({ error: 'User not found' });
		}

		const user = results[0];

		// Step 2: If the user has already voted
		if (user.status === 'Has Voted') {
			return res.status(400).json({ error: 'You have already voted' });
		}

		// Step 3: Update user status to 'Has Voted' and set current_election to the election they are voting in
		const updateStatusQuery = 'UPDATE users SET status = "Has Voted", current_election = ? WHERE id = ?';
		db.query(updateStatusQuery, [electionId, userId], (err, updateResults) => {
			if (err) {
				console.error('Error updating user status:', err);
				return res.status(500).json({ error: 'Error updating voting status' });
			}

			// Step 4: Insert the vote into the database
			const voteQuery = 'INSERT INTO votes (user_id, election_id, vote_data) VALUES (?, ?, ?)';
			db.query(voteQuery, [userId, electionId, voteData], (err, voteResults) => {
				if (err) {
					console.error('Error saving vote:', err);
					return res.status(500).json({ error: 'Error saving vote' });
				}

				// Step 5: Return updated user profile with status set to "Has Voted"
				db.query('SELECT * FROM users WHERE id = ?', [userId], (err, userResults) => {
					if (err) {
						console.error('Database query error:', err);
						return res.status(500).json({ message: 'Error fetching user profile' });
					}

					const updatedUser = userResults[0];
					res.status(200).json({
						userId: updatedUser.userId,
						full_name: updatedUser.fullName,
						email: updatedUser.email,
						phone: updatedUser.phone,
						student_id: updatedUser.studentID,
						status: updatedUser.status,
						current_election: updatedUser.current_election, // The election ID they are voting in
						showResultButton: updatedUser.status === 'Has Voted', // Show result button only if the user has voted
					});
				});
			});
		});
	});
});

// Route to fetch user profile (secured)
app.get('/profile', authenticateToken, (req, res) => {
	const userId = req.user.userId;

	db.query('SELECT * FROM users WHERE id = ?', [userId], (err, results) => {
		if (err) {
			console.error('Database query error:', err);
			return res.status(500).json({ message: 'Error fetching user profile' });
		}

		if (results.length === 0) {
			return res.status(404).json({ message: 'User not found' });
		}

		const user = results[0];
		res.status(200).json({
			userId: user.userId,
			full_name: user.fullName,
			email: user.email,
			phone: user.phone,
			student_id: user.studentID,
			status: user.status,
			current_election: user.current_election,
		});
	});
});

// Route to fetch upcoming elections
app.get('/elections', (req, res) => {
	const query = 'SELECT title, election_date FROM uelections WHERE election_date >= CURDATE() ORDER BY election_date ASC';
	db.query(query, (err, results) => {
		if (err) {
			console.error('Failed to fetch elections data:', err);
			return res.status(500).json({ error: 'Failed to load upcoming elections' });
		}

		res.json(results);
	});
});

// Start the server
app.listen(port, () => {
	console.log(`Server running at http://localhost:${port}`);
});
