/* CIT2011-GROUP PROJECT
TEAM 2 - Alpha Primary School
Team Members
Ludlow Thompson,IDNo.1906830, Tutorial Time:Mon@6pmto8pm
Nagdea Hyde,IDNo.2302824, Tutorial Time:Mon@6pmto8pm
Kristoff Williams,IDNo.2205755, Tutorial Time:Mon@6pmto8pm
Joseph Rochester,IDNo.2206465, Tutorial Time:Mon@6pmto8pm
*/

// Initializes the localStorage database with sample data if it doesn't already exist
function initDatabase() {
    // 1. Setup the students array
    if (!localStorage.getItem('students')) {
        const dummyStudents = [
            { id: 'APS-431', firstName: 'Daniel', lastName: 'MCarthy', cohort: '2026-1', status: 'Active' },
            { id: 'APS-432', firstName: 'Sarah', lastName: 'Williams', cohort: '2026-1', status: 'Active' },
            { id: 'APS-434', firstName: 'Joshua', lastName: 'Campbell', cohort: '2026-1', status: 'Active' },
            { id: 'APS-535', firstName: 'Alicia', lastName: 'Johnson', cohort: '2026-2', status: 'Active' },
            { id: 'APS-536', firstName: 'Nathan', lastName: 'Clarke', cohort: '2026-2', status: 'Active' },
            { id: 'APS-537', firstName: 'Mia', lastName: 'Thompson', cohort: '2026-2', status: 'Active' },
            { id: 'APS-638', firstName: 'Ethan', lastName: 'Smith', cohort: '2026-2', status: 'Active' },
            { id: 'APS-639', firstName: 'Chloe', lastName: 'Brown', cohort: '2026-2', status: 'Active' },
            { id: 'APS-640', firstName: 'Noah', lastName: 'Williams', cohort: '2026-2', status: 'Active' }
        ];
        localStorage.setItem('students', JSON.stringify(dummyStudents));
    }
    
    if (!localStorage.getItem('grades')) {
        localStorage.setItem('grades', JSON.stringify([]));
    }

    // Setups the Shared Advanced Ledger Data
    if (!localStorage.getItem('alphaSchoolLedger')) {
        const defaultLedger = {
            accounts: [
                { id: "APS-431", name: "Daniel MCarthy",  studentClass: "Grade 4", tuition: 45000, dueDate: "2026-11-15" },
                { id: "APS-432", name: "Sarah Williams",  studentClass: "Grade 4", tuition: 45000, dueDate: "2026-12-15" },
                { id: "APS-434", name: "Joshua Campbell", studentClass: "Grade 4", tuition: 45000, dueDate: "2026-12-15" },
                { id: "APS-535", name: "Alicia Johnson",  studentClass: "Grade 5", tuition: 48000, dueDate: "2026-12-15" },
                { id: "APS-536", name: "Nathan Clarke",   studentClass: "Grade 5", tuition: 48000, dueDate: "2026-11-15" },
                { id: "APS-537", name: "Mia Thompson",    studentClass: "Grade 5", tuition: 48000, dueDate: "2026-12-15" },
                { id: "APS-638", name: "Ethan Smith",     studentClass: "Grade 6", tuition: 52000, dueDate: "2026-12-15" },
                { id: "APS-639", name: "Chloe Brown",     studentClass: "Grade 6", tuition: 52000, dueDate: "2026-11-15" },
                { id: "APS-640", name: "Noah Williams",   studentClass: "Grade 6", tuition: 52000, dueDate: "2026-12-15" }
            ],
            transactions: [
                { id: 1, studentId: "APS-431", amount: 20000, method: "Cash",          date: "2026-09-05" },
                { id: 2, studentId: "APS-432", amount: 45000, method: "Bank transfer", date: "2026-09-10" },
                { id: 3, studentId: "APS-434", amount: 15000, method: "Card",          date: "2026-10-02" },
                { id: 4, studentId: "APS-535", amount: 48000, method: "Card",          date: "2026-09-12" },
                { id: 5, studentId: "APS-537", amount: 20000, method: "Cash",          date: "2026-10-20" },
                { id: 6, studentId: "APS-638", amount: 52000, method: "Bank transfer", date: "2026-09-03" },
                { id: 7, studentId: "APS-639", amount: 10000, method: "Cash",          date: "2026-09-15" }
            ]
        };
        localStorage.setItem('alphaSchoolLedger', JSON.stringify(defaultLedger));
    }
}

// Function to switch between the different dashboard tabs
function switchTab(tabName) {
    // Hides all sections and removes the active highlight from all the nav items
    document.querySelectorAll('.content-section').forEach(function (section) { 
        section.classList.add('hidden'); 
    });
    
    document.querySelectorAll('.nav-item').forEach(function (navItem) { 
        navItem.classList.remove('active'); 
    });
    
    // Shows the selected section and highlights the respective nav item
    document.getElementById(`section-${tabName}`).classList.remove('hidden');
    document.getElementById(`nav-${tabName}`).classList.add('active');
 
    if (tabName === 'registry') renderRegistry();
    if (tabName === 'academic') renderAcademicMatrix();
    if (tabName === 'financial') renderFinancialLedger();
}


// Section A: Student Registry

// Function that handles the student form submission for both creation and updating
function handleFinanceSubmit(event) {
    event.preventDefault();
    const studentId = document.getElementById('fin-student').value;
    const amount = parseFloat(document.getElementById('fin-amount').value);
    const status = document.getElementById('fin-status').value;

    // Updates the simple Admin view
    let finances = JSON.parse(localStorage.getItem('finances')) || [];
    const existingIndex = finances.findIndex(function (f) { return f.studentId === studentId; });
    if (existingIndex > -1) {
        finances[existingIndex] = { studentId, amount, status };
    } else {
        finances.push({ studentId, amount, status });
    }
    localStorage.setItem('finances', JSON.stringify(finances));

    // Synchronizes with the Advanced Ledger
    let ledgerData = JSON.parse(localStorage.getItem('alphaSchoolLedger'));
    if (ledgerData) {
        const account = ledgerData.accounts.find(function(a) { return a.id === studentId; });
        
        if (account) {
            // Removes old admin-synced payments for this student
            ledgerData.transactions = ledgerData.transactions.filter(function(t) { 
                return !(t.studentId === studentId && t.method === "Admin Sync"); 
            });

            // If the amount is greater than 0, add the new transaction to the ledger
            if (amount > 0) {
                const nextId = ledgerData.transactions.length > 0 
                    ? Math.max(...ledgerData.transactions.map(t => t.id)) + 1 
                    : 1;
                
                ledgerData.transactions.push({
                    id: nextId,
                    studentId: studentId,
                    amount: amount,
                    method: "Admin Sync", // Label it so we know where it came from
                    date: new Date().toISOString().split('T')[0] // Today's date
                });
            }
            localStorage.setItem('alphaSchoolLedger', JSON.stringify(ledgerData));
        }
    }

    document.getElementById('finance-form').reset();
    renderFinancialLedger();
}

// Function renders the student registry table from localStorage
function renderRegistry() {
    const students = JSON.parse(localStorage.getItem('students')) || [];
    const tbody = document.getElementById('registry-table-body');
    tbody.innerHTML = '';

    // Loops through each student record and creates the table row
    students.forEach(function (studentRecord) {
        tbody.innerHTML += `
            <tr>
                <td>${studentRecord.id}</td>
                <td>${studentRecord.firstName} ${studentRecord.lastName}</td>
                <td>${studentRecord.cohort}</td>
                <td>${studentRecord.status}</td>
                <td>
                    <button class="btn-edit" onclick="editStudent('${studentRecord.id}')">Edit</button>
                    <button class="btn-delete" onclick="deleteStudent('${studentRecord.id}')">Delete</button>
                </td>
            </tr>
        `;
    });
}

// Function that allows editing of a student record by populating the form
function editStudent(id) {
    const students = JSON.parse(localStorage.getItem('students'));
    const studentRecord = students.find(function (s) { return s.id === id; });
    
    document.getElementById('edit-student-id').value = studentRecord.id;
    document.getElementById('student-fname').value = studentRecord.firstName;
    document.getElementById('student-lname').value = studentRecord.lastName;
    document.getElementById('student-cohort').value = studentRecord.cohort;
    document.getElementById('student-status').value = studentRecord.status;

    document.getElementById('btn-save-student').textContent = 'Update Student';
    document.getElementById('btn-cancel-student').classList.remove('hidden');
}

// Function to delete a student record
function deleteStudent(id) {
    if (confirm(`Delete student ${id}?`)) {
        let students = JSON.parse(localStorage.getItem('students'));
        // Keeps only the students that do not match the ID being deleted
        students = students.filter(function (s) { return s.id !== id; });
        localStorage.setItem('students', JSON.stringify(students));
        renderRegistry();
        updateDropdowns();
    }
}

// Function resets the student form back to it's default state
function resetStudentForm() {
    document.getElementById('student-form').reset();
    document.getElementById('edit-student-id').value = '';
    document.getElementById('btn-save-student').textContent = 'Register Student';
    document.getElementById('btn-cancel-student').classList.add('hidden'); 
}


// Section B: Academic Matrix

// Function handles the submission of the grade form
function handleGradeSubmit(event) {
    event.preventDefault();
    const studentId = document.getElementById('grade-student').value;
    const subject = document.getElementById('grade-subject').value;
    const score = parseInt(document.getElementById('grade-score').value);

    let grades = JSON.parse(localStorage.getItem('grades')) || [];
    
    // Checks if a grade for this student and subjects exists already
    const existingIndex = grades.findIndex(function (g) { 
        return g.studentId === studentId && g.subject === subject; 
    });
    
    // If the grade for this student and subject already exists, update it; otherwise, add a new record
    if (existingIndex > -1) {
        grades[existingIndex].score = score; 
    } else {
        grades.push({ studentId, subject, score }); 
    }

    localStorage.setItem('grades', JSON.stringify(grades));
    document.getElementById('grade-form').reset();
    renderAcademicMatrix();
}

// Function to render the academic matrix table
function renderAcademicMatrix() {
    const grades = JSON.parse(localStorage.getItem('grades')) || [];
    const students = JSON.parse(localStorage.getItem('students')) || [];
    const tbody = document.getElementById('academic-table-body');
    tbody.innerHTML = '';

    // Loops through each grade record
    grades.forEach(function (gradeRecord) {
        const student = students.find(function (s) { return s.id === gradeRecord.studentId; });
        const studentName = student ? `${student.firstName} ${student.lastName}` : 'Unknown';
        
        tbody.innerHTML += `
            <tr>
                <td>${gradeRecord.studentId}</td>
                <td>${studentName}</td>
                <td>${gradeRecord.subject}</td>
                <td>${gradeRecord.score}</td>
                <td><button class="btn-delete" onclick="deleteGrade('${gradeRecord.studentId}', '${gradeRecord.subject}')">Delete</button></td>
            </tr>
        `;
    });
}

// Function to delete a grade record
function deleteGrade(studentId, subject) {
    if (confirm("Are you sure you want to delete this grade record?")) {
        let grades = JSON.parse(localStorage.getItem('grades'));
        // This keeps only the grades that do not match the studentID and subject being deleted
        grades = grades.filter(function (g) { 
            return g.studentId !== studentId || g.subject !== subject; 
        });
        localStorage.setItem('grades', JSON.stringify(grades));
        renderAcademicMatrix(); 
    }
}


// Section C: Financial Ledger

// Function that handles the financial form submission
function handleFinanceSubmit(event) {
    event.preventDefault();
    const studentId = document.getElementById('fin-student').value;
    const amount = parseFloat(document.getElementById('fin-amount').value);
    const status = document.getElementById('fin-status').value;

    let finances = JSON.parse(localStorage.getItem('finances')) || [];
    const existingIndex = finances.findIndex(function (f) { return f.studentId === studentId; });

    // If the record exists, update it; otherwise, create a new one
    if (existingIndex > -1) {
        finances[existingIndex] = { studentId, amount, status };
    } else {
        finances.push({ studentId, amount, status });
    }

    localStorage.setItem('finances', JSON.stringify(finances));
    document.getElementById('finance-form').reset();
    renderFinancialLedger();
}

// Function to render the financial ledger table
function renderFinancialLedger() {
    const students = JSON.parse(localStorage.getItem('students')) || [];
    const ledgerData = JSON.parse(localStorage.getItem('alphaSchoolLedger')) || { transactions: [], accounts: [] };
    const tbody = document.getElementById('financial-table-body');
    tbody.innerHTML = '';

    // Get today's date in local time 
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const today = now.getFullYear() + "-" + month + "-" + day;

    students.forEach(function (student, index) {
        // Calculate total paid
        const studentTransactions = ledgerData.transactions.filter(function(t) { 
            return t.studentId === student.id; 
        });
        const totalPaid = studentTransactions.reduce(function(sum, t) { 
            return sum + t.amount; 
        }, 0);

        // Get Tuition and Due Date
        const ledgerAccount = ledgerData.accounts.find(function(a) { return a.id === student.id; });
        const tuition = ledgerAccount ? ledgerAccount.tuition : 0;
        const dueDate = ledgerAccount ? ledgerAccount.dueDate : today;
        
        const balance = tuition - totalPaid;

        // Determine Status
        let status = '';
        let badgeClass = '';
        
        if (balance <= 0) {
            status = 'Paid';
            badgeClass = 'status-paid';
        } else if (dueDate < today) {
            status = 'Outstanding';
            badgeClass = 'status-outstanding';
        } else {
            status = 'Pending';
            badgeClass = 'status-pending';
        }

        // Format all money values
        const formattedTuition = tuition.toLocaleString('en-JM', { minimumFractionDigits: 2 });
        const formattedPaid = totalPaid.toLocaleString('en-JM', { minimumFractionDigits: 2 });
        const formattedBalance = balance.toLocaleString('en-JM', { minimumFractionDigits: 2 });

        // Build the table row with the new columns
        tbody.innerHTML += `
            <tr>
                <td>${student.id}</td>
                <td>${student.firstName} ${student.lastName}</td>
                <td>J$${formattedTuition}</td>
                <td>J$${formattedPaid}</td>
                <td>J$${formattedBalance}</td>
                <td><span class="badge ${badgeClass}">${status}</span></td>
                <td><button class="btn-delete" onclick="deleteFinance(${index})">Delete</button></td>
            </tr>
        `;
    });
}

// Function to delete a financial record by index
function deleteFinance(index) {
    if (confirm("Are you sure you want to delete this financial record? This will clear all payments for this student.")) {
        const students = JSON.parse(localStorage.getItem('students')) || [];
        const studentIdToDelete = students[index].id;

        // Removes all transactions for this student from the Advanced Ledger
        let ledgerData = JSON.parse(localStorage.getItem('alphaSchoolLedger'));
        if (ledgerData) {
            ledgerData.transactions = ledgerData.transactions.filter(function(t) { 
                return t.studentId !== studentIdToDelete; 
            });
            localStorage.setItem('alphaSchoolLedger', JSON.stringify(ledgerData));
        }

        // Removes from the simple Admin finances array if it exists
        let finances = JSON.parse(localStorage.getItem('finances')) || [];
        finances = finances.filter(function(f) { 
            return f.studentId !== studentIdToDelete; 
        });
        localStorage.setItem('finances', JSON.stringify(finances));

        renderFinancialLedger(); 
    }
}

// Utility function to update student dropdowns in academic and financial sections
function updateDropdowns() {
    const students = JSON.parse(localStorage.getItem('students')) || [];
    const gradeSelect = document.getElementById('grade-student');
    const finSelect = document.getElementById('fin-student');
    
    const currentGradeVal = gradeSelect.value;
    const currentFinVal = finSelect.value;

    // Builds the HTML for the dropdown options using the students list
    let optionsHtml = '<option value="">-- Choose Student --</option>';
    students.forEach(function (studentRecord) {
        optionsHtml += `<option value="${studentRecord.id}">${studentRecord.firstName} ${studentRecord.lastName} (${studentRecord.id})</option>`;
    });

    gradeSelect.innerHTML = optionsHtml;
    finSelect.innerHTML = optionsHtml;

    gradeSelect.value = currentGradeVal;
    finSelect.value = currentFinVal;
}

// Function allowing users to log out of the system
function logout() {
    if (confirm("Are you sure you want to log out?")) {
        // Clear the active session so no one is logged in anymore
        sessionStorage.removeItem('currentUser');
        
        // Redirects to the admin login page
        window.location.href = "Index_AlphaPrimary_26SouthCampRoad_Kingston.html";
    }
}

// Start-up functions that run when the page loads
window.onload = function () {
    initDatabase();
    renderRegistry();
    updateDropdowns();
};