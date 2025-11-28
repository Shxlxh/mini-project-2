class Course {
    constructor(id, title, department, level, credits, instructor, semester, description) {
        this.id = id;
        this.title = title;
        this.department = department;
        this.level = level;
        this.credits = credits;
        this.instructor = instructor;
        this.semester = semester;
        this.description = description;
    }

    getDetailsHTML() {//Used AI to help add these as strings into HTML
        return `
            <h2>${this.title}</h2>
            <p><strong>ID:</strong> ${this.id}</p>
            <p><strong>Department:</strong> ${this.department}</p>
            <p><strong>Level:</strong> ${this.level}</p>
            <p><strong>Credits:</strong> ${this.credits}</p>
            <p><strong>Instructor:</strong> ${this.instructor}</p>
            <p><strong>Semester:</strong> ${this.semester}</p>
            <p>${this.description}</p>

        `;
    }
}

let courses = [];
let filteredCourses = [];
let selectedCourse = null;

const dFilter = document.getElementById("departmentFilter");
const lFilter = document.getElementById("levelFilter");
const cFilter = document.getElementById("creditsFilter");
const iFilter = document.getElementById("instructorFilter");

const sortOptions = document.getElementById("sortOptions");
const fileInput = document.getElementById("fileInput");
const uploadMessage = document.getElementById("uploadMessage");
const courseList = document.getElementById("courseList");
const courseDetails = document.getElementById("courseDetails");

fileInput.addEventListener("change", fileUpload);

function fileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = function (e) {
        try {
            const data = JSON.parse(e.target.result);
            courses = data.map(course => new Course(
                course.id,
                course.title,
                course.department,
                course.level,
                course.credits,
                course.instructor,
                course.semester,
                course.description
            ));

            showMessage("Courses loaded", "success");
            populateFilter();
            applyFilters();

        } catch (error) {
            showMessage("Error parsing JSON file: " + error.message, "error");
        }
    };

    reader.onerror = function () {
        showMessage("Error reading file", "error");
    };

    reader.readAsText(file);
}

function showMessage(text, type) {
    uploadMessage.textContent = text;
    uploadMessage.className = type;
    uploadMessage.style.display = "block";
}

function populateFilter() {

    populateSelect(dFilter, getUnique("department"));
    populateSelect(lFilter, getUnique("level").sort((a, b) => a - b));
    populateSelect(cFilter, getUnique("credits").sort((a, b) => a - b));
    populateSelect(iFilter, getUnique("instructor").filter(x => x !== "TBA"));
}

function getUnique(key) {
    return [...new Set(courses.map(c => c[key]))];
}

function populateSelect(select, values) {
    select.innerHTML = `<option value="All">All</option>`;
    values.forEach(v => {
        const opt = document.createElement("option");
        opt.value = v;
        opt.textContent = v;
        select.appendChild(opt);
    });
}

dFilter.addEventListener("change", applyFilters);
lFilter.addEventListener("change", applyFilters);
cFilter.addEventListener("change", applyFilters);
iFilter.addEventListener("change", applyFilters);

sortOptions.addEventListener("change", applyFilters);

function applyFilters() {//Used AI to help make the filter function
    filteredCourses = courses.filter(course => {

        if (dFilter.value !== "All" && course.department !== dFilter.value) return false;
        if (lFilter.value !== "All" && course.level != lFilter.value) return false;
        if (cFilter.value !== "All" && course.credits != cFilter.value) return false;
        if (iFilter.value !== "All" && course.instructor !== iFilter.value) return false;
        return true;

    });

    const sortValue = sortOptions.value;

    switch (sortValue) {//Used AI to help make each sorting option

        case "id-asc":
            filteredCourses.sort((a, b) => a.id.localeCompare(b.id));
            break;
        case "id-desc":
            filteredCourses.sort((a, b) => b.id.localeCompare(a.id));
            break;
        case "title-asc":
            filteredCourses.sort((a, b) => a.title.localeCompare(b.title));
            break;
        case "title-desc":
            filteredCourses.sort((a, b) => b.title.localeCompare(a.title));
            break;
        case "semester-asc":
            filteredCourses.sort((a, b) => compareSemesters(a.semester, b.semester));
            break;
        case "semester-desc":
            filteredCourses.sort((a, b) => compareSemesters(b.semester, a.semester));
            break;
    }

    displayCourses();
}

function compareSemesters(a, b) {//Used AI to help make compare semesters function
    const seasonOrder = { Winter: 0, Spring: 1, Summer: 2, Fall: 3 };

    const [seasonA, yearA] = a.split(" ");
    const [seasonB, yearB] = b.split(" ");

    if (yearA !== yearB) return yearA - yearB;
    return seasonOrder[seasonA] - seasonOrder[seasonB];
}

function displayCourses() {
    courseList.innerHTML = "";

    if (filteredCourses.length === 0) {
        courseList.innerHTML = "<p>No courses match the current filters.</p>";
        return;
    }

    filteredCourses.forEach(course => {
        const card = document.createElement("div");
        card.className = "course-card";

        if (course === selectedCourse) {
            card.classList.add("active");
        }

        card.innerHTML = `
            <div class="course-id">${course.id}</div>
            <div class="course-title">${course.title}</div>
        `;

        card.addEventListener("click", () => {
            selectedCourse = course;
            displayCourses();
            displayCourseDetails();
        });

        courseList.appendChild(card);
    });

}

function displayCourseDetails() {
    if (!selectedCourse) {
        courseDetails.innerHTML = "<p>Select a course to view details</p>";
        return;
    }

    courseDetails.innerHTML = selectedCourse.getDetailsHTML();
}
