import { useState } from "react";
import { Outlet } from "react-router-dom";
import SideMenu from "../components/SideMenu";
import Navbar from "../components/Navbar";

function AppLayout() {
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <div className="app-layout">
      <div className="system-banner">
        <span>SystemBanner: PulseWorks AI | development</span>
      </div>

      <div className="workspace">
        <SideMenu />

        <div className="workspace-main">
          <Navbar
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
          />

          <main className="page-content">
            <Outlet context={{ searchTerm }} />
          </main>
        </div>
      </div>
    </div>
  );
}

export default AppLayout;