let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let searchTerm = "";

const taskInput = document.getElementById("taskInput");
const prioritySelect = document.getElementById("prioritySelect");
const addBtn = document.getElementById("addBtn");
const searchInput = document.getElementById("searchInput");
const clearDoneBtn = document.getElementById("clearDoneBtn");
const dueInput = document.getElementById("dueInput");
const notesInput = document.getElementById("notesInput");
const categorySelect = document.getElementById("categorySelect");
const filterSelect = document.getElementById("filterSelect");
const sortSelect = document.getElementById("sortSelect");
const themeBtn = document.getElementById("themeBtn");
let filterPriority = "all";
let sortBy = "default";
function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
  if (window.cloudSave) {
    window.cloudSave(tasks);
  }
}
}

function addTask() {
  const text = taskInput.value.trim();

  if (text === "") {
    alert("Please enter a task");
    return;
  }

  const task = {
    id: Date.now(),
    text: text,
    priority: prioritySelect.value,
    status: "todo",
    due: dueInput.value,
    notes: notesInput.value.trim(),
    category: categorySelect.value
  };

  tasks.push(task);
  taskInput.value = "";
  dueInput.value = "";
  notesInput.value = "";
  saveTasks();
  renderTasks();
}

let lastDeleted = null;
let toastTimer = null;

function deleteTask(id) {
  const index = tasks.findIndex(function (t) {
    return t.id === id;
  });

  if (index === -1) {
    return;
  }

  lastDeleted = { task: tasks[index], index: index };
  tasks.splice(index, 1);
  saveTasks();
  renderTasks();
  showToast();
}

function showToast() {
  const toast = document.getElementById("toast");
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toast.classList.remove("show");
  }, 5000);
}

function undoDelete() {
  if (!lastDeleted) {
    return;
  }

  tasks.splice(lastDeleted.index, 0, lastDeleted.task);
  lastDeleted = null;
  document.getElementById("toast").classList.remove("show");
  saveTasks();
  renderTasks();
}

function editTaskO1d(id) {
  const task = tasks.find(function (t) {
    return t.id === id;
  });

  const newText = prompt("Edit task:", task.text);

  if (newText !== null && newText.trim() !== "") {
    task.text = newText.trim();
    saveTasks();
    renderTasks();
  }
}

function clearDone() {
  const doneCount = tasks.filter(function (t) {
    return t.status === "done";
  }).length;

  if (doneCount === 0) {
    alert("No completed tasks to clear");
    return;
  }

  if (confirm("Delete all " + doneCount + " completed tasks?")) {
    tasks = tasks.filter(function (t) {
      return t.status !== "done";
    });
    saveTasks();
    renderTasks();
  }
}

function renderTasks() {
  document.getElementById("todo").innerHTML = "";
  document.getElementById("progress").innerHTML = "";
  document.getElementById("done").innerHTML = "";

  const counts = { todo: 0, progress: 0, done: 0 };

  let list = tasks.slice();

  if (sortBy === "due") {
    list.sort(function (a, b) {
      if (!a.due && !b.due) return 0;
      if (!a.due) return 1;
      if (!b.due) return -1;
      return a.due.localeCompare(b.due);
    });
  }

  list.forEach(function (task) {
    counts[task.status]++;

    if (!task.text.toLowerCase().includes(searchTerm)) {
      return;
      if (filterPriority !== "all" && task.priority !== filterPriority) {
      return;
    }
    }

    const card = document.createElement("div");
    card.className = "task " + task.priority;
    card.draggable = true;

    card.addEventListener("dragstart", function (e) {
      e.dataTransfer.setData("text/plain", task.id);
      card.classList.add("dragging");
    });

    card.addEventListener("dragend", function () {
      card.classList.remove("dragging");
    });

    const span = document.createElement("span");
    span.textContent = task.text;
    if (task.category) {
      const catTag = document.createElement("small");
      catTag.className = "category " + task.category;
      catTag.textContent =
        task.category === "work" ? "💼 Work" :
        task.category === "study" ? "📚 Study" : "🏠 Personal";
      span.appendChild(catTag);
    }
    if (task.notes) {
      const noteTag = document.createElement("small");
      noteTag.className = "note";
      noteTag.textContent = "📝 " + task.notes;
      span.appendChild(noteTag);
    }
    if (task.due) {
      const dueTag = document.createElement("small");
      dueTag.className = "due";
      const today = new Date().toLocaleDateString("en-CA");
      if (task.due < today && task.status !== "done") {
        dueTag.textContent = "⚠️ Overdue: " + task.due;
        dueTag.classList.add("overdue");
      } else {
        dueTag.textContent = "📅 " + task.due;
      }
      span.appendChild(dueTag);
    }

    const actions = document.createElement("div");
    actions.className = "actions";

    const editBtn = document.createElement("button");
    editBtn.textContent = "✏️";
    editBtn.className = "edit-btn";
    editBtn.onclick = function () {
      editTask(task.id);
    };

    const delBtn = document.createElement("button");
    delBtn.textContent = "X";
    delBtn.className = "delete-btn";
    delBtn.onclick = function () {
      deleteTask(task.id);
    };
const order = ["todo", "progress", "done"];
    const index = order.indexOf(task.status);

    if (index > 0) {
      const backBtn = document.createElement("button");
      backBtn.textContent = "⬅️";
      backBtn.className = "move-btn";
      backBtn.onclick = function () {
        task.status = order[index - 1];
        saveTasks();
        renderTasks();
      };
      actions.appendChild(backBtn);
    }

    if (index < 2) {
      const nextBtn = document.createElement("button");
      nextBtn.textContent = "➡️";
      nextBtn.className = "move-btn";
      nextBtn.onclick = function () {
        task.status = order[index + 1];
        saveTasks();
        renderTasks();
      };
      actions.appendChild(nextBtn);
    }
    actions.appendChild(editBtn);
    actions.appendChild(delBtn);
    card.appendChild(span);
    card.appendChild(actions);
    document.getElementById(task.status).appendChild(card);
  });

  document.getElementById("count-todo").textContent = counts.todo;
  document.getElementById("count-progress").textContent = counts.progress;
  document.getElementById("count-done").textContent = counts.done;

  const total = counts.todo + counts.progress + counts.done;
  const percent = total === 0 ? 0 : Math.round((counts.done / total) * 100);
  document.getElementById("progressText").textContent = percent + "%";
  document.getElementById("progressFill").style.width = percent + "%";
  updateStats();
}

function setupDropZones() {
  ["todo", "progress", "done"].forEach(function (status) {
    const column = document.getElementById(status).parentElement;

    column.addEventListener("dragover", function (e) {
      e.preventDefault();
      column.classList.add("drag-over");
    });

    column.addEventListener("dragleave", function () {
      column.classList.remove("drag-over");
    });

    column.addEventListener("drop", function (e) {
      e.preventDefault();
      column.classList.remove("drag-over");

    const id = Number(e.dataTransfer.getData("text/plain"));
      const task = tasks.find(function (t) {
        return t.id === id;
      });

      if (task) {
        task.status = status;
        saveTasks();
        renderTasks();
      }
    });
  });
}
addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keypress", function (e) {
  if (e.key === "Enter") {
    addTask();
  }
});

searchInput.addEventListener("input", function () {
  searchTerm = searchInput.value.trim().toLowerCase();
  renderTasks();
});

clearDoneBtn.addEventListener("click", clearDone);
filterSelect.addEventListener("change", function () {
  filterPriority = filterSelect.value;
  renderTasks();
});

sortSelect.addEventListener("change", function () {
  sortBy = sortSelect.value;
  renderTasks();
});

if (localStorage.getItem("theme") === "light") {
  document.body.classList.add("light");
  themeBtn.textContent = "☀️";
}

themeBtn.addEventListener("click", function () {
  document.body.classList.toggle("light");
  const isLight = document.body.classList.contains("light");
  themeBtn.textContent = isLight ? "☀️" : "🌙";
  localStorage.setItem("theme", isLight ? "light" : "dark");
});
document.getElementById("undoBtn").addEventListener("click", undoDelete);
setupDropZones();
renderTasks();
function editTask(id) {
  const task = tasks.find(function (t) {
    return t.id === id;
  });

  const newText = prompt("Edit task:", task.text);

  if (newText === null) {
    return;
  }

  if (newText.trim() !== "") {
    task.text = newText.trim();
  }

  const newNotes = prompt("Edit note (leave empty to remove):", task.notes || "");

  if (newNotes !== null) {
    task.notes = newNotes.trim();
  }

  saveTasks();
  renderTasks();
}
function exportTasks() {
  const data = JSON.stringify(tasks, null, 2);
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "my-tasks.json";
  link.click();
  URL.revokeObjectURL(url);
}

function importTasks(file) {
  const reader = new FileReader();

  reader.onload = function () {
    try {
      const data = JSON.parse(reader.result);

      if (!Array.isArray(data)) {
        throw new Error("Invalid file");
      }

      const valid = data.filter(function (t) {
        return t && t.text && ["todo", "progress", "done"].includes(t.status);
      });

      if (!confirm("Replace your current tasks with " + valid.length + " imported tasks?")) {
        return;
      }

      tasks = valid;
      saveTasks();
      renderTasks();
    } catch (error) {
      alert("Invalid file. Please choose a file exported from this app.");
    }
  };

  reader.readAsText(file);
}

document.getElementById("exportBtn").addEventListener("click", exportTasks);

document.getElementById("importBtn").addEventListener("click", function () {
  document.getElementById("importFile").click();
});

document.getElementById("importFile").addEventListener("change", function (e) {
  if (e.target.files[0]) {
    importTasks(e.target.files[0]);
  }
  e.target.value = "";
});
function updateStats() {
  const today = new Date().toLocaleDateString("en-CA");
  let overdue = 0;
  let dueToday = 0;
  const catCount = { work: 0, study: 0, personal: 0 };

  tasks.forEach(function (t) {
    if (t.status !== "done" && t.due) {
      if (t.due < today) {
        overdue++;
      }
      if (t.due === today) {
        dueToday++;
      }
    }

    if (t.category && catCount[t.category] !== undefined) {
      catCount[t.category]++;
    }
  });

  let topCat = "-";
  let max = 0;
  const names = { work: "💼 Work", study: "📚 Study", personal: "🏠 Personal" };

  Object.keys(catCount).forEach(function (c) {
    if (catCount[c] > max) {
      max = catCount[c];
      topCat = names[c];
    }
  });

  document.getElementById("stat-total").textContent = tasks.length;
  document.getElementById("stat-overdue").textContent = overdue;
  document.getElementById("stat-today").textContent = dueToday;
  document.getElementById("stat-cat").textContent = topCat;
  document.getElementById("stat-overdue").parentElement.classList.toggle("warn", overdue > 0);
}
function updateNotifyBtn() {
  const btn = document.getElementById("notifyBtn");

  if (!("Notification" in window)) {
    btn.textContent = "🔔 Not supported";
    btn.disabled = true;
    return;
  }

  btn.textContent =
    Notification.permission === "granted" ? "🔔 Reminders on" : "🔔 Enable reminders";
}

function checkReminders() {
  if (!("Notification" in window) || Notification.permission !== "granted") {
    return;
  }

  const today = new Date().toLocaleDateString("en-CA");
  let notified = JSON.parse(localStorage.getItem("notified")) || {};

  if (notified.date !== today) {
    notified = { date: today, ids: [] };
  }

  tasks.forEach(function (t) {
    if (t.status === "done" || !t.due || t.due > today) {
      return;
    }
  if (notified.ids.includes(t.id)) {
      return;
    }

    try {
      new Notification(t.due < today ? "⚠️ Overdue task" : "📅 Task due today", {
        body: t.text
      });
      notified.ids.push(t.id);
    } catch (error) {
      console.log("Notification failed");
    }
  });

  localStorage.setItem("notified", JSON.stringify(notified));
}

document.getElementById("notifyBtn").addEventListener("click", function () {
  if (!("Notification" in window)) {
    return;
  }

  Notification.requestPermission().then(function () {
    updateNotifyBtn();
    checkReminders();
  });
});

updateNotifyBtn();
checkReminders();
setInterval(checkReminders, 60000);
window.getTasks = function () {
  return tasks;
};

window.setTasks = function (newTasks) {
  tasks = newTasks;
  localStorage.setItem("tasks", JSON.stringify(tasks));
  renderTasks();
};