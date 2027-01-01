// ===================================
// ORBIT - TIME NAVIGATOR
// ===================================

(() => {
  const STORAGE_KEY = "orbit-time-events";
  const DAYS = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];

  const form = document.getElementById("time-event-form");

  if (!form) return;

  const titleInput = document.getElementById("time-event-title");
  const dayInput = document.getElementById("time-event-day");
  const startInput = document.getElementById("time-event-start");
  const endInput = document.getElementById("time-event-end");
  const categoryInput = document.getElementById("time-event-category");
  const noteInput = document.getElementById("time-event-note");
  const list = document.getElementById("time-event-list");
  const emptyState = document.getElementById("time-empty-state");
  const categoryFilter = document.getElementById("time-category-filter");
  const caption = document.getElementById("time-schedule-caption");
  const feedback = document.getElementById("time-form-feedback");

  let events = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  let selectedDay = "All";

  function saveEvents() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  }

  function currentDay() {
    return new Intl.DateTimeFormat("en-US", {
      weekday: "long",
    }).format(new Date());
  }

  function timeToMinutes(value) {
    const [hours, minutes] = value.split(":").map(Number);
    return hours * 60 + minutes;
  }

  function formatTime(value) {
    const [hours, minutes] = value.split(":").map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);

    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
  }

  function escapeHTML(value) {
    return String(value).replace(
      /[&<>"']/g,
      (char) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#039;",
        })[char],
    );
  }

  function updateOverview() {
    const today = currentDay();

    const todaysEvents = events.filter((event) => event.day === today);

    const completed = todaysEvents.filter((event) => event.completed).length;

    const now = new Date();
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    const upcoming = todaysEvents
      .filter(
        (event) => !event.completed && timeToMinutes(event.end) >= nowMinutes,
      )
      .sort((a, b) => a.start.localeCompare(b.start))[0];

    document.getElementById("time-today-count").textContent =
      todaysEvents.length;

    document.getElementById("time-completed-count").textContent = completed;

    document.getElementById("time-next-event").textContent = upcoming
      ? upcoming.title
      : "Nothing yet";

    document.getElementById("time-next-event-meta").textContent = upcoming
      ? `${formatTime(upcoming.start)} - ${formatTime(upcoming.end)}`
      : "No upcoming event today";

    // Update the main ORBIT dashboard
    const dashboardEvent = document.getElementById("dashboard-next-event");
    const dashboardMeta = document.getElementById("dashboard-next-event-meta");

    if (dashboardEvent && dashboardMeta) {
      const todayIndex = DAYS.indexOf(today);

      const nextEvent = events
        .filter((event) => !event.completed)
        .map((event) => ({
          ...event,
          dayDistance: (DAYS.indexOf(event.day) - todayIndex + 7) % 7,
        }))
        .filter((event) => {
          if (event.dayDistance > 0) return true;
          return timeToMinutes(event.end) >= nowMinutes;
        })
        .sort(
          (a, b) =>
            a.dayDistance - b.dayDistance || a.start.localeCompare(b.start),
        )[0];

      dashboardEvent.textContent = nextEvent
        ? nextEvent.title
        : "No upcoming event";

      dashboardMeta.textContent = nextEvent
        ? `${nextEvent.day} · ${formatTime(nextEvent.start)} - ${formatTime(nextEvent.end)}`
        : "Add an event to your schedule.";
    }
  }

  function renderEvents() {
    const category = categoryFilter.value;

    const visible = events
      .filter((event) => selectedDay === "All" || event.day === selectedDay)
      .filter((event) => category === "All" || event.category === category)
      .sort(
        (a, b) =>
          DAYS.indexOf(a.day) - DAYS.indexOf(b.day) ||
          a.start.localeCompare(b.start),
      );

    caption.textContent =
      selectedDay === "All"
        ? "Your week at a glance."
        : `${selectedDay}'s schedule`;

    list.innerHTML = visible
      .map(
        (event) => `
      <article class="time-event-card ${event.completed ? "is-completed" : ""}">
        <div class="time-event-time">
          <strong>${formatTime(event.start)}</strong>
          <span>${formatTime(event.end)}</span>
        </div>

        <div class="time-event-main">
          <div class="time-event-title-row">
            <h3>${escapeHTML(event.title)}</h3>
            <span class="time-category-tag category-${event.category.toLowerCase()}">
              ${escapeHTML(event.category)}
            </span>
          </div>

          <p class="time-event-meta">
            ${event.day}${event.note ? ` · ${escapeHTML(event.note)}` : ""}
          </p>
        </div>

        <div class="time-event-actions">
          <button type="button"
            class="time-complete-btn"
            data-action="toggle"
            data-id="${event.id}">
            ${event.completed ? "✓ Done" : "Mark done"}
          </button>

          <button type="button"
            class="time-delete-btn"
            data-action="delete"
            data-id="${event.id}">
            ×
          </button>
        </div>
      </article>
    `,
      )
      .join("");

    emptyState.hidden = visible.length > 0;
    updateOverview();
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = titleInput.value.trim();
    const start = startInput.value;
    const end = endInput.value;

    if (!title || !start || !end) return;

    if (timeToMinutes(end) <= timeToMinutes(start)) {
      feedback.textContent = "End time must be later than start time.";

      feedback.classList.add("is-error");
      return;
    }

    const newEvent = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      title,
      day: dayInput.value,
      start,
      end,
      category: categoryInput.value,
      note: noteInput.value.trim(),
      completed: false,
    };

    events.push(newEvent);

    saveEvents();
    form.reset();

    feedback.textContent = "Added to your schedule.";
    feedback.classList.remove("is-error");

    renderEvents();
  });

  list.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = button.dataset.id;
    const action = button.dataset.action;

    if (action === "toggle") {
      events = events.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      );
    }

    if (action === "delete") {
      events = events.filter((item) => item.id !== id);
    }

    saveEvents();
    renderEvents();
  });

  document.querySelectorAll("[data-time-day]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedDay = button.dataset.timeDay;

      document.querySelectorAll("[data-time-day]").forEach((item) => {
        item.classList.toggle("active", item === button);
      });

      renderEvents();
    });
  });

  categoryFilter.addEventListener("change", renderEvents);

  dayInput.value = currentDay();

  renderEvents();
})();
