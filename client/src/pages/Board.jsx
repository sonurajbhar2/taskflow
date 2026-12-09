import { useEffect, useMemo, useState, useCallback } from "react";
import api, { errMsg } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import ThemeToggle from "../components/ThemeToggle.jsx";
import TaskCard from "../components/TaskCard.jsx";
import TaskModal from "../components/TaskModal.jsx";
import { dueState } from "../components/Badges.jsx";

const COLUMNS = [
  { id: "todo", title: "To do" },
  { id: "in-progress", title: "In progress" },
  { id: "done", title: "Done" },
];
const byPos = (a, b) => a.position - b.position;

export default function Board() {
  const { user, logout } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [status, setStatus] = useState("loading"); // loading | ready | error
  const [toast, setToast] = useState("");
  const [modal, setModal] = useState(null); // { task?, defaultStatus? }
  const [confirmDel, setConfirmDel] = useState(null);
  const [drag, setDrag] = useState(null); // dragged task
  const [drop, setDrop] = useState(null); // { status, beforeId }
  const [q, setQ] = useState("");
  const [prio, setPrio] = useState("all");
  const [due, setDue] = useState("all");

  const flash = (m) => { setToast(m); setTimeout(() => setToast(""), 4000); };

  const load = useCallback(async () => {
    setStatus("loading");
    try { setTasks((await api.get("/tasks")).data); setStatus("ready"); }
    catch (e) { flash(errMsg(e)); setStatus("error"); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const filtering = q || prio !== "all" || due !== "all";
  const matches = useCallback((t) =>
    (!q || `${t.title} ${t.description}`.toLowerCase().includes(q.toLowerCase())) &&
    (prio === "all" || t.priority === prio) &&
    (due === "all" || (due === "none" ? !t.dueDate : t.status !== "done" && dueState(t.dueDate) === due)), [q, prio, due]);

  const grouped = useMemo(() => Object.fromEntries(COLUMNS.map((c) => [c.id, tasks.filter((t) => t.status === c.id).sort(byPos)])), [tasks]);

  // ---- move + persist order ----
  const moveTask = async (task, toStatus, beforeId = null) => {
    const prev = tasks;
    const lists = Object.fromEntries(COLUMNS.map((c) => [c.id, grouped[c.id].filter((t) => t._id !== task._id)]));
    const dest = lists[toStatus];
    const idx = beforeId ? dest.findIndex((t) => t._id === beforeId) : -1;
    dest.splice(idx === -1 ? dest.length : idx, 0, { ...task, status: toStatus });

    const changed = [];
    const next = [];
    for (const c of COLUMNS) lists[c.id].forEach((t, i) => {
      if (t.position !== i || t.status !== c.id) changed.push({ id: t._id, status: c.id, position: i });
      next.push({ ...t, status: c.id, position: i });
    });
    if (!changed.length) return;
    setTasks(next); // optimistic
    try { await api.put("/tasks/reorder", { items: changed }); }
    catch (e) { setTasks(prev); flash(`Couldn't save order: ${errMsg(e)}`); }
  };

  const stepMove = (task, dir) => {
    const i = COLUMNS.findIndex((c) => c.id === task.status);
    const target = COLUMNS[i + dir];
    if (target) moveTask(task, target.id);
  };

  const onColumnDragOver = (e, colId) => {
    if (!drag) return;
    e.preventDefault();
    const cards = [...e.currentTarget.querySelectorAll("[data-id]")].filter((el) => el.dataset.id !== drag._id);
    const next = cards.find((el) => { const r = el.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; });
    setDrop({ status: colId, beforeId: next?.dataset.id ?? null });
  };
  const onDrop = (e) => {
    e.preventDefault();
    if (drag && drop) moveTask(drag, drop.status, drop.beforeId);
    setDrag(null); setDrop(null);
  };

  // ---- CRUD ----
  const save = async (form) => {
    try {
      const body = { ...form, dueDate: form.dueDate || null };
      if (form._id) {
        const { data } = await api.put(`/tasks/${form._id}`, body);
        // If status changed in the form, append to the end of the new column
        setTasks((ts) => ts.map((t) => (t._id === data._id ? { ...data, position: t.status === data.status ? t.position : 1e6 } : t)));
        if (form.status !== tasks.find((t) => t._id === form._id)?.status) { await moveTask(data, data.status, null); }
      } else {
        const { data } = await api.post("/tasks", body);
        setTasks((ts) => [...ts, data]);
      }
      setModal(null);
    } catch (e) { throw new Error(errMsg(e)); }
  };
  const remove = async (task) => {
    const prev = tasks;
    setTasks((ts) => ts.filter((t) => t._id !== task._id));
    setConfirmDel(null); setModal(null);
    try { await api.delete(`/tasks/${task._id}`); } catch (e) { setTasks(prev); flash(errMsg(e)); }
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-7xl flex-col gap-4 p-4 sm:p-6">
      <header className="glass flex flex-wrap items-center gap-3 rounded-2xl px-4 py-3">
        <h1 className="text-xl font-bold">TaskFlow</h1>
        <span className="hidden text-sm opacity-70 sm:inline">Hi, {user.name}</span>
        <span className="flex-1" />
        <ThemeToggle />
        <button className="btn btn-ghost" onClick={logout}>Log out</button>
        <button className="btn btn-primary" onClick={() => setModal({ defaultStatus: "todo" })}>+ New task</button>
      </header>

      <section className="glass flex flex-wrap gap-2 rounded-2xl p-3" aria-label="Filters">
        <input className="field min-w-48 flex-1" type="search" placeholder="Search tasks…" aria-label="Search tasks" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="field w-auto" aria-label="Filter by priority" value={prio} onChange={(e) => setPrio(e.target.value)}>
          <option value="all">All priorities</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
        </select>
        <select className="field w-auto" aria-label="Filter by due date" value={due} onChange={(e) => setDue(e.target.value)}>
          <option value="all">Any due date</option><option value="overdue">Overdue</option><option value="today">Due today</option><option value="upcoming">Upcoming</option><option value="none">No due date</option>
        </select>
        {filtering && <button className="btn btn-ghost" onClick={() => { setQ(""); setPrio("all"); setDue("all"); }}>Clear</button>}
      </section>

      {status === "loading" && (
        <div className="grid flex-1 gap-4 md:grid-cols-3" role="status" aria-label="Loading tasks">
          {COLUMNS.map((c) => <div key={c.id} className="glass h-64 animate-pulse rounded-3xl" />)}
        </div>
      )}
      {status === "error" && (
        <div className="glass grid flex-1 place-items-center rounded-3xl p-10 text-center">
          <div><p className="mb-3 font-medium">We couldn't load your tasks.</p><button className="btn btn-primary" onClick={load}>Try again</button></div>
        </div>
      )}

      {status === "ready" && (
        <main className="grid flex-1 items-start gap-4 md:grid-cols-3">
          {COLUMNS.map((col) => {
            const visible = grouped[col.id].filter(matches);
            const isTarget = drop?.status === col.id;
            return (
              <section
                key={col.id}
                aria-labelledby={`h-${col.id}`}
                onDragOver={(e) => onColumnDragOver(e, col.id)}
                onDrop={onDrop}
                className={`glass min-h-40 rounded-3xl p-3 transition ${isTarget ? "ring-2 ring-indigo-500" : ""}`}
              >
                <div className="mb-3 flex items-center gap-2 px-1">
                  <h2 id={`h-${col.id}`} className="font-semibold">{col.title}</h2>
                  <span className="rounded-full bg-black/10 px-2 text-xs dark:bg-white/15">{visible.length}</span>
                  <button className="btn btn-ghost ml-auto !px-2 !py-0.5" onClick={() => setModal({ defaultStatus: col.id })} aria-label={`Add task to ${col.title}`}>+</button>
                </div>
                <div className="flex flex-col gap-2">
                  {visible.map((t, i) => (
                    <div key={t._id}>
                      {isTarget && drop.beforeId === t._id && <div className="mb-2 h-1 rounded bg-indigo-500" />}
                      <TaskCard
                        task={t}
                        dragging={drag?._id === t._id}
                        onDragStart={setDrag}
                        onDragEnd={() => { setDrag(null); setDrop(null); }}
                        onOpen={(task) => setModal({ task })}
                        onMove={stepMove}
                        canLeft={col.id !== COLUMNS[0].id}
                        canRight={col.id !== COLUMNS.at(-1).id}
                      />
                    </div>
                  ))}
                  {isTarget && !drop.beforeId && <div className="h-1 rounded bg-indigo-500" />}
                  {!visible.length && <p className="px-2 py-6 text-center text-sm opacity-60">{filtering ? "No matching tasks" : "Nothing here yet"}</p>}
                </div>
              </section>
            );
          })}
        </main>
      )}

      {modal && <TaskModal key={modal.task?._id || "new"} task={modal.task} defaultStatus={modal.defaultStatus} onClose={() => setModal(null)} onSave={save} onDelete={setConfirmDel} />}

      {confirmDel && <ConfirmDelete task={confirmDel} onCancel={() => setConfirmDel(null)} onConfirm={() => remove(confirmDel)} />}

      {toast && <div role="alert" className="glass fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-xl px-4 py-2 text-sm text-red-700 dark:text-red-300">{toast}</div>}
    </div>
  );
}

function ConfirmDelete({ task, onCancel, onConfirm }) {
  const ref = (el) => { if (el && !el.open) el.showModal(); };
  return (
    <dialog ref={ref} aria-labelledby="del-title" onClose={onCancel} className="glass rounded-3xl p-6">
      <h1 id="del-title" className="text-lg font-bold">Delete “{task.title}”?</h1>
      <p className="mt-1 text-sm opacity-70">This can't be undone.</p>
      <form method="dialog" className="mt-4 flex justify-end gap-2">
        <button className="btn btn-ghost" autoFocus>Cancel</button>
        <button type="button" className="btn bg-red-600 text-white hover:bg-red-500" onClick={onConfirm}>Delete</button>
      </form>
    </dialog>
  );
}
