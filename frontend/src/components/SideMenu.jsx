
import { NavLink, useNavigate } from "react-router-dom";

function SideMenu() {
  const navigate = useNavigate();

  function logout() {
    localStorage.removeItem("isLoggedIn");
    navigate("/login");
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">PulseWorks</div>

      <nav className="sidebar-nav">
        <NavLink to="/tasks" className="sidebar-link">
          Tasks
        </NavLink>

        <NavLink to="/ai-assistant" className="sidebar-link">
          AI Assistant
        </NavLink>

        <NavLink to="/analytics" className="sidebar-link">
          Analytics
        </NavLink>

        <NavLink to="/settings" className="sidebar-link">
          Settings
        </NavLink>

        <NavLink to="/admin" className="sidebar-link">
          Admin
        </NavLink>
      </nav>

      <button className="logout-button" onClick={logout}>
        Log out
      </button>
    </aside>
  );
}

export default SideMenu;
