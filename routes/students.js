const express = require('express');
const fs = require('fs');
const router = express.Router();
const { pool, useMockDB, mockDBPath } = require('../db');

// Mock DB helper
const getMockDB = () => JSON.parse(fs.readFileSync(mockDBPath, 'utf-8'));
const saveMockDB = (data) => fs.writeFileSync(mockDBPath, JSON.stringify(data));

// GET /api/students — retrieve all students
router.get('/', async (req, res) => {
  if (useMockDB) {
    return res.json(getMockDB());
  }
  const [rows] = await pool.query('SELECT * FROM students ORDER BY created_at DESC');
  res.json(rows);
});

// GET /api/students/:id — single student
router.get('/:id', async (req, res) => {
  if (useMockDB) {
    const s = getMockDB().find(x => x.id === parseInt(req.params.id));
    return s ? res.json(s) : res.status(404).json({ error: 'Student not found' });
  }
  const [rows] = await pool.query('SELECT * FROM students WHERE id = ?', [req.params.id]);
  if (rows.length === 0) return res.status(404).json({ error: 'Student not found' });
  res.json(rows[0]);
});

// POST /api/students — register new student
router.post('/', async (req, res) => {
  const { name, email, course } = req.body;
  if (!name || !email || !course)
    return res.status(400).json({ error: 'name, email, and course are required' });

  if (useMockDB) {
    const db = getMockDB();
    if (db.some(s => s.email === email))
      return res.status(409).json({ error: 'Email already registered' });
    const id = Math.max(...db.map(s => s.id), 0) + 1;
    const newS = { id, name, email, course, created_at: new Date().toISOString() };
    saveMockDB([...db, newS]);
    return res.status(201).json({ id, name, email, course });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO students (name, email, course) VALUES (?, ?, ?)',
      [name, email, course]
    );
    res.status(201).json({ id: result.insertId, name, email, course });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY')
      return res.status(409).json({ error: 'Email already registered' });
    throw err;
  }
});

// PUT /api/students/:id — update student
router.put('/:id', async (req, res) => {
  const { name, email, course } = req.body;

  if (useMockDB) {
    const db = getMockDB();
    const idx = db.findIndex(s => s.id === parseInt(req.params.id));
    if (idx === -1) return res.status(404).json({ error: 'Student not found' });
    db[idx] = { ...db[idx], name, email, course };
    saveMockDB(db);
    return res.json({ id: parseInt(req.params.id), name, email, course });
  }

  const [result] = await pool.query(
    'UPDATE students SET name=?, email=?, course=? WHERE id=?',
    [name, email, course, req.params.id]
  );
  if (result.affectedRows === 0) return res.status(404).json({ error: 'Student not found' });
  res.json({ id: Number(req.params.id), name, email, course });
});

// DELETE /api/students/:id — remove student
router.delete('/:id', async (req, res) => {
  if (useMockDB) {
    const db = getMockDB();
    const idx = db.findIndex(s => s.id === parseInt(req.params.id));
    if (idx === -1) return res.status(404).json({ error: 'Student not found' });
    saveMockDB(db.filter((_, i) => i !== idx));
    return res.status(204).end();
  }

  const [result] = await pool.query('DELETE FROM students WHERE id=?', [req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ error: 'Student not found' });
  res.status(204).end();
});

module.exports = router;
