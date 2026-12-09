const STATUS_OPTIONS = [
  { label: "Not Started", color: "#c4c4c4" },
  { label: "Working on it", color: "#fdab3d" },
  { label: "Stuck", color: "#e2445c" },
  { label: "Done", color: "#00c875" }
];

const PRIORITY_OPTIONS = [
  { label: "Low", color: "#579bfc" },
  { label: "Medium", color: "#a25ddc" },
  { label: "High", color: "#e2445c" }
];

const GROUP_COLORS = ["#0073ea", "#00c875", "#a25ddc", "#fdab3d", "#ff3d57"];

const DEFAULT_DATA = {
  groups: [
    {
      id: "g1",
      title: "This Week",
      color: "#0073ea",
      tasks: [
        { id: "t1", title: "Set up tuesday repo on GitHub", owner: "Me", status: "Done", priority: "High", due: "2026-12-09" },
        { id: "t2", title: "Customize columns & colors", owner: "Me", status: "Working on it", priority: "Medium", due: "2026-12-11" },
        { id: "t3", title: "Enable GitHub Pages hosting", owner: "Team", status: "Not Started", priority: "Low", due: "2026-12-14" }
      ]
    },
    {
      id: "g2",
      title: "Backlog",
      color: "#a25ddc",
      tasks: [
        { id: "t4", title: "Connect cloud database (optional)", owner: "Me", status: "Stuck", priority: "Medium", due: "2026-12-20" }
      ]
    }
  ]
};

function getColor(list, label) {
  const found = list.find(item => item.label === label);
  return found ? found.color : "#c4c4c4";
}

function nextOption(list, currentLabel) {
  const idx = list.findIndex(item => item.label === currentLabel);
  return list[(idx + 1) % list.length].label;
}
