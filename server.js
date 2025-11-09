const express = require('express');
const path = require('path');
const app = express();
const port = 3000;

// Set EJS as the view engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Serve static files (app.js, etc.) from the 'public' directory
app.use(express.static(path.join(__dirname, 'public')));

// Route to render the main page using EJS
app.get('/', (req, res) => {
    // Dynamic data populated from resume Professional Summary [cite: 7, 8]
    const portfolioData = {
        title: "Druv Mishra: Portfolio Website",
        name: "Druv Mishra", 
        tagline: "MCA student specializing in Data Science." 
    };

    // Render the 'index.ejs' file and pass the data
    res.render('index', portfolioData);
});

// Start the server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
    console.log('Press Ctrl+C to stop the server.');
});