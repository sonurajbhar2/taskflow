import { useEffect, useRef, useState } from "react";

const empty = { title: "", description: "", priority: "medium", dueDate: "", status: "todo" };

// Native <dialog> opened with showModal(): inert page, focus containment, Esc and focus-return come for free.
export default function TaskModal({ task, defaultStatus, onClose, onSave, onDelete }) {
  const ref = useRef(null);
  const [form, setForm] = useState(() => task ? { ...task, dueDate: task.dueDate?.slice(0, 10) || "" } : { ...empty, status: defaultStatus || "todo" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => { ref.current?.showModal(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try { await onSave(form); }
    catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby="task-modal-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()} // light dismiss
      className="glass w-[min(32rem,calc(100vw-2rem))] rounded-3xl p-0"
    >
      <form onSubmit={submit} className="space-y-4 p-6">
        <h1 id="task-modal-title" className="text-xl font-bold">{task ? "Edit task" : "New task"}</h1>
        <label className="block text-sm">Title
          <input className="field mt-1" required maxLength={120} autoFocus value={form.title} onChange={set("title")} />
        </label>
        <label className="block text-sm">Description
          <textarea className="field mt-1" rows={3} maxLength={1000} value={form.description} onChange={set("description")} />
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <label className="block text-sm">Priority
            <select className="field mt-1" value={form.priority} onChange={set("priority")}>
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
            </select>
          </label>
          <label className="block text-sm">Status
            <select className="field mt-1" value={form.status} onChange={set("status")}>
              <option value="todo">To do</option><option value="in-progress">In progress</option><option value="done">Done</option>
            </select>
          </label>
          <label className="block text-sm">Due date
            <input className="field mt-1" type="date" value={form.dueDate} onChange={set("dueDate")} />
          </label>
        </div>
        {error && <p role="alert" className="text-sm text-red-600 dark:text-red-300">{error}</p>}
        <div className="flex flex-wrap items-center gap-2">
          {task && <button type="button" className="btn btn-ghost text-red-600 dark:text-red-300" onClick={() => onDelete(task)}>Delete</button>}
          <span className="flex-1" />
          <button type="button" className="btn btn-ghost" onClick={() => ref.current.close()}>Cancel</button>
          <button className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Save"}</button>
        </div>
      </form>
    </dialog>
  );
}
