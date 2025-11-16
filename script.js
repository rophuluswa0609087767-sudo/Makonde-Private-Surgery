// JavaScript functionality for Makonde Private Surgery

document.addEventListener("DOMContentLoaded", function () {
    setupAccordions();
    setupForms();
    initMap();
    loadSubmissions();
});

// ----- Accordion -----
function setupAccordions() {
    const headers = document.querySelectorAll(".accordion-header");
    headers.forEach(header => {
        header.addEventListener("click", () => {
            const item = header.parentElement;
            const body = item.querySelector(".accordion-body");
            const open = item.classList.contains("open");

            document.querySelectorAll(".accordion-item.open").forEach(i => {
                if (i !== item) {
                    i.classList.remove("open");
                    i.querySelector(".accordion-body").style.maxHeight = null;
                }
            });

            if (!open) {
                item.classList.add("open");
                body.style.maxHeight = body.scrollHeight + "px";
            } else {
                item.classList.remove("open");
                body.style.maxHeight = null;
            }
        });
    });
}

// ----- Form Handling -----
function setupForms() {
    const enquiryForm = document.getElementById("enquiryForm");
    const contactForm = document.getElementById("contactForm");

    if (enquiryForm) attachFormHandler(enquiryForm, "enquiryResult", "enquiry");
    if (contactForm) attachFormHandler(contactForm, "contactResult", "contact");
}

function attachFormHandler(form, resultId, formType) {
    const resultBox = document.getElementById(resultId);

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        resultBox.innerHTML = "";
        resultBox.className = "message";

        const errors = validateForm(form);
        if (errors.length > 0) {
            displayErrors(resultBox, errors);
            return;
        }

        const formData = new FormData(form);
        const plainData = {};
        formData.forEach((value, key) => (plainData[key] = value.trim()));

        fetch("https://jsonplaceholder.typicode.com/posts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(plainData)
        })
            .then(res => {
                if (!res.ok) throw new Error();
                saveSubmission(formType, plainData);
                resultBox.className = "message success";
                resultBox.textContent = "Form submitted successfully!";
                form.reset();
            })
            .catch(() => {
                resultBox.className = "message error";
                resultBox.textContent = "Error submitting form. Try later.";
            });
    });
}

function validateForm(form) {
    const errors = [];
    const name = form.querySelector("[name='name']").value.trim();
    const email = form.querySelector("[name='email']").value.trim();
    const phone = form.querySelector("[name='phone']");
    const message = form.querySelector("[name='message']").value.trim();

    if (name.length < 2) errors.push("Full name is required.");
    if (!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(email)) errors.push("Valid email required.");
    if (phone.value && !/^[0-9+\\-\\s]{7,}$/.test(phone.value)) errors.push("Phone must be valid.");
    if (message.length < 10) errors.push("Message must be at least 10 characters.");

    return errors;
}

function displayErrors(resultBox, errors) {
    const list = document.createElement("ul");
    list.className = "error-list";

    errors.forEach(err => {
        const li = document.createElement("li");
        li.textContent = err;
        list.appendChild(li);
    });

    resultBox.className = "message error";
    resultBox.appendChild(list);
}

// ----- LocalStorage Saving -----
function saveSubmission(formType, plainData) {
    plainData.formType = formType;
    plainData.timestamp = new Date().toLocaleString();

    const submissions = JSON.parse(localStorage.getItem("makondeSubmissions") || "[]");
    submissions.push(plainData);
    localStorage.setItem("makondeSubmissions", JSON.stringify(submissions));
}

// ----- Load submissions into admin table -----
function loadSubmissions() {
    const tableBody = document.getElementById("submissionsTableBody");
    if (!tableBody) return;

    const submissions = JSON.parse(localStorage.getItem("makondeSubmissions") || "[]");

    if (submissions.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6">No submissions yet.</td></tr>`;
        return;
    }

    submissions.forEach(sub => {
        const row = document.createElement("tr");
        row.innerHTML = `
        <td>${sub.formType}</td>
        <td>${sub.name}</td>
        <td>${sub.email}</td>
        <td>${sub.phone}</td>
        <td>${sub.message.slice(0, 80)}</td>
        <td>${sub.timestamp}</td>`;
        tableBody.appendChild(row);
    });
}

// ----- Map -----
function initMap() {
    const mapContainer = document.getElementById("clinicMap");
    if (!mapContainer || typeof L === "undefined") return;

    const map = L.map(mapContainer).setView([-23.0, 30.45], 13);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap"
    }).addTo(map);

    L.marker([-23.0, 30.45]).addTo(map).bindPopup("Makonde Private Surgery").openPopup();
}
