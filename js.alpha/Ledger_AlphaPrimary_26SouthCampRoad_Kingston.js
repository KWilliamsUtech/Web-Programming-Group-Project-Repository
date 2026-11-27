/* CIT2011-GROUP PROJECT
TEAM 2 - Alpha Primary School, 26 South Camp Road, Kingston
Module: Financial Ledger (Student 5: Financial Accounting & Reporting Engineer)
Team Members
Ludlow Thompson,IDNo.1906830, Tutorial Time:Mon@6pmto8pm
Nagdea Hyde,IDNo.2302824, Tutorial Time:Mon@6pmto8pm
Kristoff Williams,IDNo.2205755, Tutorial Time:Mon@6pmto8pm
Joseph Rochester,IDNo.2206465, Tutorial Time:Mon@6pmto8pm
*/

// Only administrators may use the ledger
requireRole(["admin"]);

const STORAGE_KEY = "alphaSchoolLedger";

// Default accounts and payments, used the first time the page loads
const defaultData = {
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

// Get HTML elements
const searchInput = document.getElementById("searchInput");
const classFilter = document.getElementById("classFilter");
const statusFilter = document.getElementById("statusFilter");
const sortSelect = document.getElementById("sortSelect");
const ledgerBody = document.getElementById("ledgerBody");
const resultCount = document.getElementById("resultCount");
const totalBilled = document.getElementById("totalBilled");
const totalCollected = document.getElementById("totalCollected");
const totalBalance = document.getElementById("totalBalance");
const payStudent = document.getElementById("payStudent");
const payAmount = document.getElementById("payAmount");
const payMethod = document.getElementById("payMethod");
const payDate = document.getElementById("payDate");
const savePaymentBtn = document.getElementById("savePaymentBtn");
const paymentMessage = document.getElementById("paymentMessage");
const statementStudent = document.getElementById("statementStudent");
const statementArea = document.getElementById("statementArea");
const printStatementBtn = document.getElementById("printStatementBtn");
const printLedgerBtn = document.getElementById("printLedgerBtn");

// Load saved data, falling back to the defaults if storage is empty or unreadable
let ledgerData = loadData();

function loadData() {
    try {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
        if (stored && Array.isArray(stored.accounts) && Array.isArray(stored.transactions)) {
            return stored;
        }
    } catch (error) {
        console.warn("Saved ledger could not be read. Using defaults.");
    }
    return JSON.parse(JSON.stringify(defaultData));
}

function saveData() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(ledgerData));
    } catch (error) {
        console.warn("Ledger could not be saved.");
    }
}

// Today's date as YYYY-MM-DD in local time
function getToday() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return now.getFullYear() + "-" + month + "-" + day;
}

function formatMoney(amount) {
    return "J$" + amount.toLocaleString("en-JM", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// Total paid for one student
function getPaid(studentId) {
    return ledgerData.transactions
        .filter(function (item) { return item.studentId === studentId; })
        .reduce(function (sum, item) { return sum + item.amount; }, 0);
}

function getBalance(account) {
    return account.tuition - getPaid(account.id);
}

// Paid = nothing owing. Outstanding = owing and past the due date. Pending = owing but not yet due.
function getStatus(account) {
    if (getBalance(account) <= 0) {
        return "Paid";
    }
    return account.dueDate < getToday() ? "Outstanding" : "Pending";
}

function badgeHTML(status) {
    return '<span class="badge badge-' + status.toLowerCase() + '">' + status + "</span>";
}

// Apply search, filters and sorting
function getVisibleAccounts() {
    const term = searchInput.value.trim().toLowerCase();

    const results = ledgerData.accounts.filter(function (account) {
        const matchesTerm = account.name.toLowerCase().includes(term) ||
                            account.id.toLowerCase().includes(term);
        const matchesClass = classFilter.value === "" || account.studentClass === classFilter.value;
        const matchesStatus = statusFilter.value === "" || getStatus(account) === statusFilter.value;
        return matchesTerm && matchesClass && matchesStatus;
    });

    results.sort(function (a, b) {
        if (sortSelect.value === "balance") {
            return getBalance(b) - getBalance(a);
        }
        if (sortSelect.value === "id") {
            return a.id.localeCompare(b.id);
        }
        return a.name.localeCompare(b.name);
    });

    return results;
}

// Draw the ledger table
function renderLedger() {
    const accounts = getVisibleAccounts();

    if (accounts.length === 0) {
        ledgerBody.innerHTML = '<tr class="empty-row"><td colspan="8">No students match your search. Clear a filter to see more.</td></tr>';
    } else {
        ledgerBody.innerHTML = accounts.map(function (account) {
            return "<tr>" +
                "<td>" + account.id + "</td>" +
                "<td>" + account.name + "</td>" +
                "<td>" + account.studentClass + "</td>" +
                '<td class="amount">' + formatMoney(account.tuition) + "</td>" +
                '<td class="amount">' + formatMoney(getPaid(account.id)) + "</td>" +
                '<td class="amount">' + formatMoney(Math.max(getBalance(account), 0)) + "</td>" +
                "<td>" + account.dueDate + "</td>" +
                "<td>" + badgeHTML(getStatus(account)) + "</td>" +
                "</tr>";
        }).join("");
    }

    resultCount.textContent = "Showing " + accounts.length + " of " + ledgerData.accounts.length + " students.";
}

// Draw the summary cards (always totals for all students)
function renderSummary() {
    const billed = ledgerData.accounts.reduce(function (sum, a) { return sum + a.tuition; }, 0);
    const collected = ledgerData.accounts.reduce(function (sum, a) { return sum + getPaid(a.id); }, 0);

    totalBilled.textContent = formatMoney(billed);
    totalCollected.textContent = formatMoney(collected);
    totalBalance.textContent = formatMoney(Math.max(billed - collected, 0));
}

// Fill both student dropdowns
function fillStudentDropdowns() {
    const options = ledgerData.accounts.map(function (account) {
        return '<option value="' + account.id + '">' + account.name + " (" + account.id + ")</option>";
    }).join("");

    payStudent.innerHTML = '<option value="">Choose a student</option>' + options;
    statementStudent.innerHTML = '<option value="">Choose a student</option>' + options;
}

// Draw one student's statement
function renderStatement() {
    const account = ledgerData.accounts.find(function (item) {
        return item.id === statementStudent.value;
    });

    if (!account) {
        statementArea.innerHTML = "<p>Choose a student to see their statement.</p>";
        printStatementBtn.disabled = true;
        return;
    }

    const payments = ledgerData.transactions
        .filter(function (item) { return item.studentId === account.id; })
        .sort(function (a, b) { return a.date.localeCompare(b.date); });

    let rows = payments.map(function (item) {
        return "<tr><td>" + item.date + "</td><td>" + item.method +
               '</td><td class="amount">' + formatMoney(item.amount) + "</td></tr>";
    }).join("");

    if (rows === "") {
        rows = '<tr class="empty-row"><td colspan="3">No payments recorded yet.</td></tr>';
    }

    statementArea.innerHTML =
        "<h3>Alpha Primary School - Account Statement</h3>" +
        "<p><strong>Student:</strong> " + account.name + " (" + account.id + ")</p>" +
        "<p><strong>Class:</strong> " + account.studentClass + "</p>" +
        "<p><strong>Printed:</strong> " + getToday() + "</p>" +
        "<table><thead><tr><th>Date</th><th>Method</th><th>Amount</th></tr></thead><tbody>" + rows + "</tbody></table>" +
        "<p><strong>Tuition:</strong> " + formatMoney(account.tuition) + "</p>" +
        "<p><strong>Total paid:</strong> " + formatMoney(getPaid(account.id)) + "</p>" +
        '<p class="statement-total">Balance: ' + formatMoney(Math.max(getBalance(account), 0)) + " " +
        badgeHTML(getStatus(account)) + "</p>";

    printStatementBtn.disabled = false;
}

function refreshAll() {
    renderSummary();
    renderLedger();
    renderStatement();
}

function showMessage(text, type) {
    paymentMessage.textContent = text;
    paymentMessage.className = "form-message " + type;
}

// Validate and save a payment
savePaymentBtn.addEventListener("click", function () {
    const account = ledgerData.accounts.find(function (item) {
        return item.id === payStudent.value;
    });
    const amount = Number(payAmount.value);

    if (!account) {
        showMessage("Choose a student before saving.", "error");
        payStudent.focus();
        return;
    }
    if (payAmount.value === "" || !Number.isFinite(amount) || amount <= 0) {
        showMessage("Enter an amount greater than 0.", "error");
        payAmount.focus();
        return;
    }
    if (amount > getBalance(account)) {
        showMessage("That is more than the balance owing (" + formatMoney(Math.max(getBalance(account), 0)) + ").", "error");
        payAmount.focus();
        return;
    }
    if (payMethod.value === "") {
        showMessage("Choose a payment method.", "error");
        payMethod.focus();
        return;
    }
    if (payDate.value === "" || payDate.value > getToday()) {
        showMessage("Enter a payment date that is today or earlier.", "error");
        payDate.focus();
        return;
    }

    const nextId = ledgerData.transactions.reduce(function (max, item) {
        return Math.max(max, item.id);
    }, 0) + 1;

    ledgerData.transactions.push({
        id: nextId,
        studentId: account.id,
        amount: amount,
        method: payMethod.value,
        date: payDate.value
    });

    saveData();
    refreshAll();

    showMessage("Payment of " + formatMoney(amount) + " saved for " + account.name + ".", "success");
    payAmount.value = "";
    payMethod.value = "";
});

// Print only one section: mark it, print, then clear the marks
function printSection(sectionId) {
    const section = document.getElementById(sectionId);
    document.body.classList.add("print-only");
    section.classList.add("printing");
    window.print();
    section.classList.remove("printing");
    document.body.classList.remove("print-only");
}

printLedgerBtn.addEventListener("click", function () { printSection("search"); });
printStatementBtn.addEventListener("click", function () { printSection("statement"); });

// Re-draw as the user types or changes a filter
[searchInput, classFilter, statusFilter, sortSelect].forEach(function (control) {
    control.addEventListener("input", renderLedger);
});
statementStudent.addEventListener("change", renderStatement);

// Start-up
payDate.value = getToday();
payDate.max = getToday();
fillStudentDropdowns();
refreshAll();

// Log out link in the navigation bar
document.getElementById("logoutLink").addEventListener("click", function (event) {
    event.preventDefault();
    logout();
});
