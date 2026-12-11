import { useEffect, useState } from "react";

function AnalyticsPage() {
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    fetch("https://pulseworks-ai-obv7.onrender.com/api/tasks")
      .then((res) => res.json())
      .then((data) => setTasks(Array.isArray(data) ? data : data.tasks || []))
      .catch((error) => console.error(error));
  }, []);

  const completed = tasks.filter(
    (task) => task.status?.toLowerCase() === "completed"
  ).length;

  const pending = tasks.length - completed;

  const completionRate = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  return (
    <div className="analytics-page">
      <h1>Analytics</h1>
      <p>Track your workspace task performance.</p>

      <div className="dashboard-stats">
        <div className="stat-card">
          <h3>Total Tasks</h3>
          <h2>{tasks.length}</h2>
        </div>

        <div className="stat-card">
          <h3>Completed</h3>
          <h2>{completed}</h2>
        </div>

        <div className="stat-card">
          <h3>Pending</h3>
          <h2>{pending}</h2>
        </div>
      </div>

      <div className="analytics-card">
        <h2>Task Completion</h2>
        <h3>{completionRate}%</h3>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${completionRate}%` }}
          ></div>
        </div>

        <p>{completed} out of {tasks.length} tasks completed</p>
      </div>
    </div>
  );
}

export default AnalyticsPage;