import { PriorityBadge, DueBadge } from "./Badges.jsx";

export default function TaskCard({ task, dragging, onDragStart, onDragEnd, onOpen, onMove, canLeft, canRight }) {
  return (
    <article
      draggable
      onDragStart={(e) => { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", task._id); onDragStart(task); }}
      onDragEnd={onDragEnd}
      data-id={task._id}
      className={`glass cursor-grab rounded-2xl p-3 transition active:cursor-grabbing ${dragging ? "opacity-40" : "hover:-translate-y-0.5"}`}
    >
      <button type="button" onClick={() => onOpen(task)} className="block w-full rounded text-left focus-visible:outline-2 focus-visible:outline-indigo-500">
        <h3 className="font-medium">{task.title}</h3>
        {task.description && <p className="mt-1 line-clamp-2 text-sm opacity-70">{task.description}</p>}
      </button>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <PriorityBadge priority={task.priority} />
        <DueBadge date={task.dueDate} done={task.status === "done"} />
        {/* Keyboard / touch alternative to dragging */}
        <span className="ml-auto flex gap-1">
          <button type="button" className="btn btn-ghost !px-2 !py-0.5" disabled={!canLeft} onClick={() => onMove(task, -1)} aria-label={`Move "${task.title}" to previous column`}>←</button>
          <button type="button" className="btn btn-ghost !px-2 !py-0.5" disabled={!canRight} onClick={() => onMove(task, 1)} aria-label={`Move "${task.title}" to next column`}>→</button>
        </span>
      </div>
    </article>
  );
}
