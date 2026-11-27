/* CIT2011-GROUP PROJECT
TEAM 2 - Alpha Primary School, 26 South Camp Road, Kingston
Team Members
Ludlow Thompson,IDNo.1906830, Tutorial Time:Mon@6pmto8pm
Nagdea Hyde,IDNo.2302824, Tutorial Time:Mon@6pmto8pm
Kristoff Williams,IDNo.2205755, Tutorial Time:Mon@6pmto8pm
Joseph Rochester,IDNo.2206465, Tutorial Time:Mon@6pmto8pm
*/

// Contact form: HTML5 rules (pattern, minlength) run first, then the message is saved
const contactForm = document.getElementById("contactForm");
const contactStatus = document.getElementById("contactStatus");

contactForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const message = {
        name: document.getElementById("Name").value.trim(),
        email: document.getElementById("Email").value.trim(),
        phone: document.getElementById("Phone").value.trim(),
        text: document.getElementById("Message").value.trim(),
        sent: new Date().toISOString()
    };

    try {
        const saved = JSON.parse(localStorage.getItem("alphaSchoolMessages")) || [];
        saved.push(message);
        localStorage.setItem("alphaSchoolMessages", JSON.stringify(saved));
    } catch (error) {
        console.warn("Message could not be saved.");
    }

    contactStatus.textContent = "Thank you, " + message.name + ". Your message has been sent.";
    contactForm.reset();
});
