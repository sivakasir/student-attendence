const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Database configuration
const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: process.env.DB_NAME || 'attendance_system',
    password: process.env.DB_PASSWORD || 'Siva8688',
    port: process.env.DB_PORT || 5432
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Test database connection
pool.query('SELECT NOW()', (err, res) => {
    if (err) {
        console.error('Error connecting to database:', err);
    } else {
        console.log('Connected to database successfully');
    }
});

// API Routes
// Students
app.post('/api/students', async (req, res) => {
    try {
        const { roll_number, name, class: studentClass, email, phone } = req.body;
        const result = await pool.query(
            'INSERT INTO students (roll_number, name, class, email, phone) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [roll_number, name, studentClass, email, phone]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Error adding student:', err);
        res.status(500).json({ error: 'Error adding student' });
    }
});

app.get('/api/students', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM students ORDER BY name');
        res.json(result.rows);
    } catch (err) {
        console.error('Error fetching students:', err);
        res.status(500).json({ error: 'Error fetching students' });
    }
});

// Attendance
app.post('/api/attendance', async (req, res) => {
    try {
        const { student_id, date, status, remarks } = req.body;
        const result = await pool.query(
            'INSERT INTO attendance (student_id, date, status, remarks) VALUES ($1, $2, $3, $4) RETURNING *',
            [student_id, date, status, remarks]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('Error marking attendance:', err);
        res.status(500).json({ error: 'Error marking attendance' });
    }
});

app.get('/api/attendance', async (req, res) => {
    try {
        const { student_id, date } = req.query;
        let query = 'SELECT a.*, s.name FROM attendance a JOIN students s ON a.student_id = s.id';
        const values = [];
        
        if (student_id) {
            query += ' WHERE a.student_id = $1';
            values.push(student_id);
        }
        
        if (date) {
            if (values.length > 0) query += ' AND';
            else query += ' WHERE';
            query += ' a.date = $' + (values.length + 1);
            values.push(date);
        }
        
        query += ' ORDER BY a.date DESC';
        
        const result = await pool.query(query, values);
        res.json(result.rows);
    } catch (err) {
        console.error('Error fetching attendance:', err);
        res.status(500).json({ error: 'Error fetching attendance' });
    }
});

// Start server
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});
