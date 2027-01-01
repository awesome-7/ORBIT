/* ========================================
   ORBIT - THOUGHT SPACE
======================================== */

const NOTES_STORAGE_KEY = "orbit-thought-notes";

const noteForm = document.getElementById("note-form");
const noteTitleInput = document.getElementById("note-title");
const noteContentInput = document.getElementById("note-content");
const noteCategoryInput = document.getElementById("note-category");

const noteList = document.getElementById("note-list");
const pinnedNoteList = document.getElementById("pinned-note-list");
const noteSearch = document.getElementById("note-search");
const noteFilter = document.getElementById("note-filter");

const thoughtReader = document.getElementById("thought-reader");
const closeThoughtReaderButton = document.getElementById(
  "close-thought-reader",
);

const readerCategory = document.getElementById("reader-category");
const readerTitle = document.getElementById("reader-title");
const readerDate = document.getElementById("reader-date");
const readerBody = document.getElementById("reader-body");

const totalNotesDisplay = document.getElementById("total-notes");
const pinnedNotesDisplay = document.getElementById("pinned-notes");
const noteCategoriesDisplay = document.getElementById("note-categories");

const NOTE_CATEGORIES = [
  "Ideas",
  "Reflections",
  "Learning",
  "Personal",
  "Projects",
];

let editingNoteId = null;

function loadThoughtNotes() {
  try {
    const savedNotes = JSON.parse(localStorage.getItem(NOTES_STORAGE_KEY));

    return Array.isArray(savedNotes) ? savedNotes : [];
  } catch (error) {
    console.error("Could not load thoughts:", error);
    return [];
  }
}

let thoughtNotes = loadThoughtNotes();

function saveThoughtNotes() {
  try {
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(thoughtNotes));
    return true;
  } catch (error) {
    console.error("Could not save thoughts:", error);
    alert(
      "ORBIT could not save this thought. Check your browser storage settings and try again.",
    );
    return false;
  }
}

function createNoteElement(tag, className, content = "") {
  const element = document.createElement(tag);

  if (className) {
    element.className = className;
  }

  element.textContent = content;

  return element;
}

function createNoteButton(label, action, className = "") {
  const button = document.createElement("button");

  button.type = "button";
  button.textContent = label;
  button.dataset.action = action;

  if (className) {
    button.className = className;
  }

  return button;
}

function updateNoteStats() {
  totalNotesDisplay.textContent = thoughtNotes.length;

  pinnedNotesDisplay.textContent = thoughtNotes.filter(
    (note) => note.pinned,
  ).length;

  noteCategoriesDisplay.textContent = NOTE_CATEGORIES.length;
  updateDashboardIntelligence();
}

function formatNoteDate(date) {
  return new Date(date).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function createNoteEditor(note) {
  const form = createNoteElement("form", "note-edit-form");

  const titleLabel = createNoteElement("label", "", "Thought title");
  const titleInput = document.createElement("input");

  titleInput.type = "text";
  titleInput.value = note.title;
  titleInput.maxLength = 120;
  titleInput.required = true;

  const contentLabel = createNoteElement("label", "", "Your thoughts");
  const contentInput = document.createElement("textarea");

  contentInput.value = note.content;
  contentInput.rows = 6;
  contentInput.maxLength = 5000;
  contentInput.required = true;

  const categoryLabel = createNoteElement("label", "", "Category");
  const categorySelect = document.createElement("select");

  NOTE_CATEGORIES.forEach((category) => {
    const option = document.createElement("option");

    option.value = category;
    option.textContent = category;

    categorySelect.appendChild(option);
  });

  categorySelect.value = note.category;

  const actions = createNoteElement("div", "note-actions");

  actions.append(
    createNoteButton("Save changes", "save-edit"),
    createNoteButton("Cancel", "cancel-edit"),
  );

  form.append(
    titleLabel,
    titleInput,
    contentLabel,
    contentInput,
    categoryLabel,
    categorySelect,
    actions,
  );

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const updatedTitle = titleInput.value.trim();
    const updatedContent = contentInput.value.trim();

    if (!updatedTitle || !updatedContent) return;

    note.title = updatedTitle;
    note.content = updatedContent;
    note.category = categorySelect.value;
    note.updatedAt = new Date().toISOString();

    editingNoteId = null;

    saveThoughtNotes();
    renderThoughtNotes();
  });

  return form;
}

function openThoughtReader(note) {
  readerCategory.textContent = note.category;
  readerTitle.textContent = note.title;

  readerDate.textContent =
    "Last updated " + formatNoteDate(note.updatedAt || note.createdAt);

  readerBody.textContent = note.content;

  thoughtReader.hidden = false;

  thoughtReader.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
}

closeThoughtReaderButton.addEventListener("click", () => {
  thoughtReader.hidden = true;

  noteList.scrollIntoView({
    behavior: "smooth",
    block: "start",
  });
});

function createThoughtCard(note) {
  const card = createNoteElement("article", "note-card");
  card.dataset.noteId = note.id;
  if (editingNoteId === note.id) {
    card.appendChild(createNoteEditor(note));
    return card;
  }

  const top = createNoteElement("div", "note-card-top");

  top.append(
    createNoteElement("span", "note-category", note.category),
    createNoteElement(
      "span",
      "note-date",
      formatNoteDate(note.updatedAt || note.createdAt),
    ),
  );

  const title = createNoteElement("h3", "", note.title);
  const content = createNoteElement("p", "", note.content);

  const footer = createNoteElement("div", "note-card-footer");
  const actions = createNoteElement("div", "note-actions");

  actions.append(
    createNoteButton("Read", "read"),
    createNoteButton(note.pinned ? "★ Unpin" : "☆ Pin", "toggle-pin"),
    createNoteButton("Edit", "edit"),
    createNoteButton("Delete", "delete", "note-delete"),
  );

  footer.appendChild(actions);

  card.append(top, title, content, footer);

  return card;
}

function renderThoughtNotes() {
  noteList.replaceChildren();
  pinnedNoteList.replaceChildren();

  // Render pinned thoughts separately
  const pinnedNotes = thoughtNotes
    .filter((note) => note.pinned)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (pinnedNotes.length === 0) {
    const emptyState = createNoteElement("div", "note-empty");

    emptyState.append(
      createNoteElement("strong", "", "Nothing pinned yet."),
      createNoteElement(
        "span",
        "",
        "Pin an important thought to keep it here.",
      ),
    );

    pinnedNoteList.appendChild(emptyState);
  } else {
    pinnedNotes.forEach((note) => {
      const item = createNoteElement("div", "pinned-note-item");

      item.append(
        createNoteElement("span", "pinned-star", "✧"),
        createNoteElement("strong", "", note.title),
        createNoteElement("span", "note-category", note.category),
      );

      pinnedNoteList.appendChild(item);
    });
  }

  // Render the complete thought collection
  const searchTerm = noteSearch.value.toLowerCase().trim();
  const selectedFilter = noteFilter.value;

  let filteredNotes = thoughtNotes.filter((note) => {
    const matchesSearch =
      note.title.toLowerCase().includes(searchTerm) ||
      note.content.toLowerCase().includes(searchTerm) ||
      note.category.toLowerCase().includes(searchTerm);

    const matchesFilter =
      selectedFilter === "All" ||
      (selectedFilter === "Pinned" && note.pinned) ||
      note.category === selectedFilter;

    return matchesSearch && matchesFilter;
  });

  filteredNotes.sort((a, b) => {
    if (a.pinned !== b.pinned) {
      return Number(b.pinned) - Number(a.pinned);
    }

    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  if (filteredNotes.length === 0) {
    const emptyState = createNoteElement("div", "note-empty");

    emptyState.append(
      createNoteElement(
        "strong",
        "",
        thoughtNotes.length === 0
          ? "Your Thought Space is waiting."
          : "No thoughts found.",
      ),
      createNoteElement(
        "span",
        "",
        thoughtNotes.length === 0
          ? "Capture your first idea above."
          : "Try another search or category.",
      ),
    );

    noteList.appendChild(emptyState);
  } else {
    filteredNotes.forEach((note) => {
      noteList.appendChild(createThoughtCard(note));
    });
  }

  updateNoteStats();
}

noteForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = noteTitleInput.value.trim();
  const content = noteContentInput.value.trim();

  if (!title || !content) return;

  const newNote = {
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    title,
    content,
    category: noteCategoryInput.value,
    pinned: false,
    createdAt: new Date().toISOString(),
  };

  thoughtNotes.unshift(newNote);

  if (!saveThoughtNotes()) return;

  noteForm.reset();

  noteSearch.value = "";
  noteFilter.value = "All";

  renderThoughtNotes();
});

noteSearch.addEventListener("input", renderThoughtNotes);
noteFilter.addEventListener("change", renderThoughtNotes);

noteList.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const card = button.closest(".note-card");

  if (!card) return;

  const selectedNote = thoughtNotes.find(
    (item) => item.id === card.dataset.noteId,
  );

  if (!selectedNote) return;

  const action = button.dataset.action;

  if (action === "read") {
    openThoughtReader(selectedNote);
    return;
  }

  if (action === "edit") {
    editingNoteId = selectedNote.id;
  }

  if (action === "cancel-edit") {
    editingNoteId = null;
  }

  if (action === "toggle-pin") {
    selectedNote.pinned = !selectedNote.pinned;
    saveThoughtNotes();
  }

  if (action === "delete") {
    thoughtNotes = thoughtNotes.filter((item) => item.id !== selectedNote.id);

    if (editingNoteId === selectedNote.id) {
      editingNoteId = null;
    }

    saveThoughtNotes();
  }

  renderThoughtNotes();
});

// INITIALISE THOUGHT SPACE
renderThoughtNotes();
