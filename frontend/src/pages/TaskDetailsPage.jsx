
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

const API_URL = "https://pulseworks-ai-obv7.onrender.com/api/tasks";

function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  useEffect(() => {
    fetch(API_URL)
      .then((res) => res.json())
      .then((data) => {
        const list = Array.isArray(data) ? data : data.tasks || [];
        const selected = list.find(
          (item) => String(item._id || item.id) === String(id)
        );
        setTask(selected || null);
      })
      .catch((err) => console.error(err));
  }, [id]);

  function askQuestion(e) {
    e.preventDefault();

    if (!question.trim()) return;

    setAnswer("Document question feature will be connected to the AI backend.");
  }

  if (!task) {
    return (
      <div className="detail-page">
        <button className="back-button" onClick={() => navigate("/tasks")}>
          ← Back to tasks
        </button>
        <h2>Task not found or loading...</h2>
      </div>
    );
  }

  return (
    <div className="detail-page">
      <button className="back-button" onClick={() => navigate("/tasks")}>
        ← Back to tasks
      </button>

      <div className="detail-layout">
        <section className="detail-main">
          <h2>{task.title}</h2>

          <div className="task-card-labels">
            <span className="task-status doing">{task.status || "To do"}</span>
            <span className="priority medium">{task.priority || "Medium"}</span>
          </div>

          <div className="detail-description">
            <h3>Description</h3>
            <p>{task.description || "No description available."}</p>
          </div>

          <div className="detail-information">
            <div>
              <span>Owner</span>
              <strong>{task.owner || "Unassigned"}</strong>
            </div>
            <div>
              <span>Due date</span>
              <strong>{task.dueDate || "Not set"}</strong>
            </div>
          </div>
        </section>

        <aside className="detail-side">
          <section className="detail-panel">
            <h3>AI summary</h3>
            <button
              className="new-task-button"
              onClick={() => setAnswer(task.description || "No task description available to summarize.")}
            >
              Summarise
            </button>
            <p className="ai-answer">
              {answer || "Generate a summary of this task."}
            </p>
          </section>

          <section className="detail-panel">
            <h3>Ask your documents</h3>
            <form onSubmit={askQuestion}>
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask a question..."
              />
              <button className="new-task-button" type="submit">
                Ask
              </button>
            </form>
            {answer && <p className="ai-answer">{answer}</p>}
          </section>
        </aside>
      </div>
    </div>
  );
}

export default TaskDetailPage;
