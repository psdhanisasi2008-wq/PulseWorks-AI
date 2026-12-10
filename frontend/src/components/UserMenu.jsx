function UserMenu() {
  const user = JSON.parse(localStorage.getItem("pulseworks-user") || "{}");

  const userName = user.name || user.username || "Dhaniska";

  return (
    <div className="user-menu">
      <span className="user-name">{userName}</span>
    </div>
  );
}

export default UserMenu;