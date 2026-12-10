
import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },

  owner: {
    type: String,
    default: "",
    trim: true,
  },

  status: {
    type: String,
    enum: ["To do", "In progress", "Done"],
    default: "To do",
  },

  description: {
    type: String,
    default: "",
  },

  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
});

const Task = mongoose.model("Task", taskSchema, "Tasks");

export default Task;
