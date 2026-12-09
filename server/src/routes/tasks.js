import { Router } from "express";
import Task from "../models/Task.js";
import auth from "../middleware/auth.js";

const router = Router();
router.use(auth);
const wrap = (fn) => (req, res, next) => fn(req, res).catch(next);
const pick = ({ title, description, status, priority, dueDate }) => ({ title, description, status, priority, dueDate: dueDate || null });

router.get("/", wrap(async (req, res) => {
  res.json(await Task.find({ user: req.userId }).sort({ status: 1, position: 1 }));
}));

router.post("/", wrap(async (req, res) => {
  const status = req.body.status || "todo";
  const last = await Task.findOne({ user: req.userId, status }).sort({ position: -1 });
  const task = await Task.create({ ...pick(req.body), status, user: req.userId, position: last ? last.position + 1 : 0 });
  res.status(201).json(task);
}));

// Must be declared before "/:id" so "reorder" isn't treated as an id.
router.put("/reorder", wrap(async (req, res) => {
  const items = Array.isArray(req.body.items) ? req.body.items : [];
  if (items.length) {
    await Task.bulkWrite(items.map((i) => ({
      updateOne: { filter: { _id: i.id, user: req.userId }, update: { $set: { status: i.status, position: i.position } } },
    })));
  }
  res.json({ ok: true });
}));

router.put("/:id", wrap(async (req, res) => {
  const task = await Task.findOneAndUpdate({ _id: req.params.id, user: req.userId }, pick(req.body), { new: true, runValidators: true });
  if (!task) return res.status(404).json({ message: "Task not found" });
  res.json(task);
}));

router.delete("/:id", wrap(async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!task) return res.status(404).json({ message: "Task not found" });
  res.json({ ok: true });
}));

export default router;
