// Student data storage
let students = [];
let editMode = false;
let editIndex = -1;

// DOM elements
const studentNameInput = document.getElementById('studentName');
const studentGradeInput = document.getElementById('studentGrade');
const departmentSelect = document.getElementById('department');
const addBtn = document.getElementById('addBtn');
const filterSelect = document.getElementById('filter');
const sortSelect = document.getElementById('sort');
const studentTableBody = document.getElementById('studentTableBody');
const nameError = document.getElementById('nameError');
const gradeError = document.getElementById('gradeError');
const emptyTableMessage = document.getElementById('emptyTableMessage');

// Initialize with sample data
function initializeSampleData() {
    students = [
        { name: 'Mona', grade: 50, department: 'SD' },
        { name: 'Ahmed', grade: 85, department: 'OS' },
        { name: 'Sara', grade: 92, department: 'EL' },
        { name: 'Omar', grade: 45, department: 'SD' },
        { name: 'Layla', grade: 78, department: 'OS' }
    ];
    renderStudentTable();
}

// Validation functions
function validateName(name) {
    nameError.textContent = '';
    nameError.style.color = '#e74c3c';
    
    if (!name.trim()) {
        nameError.textContent = '✗ Student name cannot be empty';
        return false;
    }
    
    // Check for duplicate names (case insensitive, but not in edit mode for the same student)
    const normalizedInput = name.trim().toLowerCase();
    const isDuplicate = students.some((student, index) => {
        if (editMode && index === editIndex) return false;
        return student.name.toLowerCase() === normalizedInput;
    });
    
    if (isDuplicate) {
        nameError.textContent = '✗ Student name already exists in the table';
        return false;
    }
    
    nameError.textContent = '✓ Valid name';
    nameError.style.color = '#2ecc71';
    return true;
}

function validateGrade(grade) {
    gradeError.textContent = '';
    gradeError.style.color = '#e74c3c';
    
    if (grade === '' || isNaN(grade)) {
        gradeError.textContent = '✗ Please enter a valid grade';
        return false;
    }
    
    const gradeNum = parseInt(grade);
    
    if (gradeNum < 0 || gradeNum > 100) {
        gradeError.textContent = '✗ Grade must be between 0 and 100';
        return false;
    }
    
    gradeError.textContent = '✓ Valid grade';
    gradeError.style.color = '#2ecc71';
    return true;
}

// Capitalize first letter of each word
function capitalizeName(name) {
    return name.trim().split(' ').map(word => {
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    }).join(' ');
}

// Add or update student
function addOrUpdateStudent() {
    const name = studentNameInput.value;
    const grade = studentGradeInput.value;
    const department = departmentSelect.value;
    
    // Validate inputs
    const isNameValid = validateName(name);
    const isGradeValid = validateGrade(grade);
    
    if (!isNameValid || !isGradeValid) {
        return;
    }
    
    const capitalizedName = capitalizeName(name);
    const gradeNum = parseInt(grade);
    
    if (editMode) {
        // Update existing student
        students[editIndex] = {
            name: capitalizedName,
            grade: gradeNum,
            department: department
        };
        editMode = false;
        editIndex = -1;
        addBtn.innerHTML = '<i class="fas fa-plus-circle"></i> Add Student';
        studentNameInput.focus();
    } else {
        // Add new student
        students.push({
            name: capitalizedName,
            grade: gradeNum,
            department: department
        });
    }
    
    // Clear inputs
    studentNameInput.value = '';
    studentGradeInput.value = '50';
    
    // Render table
    renderStudentTable();
    
    // Clear validation messages
    nameError.textContent = '';
    gradeError.textContent = '';
}

// Edit student
function editStudent(index) {
    const student = students[index];
    studentNameInput.value = student.name;
    studentGradeInput.value = student.grade;
    departmentSelect.value = student.department;
    
    editMode = true;
    editIndex = index;
    addBtn.innerHTML = '<i class="fas fa-save"></i> Update Student';
    studentNameInput.focus();
}

// Delete student
function deleteStudent(index) {
    if (confirm('Are you sure you want to delete this student?')) {
        students.splice(index, 1);
        renderStudentTable();
    }
}

// Filter and sort students
function getFilteredAndSortedStudents() {
    let filteredStudents = [...students];
    
    // Apply filter
    const filterValue = filterSelect.value;
    if (filterValue === 'failed') {
        filteredStudents = filteredStudents.filter(student => student.grade < 60);
    } else if (filterValue === 'success') {
        filteredStudents = filteredStudents.filter(student => student.grade >= 60);
    }
    
    // Apply sort
    const sortValue = sortSelect.value;
    if (sortValue === 'name') {
        filteredStudents.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortValue === 'name-desc') {
        filteredStudents.sort((a, b) => b.name.localeCompare(a.name));
    } else if (sortValue === 'grade') {
        filteredStudents.sort((a, b) => a.grade - b.grade);
    } else if (sortValue === 'grade-desc') {
        filteredStudents.sort((a, b) => b.grade - a.grade);
    }
    
    return filteredStudents;
}

// Render student table
function renderStudentTable() {
    const filteredStudents = getFilteredAndSortedStudents();
    
    studentTableBody.innerHTML = '';
    
    if (filteredStudents.length === 0) {
        emptyTableMessage.style.display = 'block';
    } else {
        emptyTableMessage.style.display = 'none';
        
        filteredStudents.forEach((student, index) => {
            const originalIndex = students.findIndex(s => 
                s.name === student.name && s.grade === student.grade && s.department === student.department
            );
            
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${student.department}</td>
                <td><strong>${student.name}</strong></td>
                <td>${student.grade}</td>
                <td class="${student.grade >= 60 ? 'status-pass' : 'status-fail'}">
                    ${student.grade >= 60 ? 'Pass' : 'Fail'}
                </td>
                <td>
                    <button class="action-btn edit-btn" onclick="editStudent(${originalIndex})">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="action-btn delete-btn" onclick="deleteStudent(${originalIndex})">
                        <i class="fas fa-trash-alt"></i> Delete
                    </button>
                </td>
            `;
            studentTableBody.appendChild(row);
        });
    }
}

// Event listeners
addBtn.addEventListener('click', addOrUpdateStudent);

studentNameInput.addEventListener('input', () => {
    validateName(studentNameInput.value);
});

studentGradeInput.addEventListener('input', () => {
    validateGrade(studentGradeInput.value);
});

studentNameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addOrUpdateStudent();
    }
});

studentGradeInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addOrUpdateStudent();
    }
});

filterSelect.addEventListener('change', renderStudentTable);
sortSelect.addEventListener('change', renderStudentTable);

// Initialize the application
initializeSampleData();