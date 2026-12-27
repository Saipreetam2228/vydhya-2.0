import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./hooks/useAuth";

// Pages
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import Doctors from "./pages/Doctors";
import Appointments from "./pages/Appointments";
import Settings from "./pages/Settings";
import Contact from "./pages/Contact";
import Messages from "./pages/Messages";
import Password from "./pages/Password";
import Workspaces from "./pages/Workspaces";

// Layout
import Sidebar from "./components/common/Sidebar";
import Topbar from "./components/common/Topbar";

// ProtectedRoute: redirects to login if not authenticated
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

// AppLayout: the sidebar + topbar shell that wraps all authenticated pages
function ViewBanner() {
  const { user, login } = useAuth();
  if (user?.role !== "viewer") return null;
  const exit = () => {
    const admin = JSON.parse(localStorage.getItem("vydhya_admin"));
    localStorage.removeItem("vydhya_admin");
    login(admin.user, admin.token);
    window.location.href = "/workspaces";
  };
  return (
    <button onClick={exit} className="fixed bottom-4 right-4 z-50 btn-primary px-4 py-2">
      Viewing {user.name} (read-only) · Exit
    </button>
  );
}

function AppLayout({ children }) {
  return (
    <div className="flex h-screen bg-background-light dark:bg-background-dark overflow-hidden">
      <Sidebar />
      <ViewBanner />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Public route */}
      <Route path="/login" element={<Login />} />

      {/* Protected routes — require authentication */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Dashboard />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/patients"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Patients />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/doctors"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Doctors />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/appointments"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Appointments />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/contact"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Contact />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/messages"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Messages />
            </AppLayout>
          </ProtectedRoute>
        }
      />
      <Route path="/password" element={<ProtectedRoute><AppLayout><Password /></AppLayout></ProtectedRoute>} />
      <Route path="/workspaces" element={<ProtectedRoute><AppLayout><Workspaces /></AppLayout></ProtectedRoute>} />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Settings />
            </AppLayout>
          </ProtectedRoute>
        }
      />

      {/* Catch all — redirect unknown URLs to home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
