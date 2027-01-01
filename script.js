// ===================================
// ORBIT - PERSONAL UNIVERSE
// ===================================

// 1. DATE DISPLAY

const dateElement = document.getElementById("current-date");

const today = new Date();

dateElement.textContent = today
  .toLocaleDateString("en-NG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })
  .toUpperCase();

// 2. SIDEBAR NAVIGATION

const navigationButtons = document.querySelectorAll(".nav-item");
const pages = document.querySelectorAll(".page");
const pageTitle = document.getElementById("page-title");

navigationButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selectedPage = button.dataset.page;

    navigationButtons.forEach((item) => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    pages.forEach((page) => {
      page.classList.remove("active");
    });

    document.getElementById(selectedPage).classList.add("active");

    pageTitle.textContent = button.textContent.trim();
  });
});

// DASHBOARD QUICK NAVIGATION

document.querySelectorAll("[data-open-page]").forEach((button) => {
  button.addEventListener("click", () => {
    const pageId = button.dataset.openPage;

    const navigationButton = document.querySelector(
      `.nav-item[data-page="${pageId}"]`,
    );

    if (navigationButton) {
      navigationButton.click();
    }
  });
});

// 3. MISSION ELEMENTS

const missionForm = document.getElementById("mission-form");
const missionTitle = document.getElementById("mission-title");
const missionDescription = document.getElementById("mission-description");
const missionCategory = document.getElementById("mission-category");
const missionPriority = document.getElementById("mission-priority");
const missionDate = document.getElementById("mission-date");

const missionList = document.getElementById("mission-list");
const dashboardTaskList = document.getElementById("task-list");

const missionSearch = document.getElementById("mission-search");
const missionFilter = document.getElementById("mission-filter");

const progressBar = document.getElementById("progress-bar");
const progressPercent = document.getElementById("progress-percent");
const missionCount = document.getElementById("mission-count");

// 4. LOAD SAVED MISSIONS

const STORAGE_KEY = "orbit-missions";

function loadMissions() {
  try {
    const savedMissions = localStorage.getItem(STORAGE_KEY);

    if (savedMissions !== null) {
      const parsed = JSON.parse(savedMissions);

      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (error) {
    console.error("Could not load missions:", error);
  }

  // Migrate the original two hardcoded tasks.
  const originalTasks = ["Review data structures", "Continue building ORBIT"];

  return originalTasks.map((title, index) => ({
    id: `legacy-${index}`,
    title,
    description: "",
    category: index === 0 ? "Academics" : "Projects",
    priority: "Medium",
    deadline: "",
    completed: localStorage.getItem(`orbit-task-${index}`) === "true",
    createdAt: Date.now() + index,
  }));
}

let missions = loadMissions();

let editingMissionId = null;

// 5. SAVE MISSIONS

function saveMissions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(missions));
}

// 6. DATE HELPERS

function getTodayString() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDeadline(dateString) {
  if (!dateString) return "No deadline";

  const [year, month, day] = dateString.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function isOverdue(mission) {
  return (
    !mission.completed &&
    mission.deadline &&
    mission.deadline < getTodayString()
  );
}

// 7. UPDATE STATISTICS

function updateProgress() {
  const total = missions.length;

  const completed = missions.filter((mission) => mission.completed).length;

  const pending = total - completed;

  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  progressBar.style.width = `${percentage}%`;
  progressPercent.textContent = `${percentage}%`;
  missionCount.textContent = `${completed}/${total}`;

  document.getElementById("total-missions").textContent = total;
  document.getElementById("completed-missions").textContent = completed;
  document.getElementById("pending-missions").textContent = pending;

  updateDashboardIntelligence();
}

// 8. CREATE A MISSION CARD

function createMissionCard(mission, dashboard = false) {
  const card = document.createElement("article");
  card.className = "mission-card";

  if (mission.completed) card.classList.add("completed");
  if (isOverdue(mission)) card.classList.add("overdue");

  // INLINE EDITING MODE
  if (!dashboard && editingMissionId === mission.id) {
    card.innerHTML = `
      <form class="inline-edit-form">
        <span class="eyebrow">EDIT MISSION</span>

        <div class="form-group">
          <label>Mission title</label>
          <input
            type="text"
            name="title"
            maxlength="100"
            required
          >
        </div>

        <div class="form-group">
          <label>Description</label>
          <textarea
            name="description"
            rows="3"
            maxlength="500"
          ></textarea>
        </div>

        <div class="mission-form-grid">
          <div class="form-group">
            <label>Category</label>
            <select name="category">
              <option>Academics</option>
              <option>Projects</option>
              <option>Personal</option>
              <option>Other</option>
            </select>
          </div>

          <div class="form-group">
            <label>Priority</label>
            <select name="priority">
              <option>Low</option>
              <option>Medium</option>
              <option>High</option>
            </select>
          </div>

          <div class="form-group">
            <label>Deadline</label>
            <input type="date" name="deadline">
          </div>
        </div>

        <div class="mission-actions">
          <button type="submit">Save changes</button>
          <button type="button" class="cancel-edit">Cancel</button>
        </div>
      </form>
    `;

    const form = card.querySelector(".inline-edit-form");

    form.elements.title.value = mission.title;
    form.elements.description.value = mission.description;
    form.elements.category.value = mission.category;
    form.elements.priority.value = mission.priority;
    form.elements.deadline.value = mission.deadline;

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const title = form.elements.title.value.trim();

      if (!title) return;

      mission.title = title;
      mission.description = form.elements.description.value.trim();
      mission.category = form.elements.category.value;
      mission.priority = form.elements.priority.value;
      mission.deadline = form.elements.deadline.value;

      editingMissionId = null;

      saveMissions();
      renderMissions();
    });

    form.querySelector(".cancel-edit").addEventListener("click", () => {
      editingMissionId = null;
      renderMissions();
    });

    return card;
  }

  // NORMAL MISSION CARD

  const top = document.createElement("div");
  top.className = "mission-card-top";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = mission.completed;
  checkbox.className = "mission-checkbox";

  checkbox.addEventListener("change", () => {
    mission.completed = checkbox.checked;
    saveMissions();
    renderMissions();
  });

  const title = document.createElement("h3");
  title.textContent = mission.title;

  const titleArea = document.createElement("div");
  titleArea.className = "mission-title-area";
  titleArea.append(title);

  if (!dashboard && mission.description) {
    const description = document.createElement("p");
    description.textContent = mission.description;
    description.className = "mission-description";
    titleArea.append(description);
  }

  top.append(checkbox, titleArea);

  const details = document.createElement("div");
  details.className = "mission-details";

  const category = document.createElement("span");
  category.className = "mission-tag";
  category.textContent = mission.category;

  const priority = document.createElement("span");
  priority.className = `priority-tag priority-${mission.priority.toLowerCase()}`;
  priority.textContent = `${mission.priority} priority`;

  const deadline = document.createElement("span");
  deadline.className = "mission-deadline";

  deadline.textContent = isOverdue(mission)
    ? `Overdue · ${formatDeadline(mission.deadline)}`
    : formatDeadline(mission.deadline);

  details.append(category, priority, deadline);
  card.append(top, details);

  if (!dashboard) {
    const actions = document.createElement("div");
    actions.className = "mission-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Edit";

    editButton.addEventListener("click", () => {
      editingMissionId = mission.id;
      renderMissions();
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", () => {
      deleteMission(mission.id);
    });

    actions.append(editButton, deleteButton);
    card.append(actions);
  }

  return card;
}

// 9. RENDER MISSIONS

function renderMissions() {
  missionList.innerHTML = "";
  dashboardTaskList.innerHTML = "";

  const searchTerm = missionSearch.value.toLowerCase();
  const filter = missionFilter.value;

  const filteredMissions = missions.filter((mission) => {
    const matchesSearch =
      mission.title.toLowerCase().includes(searchTerm) ||
      mission.category.toLowerCase().includes(searchTerm) ||
      mission.description.toLowerCase().includes(searchTerm);

    let matchesFilter = true;

    if (filter === "Pending") {
      matchesFilter = !mission.completed;
    }

    if (filter === "Completed") {
      matchesFilter = mission.completed;
    }

    if (filter === "Overdue") {
      matchesFilter = isOverdue(mission);
    }

    return matchesSearch && matchesFilter;
  });

  // Sort unfinished missions first, then by deadline.
  filteredMissions.sort((a, b) => {
    if (a.completed !== b.completed) {
      return Number(a.completed) - Number(b.completed);
    }

    if (!a.deadline) return 1;
    if (!b.deadline) return -1;

    return a.deadline.localeCompare(b.deadline);
  });

  if (filteredMissions.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "empty-message";
    emptyMessage.textContent = missions.length
      ? "No missions match your search or filter."
      : "Your universe is clear. Create your first mission.";

    missionList.append(emptyMessage);
  } else {
    filteredMissions.forEach((mission) => {
      missionList.append(createMissionCard(mission));
    });
  }

  // Dashboard displays up to five active missions first.
  const dashboardMissions = [...missions]
    .sort((a, b) => {
      if (a.completed !== b.completed) {
        return Number(a.completed) - Number(b.completed);
      }

      if (!a.deadline) return 1;
      if (!b.deadline) return -1;

      return a.deadline.localeCompare(b.deadline);
    })
    .slice(0, 5);

  if (dashboardMissions.length === 0) {
    const empty = document.createElement("p");
    empty.textContent = "No missions yet. Add your first objective.";
    empty.className = "empty-message";
    dashboardTaskList.append(empty);
  } else {
    dashboardMissions.forEach((mission) => {
      dashboardTaskList.append(createMissionCard(mission, true));
    });
  }

  updateProgress();
}

// 10. ADD A MISSION

missionForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = missionTitle.value.trim();

  if (!title) return;

  const newMission = {
    id: `mission-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title,
    description: missionDescription.value.trim(),
    category: missionCategory.value,
    priority: missionPriority.value,
    deadline: missionDate.value,
    completed: false,
    createdAt: Date.now(),
  };

  missions.push(newMission);

  saveMissions();
  renderMissions();

  missionForm.reset();
  missionPriority.value = "Medium";

  missionTitle.focus();
});

// 11. DELETE A MISSION

function deleteMission(id) {
  const confirmed = confirm("Are you sure you want to delete this mission?");

  if (!confirmed) return;

  missions = missions.filter((mission) => mission.id !== id);

  saveMissions();
  renderMissions();
}

// 12. SEARCH AND FILTER

missionSearch.addEventListener("input", renderMissions);
missionFilter.addEventListener("change", renderMissions);

// 13. INITIALISE ORBIT

saveMissions();
renderMissions();

console.log("ORBIT initialized successfully.");

// ===================================
// ORBIT - ACADEMIC UNIVERSE
// ===================================

// 1. ACADEMIC ELEMENTS

const courseForm = document.getElementById("course-form");
const courseList = document.getElementById("course-list");

const courseCodeInput = document.getElementById("course-code");
const courseNameInput = document.getElementById("course-name");
const courseUnitsInput = document.getElementById("course-units");
const courseScoreInput = document.getElementById("course-score");

const STORAGE_COURSES = "orbit-academic-courses";

let editingCourseId = null;

// 2. LOAD SAVED COURSES

function loadCourses() {
  try {
    const saved = localStorage.getItem(STORAGE_COURSES);

    if (saved !== null) {
      const parsed = JSON.parse(saved);

      if (Array.isArray(parsed)) {
        return parsed.filter(
          (course) =>
            course &&
            typeof course.id === "string" &&
            typeof course.code === "string" &&
            typeof course.name === "string" &&
            Number.isInteger(course.units) &&
            course.units >= 1 &&
            course.units <= 10 &&
            (course.score === null ||
              (typeof course.score === "number" &&
                Number.isFinite(course.score) &&
                course.score >= 0 &&
                course.score <= 100)),
        );
      }
    }
  } catch (error) {
    console.error("Could not load academic records:", error);
  }

  return [];
}

let courses = loadCourses();

// 3. SAVE COURSES

function saveCourses() {
  localStorage.setItem(STORAGE_COURSES, JSON.stringify(courses));
}

// 4. GRADING ENGINE

function calculateGrade(score) {
  if (score === null || score === "") {
    return { grade: "Pending", point: null };
  }

  if (score >= 70) return { grade: "A", point: 5 };
  if (score >= 60) return { grade: "B", point: 4 };
  if (score >= 50) return { grade: "C", point: 3 };
  if (score >= 45) return { grade: "D", point: 2 };
  if (score >= 40) return { grade: "E", point: 1 };

  return { grade: "F", point: 0 };
}

// 5. CALCULATE SEMESTER GPA

function calculateSemesterGPA() {
  let totalPoints = 0;
  let gradedUnits = 0;

  courses.forEach((course) => {
    const result = calculateGrade(course.score);

    if (result.point !== null) {
      totalPoints += course.units * result.point;
      gradedUnits += course.units;
    }
  });

  const gpa = gradedUnits === 0 ? null : totalPoints / gradedUnits;

  return {
    gpa,
    gradedUnits,
    totalPoints,
  };
}

// 6. UPDATE ACADEMIC STATISTICS

function updateAcademicStats() {
  const result = calculateSemesterGPA();

  document.getElementById("course-count").textContent = courses.length;

  document.getElementById("graded-units").textContent = result.gradedUnits;

  document.getElementById("semester-gpa").innerHTML =
    result.gpa === null
      ? "--<span>/5.00</span>"
      : `${result.gpa.toFixed(2)}<span>/5.00</span>`;

  updateAcademicAnalytics();
  updateDashboardIntelligence();
}

// 7. CREATE COURSE CARD

function createCourseCard(course) {
  const card = document.createElement("article");
  card.className = "course-card";

  // INLINE EDITING MODE

  if (editingCourseId === course.id) {
    card.innerHTML = `
      <form class="inline-course-form">
        <span class="eyebrow">EDIT COURSE</span>

        <div class="academic-form-grid">

          <div class="form-group">
            <label>Course code</label>
            <input name="code" maxlength="20" required>
          </div>

          <div class="form-group">
            <label>Course title</label>
            <input name="name" maxlength="100" required>
          </div>

          <div class="form-group">
            <label>Credit units</label>
            <input name="units" type="number" min="1" max="10" required>
          </div>

          <div class="form-group">
            <label>Score (0–100)</label>
            <input name="score" type="number" min="0" max="100">
          </div>

        </div>

        <div class="mission-actions">
          <button type="submit">Save changes</button>
          <button type="button" class="cancel-course-edit">Cancel</button>
        </div>
      </form>
    `;

    const form = card.querySelector(".inline-course-form");

    form.elements.code.value = course.code;
    form.elements.name.value = course.name;
    form.elements.units.value = course.units;
    form.elements.score.value = course.score ?? "";

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const code = form.elements.code.value.trim().toUpperCase();
      const name = form.elements.name.value.trim();
      const units = Number(form.elements.units.value);
      const rawScore = form.elements.score.value.trim();

      const score = rawScore === "" ? null : Number(rawScore);

      if (
        !code ||
        !name ||
        !Number.isInteger(units) ||
        units < 1 ||
        units > 10 ||
        (score !== null &&
          (!Number.isFinite(score) || score < 0 || score > 100))
      ) {
        alert("Please check your course details and try again.");
        return;
      }

      const duplicate = courses.some(
        (item) =>
          item.id !== course.id &&
          item.code.toLowerCase() === code.toLowerCase(),
      );

      if (duplicate) {
        alert("This course code already exists.");
        return;
      }

      course.code = code;
      course.name = name;
      course.units = units;
      course.score = score;

      editingCourseId = null;

      saveCourses();
      renderCourses();
    });

    form.querySelector(".cancel-course-edit").addEventListener("click", () => {
      editingCourseId = null;
      renderCourses();
    });

    return card;
  }

  // NORMAL COURSE CARD

  const heading = document.createElement("div");
  heading.className = "course-card-heading";

  const titleArea = document.createElement("div");

  const code = document.createElement("span");
  code.className = "course-code-label";
  code.textContent = course.code;

  const name = document.createElement("h3");
  name.textContent = course.name;

  titleArea.append(code, name);

  const result = calculateGrade(course.score);

  const grade = document.createElement("div");
  grade.className = "course-grade";
  grade.textContent = result.grade;

  heading.append(titleArea, grade);

  const information = document.createElement("div");
  information.className = "course-information";

  const units = document.createElement("span");
  units.textContent = `${course.units} credit unit${course.units === 1 ? "" : "s"}`;

  const score = document.createElement("span");
  score.textContent =
    course.score === null ? "Score pending" : `Score: ${course.score}/100`;

  const points = document.createElement("span");
  points.textContent =
    result.point === null
      ? "Grade point pending"
      : `Grade point: ${result.point}`;

  information.append(units, score, points);

  const actions = document.createElement("div");
  actions.className = "mission-actions";

  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.textContent = "Edit";

  editButton.addEventListener("click", () => {
    editingCourseId = course.id;
    renderCourses();
  });

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.textContent = "Delete";

  deleteButton.addEventListener("click", () => {
    courses = courses.filter((item) => item.id !== course.id);
    saveCourses();
    renderCourses();
  });

  actions.append(editButton, deleteButton);

  card.append(heading, information, actions);

  return card;
}

// 8. RENDER COURSES

function renderCourses() {
  courseList.innerHTML = "";

  if (courses.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-message";
    empty.textContent =
      "No courses registered yet. Add your first course above.";

    courseList.append(empty);
  } else {
    courses.forEach((course) => {
      courseList.append(createCourseCard(course));
    });
  }

  updateAcademicStats();
}

// 9. REGISTER A COURSE

courseForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const code = courseCodeInput.value.trim().toUpperCase();
  const name = courseNameInput.value.trim();
  const units = Number(courseUnitsInput.value);

  const rawScore = courseScoreInput.value.trim();
  const score = rawScore === "" ? null : Number(rawScore);

  if (
    !code ||
    !name ||
    !Number.isInteger(units) ||
    units < 1 ||
    units > 10 ||
    (score !== null && (!Number.isFinite(score) || score < 0 || score > 100))
  ) {
    alert("Please enter valid course information.");
    return;
  }

  const duplicate = courses.some(
    (course) => course.code.toLowerCase() === code.toLowerCase(),
  );

  if (duplicate) {
    alert("This course has already been registered.");
    return;
  }

  courses.push({
    id: `course-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    code,
    name,
    units,
    score,
  });

  saveCourses();
  renderCourses();

  courseForm.reset();
  courseCodeInput.focus();
});

// 10. INITIALISE ACADEMIC UNIVERSE

console.log("ORBIT Academic Universe initialized.");

// ===================================
// ORBIT - SEMESTER HISTORY
// ===================================

const HISTORY_STORAGE_KEY = "orbit-semester-history";

const historyForm = document.getElementById("history-form");
const historyList = document.getElementById("history-list");

const historyNameInput = document.getElementById("history-name");
const historyGPAInput = document.getElementById("history-gpa");
const historyUnitsInput = document.getElementById("history-units");

let editingHistoryId = null;

// LOAD SAVED RECORDS

function loadSemesterHistory() {
  try {
    const saved = localStorage.getItem(HISTORY_STORAGE_KEY);

    if (saved === null) return [];

    const records = JSON.parse(saved);

    if (!Array.isArray(records)) return [];

    return records.filter(
      (record) =>
        record &&
        typeof record.id === "string" &&
        typeof record.name === "string" &&
        Number.isFinite(record.gpa) &&
        record.gpa >= 0 &&
        record.gpa <= 5 &&
        Number.isInteger(record.units) &&
        record.units >= 1 &&
        record.units <= 100,
    );
  } catch (error) {
    console.error("History loading error:", error);
    return [];
  }
}

let semesterHistory = loadSemesterHistory();

// INITIALISE ACADEMIC UNIVERSE AFTER HISTORY LOADS

renderCourses();
// SAVE RECORDS

function saveSemesterHistory() {
  localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(semesterHistory));
}

// CALCULATE CGPA

function calculateAcademicTotals() {
  let totalPoints = 0;
  let totalUnits = 0;

  semesterHistory.forEach((record) => {
    totalPoints += record.gpa * record.units;
    totalUnits += record.units;
  });

  const current = calculateSemesterGPA();

  totalPoints += current.totalPoints;
  totalUnits += current.gradedUnits;

  return {
    cgpa: totalUnits === 0 ? null : totalPoints / totalUnits,
    totalPoints,
    totalUnits,
  };
}

// DISPLAY HISTORY RECORDS

function renderHistory() {
  historyList.innerHTML = "";

  if (semesterHistory.length === 0) {
    const message = document.createElement("p");
    message.className = "empty-message";
    message.textContent =
      "No previous records yet. Add your first completed semester.";

    historyList.append(message);
  }

  semesterHistory.forEach((record) => {
    const card = document.createElement("article");
    card.className = "history-card";

    if (editingHistoryId === record.id) {
      const editForm = document.createElement("form");
      editForm.className = "inline-edit-form";

      editForm.innerHTML = `
        <div class="form-group">
          <label>Semester name</label>
          <input name="name" maxlength="100" required>
        </div>

        <div class="form-group">
          <label>Semester GPA</label>
          <input name="gpa" type="number" min="0" max="5" step="0.01" required>
        </div>

        <div class="form-group">
          <label>Credit units</label>
          <input name="units" type="number" min="1" max="100" step="1" required>
        </div>

        <div class="mission-actions">
          <button type="submit">Save changes</button>
          <button type="button" class="cancel-edit">Cancel</button>
        </div>
      `;

      editForm.elements.name.value = record.name;
      editForm.elements.gpa.value = record.gpa;
      editForm.elements.units.value = record.units;

      editForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const name = editForm.elements.name.value.trim();
        const gpa = Number(editForm.elements.gpa.value);
        const units = Number(editForm.elements.units.value);

        if (
          !name ||
          !Number.isFinite(gpa) ||
          gpa < 0 ||
          gpa > 5 ||
          !Number.isInteger(units) ||
          units < 1 ||
          units > 100
        ) {
          return;
        }

        record.name = name;
        record.gpa = gpa;
        record.units = units;

        editingHistoryId = null;
        saveSemesterHistory();
        renderHistory();
      });

      editForm.querySelector(".cancel-edit").addEventListener("click", () => {
        editingHistoryId = null;
        renderHistory();
      });

      card.append(editForm);
      historyList.append(card);
      return;
    }

    const heading = document.createElement("div");
    heading.className = "history-card-heading";

    const details = document.createElement("div");

    const name = document.createElement("h3");
    name.textContent = record.name;

    const units = document.createElement("small");
    units.textContent = `${record.units} credit units`;

    details.append(name, units);

    const gpa = document.createElement("strong");
    gpa.className = "history-gpa";
    gpa.textContent = record.gpa.toFixed(2);

    heading.append(details, gpa);

    const actions = document.createElement("div");
    actions.className = "mission-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Edit";

    editButton.addEventListener("click", () => {
      editingHistoryId = record.id;
      renderHistory();
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";

    deleteButton.addEventListener("click", () => {
      semesterHistory = semesterHistory.filter((item) => item.id !== record.id);

      saveSemesterHistory();
      renderHistory();
    });

    actions.append(editButton, deleteButton);
    card.append(heading, actions);
    historyList.append(card);
  });

  updateAcademicStats();
}

// ADD NEW RECORD

historyForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = historyNameInput.value.trim();
  const gpa = Number(historyGPAInput.value);
  const units = Number(historyUnitsInput.value);

  if (
    !name ||
    !Number.isFinite(gpa) ||
    gpa < 0 ||
    gpa > 5 ||
    !Number.isInteger(units) ||
    units < 1 ||
    units > 100
  ) {
    return;
  }

  semesterHistory.push({
    id: `history-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name,
    gpa,
    units,
  });

  saveSemesterHistory();
  renderHistory();
  historyForm.reset();
});

// INITIALISE HISTORY

renderHistory();

console.log("ORBIT Semester History initialized.");

// ===================================
// ORBIT - ACADEMIC ANALYTICS
// ===================================

function updateAcademicAnalytics() {
  const cgpaDisplay = document.getElementById("analytics-cgpa");
  const targetPercent = document.getElementById("analytics-target-percent");
  const targetFill = document.getElementById("analytics-target-fill");
  const targetTrack = targetFill?.parentElement;
  const semesterDisplay = document.getElementById("analytics-semesters");
  const chart = document.getElementById("academic-gpa-chart");
  const insight = document.getElementById("academic-insight");

  if (
    !cgpaDisplay ||
    !targetPercent ||
    !targetFill ||
    !semesterDisplay ||
    !chart ||
    !insight
  ) {
    return;
  }

  const totals = calculateAcademicTotals();
  const current = calculateSemesterGPA();
  const cgpa = totals.cgpa;
  const target = 4.5;

  cgpaDisplay.textContent = cgpa === null ? "--" : cgpa.toFixed(2);

  const progress = cgpa === null ? 0 : Math.min((cgpa / target) * 100, 100);

  targetPercent.textContent = `${progress.toFixed(1)}%`;
  targetFill.style.width = `${progress}%`;

  if (targetTrack) {
    targetTrack.setAttribute("aria-valuenow", progress.toFixed(1));
  }

  semesterDisplay.textContent = semesterHistory.length;

  // Build the trend from saved semester records and the current semester.
  const records = semesterHistory.map((record) => ({
    name: record.name,
    gpa: record.gpa,
  }));

  if (current.gpa !== null) {
    records.push({
      name: "Current semester",
      gpa: current.gpa,
    });
  }

  chart.replaceChildren();

  if (records.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-message";
    empty.textContent =
      "Add academic records or graded courses to see your GPA trend.";
    chart.append(empty);
  } else {
    const bars = document.createElement("div");
    bars.className = "analytics-bars";

    records.forEach((record) => {
      const item = document.createElement("div");
      item.className = "analytics-bar-item";

      const value = document.createElement("strong");
      value.textContent = record.gpa.toFixed(2);

      const track = document.createElement("div");
      track.className = "analytics-bar-track";

      const fill = document.createElement("div");
      fill.className = "analytics-bar-fill";
      fill.style.height = `${(record.gpa / 5) * 100}%`;
      fill.setAttribute(
        "aria-label",
        `${record.name}: ${record.gpa.toFixed(2)} GPA`,
      );

      track.append(fill);

      const label = document.createElement("span");
      label.textContent = record.name;
      label.title = record.name;

      item.append(value, track, label);
      bars.append(item);
    });

    chart.append(bars);
  }

  // Generate an insight from the actual cumulative GPA.
  if (cgpa === null) {
    insight.textContent =
      "Add completed semester records or graded courses to begin tracking your academic performance.";
  } else if (cgpa >= target) {
    insight.textContent =
      "Excellent progress. You have reached your 4.50 CGPA target. Keep maintaining your performance.";
  } else if (cgpa >= 4) {
    insight.textContent = `Your CGPA is ${cgpa.toFixed(2)}. You're building a strong academic record. Keep pushing towards 4.50.`;
  } else if (cgpa >= 3.5) {
    insight.textContent = `Your current CGPA is ${cgpa.toFixed(2)}. Focus on improving your performance in upcoming semesters.`;
  } else {
    insight.textContent = `Your CGPA is ${cgpa.toFixed(2)}. Review your course performance and identify areas that need more attention.`;
  }
}

// ========================================
// ORBIT - UNIFIED DASHBOARD INTELLIGENCE
// ========================================

function updateDashboardIntelligence() {
  // Reuse the academic calculation engine instead of duplicating it.
  // The first mission render can happen before semesterHistory is initialised.
  try {
    const cgpa = calculateAcademicTotals().cgpa;

    if (cgpa !== null) {
      const display = document.getElementById("dashboard-cgpa");
      const circle = document.getElementById("dashboard-cgpa-circle");
      const fill = document.getElementById("dashboard-target-fill");

      if (display) display.textContent = cgpa.toFixed(2);
      if (circle) circle.textContent = cgpa.toFixed(2);

      if (fill) {
        fill.style.width = `${Math.min((cgpa / 4.5) * 100, 100)}%`;
      }
    }
  } catch (error) {
    // Ignore the early call made before semesterHistory is initialised.
    if (!(error instanceof ReferenceError)) {
      console.error("Dashboard academic update failed:", error);
    }
  }

  // THOUGHT SPACE
  try {
    const thoughts = JSON.parse(
      localStorage.getItem("orbit-thought-notes") || "[]",
    );
    const thoughtDisplay = document.getElementById("dashboard-thought-count");

    if (thoughtDisplay) {
      thoughtDisplay.textContent = Array.isArray(thoughts)
        ? thoughts.length
        : 0;
    }
  } catch (error) {
    console.error("Dashboard thought update failed:", error);
  }
}

updateDashboardIntelligence();

console.log("ORBIT Dashboard Intelligence activated.");
