/* CIT2011-GROUP PROJECT
TEAM 2 - Alpha Primary School, 26 South Camp Road, Kingston
Team Members
Ludlow Thompson,IDNo.1906830, Tutorial Time:Mon@6pmto8pm
Nagdea Hyde,IDNo.2302824, Tutorial Time:Mon@6pmto8pm
Kristoff Williams,IDNo.2205755, Tutorial Time:Mon@6pmto8pm
Joseph Rochester,IDNo.2206465, Tutorial Time:Mon@6pmto8pm
*/

// Shared login and session helpers (Authentication & State)
const USERS_KEY = "alphaSchoolUsers";
const SESSION_KEY = "alphaSchoolSession";
const PAGE_SUFFIX = "_AlphaPrimary_26SouthCampRoad_Kingston.html";

// Sample accounts, saved to localStorage the first time any page loads
const defaultUsers = [
    { username: "C.RoseLAt1APS", email: "C.Rose@AlphaPrimary.edu.jm", password: "iamLAt1@APS", role: "teacher", name: "Carla Rose" },
    { username: "Admin3@APS", email: "J.Doe@adminAlphaPrimary.edu.jm", password: "Th3Adm!n3*456", role: "admin", name: "J. Doe" }
];

function getUsers() {
    try {
        const stored = JSON.parse(localStorage.getItem(USERS_KEY));
        if (Array.isArray(stored) && stored.length > 0) {
            return stored;
        }
    } catch (error) {
        console.warn("Saved users could not be read. Using defaults.");
    }
    try {
        localStorage.setItem(USERS_KEY, JSON.stringify(defaultUsers));
    } catch (error) {
        console.warn("Users could not be saved.");
    }
    return defaultUsers;
}

function getSession() {
    try {
        return JSON.parse(sessionStorage.getItem(SESSION_KEY));
    } catch (error) {
        return null;
    }
}

// Send the visitor to the login page for a role if they are not signed in as an allowed role
function requireRole(allowedRoles) {
    const session = getSession();
    if (!session || !allowedRoles.includes(session.role)) {
        const loginPage = allowedRoles[0] === "admin" ? "ADMIN" : "TEACHER";
        window.location.replace(loginPage + PAGE_SUFFIX);
        return null;
    }
    return session;
}

function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    window.location.href = "Index" + PAGE_SUFFIX;
}

// Wire up a login form for one role
function setupLogin(role, emailEnding, homePage) {
    const form = document.getElementById("loginform");
    const errorBox = document.getElementById("loginError");

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const username = document.getElementById("Username").value.trim();
        const email = document.getElementById("Email").value.trim().toLowerCase();
        const password = document.getElementById("Password").value;

        if (!email.endsWith(emailEnding.toLowerCase())) {
            errorBox.textContent = "Please use your " + role + " email (ending " + emailEnding + ").";
            return;
        }

        const user = getUsers().find(function (item) {
            return item.role === role &&
                   item.username === username &&
                   item.email.toLowerCase() === email &&
                   item.password === password;
        });

        if (!user) {
            errorBox.textContent = "Username, email or password is incorrect.";
            return;
        }

        sessionStorage.setItem(SESSION_KEY, JSON.stringify({ username: user.username, role: user.role, name: user.name }));
        window.location.href = homePage;
    });
}
