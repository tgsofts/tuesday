let boardData = loadBoard();
let currentView = "table";
let draggedItem = null;

function render() {
  saveBoard(boardData);
  const filters = {
    query: document.getElementById("searchInput").value.trim(),
    status: document.getElementById("statusFilter").value
  };

  const container = document.getElementById("appContainer");
  if (currentView === "table") {
    renderTableView(container, boardData, filters);
  } else {
    renderKanbanView(container, boardData, filters);
  }

  updateStats();
}

function updateStats() {
  const allTasks = boardData.groups.flatMap(g => g.tasks);
  const done = allTasks.filter(t => t.status === "Done").length;
  document.getElementById("boardStats").textContent = `${done} / ${allTasks.length} items done`;
}

function handleAddTask(e, groupId) {
  e.preventDefault();
  const input = e.target.querySelector("input");
  const title = input.value.trim();
  if (!title) return;

  const group = boardData.groups.find(g => g.id === groupId);
  group.tasks.push({
    id: "t" + Date.now(),
    title,
    owner: "Me",
    status: "Not Started",
    priority: "Medium",
    due: ""
  });
  render();
}

function updateTask(groupId, taskId, field, value) {
  const group = boardData.groups.find(g => g.id === groupId);
  const task = group?.tasks.find(t => t.id === taskId);
  if (task) {
    task[field] = value;
    render();
  }
}

function cycleTaskField(groupId, taskId, field) {
  const group = boardData.groups.find(g => g.id === groupId);
  const task = group?.tasks.find(t => t.id === taskId);
  if (!task) return;

  const list = field === "status" ? STATUS_OPTIONS : PRIORITY_OPTIONS;
  task[field] = nextOption(list, task[field]);
  render();
}

function deleteTask(groupId, taskId) {
  const group = boardData.groups.find(g => g.id === groupId);
  if (group) {
    group.tasks = group.tasks.filter(t => t.id !== taskId);
    render();
  }
}

function renameGroup(groupId, newTitle) {
  const group = boardData.groups.find(g => g.id === groupId);
  if (group && newTitle.trim()) {
    group.title = newTitle.trim();
    saveBoard(boardData);
  }
}

function deleteGroup(groupId) {
  if (!confirm("Delete this entire group and its tasks?")) return;
  boardData.groups = boardData.groups.filter(g => g.id !== groupId);
  render();
}

// Drag & Drop for Kanban
function handleKanbanDragStart(e, groupId, taskId) {
  draggedItem = { groupId, taskId };
}

function handleKanbanDrop(e, newStatus) {
  e.preventDefault();
  if (!draggedItem) return;
  updateTask(draggedItem.groupId, draggedItem.taskId, "status", newStatus);
  draggedItem = null;
}

// Topbar & Tab Event Listeners
document.getElementById("addGroupBtn").onclick = () => {
  const title = prompt("New group name:", "New Group");
  if (!title) return;
  const color = GROUP_COLORS[boardData.groups.length % GROUP_COLORS.length];
  boardData.groups.push({ id: "g" + Date.now(), title, color, tasks: [] });
  render();
};

document.getElementById("searchInput").oninput = render;
document.getElementById("statusFilter").onchange = render;
document.getElementById("exportBtn").onclick = () => exportBoardJSON(boardData);

document.getElementById("importInput").onchange = e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      boardData = JSON.parse(ev.target.result);
      render();
    } catch {
      alert("Invalid JSON file.");
    }
  };
  reader.readAsText(file);
};

document.getElementById("resetBtn").onclick = () => {
  if (confirm("Reset board to default sample tasks?")) {
    boardData = structuredClone(DEFAULT_DATA);
    render();
  }
};

document.querySelectorAll(".tab").forEach(tab => {
  tab.onclick = () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    currentView = tab.dataset.view;
    render();
  };
});

render();
