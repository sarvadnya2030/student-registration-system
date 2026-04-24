const fs = require('fs');
require('dotenv').config();

const mockDBPath = '/tmp/students_db.json';
const useMockDB = true;  // Use mock DB (MySQL auth issues)
let pool = null;

// Initialize mock DB if needed
if (!fs.existsSync(mockDBPath)) {
  fs.writeFileSync(mockDBPath, JSON.stringify([
    { id: 1, name: 'Arjun Kumar', email: 'arjun@example.com', course: 'B.Tech CSE', created_at: new Date().toISOString() },
    { id: 2, name: 'Priya Singh', email: 'priya@example.com', course: 'B.Tech IT', created_at: new Date().toISOString() }
  ]));
}

// Async function to initialize DB
async function initDB() {
  console.log('✅ Using mock file-based DB (students_db.json)');
}

module.exports = { pool, initDB, useMockDB, mockDBPath };
