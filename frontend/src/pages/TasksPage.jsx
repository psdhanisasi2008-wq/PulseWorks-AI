
import { useEffect, useMemo, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import api from "../api";

const EMPTY_FORM = {
  title: "",
  description: "",
  status: "To do",
  priority: "Medium",
  dueDate: "",
};

function getTaskId(task) {
  return task._id || task.id;
}

function normalizeStatus(status) {
  const value = String(status || "").toLowerCase();

  if (value.includes("done") || value.includes("complete")) {
    return "Done";
  }

  if (
    value.includes("doing") ||
    value.includes("progress") ||
    value.includes("running")
  ) {
    return "Doing";
  }

  return "To do";
}

function loadErrorMessage(error, fallback) {
  return error.response?.data?.message || error.message || fallback;
}

function TasksPage() {
  const navigate = useNavigate();
  const { searchTerm = "" } = useOutletContext() || {};

  const [tasks, setTasks] = useState([]);
  const [activeFilter, setActiveFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Workspace states
  const [workspaces, setWorkspaces] = useState([]);
  const [workspaceName, setWorkspaceName] = useState("");
  const [showWorkspaceForm, setShowWorkspaceForm] = useState(false);
  const [workspaceLoading, setWorkspaceLoading] = useState(false);
  const [workspaceMessage, setWorkspaceMessage] = useState("");
  const [workspaceError, setWorkspaceError] = useState("");
  const [workspaceListLoading, setWorkspaceListLoading] = useState(true);

  // Load tasks
  function loadTasks() {
    setLoading(true);
    setError("");

    api.get("/tasks")
      .then((response) => {
        const data = response.data;

        const taskList = Array.isArray(data)
          ? data
          : Array.isArray(data.tasks)
            ? data.tasks
            : [];

        setTasks(taskList);
      })
      .catch((err) => {
        setError(loadErrorMessage(err, "Could not load tasks."));
      })
      .finally(() => {
        setLoading(false);
      });
  }

  // Load user's workspaces
  function loadWorkspaces() {
    setWorkspaceListLoading(true);
    setWorkspaceError("");

    api.get("/workspaces")
      .then((response) => {
        const data = response.data;

        setWorkspaces(
          Array.isArray(data.workspaces) ? data.workspaces : []
        );
      })
      .catch((err) => {
        setWorkspaceError(
          loadErrorMessage(err, "Could not load workspaces.")
        );
      })
      .finally(() => {
        setWorkspaceListLoading(false);
      });
  }

  useEffect(() => {
    loadTasks();
    loadWorkspaces();
  }, []);

  // Search and filter tasks
  const filteredTasks = useMemo(() => {
    const search = String(searchTerm).trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesSearch =
        !search ||
        String(task.title || "").toLowerCase().includes(search) ||
        String(task.description || "").toLowerCase().includes(search) ||
        String(task.owner || "").toLowerCase().includes(search) ||
        String(task.status || "").toLowerCase().includes(search) ||
        String(task.priority || "").toLowerCase().includes(search);

      const matchesStatus =
        activeFilter === "All" ||
        normalizeStatus(task.status) === activeFilter;

      return matchesSearch && matchesStatus;
    });
  }, [tasks, searchTerm, activeFilter]);

  // Open create task form
  function openAddForm() {
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setError("");
    setShowForm(true);
  }

  // Open edit task form
  function openEditForm(task) {
    setEditingId(getTaskId(task));

    setFormData({
      title: task.title || "",
      description: task.description || "",
      status: normalizeStatus(task.status),
      priority: task.priority || "Medium",
      dueDate: task.dueDate
        ? String(task.dueDate).slice(0, 10)
        : "",
    });

    setError("");
    setShowForm(true);
  }

  // Close task form
  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setError("");
  }

  // Handle task form inputs
  function handleFormChange(e) {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Create or update task
  function handleSaveTask(e) {
    e.preventDefault();
    setError("");

    if (!formData.title.trim()) {
      setError("Please enter a task title.");
      return;
    }

    const taskData = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      status: formData.status === "Doing" ? "In progress" : formData.status,
      priority: formData.priority,
      dueDate: formData.dueDate || null,
    };

    setSaving(true);

    const request = editingId !== null
      ? api.put(`/tasks/${editingId}`, taskData)
      : api.post("/tasks", taskData);

    request
      .then(() => {
        closeForm();
        loadTasks();
      })
      .catch((err) => {
        setError(loadErrorMessage(err, "Could not save the task."));
      })
      .finally(() => {
        setSaving(false);
      });
  }

  // Delete task
  function handleDeleteTask(task) {
    const taskId = getTaskId(task);

    if (!taskId) {
      setError("This task does not have an ID.");
      return;
    }

    if (!window.confirm("Are you sure you want to delete this task?")) {
      return;
    }

    api.delete(`/tasks/${taskId}`)
      .then(() => {
        setTasks((previous) =>
          previous.filter((item) => getTaskId(item) !== taskId)
        );
      })
      .catch((err) => {
        setError(loadErrorMessage(err, "Could not delete the task."));
      });
  }

  // Open workspace form
  function openWorkspaceForm() {
    setWorkspaceName("");
    setWorkspaceError("");
    setWorkspaceMessage("");
    setShowWorkspaceForm(true);
  }

  // Close workspace form
  function closeWorkspaceForm() {
    setShowWorkspaceForm(false);
    setWorkspaceName("");
    setWorkspaceError("");
  }

  // Create workspace
  function handleCreateWorkspace(e) {
    e.preventDefault();

    setWorkspaceError("");
    setWorkspaceMessage("");

    if (!workspaceName.trim()) {
      setWorkspaceError("Please enter a workspace name.");
      return;
    }

    setWorkspaceLoading(true);

    api.post("/workspaces", {
      name: workspaceName.trim(),
    })
      .then((response) => {
        setWorkspaceMessage(
          response.data.message || "Workspace created successfully."
        );

        closeWorkspaceForm();
        loadWorkspaces();
      })
      .catch((err) => {
        setWorkspaceError(
          loadErrorMessage(err, "Unable to create workspace.")
        );
      })
      .finally(() => {
        setWorkspaceLoading(false);
      });
  }

  return (
    <section className="tasks-page">

      <div className="tasks-header">
        <div>
          <h1>Tasks</h1>
          <p>Manage and track your tasks.</p>
        </div>

        <div>
          <button
            type="button"
            className="primary-button"
            onClick={openAddForm}
          >
            + New Task
          </button>

          {" "}

          <button
            type="button"
            className="primary-button"
            onClick={openWorkspaceForm}
          >
            + Create Workspace
          </button>
        </div>
      </div>

      {/* My Workspaces */}
      <div style={{ marginBottom: "20px" }}>
        <h2>My Workspaces</h2>

        {workspaceMessage && (
          <p>{workspaceMessage}</p>
        )}

        {workspaceError && !showWorkspaceForm && (
          <p className="form-error">{workspaceError}</p>
        )}

        {workspaceListLoading ? (
          <p>Loading workspaces...</p>
        ) : workspaces.length === 0 ? (
          <p>No workspaces found. Create your first workspace.</p>
        ) : (
          <div className="tasks-grid">
            {workspaces.map((workspace) => (
              <article className="task-card" key={workspace._id}>
                <h3>{workspace.name}</h3>

                <p>
                  Members: {workspace.members?.length || 0}
                </p>

                <p>
                  Created:{" "}
                  {workspace.createdAt
                    ? new Date(workspace.createdAt).toLocaleDateString()
                    : "Not available"}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>

      <div className="task-filters">
        {["All", "To do", "Doing", "Done"].map((filter) => (
          <button
            key={filter}
            type="button"
            className={
              activeFilter === filter
                ? "task-filter active"
                : "task-filter"
            }
            onClick={() => setActiveFilter(filter)}
          >
            {filter}
          </button>
        ))}
      </div>

      {error && !showForm && (
        <p className="form-error">{error}</p>
      )}

      {loading ? (
        <p>Loading tasks...</p>
      ) : filteredTasks.length === 0 ? (
        <p className="empty-tasks">
          {searchTerm.trim()
            ? `No tasks found for "${searchTerm}".`
            : "No tasks found."}
        </p>
      ) : (
        <div className="tasks-grid">
          {filteredTasks.map((task) => {
            const taskId = getTaskId(task);

            return (
              <article className="task-card" key={taskId}>
                <div className="task-card-top">
                  <span className="task-status">
                    {normalizeStatus(task.status)}
                  </span>

                  <span className="task-priority">
                    {task.priority || "Medium"}
                  </span>
                </div>

                <h3>{task.title}</h3>

                <p>{task.description || "No description provided."}</p>

                {task.dueDate && (
                  <p className="task-due-date">
                    Due: {String(task.dueDate).slice(0, 10)}
                  </p>
                )}

                <div className="task-card-actions">
                  <button
                    type="button"
                    onClick={() => navigate(`/tasks/${taskId}`)}
                  >
                    View
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditForm(task)}
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteTask(task)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create Workspace Form */}
      {showWorkspaceForm && (
        <div className="modal-overlay">
          <div className="task-modal">
            <div className="modal-header">
              <h2>Create Workspace</h2>

              <button
                type="button"
                onClick={closeWorkspaceForm}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCreateWorkspace}>
              <label htmlFor="workspace-name">
                Workspace Name
              </label>

              <input
                id="workspace-name"
                type="text"
                value={workspaceName}
                onChange={(e) => {
                  setWorkspaceName(e.target.value);
                  setWorkspaceError("");
                }}
                placeholder="Enter workspace name"
                required
              />

              {workspaceError && (
                <p className="form-error">{workspaceError}</p>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={closeWorkspaceForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={workspaceLoading}
                >
                  {workspaceLoading
                    ? "Creating..."
                    : "Create Workspace"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create and Edit Task Form */}
      {showForm && (
        <div className="modal-overlay">
          <div className="task-modal">
            <div className="modal-header">
              <h2>
                {editingId !== null ? "Edit Task" : "New Task"}
              </h2>

              <button
                type="button"
                onClick={closeForm}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveTask}>
              <label htmlFor="task-title">Title</label>

              <input
                id="task-title"
                name="title"
                value={formData.title}
                onChange={handleFormChange}
                placeholder="Enter task title"
                required
              />

              <label htmlFor="task-description">Description</label>

              <textarea
                id="task-description"
                name="description"
                value={formData.description}
                onChange={handleFormChange}
                placeholder="Enter task description"
                rows="4"
              />

              <label htmlFor="task-status">Status</label>

              <select
                id="task-status"
                name="status"
                value={formData.status}
                onChange={handleFormChange}
              >
                <option value="To do">To do</option>
                <option value="Doing">Doing</option>
                <option value="Done">Done</option>
              </select>

              <label htmlFor="task-priority">Priority</label>

              <select
                id="task-priority"
                name="priority"
                value={formData.priority}
                onChange={handleFormChange}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>

              <label htmlFor="task-due-date">Due date</label>

              <input
                id="task-due-date"
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleFormChange}
              />

              {error && (
                <p className="form-error">{error}</p>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  className="primary-button"
                  type="submit"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId !== null
                      ? "Save Changes"
                      : "Save Task"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </section>
  );
}

export default TasksPage;
