import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound, LogOut } from "lucide-react";
import SettingsCard from "./SettingsCard";
import { useAuth } from "../../hooks/useAuth";
import { tokenExpiry, timeLeft } from "../../utils/session";

export default function SessionCard() {
  const { user, token, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const expiry = tokenExpiry(token || "");
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const signOut = () => {
    logout();
    navigate("/login");
  };

  return (
    <SettingsCard
      icon={KeyRound}
      title="Session"
      subtitle="Who is signed in on this device, and for how long."
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Signed in as</p>
            <p className="font-medium text-gray-900 dark:text-white truncate">
              {user?.name || "—"}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Access level</p>
            <span
              className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-medium ${
                isAdmin
                  ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                  : "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400"
              }`}
            >
              {isAdmin ? "Admin · full access" : user?.role === "user" ? "Workspace member" : "Guest · view only"}
            </span>
          </div>
          <div>
            <p className="text-xs text-gray-400 mb-0.5">Session ends in</p>
            <p className="font-medium text-gray-900 dark:text-white">
              {expiry ? timeLeft(expiry - now) : "—"}
            </p>
          </div>
        </div>
        <div className="flex justify-end">
          <button
            onClick={signOut}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </div>
    </SettingsCard>
  );
}
