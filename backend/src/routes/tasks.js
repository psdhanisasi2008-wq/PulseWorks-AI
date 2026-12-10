import { Router } from "express";
import mongoose from "mongoose";
import Task from "../models/Tasks.js";

const router = Router();

router.get("/", (req, res) => {
  Task.find({ userId: req.user.userId })
    .sort({ _id: -1 })
    .then((tasks) => {
      res.json(tasks);
    })
    .catch((error) => {
      console.error("Get tasks error:", error);
      res.status(500).json({ message: "Could not load tasks." });
    });
});

router.get("/:id", (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid task ID." });
  }

  Task.findOne({
    _id: req.params.id,
    userId: req.user.userId,
  })
    .then((task) => {
      if (!task) {
        return res.status(404).json({ message: "Task not found." });
      }

      res.json(task);
    })
    .catch((error) => {
      console.error("Get task error:", error);
      res.status(500).json({ message: "Could not load task." });
    });
});


router.post("/", (req, res) => {
  const { title, description, status, priority, dueDate } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ message: "Task title is required." });
  }

  Task.create({
    title: title.trim(),
    description: description || "",
    status: status || "To do",
    priority: priority || "Medium",
    dueDate: dueDate || null,
    userId: req.user.userId,
  })
    .then((task) => {
      res.status(201).json(task);
    })
    .catch((error) => {
      console.error("Create task error:", error);
      res.status(500).json({ message: "Could not create task." });
    });
});


router.put("/:id", (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid task ID." });
  }

  const { title, description, status, priority, dueDate } = req.body;
  const updates = {};

  if (title !== undefined) updates.title = title.trim();
  if (description !== undefined) updates.description = description;
  if (status !== undefined) updates.status = status;
  if (priority !== undefined) updates.priority = priority;
  if (dueDate !== undefined) updates.dueDate = dueDate || null;

  Task.findOneAndUpdate(
    {
      _id: req.params.id,
      userId: req.user.userId,
    },
    { $set: updates },
    { new: true, runValidators: true }
  )
    .then((task) => {
      if (!task) {
        return res.status(404).json({ message: "Task not found." });
      }

      res.json(task);
    })
    .catch((error) => {
      console.error("Update task error:", error);
      res.status(500).json({ message: "Could not update task." });
    });
});

router.delete("/:id", (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "Invalid task ID." });
  }

  Task.findOneAndDelete({
    _id: req.params.id,
    userId: req.user.userId,
  })
    .then((task) => {
      if (!task) {
        return res.status(404).json({ message: "Task not found." });
      }

      res.json({ message: "Task deleted successfully." });
    })
    .catch((error) => {
      console.error("Delete task error:", error);
      res.status(500).json({ message: "Could not delete task." });
    });
});

export default router;