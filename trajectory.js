// ========================================
// ORBIT - FUTURE TRAJECTORY
// ========================================
(() => {
  const STORAGE_KEY = "orbit-future-trajectory-v1";
  const $ = (id) => document.getElementById(id);
  const today = () => new Date().toISOString().slice(0, 10);
  const uid = () => crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36).slice(2);
  const emptyData = () => ({ goals: [], skills: [], achievements: [], milestones: [], reflections: [] });

  function load() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!value || typeof value !== "object") return emptyData();
      const clean = emptyData();
      Object.keys(clean).forEach((key) => clean[key] = Array.isArray(value[key]) ? value[key] : []);
      return clean;
    } catch (error) {
      console.error("Could not load Future Trajectory:", error);
      return emptyData();
    }
  }

  let data = load();
  const save = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      return true;
    } catch (error) {
      alert("ORBIT could not save this change. Check your browser storage and try again.");
      console.error(error);
      return false;
    }
  };

  function node(tag, className, value) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (value !== undefined) el.textContent = value;
    return el;
  }
  function action(label, type, id, extraClass = "") {
    const button = node("button", "trajectory-action " + extraClass, label);
    button.type = "button";
    button.dataset.action = type;
    button.dataset.id = id;
    return button;
  }
  function dateLabel(value) {
    if (!value) return "No target date";
    const date = new Date(value + "T00:00:00");
    return Number.isNaN(date.getTime()) ? "No target date" : date.toLocaleDateString("en-NG", {day:"numeric",month:"short",year:"numeric"});
  }
  function fieldLine(label, value) {
    const p = node("p", "trajectory-card-detail");
    const strong = node("strong", "", label + " ");
    p.append(strong, document.createTextNode(value || "Not specified"));
    return p;
  }
  function makeCard(title, tag, details, id, actions, complete = false) {
    const card = node("article", "trajectory-card" + (complete ? " is-complete" : ""));
    const top = node("div", "trajectory-card-top");
    top.append(node("span", "trajectory-tag", tag), node("span", "trajectory-card-status", complete ? "COMPLETED" : "IN PROGRESS"));
    card.append(top, node("h3", "", title));
    details.forEach(([label, value]) => card.append(fieldLine(label, value)));
    const footer = node("div", "trajectory-card-actions");
    actions.forEach((item) => footer.append(action(item.label, item.type, id, item.className || "")));
    card.append(footer);
    return card;
  }
  function renderCollection(containerId, items, emptyText, builder) {
    const container = $(containerId);
    container.replaceChildren();
    if (!items.length) {
      const empty = node("div", "trajectory-empty");
      empty.append(node("strong", "", "Nothing here yet."), node("p", "", emptyText));
      container.append(empty);
      return;
    }
    items.forEach((item) => container.append(builder(item)));
  }
  function updateStats() {
    $("trajectory-goal-count").textContent = data.goals.filter(x => !x.completed).length;
    $("trajectory-skill-count").textContent = data.skills.length;
    $("trajectory-achievement-count").textContent = data.achievements.length;
    $("trajectory-milestone-count").textContent = data.milestones.filter(x => !x.completed).length;
  }
  function render() {
    updateStats();
    renderCollection("trajectory-goal-list", data.goals, "Add a goal to give your next chapter direction.", (item) => {
      const card = makeCard(item.title, item.area, [["Target", dateLabel(item.date)], ["Next step", item.note]], item.id, [
        {label:item.completed ? "Reopen" : "Mark complete",type:"goal-toggle"},
        {label:"Delete",type:"goal-delete",className:"danger"}
      ], item.completed);
      return card;
    });
    renderCollection("trajectory-skill-list", data.skills, "Add a skill you are learning and define what progress looks like.", (item) =>
      makeCard(item.title, item.level, [["Next target", item.target], ["Learning note", item.note]], item.id, [
        {label:"Advance stage",type:"skill-advance"},
        {label:"Delete",type:"skill-delete",className:"danger"}
      ]));
    renderCollection("trajectory-achievement-list", data.achievements, "Your wins belong here, whether big or small.", (item) =>
      makeCard(item.title, "ACHIEVED", [["Date",dateLabel(item.date)],["Details",item.note]], item.id, [
        {label:"Delete",type:"achievement-delete",className:"danger"}
      ], true));
    renderCollection("trajectory-milestone-list", data.milestones, "Add a meaningful destination to your long-term map.", (item) =>
      makeCard(item.title, item.area, [["Target",dateLabel(item.date)],["Meaning",item.note]], item.id, [
        {label:item.completed ? "Reopen" : "Mark reached",type:"milestone-toggle"},
        {label:"Delete",type:"milestone-delete",className:"danger"}
      ], item.completed));
    renderCollection("trajectory-log-list", data.reflections, "Your weekly reflections will build a record of how you grow.", (item) => {
      const card = node("article", "trajectory-log-card");
      card.append(node("span","trajectory-tag","WEEKLY REFLECTION"),node("h3","",dateLabel(item.date)));
      [["What I learned",item.learning],["What went well",item.wins],["What challenged me",item.challenges],["What I'll improve",item.improvements]].forEach(([label,value]) => {
        if (value) {
          const section = node("div","trajectory-log-entry");
          section.append(node("strong","",label),node("p","",value));
          card.append(section);
        }
      });
      card.append(action("Delete reflection","log-delete",item.id,"danger"));
      return card;
    });
  }
  function bindForm(id, handler) {
    $(id).addEventListener("submit", (event) => {
      event.preventDefault();
      if (handler() !== false) {
        if (save()) {
          $(id).reset();
          render();
        }
      }
    });
  }
  bindForm("trajectory-goal-form", () => {
    const title = $("trajectory-goal-title").value.trim();
    if (!title) return false;
    data.goals.unshift({id:uid(),title,area:$("trajectory-goal-area").value,date:$("trajectory-goal-date").value,note:$("trajectory-goal-note").value.trim(),completed:false,createdAt:today()});
  });
  bindForm("trajectory-skill-form", () => {
    const title = $("trajectory-skill-title").value.trim();
    if (!title) return false;
    data.skills.unshift({id:uid(),title,level:$("trajectory-skill-level").value,target:$("trajectory-skill-target").value.trim(),note:$("trajectory-skill-note").value.trim()});
  });
  bindForm("trajectory-achievement-form", () => {
    const title = $("trajectory-achievement-title").value.trim();
    const date = $("trajectory-achievement-date").value;
    if (!title || !date) return false;
    data.achievements.unshift({id:uid(),title,date,note:$("trajectory-achievement-note").value.trim()});
  });
  bindForm("trajectory-milestone-form", () => {
    const title = $("trajectory-milestone-title").value.trim();
    if (!title) return false;
    data.milestones.unshift({id:uid(),title,area:$("trajectory-milestone-area").value,date:$("trajectory-milestone-date").value,note:$("trajectory-milestone-note").value.trim(),completed:false});
  });
  bindForm("trajectory-log-form", () => {
    const learning=$("trajectory-log-learning").value.trim(), wins=$("trajectory-log-wins").value.trim(), challenges=$("trajectory-log-challenges").value.trim(), improvements=$("trajectory-log-improvements").value.trim();
    if (!learning && !wins && !challenges && !improvements) {
      $("trajectory-log-feedback").textContent="Add at least one reflection before saving.";
      return false;
    }
    data.reflections.unshift({id:uid(),date:today(),learning,wins,challenges,improvements});
    $("trajectory-log-feedback").textContent="Reflection saved.";
  });

  document.getElementById("trajectory").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const {action,id} = button.dataset;
    let collection, item;
    if (action.startsWith("goal-")) collection="goals";
    else if (action.startsWith("skill-")) collection="skills";
    else if (action.startsWith("achievement-")) collection="achievements";
    else if (action.startsWith("milestone-")) collection="milestones";
    else if (action === "log-delete") collection="reflections";
    if (!collection) return;
    item = data[collection].find(x => x.id === id);
    if (!item) return;
    if (action.endsWith("-toggle")) item.completed = !item.completed;
    else if (action === "skill-advance") {
      const levels=["Exploring","Beginner","Developing","Intermediate","Advanced"];
      item.level=levels[Math.min(levels.indexOf(item.level)+1,levels.length-1)];
    } else if (action.endsWith("-delete")) {
      data[collection]=data[collection].filter(x=>x.id!==id);
    }
    if (save()) render();
  });

  $("trajectory-achievement-date").value = today();
  render();
  console.log("ORBIT Future Trajectory initialized.");
})();