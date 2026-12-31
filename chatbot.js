// ===================================
// ELEMENTS
// ===================================

const chatBody = document.getElementById("chatBody");
const registerBtn = document.getElementById("registerBtn");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");

// ===================================
// N8N WEBHOOK
// ===================================

// Keep your existing webhook URL
const webhookURL =
    "https://sajo123.app.n8n.cloud/webhook/6b4f468b-6cba-4548-818b-54ca87c87030";

// ===================================
// STUDENT DETAILS
// ===================================

let student = {
    name: "",
    email: "",
    mobile: "",
    qualification: "",
    course: ""
};

let currentStep = 0;
let editingField = null;
let registrationStarted = false;
let submitting = false;

// ===================================
// QUALIFICATION OPTIONS
// ===================================

const qualifications = [
    "B.Tech / B.E",
    "B.Sc",
    "BCA",
    "B.Com",
    "BA",
    "MCA",
    "M.Sc",
    "M.Tech",
    "MBA",
    "Other"
];

// ===================================
// COURSE OPTIONS
// ===================================

const courses = [
    "Java Full Stack Development",
    "Python Full Stack Development",
    "MERN Stack Development",
    "Frontend Development",
    "Backend Development",
    "Data Science",
    "Machine Learning",
    "Generative AI",
    "Data Analytics",
    "AWS & Cloud Computing",
    "DevOps",
    "Software Testing",
    "Automation Testing",
    "Cybersecurity",
    "UI/UX Design"
];

// ===================================
// QUESTIONS
// ===================================

const questions = [
    "Please enter your full name.",
    "Please enter your email address.",
    "Please enter your mobile number.",
    "What is your highest qualification?",
    "Which IT course are you interested in?"
];

// ===================================
// FIELD NAMES
// ===================================

const fieldNames = {
    name: "Name",
    email: "Email",
    mobile: "Mobile",
    qualification: "Qualification",
    course: "Course"
};

// ===================================
// START REGISTRATION
// ===================================

registerBtn.addEventListener("click", function () {

    registrationStarted = true;

    addMessage("I want to register.", "user-message");

    addMessage(
        "Wonderful! Let's collect your details and start your journey with 10000 Coders.",
        "bot-message"
    );

    document.getElementById("registrationSection").remove();

    askQuestion();

});

// ===================================
// ASK QUESTIONS
// ===================================

function askQuestion() {

    addMessage(questions[currentStep], "bot-message");

    if (currentStep === 3) {
        showOptions(qualifications, "qualification");
    }

    else if (currentStep === 4) {
        showOptions(courses, "course");
    }

}

// ===================================
// SHOW SUGGESTION BUTTONS
// ===================================

function showOptions(options, type) {

    const container = document.createElement("div");

    container.className = "options-container";

    options.forEach(function (option) {

        const button = document.createElement("button");

        button.className = "option-btn";
        button.textContent = option;
        button.type = "button";

        button.addEventListener("click", function () {

            container.remove();

            addMessage(option, "user-message");

            student[type] = option;

            currentStep++;

            if (currentStep < questions.length) {
                askQuestion();
            } else {
                showRegistrationSummary();
            }

        });

        container.appendChild(button);

    });

    chatBody.appendChild(container);

    scrollChat();

}

// ===================================
// SEND TEXT MESSAGE
// ===================================

function sendMessage() {

    const message = userInput.value.trim();

    if (!message || submitting) {
        return;
    }

    // Editing an existing field
    if (editingField) {

        if (!validateField(editingField, message)) {
            return;
        }

        addMessage(message, "user-message");

        student[editingField] = message;

        editingField = null;

        userInput.value = "";

        showRegistrationSummary();

        return;
    }

    // Qualification and course must be selected
    // from suggestion buttons
    if (currentStep === 3 || currentStep === 4) {

        addMessage(
            "Please select one of the suggestions above.",
            "bot-message"
        );

        return;
    }

    if (!registrationStarted) {
        return;
    }

    const fields = ["name", "email", "mobile"];

    const field = fields[currentStep];

    if (!validateField(field, message)) {
        return;
    }

    addMessage(message, "user-message");

    student[field] = message;

    userInput.value = "";

    currentStep++;

    if (currentStep < questions.length) {
        askQuestion();
    }

}

// ===================================
// FIELD VALIDATION
// ===================================

function validateField(field, value) {

    if (field === "name" && value.length < 4) {

        addMessage(
            "Please enter a valid name.",
            "bot-message"
        );

        return false;
    }

    if (field === "email") {

        const emailPattern = /^[^\s@]+@gmail\.com$/;

        if (!emailPattern.test(value)) {

            addMessage(
                "Please enter a valid email address.",
                "bot-message"
            );

            return false;
        }
    }

    if (field === "mobile") {

        if (!/^\d{10}$/.test(value)) {

            addMessage(
                "Please enter a valid 10-digit mobile number.",
                "bot-message"
            );

            return false;
        }
    }

    return true;

}

// ===================================
// DISPLAY REGISTRATION SUMMARY
// ===================================

function showRegistrationSummary() {

    removeExistingSummary();

    addMessage(
        "Great! Please review your registration details before confirming.",
        "bot-message"
    );

    const summary = document.createElement("div");

    summary.className = "bot-message summary-message";

    summary.innerHTML = `
        <strong>Registration Summary</strong>
        <br><br>
        <strong>Name:</strong> ${escapeHTML(student.name)}
        <br>
        <strong>Email:</strong> ${escapeHTML(student.email)}
        <br>
        <strong>Mobile:</strong> ${escapeHTML(student.mobile)}
        <br>
        <strong>Qualification:</strong> ${escapeHTML(student.qualification)}
        <br>
        <strong>Course:</strong> ${escapeHTML(student.course)}
    `;

    chatBody.appendChild(summary);

    const actions = document.createElement("div");

    actions.className = "summary-actions";

    const editButton = document.createElement("button");

    editButton.className = "edit-btn";
    editButton.textContent = "✏ Edit Details";
    editButton.type = "button";

    editButton.addEventListener("click", showEditOptions);

    const confirmButton = document.createElement("button");

    confirmButton.className = "confirm-btn";
    confirmButton.textContent = "✓ Confirm Registration";
    confirmButton.type = "button";

    confirmButton.addEventListener("click", confirmRegistration);

    actions.appendChild(editButton);
    actions.appendChild(confirmButton);

    chatBody.appendChild(actions);

    userInput.disabled = true;
    sendBtn.disabled = true;

    scrollChat();

}

// ===================================
// REMOVE OLD SUMMARY
// ===================================

function removeExistingSummary() {

    const oldSummary = chatBody.querySelector(".summary-message");
    const oldActions = chatBody.querySelector(".summary-actions");

    if (oldSummary) {
        oldSummary.remove();
    }

    if (oldActions) {
        oldActions.remove();
    }

}

// ===================================
// SHOW EDIT OPTIONS
// ===================================

function showEditOptions() {

    const container = document.createElement("div");

    container.className = "options-container";

    addMessage(
        "Which detail would you like to edit?",
        "bot-message"
    );

    Object.keys(fieldNames).forEach(function (field) {

        const button = document.createElement("button");

        button.className = "option-btn";
        button.textContent = fieldNames[field];

        button.addEventListener("click", function () {

            container.remove();

            editingField = field;

            addMessage(
                "Edit " + fieldNames[field],
                "user-message"
            );

            addMessage(
                "Please enter your updated " +
                fieldNames[field].toLowerCase() + ".",
                "bot-message"
            );

            userInput.disabled = false;
            sendBtn.disabled = false;

            userInput.value = student[field];
            userInput.focus();

        });

        container.appendChild(button);

    });

    chatBody.appendChild(container);

    scrollChat();

}

// ===================================
// CONFIRM REGISTRATION
// ===================================

function confirmRegistration() {

    if (submitting) {
        return;
    }

    addMessage(
        "I confirm my registration details.",
        "user-message"
    );

    userInput.disabled = true;
    sendBtn.disabled = true;

    sendStudentData();

}

// ===================================
// SEND DATA TO N8N
// ===================================

async function sendStudentData() {

    submitting = true;

    addMessage(
        "Your registration is being processed. Please wait...",
        "bot-message"
    );

    try {

        const response = await fetch(webhookURL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(student)

        });

        const data = await response.json();

        console.log("Backend Response:", data);

        if (response.ok && data.success) {

            addMessage(
                "🎉 Congratulations! Your registration was successful. Your details have been saved.",
                "bot-message"
            );

        } else {

            const errors = Array.isArray(data.errors)
                ? data.errors.join(", ")
                : data.message || "Registration failed.";

            addMessage(
                "Registration failed: " + errors,
                "bot-message"
            );

            userInput.disabled = false;
            sendBtn.disabled = false;

        }

    } catch (error) {

        console.error("Backend Error:", error);

        addMessage(
            "Unable to connect to the backend. Please check your connection and try again.",
            "bot-message"
        );

        userInput.disabled = false;
        sendBtn.disabled = false;

    }

    submitting = false;

}

// ===================================
// ESCAPE HTML
// ===================================

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, function (character) {

        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];

    });

}

// ===================================
// ADD CHAT MESSAGE
// ===================================

function addMessage(message, className) {

    const div = document.createElement("div");

    div.className = className;
    div.textContent = message;

    chatBody.appendChild(div);

    scrollChat();

}

// ===================================
// SCROLL CHAT
// ===================================

function scrollChat() {

    chatBody.scrollTop = chatBody.scrollHeight;

}

// ===================================
// SEND BUTTON
// ===================================

sendBtn.addEventListener("click", sendMessage);

// ===================================
// ENTER KEY
// ===================================

userInput.addEventListener("keydown", function (event) {

    if (event.key === "Enter") {
        sendMessage();
    }

});