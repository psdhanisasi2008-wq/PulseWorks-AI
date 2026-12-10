function Navbar({ searchTerm, onSearchChange }) {
  return (
    <header className="top-navbar">
      <div className="navbar-right">
        <input
          className="navbar-search"
          type="search"
          placeholder="Search tasks..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
        />

        <div className="user-avatar">U</div>
      </div>
    </header>
  );
}

export default Navbar;