function renderTableView(container, data, filters) {
  container.innerHTML = "";

  data.groups.forEach(group => {
    const filteredTasks = group.tasks.filter(t => matchesFilter(t, filters));

    const section = document.createElement("section");
    section.className = "group";
    section.style.borderLeft = `6px solid ${group.color}`;

    section.innerHTML = `
      <div class="group-header">
        <input class="group-title" style="color:${group.color}" value="${escapeHtml(group.title)}"
               onchange="renameGroup('${group.id}', this.value)" />
        <button class="del-btn" title="Delete group" onclick="deleteGroup('${group.id}')">✕</button>
      </div>
      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Owner</th>
            <th>Status</th>
            <th>Priority</th>
            <th>Due Date</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          ${filteredTasks.map(task => `
            <tr>
              <td><input class="cell-input" value="${escapeHtml(task.title)}"
                         onchange="updateTask('${group.id}', '${task.id}', 'title', this.value)" /></td>
              <td><input class="cell-input center-input" value="${escapeHtml(task.owner)}"
                         onchange="updateTask('${group.id}', '${task.id}', 'owner', this.value)" /></td>
              <td>
                <button class="pill" style="background:${getColor(STATUS_OPTIONS, task.status)}"
                        onclick="cycleTaskField('${group.id}', '${task.id}', 'status')">
                  ${task.status}
                </button>
              </td>
              <td>
                <button class="pill" style="background:${getColor(PRIORITY_OPTIONS, task.priority)}"
                        onclick="cycleTaskField('${group.id}', '${task.id}', 'priority')">
                  ${task.priority}
                </button>
              </td>
              <td><input type="date" class="cell-input center-input" value="${task.due || ""}"
                         onchange="updateTask('${group.id}', '${task.id}', 'due', this.value)" /></td>
              <td><button class="del-btn" onclick="deleteTask('${group.id}', '${task.id}')">🗑</button></td>
            </tr>
          `).join("")}
        </tbody>
      </table>
      <form class="add-row" onsubmit="handleAddTask(event, '${group.id}')">
        <input type="text" placeholder="+ Add item to ${escapeHtml(group.title)}..." required />
        <button type="submit" class="btn btn-secondary">Add</button>
      </form>
    `;

    container.appendChild(section);
  });
}

function renderKanbanView(container, data, filters) {
  const board = document.createElement("div");
  board.className = "kanban-board";

  STATUS_OPTIONS.forEach(statusObj => {
    const cards = [];
    data.groups.forEach(group => {
      group.tasks.forEach(task => {
        if (task.status === statusObj.label && matchesFilter(task, filters)) {
          cards.push({ group, task });
        }
      });
    });

    const col = document.createElement("div");
    col.className = "kanban-col";
    col.ondragover = e => e.preventDefault();
    col.ondrop = e => handleKanbanDrop(e, statusObj.label);

    col.innerHTML = `
      <div class="kanban-col-header" style="background:${statusObj.color}">
        <span>${statusObj.label}</span>
        <span>${cards.length}</span>
      </div>
      ${cards.map(({ group, task }) => `
        <div class="kanban-card" draggable="true"
             ondragstart="handleKanbanDragStart(event, '${group.id}', '${task.id}')">
          <div class="kanban-card-title">${escapeHtml(task.title)}</div>
          <div class="kanban-meta">
            <span>${escapeHtml(task.owner || "Unassigned")} • ${escapeHtml(group.title)}</span>
            <span class="badge" style="background:${getColor(PRIORITY_OPTIONS, task.priority)}">${task.priority}</span>
          </div>
        </div>
      `).join("")}
    `;

    board.appendChild(col);
  });

  container.innerHTML = "";
  container.appendChild(board);
}

function matchesFilter(task, { query, status }) {
  const matchesStatus = status === "ALL" || task.status === status;
  const q = query.toLowerCase();
  const matchesQuery = !q || task.title.toLowerCase().includes(q) || (task.owner || "").toLowerCase().includes(q);
  return matchesStatus && matchesQuery;
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}
