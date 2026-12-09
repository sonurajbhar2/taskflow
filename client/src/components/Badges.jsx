const PRIORITY = {
  high: "bg-red-500/20 text-red-800 dark:text-red-300",
  medium: "bg-amber-500/20 text-amber-900 dark:text-amber-300",
  low: "bg-emerald-500/20 text-emerald-900 dark:text-emerald-300",
};

export const PriorityBadge = ({ priority }) => (
  <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${PRIORITY[priority]}`}>{priority}</span>
);

const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };

export function dueState(date) {
  if (!date) return null;
  const diff = Math.round((startOfDay(date) - startOfDay(new Date())) / 864e5);
  if (diff < 0) return "overdue";
  if (diff === 0) return "today";
  return "upcoming";
}

export function DueBadge({ date, done }) {
  if (!date) return null;
  const state = done ? "upcoming" : dueState(date);
  const cls = { overdue: "bg-red-500/20 text-red-800 dark:text-red-300", today: "bg-amber-500/20 text-amber-900 dark:text-amber-300", upcoming: "bg-slate-500/15" }[state];
  const label = new Date(date).toLocaleDateString(undefined, { month: "short", day: "numeric", timeZone: "UTC" });
  return <span className={`rounded-full px-2 py-0.5 text-xs ${cls}`}>{!done && state === "overdue" ? "Overdue · " : !done && state === "today" ? "Due today · " : "📅 "}{label}</span>;
}
