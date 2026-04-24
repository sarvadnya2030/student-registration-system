require('dotenv').config();
const express = require('express');
const path    = require('path');
const { initDB } = require('./db');

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static HTML
app.use(express.static(path.join(__dirname, 'public')));

// Student CRUD routes
app.use('/api/students', require('./routes/students'));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

// Initialize DB then start server
initDB().then(() => {
  app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
}).catch((err) => {
  console.error('DB init failed:', err.message);
  process.exit(1);
});
