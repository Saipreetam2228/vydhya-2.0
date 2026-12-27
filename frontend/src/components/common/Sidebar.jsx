import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Stethoscope,
  Calendar,
  Settings,
  LogOut,
  Activity,
  Mail,
  Inbox,
  Building2,
  KeyRound,
  Trash2,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { contactService } from "../../services/contactService";

// Main menu - add new pages here as the app grows
const mainItems = [
  { label: "Dashboard", path: "/", icon: LayoutDashboard },
  { label: "Patients", path: "/patients", icon: Users },
  { label: "Doctors", path: "/doctors", icon: Stethoscope },
  { label: "Appointments", path: "/appointments", icon: Calendar },
];

// System menu: Settings, then Contact, then (admin only) the Messages inbox
const systemItems = [
  { label: "Settings", path: "/settings", icon: Settings },
  { label: "Contact", path: "/contact", icon: Mail },
];
const adminSystemItems = [
  { label: "Messages", path: "/messages", icon: Inbox, badge: true },
  { label: "Workspaces", path: "/workspaces", icon: Building2 },
];

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-150 ${
    isActive
      ? "bg-secondary/20 text-white border-l-2 border-secondary"
      : "text-white/50 hover:text-white hover:bg-white/5"
  }`;

export default function Sidebar() {
  const { logout, user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unread, setUnread] = useState(0);

  // Unread message count for the admin; refreshed whenever the page changes
  useEffect(() => {
    if (!isAdmin) return;
    let active = true;
    contactService
      .unreadCount()
      .then((n) => active && setUnread(n))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAdmin, location.pathname]);

  const system = isAdmin ? [...systemItems, ...adminSystemItems] : user?.role === "user" ? [...systemItems, { label: "My workspaces", path: "/workspaces", icon: Building2 }, { label: "Trash", path: "/trash", icon: Trash2 }, { label: "My password", path: "/password", icon: KeyRound }] : systemItems;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const renderItem = ({ label, path, icon: Icon, badge }) => (
    <NavLink key={path} to={path} end={path === "/"} className={linkClass}>
      <Icon size={16} />
      {label}
      {badge && unread > 0 && (
        <span className="ml-auto min-w-[18px] h-[18px] px-1 rounded-full bg-[#22C55E] text-[10px] font-semibold text-white flex items-center justify-center">
          {unread > 99 ? "99+" : unread}
        </span>
      )}
    </NavLink>
  );

  return (
    <div className="w-56 bg-[#0F172A] flex flex-col h-full flex-shrink-0">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-7 h-7 bg-secondary rounded-lg flex items-center justify-center">
            <Activity size={14} className="text-white" />
          </div>
          <span className="text-white font-semibold text-base tracking-tight">
            VYDHYA
          </span>
        </div>
        <p className="text-secondary text-xs ml-9">connects you</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <p className="text-white/30 text-[10px] font-medium uppercase tracking-widest px-2 mb-3">
          Main Menu
        </p>
        {mainItems.map(renderItem)}

        <div className="pt-4 space-y-1">
          <p className="text-white/30 text-[10px] font-medium uppercase tracking-widest px-2 mb-3">
            System
          </p>
          {system.map(renderItem)}
        </div>
      </nav>

      {/* User + Logout */}
      <div className="px-3 py-4 border-t border-white/10">
        <div className="flex items-center gap-3 px-2 mb-3">
          <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-white text-xs font-semibold">
            {(user?.account || user?.name)?.charAt(0) || "A"}
          </div>
          <div className="overflow-hidden">
            <p className="text-white text-xs font-medium truncate">
              {user?.account || user?.name || "Admin"}
            </p>
            <p className="text-white/40 text-[10px] truncate">
              {isAdmin || user?.role === "user" ? user?.email : "Guest · view only"}
            </p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm text-white/50 hover:text-white hover:bg-white/5 transition-all duration-150"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </div>
  );
}
