const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');

// Create an Express app
const app = express();
const port = 3000;

// Use body-parser to handle POST requests
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

// Set the view engine to ejs
app.set('view engine', 'ejs');

// Static files (like CSS, images, etc.)
app.use(express.static(path.join(__dirname, 'public')));

// In-memory user data (you can replace this with a database like MySQL or MongoDB)
let users = [
    { id: 'U12345', name: 'John Doe', email: 'john.doe@example.com', status: 'Active' },
    { id: 'U67890', name: 'Jane Smith', email: 'jane.smith@example.com', status: 'Inactive' },
];

// Home Route (Dashboard)
app.get('/admin', (req, res) => {
    res.render('admin', { users });
});

// User Management Route
app.get('/user_management', (req, res) => {
    res.render('user_management', { users });
});

// Add New User Route (Render Form)
app.get('/add_user', (req, res) => {
    res.render('add_user');
});

// Handle Add New User Form Submission
app.post('/add_user', (req, res) => {
    const { userId, userName, userEmail, userStatus } = req.body;
    users.push({ id: userId, name: userName, email: userEmail, status: userStatus });
    res.redirect('/user_management');
});

// Edit User Route (Render Form)
app.get('/edit_user', (req, res) => {
    const userId = req.query.id;
    const user = users.find(u => u.id === userId);
    res.render('edit_user', { user });
});

// Handle Edit User Form Submission
app.post('/edit_user', (req, res) => {
    const { userId, userName, userEmail, userStatus } = req.body;
    let user = users.find(u => u.id === userId);
    if (user) {
        user.name = userName;
        user.email = userEmail;
        user.status = userStatus;
    }
    res.redirect('/user_management');
});

// Handle User Deletion
app.get('/delete_user', (req, res) => {
    const userId = req.query.id;
    users = users.filter(u => u.id !== userId);
    res.redirect('/user_management');
});

// Start the server
app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
