import { Outlet } from "react-router-dom";

function PublicLayout() {
  return (
    <div className="public-layout">
      <main className="public-content">
        <Outlet />
      </main>
    </div>
  );
}

export default PublicLayout;