
import { useState } from "react";

import {
  LayoutDashboard,
  ArrowLeftRight,
  Tags,
  PiggyBank,
  Wallet,
  ChartNoAxesCombined,
  Settings,
  LogOut,
  Menu,
  X
} from "lucide-react";

import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navigation = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Transactions", path: "/transactions", icon: ArrowLeftRight },
  { name: "Categories", path: "/categories", icon: Tags },
  { name: "Savings Goals", path: "/savings", icon: PiggyBank },
  { name: "Budgets", path: "/budgets", icon: Wallet },
  { name: "Reports", path: "/reports", icon: ChartNoAxesCombined }
];

function Sidebar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const closeMenu = () => setMenuOpen(false);

  const handleLogout = () => {
    logout();
    closeMenu();
    navigate("/login");
  };

  const initials = user?.name
    ? user.name
        .trim()
        .split(/\s+/)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "U";

  return (
    <>
      <button
        className="mobile-menu-button"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle navigation menu"
      >
        {menuOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {menuOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeMenu}
        />
      )}

      <aside className={`sidebar ${menuOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">F</div>
          <span>FinTrack</span>
        </div>

        <p className="sidebar-label">MENU</p>

        <nav className="sidebar-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.name}
                to={item.path}
                end={item.path === "/"}
                onClick={closeMenu}
                className={({ isActive }) =>
                  isActive ? "nav-item active" : "nav-item"
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-bottom">

          <div className="sidebar-user">
            {user?.profile_picture ? (
              <img
                src={user.profile_picture}
                alt="Profile"
                className="sidebar-user-avatar"
              />
            ) : (
              <div className="sidebar-user-avatar sidebar-user-initials">
                {initials}
              </div>
            )}

            <div className="sidebar-user-info">
              <strong>{user?.name || "User"}</strong>
              <span>{user?.email || ""}</span>
            </div>
          </div>

          <NavLink
            to="/settings"
            onClick={closeMenu}
            className="nav-item"
          >
            <Settings size={19} />
            <span>Settings</span>
          </NavLink>

          <button
            className="nav-item logout-button"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            <span>Log out</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
