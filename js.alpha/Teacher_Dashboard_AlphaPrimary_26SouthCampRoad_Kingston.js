/* CIT2011-GROUP PROJECT
TEAM 2 - Alpha Primary School, 26 South Camp Road, Kingston
Team Members
Ludlow Thompson,IDNo.1906830, Tutorial Time:Mon@6pmto8pm
Nagdea Hyde,IDNo.2302824, Tutorial Time:Mon@6pmto8pm
Kristoff Williams,IDNo.2205755, Tutorial Time:Mon@6pmto8pm
Joseph Rochester,IDNo.2206465, Tutorial Time:Mon@6pmto8pm
*/
// Module: Teacher Dashboard (Student 4: Instructor Workflow Specialist)

// Subjects available for each class
const classSubjects = {
    "Grade 4": ["Mathematics", "Language Arts", "Social Studies", "Science", "Communication Studies", "Physical Education"],
    "Grade 5": ["Mathematics", "Language Arts", "Social Studies", "Science", "Communication Studies", "Physical Education"],
    "Grade 6": ["Mathematics", "Language Arts", "Social Studies", "Science", "Communication Studies", "Physical Education"]
};

// Sample student records
const students = {
    "Grade 4": [
        { id: "APS-431", name: "Daniel MCarthy" },
        { id: "APS-432", name: "Sarah Williams" },
        { id: "APS-434", name: "Joshua Campbell" }
    ],
    "Grade 5": [
        { id: "APS-535", name: "Alicia Johnson" },
        { id: "APS-536", name: "Nathan Clarke" },
        { id: "APS-537", name: "Mia Thompson" }
    ],
    "Grade 6": [
        { id: "APS-638", name: "Ethan Smith" },
        { id: "APS-639", name: "Chloe Brown" },
        { id: "APS-640", name: "Noah Williams" }
    ]
};

// Only teachers may use this page
const session = requireRole(["teacher"]);

// Get HTML elements
const classSelect = document.getElementById("classSelect");
const subjectSelect = document.getElementById("subjectSelect");
const loadStudentsBtn = document.getElementById("loadStudentsBtn");
const gradeEntryArea = document.getElementById("gradeEntryArea");
const saveGradesBtn = document.getElementById("saveGradesBtn");
const studentSelect = document.getElementById("studentSelect");
const totalStudents = document.getElementById("totalStudents");
const generateReportBtn = document.getElementById("generateReportBtn");
const reportCardArea = document.getElementById("reportCardArea");
const totalClasses = document.getElementById("totalClasses");
const totalSubjects = document.getElementById("totalSubjects");
// Store selected class and subject
let currentStudents = [];

// Load previously saved grades
let savedGrades = JSON.parse(localStorage.getItem("alphaSchoolGrades")) || [];

// Update subject dropdown when class changes
classSelect.addEventListener("change", function () {
    const selectedClass = classSelect.value;

    subjectSelect.innerHTML = '<option value="">Choose a subject</option>';
    subjectSelect.disabled = true;
    loadStudentsBtn.disabled = true;
    saveGradesBtn.disabled = true;

    gradeEntryArea.innerHTML = "<p>Select a class and subject to display student grades.</p>";

    studentSelect.innerHTML = '<option value="">Choose a student</option>';
    studentSelect.disabled = true;

    if (selectedClass !== "") {
        classSubjects[selectedClass].forEach(function (subject) {
            const option = document.createElement("option");
            option.value = subject;
            option.textContent = subject;
            subjectSelect.appendChild(option);
        });

        subjectSelect.disabled = false;
    }
});

// Enable loading when a subject is selected
subjectSelect.addEventListener("change", function () {
    loadStudentsBtn.disabled = subjectSelect.value === "";
    saveGradesBtn.disabled = true;

    gradeEntryArea.innerHTML = "<p>Click Load Students to display the grade entry table.</p>";
});

// Load students and display grade entry table
loadStudentsBtn.addEventListener("click", function () {
    const selectedClass = classSelect.value;
    const selectedSubject = subjectSelect.value;

    currentStudents = students[selectedClass];

    let tableHTML = `
        <h3>${selectedClass} - ${selectedSubject}</h3>
        <table>
            <thead>
                <tr>
                    <th>Student ID</th>
                    <th>Student Name</th>
                    <th>Test 1</th>
                    <th>Test 2</th>
                    <th>Test 3</th>
                    <th>Average</th>
                </tr>
            </thead>
            <tbody>
    `;

    currentStudents.forEach(function (student) {
        const existingGrade = savedGrades.find(function (grade) {
            return grade.studentId === student.id &&
                   grade.subject === selectedSubject;
        });

        tableHTML += `
            <tr>
                <td>${student.id}</td>
                <td>${student.name}</td>
                <td><input type="number" min="0" max="100" class="grade-input" data-id="${student.id}" data-assessment="1" value="${existingGrade ? existingGrade.assessment1 : ""}"></td>
                <td><input type="number" min="0" max="100" class="grade-input" data-id="${student.id}" data-assessment="2" value="${existingGrade ? existingGrade.assessment2 : ""}"></td>
                <td><input type="number" min="0" max="100" class="grade-input" data-id="${student.id}" data-assessment="3" value="${existingGrade ? existingGrade.assessment3 : ""}"></td>
                <td id="average-${student.id}">${existingGrade ? existingGrade.average.toFixed(2) : "-"}</td>
            </tr>
        `;
    });

    tableHTML += `
            </tbody>
        </table>
    `;

    gradeEntryArea.innerHTML = tableHTML;

    // Populate individual student dropdown
    studentSelect.innerHTML = '<option value="">Choose a student</option>';

    currentStudents.forEach(function (student) {
        const option = document.createElement("option");
        option.value = student.id;
        option.textContent = student.name;
        studentSelect.appendChild(option);
    });

    studentSelect.disabled = false;
    saveGradesBtn.disabled = false;
    generateReportBtn.disabled = true;
});

// Enable the report button once a student is chosen
studentSelect.addEventListener("change", function () {
    generateReportBtn.disabled = studentSelect.value === "";
});

// Calculate average when marks are entered
gradeEntryArea.addEventListener("input", function (event) {
    if (!event.target.classList.contains("grade-input")) {
        return;
    }

    const studentId = event.target.dataset.id;
    const inputs = document.querySelectorAll(`.grade-input[data-id="${studentId}"]`);
    const values = Array.from(inputs).map(input => input.value);

    const averageCell = document.getElementById("average-" + studentId);

    if (values.every(value => value !== "")) {
        const marks = values.map(Number);

        if (marks.every(mark => Number.isFinite(mark) && mark >= 0 && mark <= 100)) {
            const average = marks.reduce((sum, mark) => sum + mark, 0) / marks.length;
            averageCell.textContent = average.toFixed(2);
        } else {
            averageCell.textContent = "-";
        }
    } else {
        averageCell.textContent = "-";
    }
});

// Save student grades
saveGradesBtn.addEventListener("click", function () {
    const selectedClass = classSelect.value;
    const selectedSubject = subjectSelect.value;

    const gradeInputs = document.querySelectorAll(".grade-input");

    for (const input of gradeInputs) {
        const mark = Number(input.value);
        if (input.value === "" || !Number.isFinite(mark) || mark < 0 || mark > 100) {
            alert("Please enter a mark between 0 and 100 for every assessment.");
            input.focus();
            return;
        }
    }

    currentStudents.forEach(function (student) {
        const inputs = document.querySelectorAll(
            `.grade-input[data-id="${student.id}"]`
        );

        const marks = Array.from(inputs).map(input => Number(input.value));

        const average = marks.reduce((sum, mark) => sum + mark, 0) / marks.length;

        const gradeRecord = {
            studentId: student.id,
            studentName: student.name,
            studentClass: selectedClass,
            subject: selectedSubject,
            assessment1: marks[0],
            assessment2: marks[1],
            assessment3: marks[2],
            average: average
        };

        savedGrades = savedGrades.filter(function (grade) {
            return !(grade.studentId === student.id &&
                     grade.subject === selectedSubject);
        });

        savedGrades.push(gradeRecord);
    });

    localStorage.setItem("alphaSchoolGrades", JSON.stringify(savedGrades));

    alert("Student grades saved successfully!");
});

// Generate student report card
generateReportBtn.addEventListener("click", function () {
    const studentId = studentSelect.value;

    const student = Object.values(students)
        .flat()
        .find(function (item) {
            return item.id === studentId;
        });

    if (!student) {
        alert("Please select a student.");
        return;
    }

    const studentGrades = savedGrades.filter(function (grade) {
        return grade.studentId === studentId;
    });

    if (studentGrades.length === 0) {
        reportCardArea.innerHTML = "<p>No saved grades found for this student.</p>";
        return;
    }

    let total = 0;
    let count = 0;

    let reportHTML = `
        <h2>Alpha Primary School</h2>
        <h3>Student Report Card</h3>
        <p><strong>Student Name:</strong> ${student.name}</p>
        <p><strong>Student ID:</strong> ${student.id}</p>
        <p><strong>Class:</strong> ${studentGrades[0].studentClass}</p>
        <table>
            <thead>
                <tr>
                    <th>Subject</th>
                    <th>Test 1</th>
                    <th>Test 2</th>
                    <th>Test 3</th>
                    <th>Average</th>
                </tr>
            </thead>
            <tbody>
    `;

    classSubjects[studentGrades[0].studentClass].forEach(function (subject) {
        const grade = studentGrades.find(function (item) {
            return item.subject === subject;
        });

        if (grade) {
            reportHTML += `
                <tr>
                    <td>${subject}</td>
                    <td>${grade.assessment1}</td>
                    <td>${grade.assessment2}</td>
                    <td>${grade.assessment3}</td>
                    <td>${grade.average.toFixed(2)}%</td>
                </tr>
            `;

            total += grade.average;
            count++;
        } else {
            reportHTML += `
                <tr>
                    <td>${subject}</td>
                    <td>-</td>
                    <td>-</td>
                    <td>-</td>
                    <td>Not entered</td>
                </tr>
            `;
        }
    });

    const overallAverage = count > 0 ? total / count : 0;

    reportHTML += `
            </tbody>
        </table>
        <h3>Overall Average: ${overallAverage.toFixed(2)}%</h3>
        <p>Subjects with saved grades: ${count} of ${classSubjects[studentGrades[0].studentClass].length}</p>
        <button onclick="window.print()">Print Report</button>
    `;

    reportCardArea.innerHTML = reportHTML;
});

// Start-up: summary cards, signed-in teacher name and log out link
totalStudents.textContent = Object.values(students).flat().length;
totalClasses.textContent = Object.keys(classSubjects).length;
totalSubjects.textContent = classSubjects["Grade 4"].length;

if (session) {
    document.getElementById("teacherName").textContent = session.name;
    document.getElementById("teacherInitial").textContent = session.name.charAt(0).toUpperCase();
}

document.getElementById("logoutLink").addEventListener("click", function (event) {
    event.preventDefault();
    logout();
});
