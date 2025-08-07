// Database connection configuration
const dbConfig = {
    host: 'localhost',
    port: 5432,
    database: 'attendance_system',
    user: 'postgres',
    password: 'Siva8688' // Change this to your PostgreSQL password
};

// Initialize database connection
let db;

// UI Elements
const mainContent = document.getElementById('mainContent');
const addStudentBtn = document.getElementById('addStudentBtn');
const viewStudentsBtn = document.getElementById('viewStudentsBtn');
const markAttendanceBtn = document.getElementById('markAttendanceBtn');
const viewAttendanceBtn = document.getElementById('viewAttendanceBtn');

// Event Listeners
addStudentBtn.addEventListener('click', showAddStudentForm);
viewStudentsBtn.addEventListener('click', showStudentsList);
markAttendanceBtn.addEventListener('click', showMarkAttendanceForm);
viewAttendanceBtn.addEventListener('click', showAttendanceList);

document.addEventListener('DOMContentLoaded', () => {
    // Initialize the database connection
    initDatabase();
});

// Database Functions
async function initDatabase() {
    try {
        // Create database and tables if they don't exist
        await createDatabase();
        await createTables();
    } catch (error) {
        console.error('Database initialization error:', error);
    }
}

async function createDatabase() {
    // This would be implemented using a PostgreSQL connection
    // For now, we'll just create a mock function
    console.log('Creating database...');
}

async function createTables() {
    // This would be implemented using a PostgreSQL connection
    // For now, we'll just create a mock function
    console.log('Creating tables...');
}

// UI Functions
function showAddStudentForm() {
    mainContent.innerHTML = `
        <div class="form-container">
            <h2>Add New Student</h2>
            <form id="addStudentForm">
                <div class="form-group">
                    <label for="studentName">Student Name:</label>
                    <input type="text" id="studentName" required>
                </div>
                <div class="form-group">
                    <label for="studentId">Roll Number:</label>
                    <input type="text" id="studentId" required>
                </div>
                <div class="form-group">
                    <label for="class">Class:</label>
                    <input type="text" id="class" required>
                </div>
                <div class="form-group">
                    <label for="email">Email:</label>
                    <input type="email" id="email">
                </div>
                <div class="form-group">
                    <label for="phone">Phone:</label>
                    <input type="tel" id="phone">
                </div>
                <button type="submit">Add Student</button>
            </form>
        </div>
    `;
    
    document.getElementById('addStudentForm').addEventListener('submit', handleAddStudent);
}

async function showStudentsList() {
    mainContent.innerHTML = `
        <div class="table-container">
            <h2>Students List</h2>
            <div id="loading">Loading students...</div>
            <table id="studentsTable" style="display: none;">
                <thead>
                    <tr>
                        <th>Roll Number</th>
                        <th>Name</th>
                        <th>Class</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                </tbody>
            </table>
        </div>
    `;
    
    try {
        const students = await loadStudents();
        const tbody = document.querySelector('#studentsTable tbody');
        const loading = document.getElementById('loading');
        
        loading.style.display = 'none';
        document.getElementById('studentsTable').style.display = 'table';
        
        if (students.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6">No students found</td></tr>';
        } else {
            tbody.innerHTML = students.map(student => `
                <tr>
                    <td>${student.roll_number}</td>
                    <td>${student.name}</td>
                    <td>${student.class}</td>
                    <td>${student.email || 'N/A'}</td>
                    <td>${student.phone || 'N/A'}</td>
                    <td>
                        <button onclick="editStudent(${student.id})">Edit</button>
                        <button onclick="deleteStudent(${student.id})">Delete</button>
                    </td>
                </tr>
            `).join('');
        }
    } catch (error) {
        document.getElementById('loading').innerHTML = 'Error loading students: ' + error.message;
    }
}

async function showMarkAttendanceForm() {
    mainContent.innerHTML = `
        <div class="form-container">
            <h2>Mark Attendance</h2>
            <div id="loadingStudents">Loading students...</div>
            <form id="markAttendanceForm" style="display: none;">
                <div class="form-group">
                    <label for="attendanceDate">Date:</label>
                    <input type="date" id="attendanceDate" required>
                </div>
                <div class="form-group">
                    <label for="studentSelect">Student:</label>
                    <select id="studentSelect" required>
                        <option value="">Select a student</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="status">Status:</label>
                    <select id="status" required>
                        <option value="Present">Present</option>
                        <option value="Absent">Absent</option>
                        <option value="Late">Late</option>
                        <option value="Excused">Excused</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="remarks">Remarks (Optional):</label>
                    <textarea id="remarks" rows="3"></textarea>
                </div>
                <button type="submit">Mark Attendance</button>
            </form>
        </div>
    `;
    
    // Set today's date as default
    const today = new Date().toISOString().split('T')[0];
    
    try {
        const students = await loadStudents();
        const studentSelect = document.getElementById('studentSelect');
        const loadingDiv = document.getElementById('loadingStudents');
        const form = document.getElementById('markAttendanceForm');
        
        loadingDiv.style.display = 'none';
        form.style.display = 'block';
        
        document.getElementById('attendanceDate').value = today;
        
        students.forEach(student => {
            const option = document.createElement('option');
            option.value = student.id;
            option.textContent = `${student.roll_number} - ${student.name}`;
            studentSelect.appendChild(option);
        });
        
        document.getElementById('markAttendanceForm').addEventListener('submit', handleMarkAttendance);
    } catch (error) {
        document.getElementById('loadingStudents').innerHTML = 'Error loading students: ' + error.message;
    }
}

async function showAttendanceList() {
    mainContent.innerHTML = `
        <div class="table-container">
            <h2>Attendance Records</h2>
            <div class="filter-container">
                <div class="form-group">
                    <label for="filterDate">Filter by Date:</label>
                    <input type="date" id="filterDate">
                </div>
                <button onclick="filterAttendance()">Filter</button>
                <button onclick="showAllAttendance()">Show All</button>
            </div>
            <div id="loadingAttendance">Loading attendance records...</div>
            <table id="attendanceTable" style="display: none;">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Student Name</th>
                        <th>Roll Number</th>
                        <th>Status</th>
                        <th>Remarks</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                </tbody>
            </table>
        </div>
    `;
    
    await loadAllAttendance();
}

async function loadAllAttendance() {
    try {
        const attendanceRecords = await loadAttendance();
        const tbody = document.querySelector('#attendanceTable tbody');
        const loading = document.getElementById('loadingAttendance');
        
        loading.style.display = 'none';
        document.getElementById('attendanceTable').style.display = 'table';
        
        if (attendanceRecords.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6">No attendance records found</td></tr>';
        } else {
            tbody.innerHTML = attendanceRecords.map(record => `
                <tr>
                    <td>${new Date(record.date).toLocaleDateString()}</td>
                    <td>${record.name}</td>
                    <td>${record.roll_number || 'N/A'}</td>
                    <td><span class="status-${record.status.toLowerCase()}">${record.status}</span></td>
                    <td>${record.remarks || 'N/A'}</td>
                    <td>
                        <button onclick="editAttendance(${record.id})">Edit</button>
                        <button onclick="deleteAttendance(${record.id})">Delete</button>
                    </td>
                </tr>
            `).join('');
        }
    } catch (error) {
        document.getElementById('loadingAttendance').innerHTML = 'Error loading attendance: ' + error.message;
    }
}

async function filterAttendance() {
    const filterDate = document.getElementById('filterDate').value;
    if (!filterDate) {
        alert('Please select a date to filter');
        return;
    }
    
    try {
        const attendanceRecords = await loadAttendance(null, filterDate);
        const tbody = document.querySelector('#attendanceTable tbody');
        
        if (attendanceRecords.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6">No attendance records found for this date</td></tr>';
        } else {
            tbody.innerHTML = attendanceRecords.map(record => `
                <tr>
                    <td>${new Date(record.date).toLocaleDateString()}</td>
                    <td>${record.name}</td>
                    <td>${record.roll_number || 'N/A'}</td>
                    <td><span class="status-${record.status.toLowerCase()}">${record.status}</span></td>
                    <td>${record.remarks || 'N/A'}</td>
                    <td>
                        <button onclick="editAttendance(${record.id})">Edit</button>
                        <button onclick="deleteAttendance(${record.id})">Delete</button>
                    </td>
                </tr>
            `).join('');
        }
    } catch (error) {
        alert('Error filtering attendance: ' + error.message);
    }
}

function showAllAttendance() {
    document.getElementById('filterDate').value = '';
    loadAllAttendance();
}

// Data Handling Functions
async function handleAddStudent(event) {
    event.preventDefault();
    
    const studentData = {
        roll_number: document.getElementById('studentId').value,
        name: document.getElementById('studentName').value,
        class: document.getElementById('class').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value
    };
    
    try {
        await addStudent(studentData);
        document.getElementById('addStudentForm').reset();
        alert('Student added successfully!');
    } catch (error) {
        alert('Error adding student: ' + error.message);
    }
    showStudentsList();
}

async function handleMarkAttendance(event) {
    event.preventDefault();
    
    const attendanceData = {
        student_id: document.getElementById('studentSelect').value,
        date: document.getElementById('attendanceDate').value,
        status: document.getElementById('status').value,
        remarks: document.getElementById('remarks').value
    };
    
    try {
        await markAttendance(attendanceData);
        document.getElementById('markAttendanceForm').reset();
        // Reset to today's date
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('attendanceDate').value = today;
        alert('Attendance marked successfully!');
    } catch (error) {
        alert('Error marking attendance: ' + error.message);
    }
}

// API Functions
async function addStudent(studentData) {
    try {
        const response = await fetch('http://localhost:3000/api/students', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(studentData)
        });
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error adding student:', error);
        throw error;
    }
}

async function loadStudents() {
    try {
        const response = await fetch('http://localhost:3000/api/students');
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error loading students:', error);
        throw error;
    }
}

async function markAttendance(attendanceData) {
    try {
        const response = await fetch('http://localhost:3000/api/attendance', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(attendanceData)
        });
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error marking attendance:', error);
        throw error;
    }
}

async function loadAttendance(studentId, date) {
    try {
        const params = new URLSearchParams();
        if (studentId) params.append('student_id', studentId);
        if (date) params.append('date', date);
        
        const response = await fetch(`http://localhost:3000/api/attendance?${params}`);
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error loading attendance:', error);
        throw error;
    }
}
