const STORAGE_KEY = "tuesday_board_v1";

function loadBoard() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : structuredClone(DEFAULT_DATA);
  } catch (e) {
    console.error("Failed to load board:", e);
    return structuredClone(DEFAULT_DATA);
  }
}

function saveBoard(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function exportBoardJSON(data) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `tuesday-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}
