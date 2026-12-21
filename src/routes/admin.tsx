import { createFileRoute, Navigate, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { Lock, Mail, Bell, LogOut, Menu, X, MessageSquare, Settings, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { loginAdmin } from "./-api.auth.server";
import "@/lib/security";

export const Route = createFileRoute("/admin")({
  component: AdminLogin,
});

function AdminLogin() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [email, setEmail] = useState("admin@visanix.in");
  const [password, setPassword] = useState("admin@123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Check if logged in
  const isLoggedIn = !!sessionStorage.getItem("admin-token");

  // Child routes such as /admin/dashboard must render inside this parent.
  // Without this, the login form stays on screen while the URL changes.
  if (pathname !== "/admin" && pathname !== "/admin/") {
    return <Outlet />;
  }

  // Already logged in: go to the real dashboard route
  if (isLoggedIn) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await loginAdmin({ email, password });

      if (result.success && result.data?.token) {
        sessionStorage.setItem("admin-token", result.data.token);
        sessionStorage.setItem("admin-email", result.data.email);
        sessionStorage.setItem("admin-username", result.data.username);
        setError("");
        navigate({ to: "/admin" });
      } else {
        setError("Login failed. Please try again.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="site-shell" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem", background: "var(--background)" }}>
      <div className="site-container" style={{ maxWidth: "500px", width: "100%" }}>
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <Lock size={48} style={{ margin: "0 auto 1rem", color: "var(--hero)" }} />
          <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem", fontWeight: "600" }}>Admin Login</h1>
          <p style={{ color: "var(--muted-foreground)", fontSize: "0.95rem" }}>VisaNix Admin Panel</p>
        </div>

        <form onSubmit={handleLogin} className="form-group" style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <div>
            <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", fontWeight: "500", marginBottom: "0.5rem" }}>
              <Mail size={16} />
              Email Address
            </label>
            <input
              type="email"
              placeholder="admin@visanix.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
              style={{
                padding: "0.75rem",
                border: "1px solid var(--border)",
                borderRadius: "0.5rem",
                fontSize: "1rem",
                fontFamily: "inherit",
                width: "100%",
                boxSizing: "border-box"
              }}
            />
          </div>

          <div>
            <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", fontWeight: "500", marginBottom: "0.5rem" }}>
              <Lock size={16} />
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
              style={{
                padding: "0.75rem",
                border: "1px solid var(--border)",
                borderRadius: "0.5rem",
                fontSize: "1rem",
                fontFamily: "inherit",
                width: "100%",
                boxSizing: "border-box"
              }}
            />
          </div>

          {error && (
            <div style={{
              background: "var(--destructive-light, #fee)",
              color: "var(--destructive, #c33)",
              padding: "0.75rem",
              borderRadius: "0.5rem",
              fontSize: "0.875rem"
            }}>
              {error}
            </div>
          )}

          <Button
            type="submit"
            disabled={loading}
            variant="hero"
            className="!text-white"
            style={{ width: "100%" }}
          >
            {loading ? "Logging in..." : "Login"}
          </Button>
        </form>

        <div style={{ textAlign: "center", marginTop: "2rem", fontSize: "0.75rem", color: "var(--muted-foreground)" }}>
          <p>© 2026 VisaNix • Admin Access Only</p>
        </div>
      </div>
    </div>
  );
}

function AdminDashboard() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeMenu, setActiveMenu] = useState("news");
  const username = sessionStorage.getItem("admin-username") || "Admin";

  const handleLogout = () => {
    sessionStorage.removeItem("admin-token");
    sessionStorage.removeItem("admin-email");
    sessionStorage.removeItem("admin-username");
    navigate({ to: "/admin" });
  };

  const menuItems = [
    { id: "news", label: "News", icon: Bell, description: "Manage and publish news" },
    { id: "enquiries", label: "Enquiries", icon: MessageSquare, description: "View form submissions" },
    { id: "users", label: "Users", icon: Users, description: "Manage admin users" },
    { id: "settings", label: "Settings", icon: Settings, description: "System settings" },
  ];

  const renderContent = () => {
    switch (activeMenu) {
      case "news":
        return (
          <div style={{ padding: "2rem" }}>
            <h2 style={{ fontSize: "1.75rem", fontWeight: "600", marginBottom: "1rem" }}>News</h2>
            <p style={{ color: "var(--muted-foreground)", marginBottom: "2rem" }}>Manage and publish news updates</p>
            <div style={{ background: "var(--muted)", padding: "2rem", borderRadius: "8px", textAlign: "center", color: "var(--muted-foreground)" }}>
              <p>Coming soon...</p>
            </div>
          </div>
        );
      case "enquiries":
        return (
          <div style={{ padding: "2rem" }}>
            <h2 style={{ fontSize: "1.75rem", fontWeight: "600", marginBottom: "1rem" }}>Enquiries</h2>
            <p style={{ color: "var(--muted-foreground)", marginBottom: "2rem" }}>View all form submissions from customers</p>
            <div style={{ background: "var(--muted)", padding: "2rem", borderRadius: "8px", textAlign: "center", color: "var(--muted-foreground)" }}>
              <p>Coming soon...</p>
            </div>
          </div>
        );
      case "users":
        return (
          <div style={{ padding: "2rem" }}>
            <h2 style={{ fontSize: "1.75rem", fontWeight: "600", marginBottom: "1rem" }}>Admin Users</h2>
            <p style={{ color: "var(--muted-foreground)", marginBottom: "2rem" }}>Manage admin panel access</p>
            <div style={{ background: "var(--muted)", padding: "2rem", borderRadius: "8px", textAlign: "center", color: "var(--muted-foreground)" }}>
              <p>Coming soon...</p>
            </div>
          </div>
        );
      case "settings":
        return (
          <div style={{ padding: "2rem" }}>
            <h2 style={{ fontSize: "1.75rem", fontWeight: "600", marginBottom: "1rem" }}>Settings</h2>
            <p style={{ color: "var(--muted-foreground)", marginBottom: "2rem" }}>Configure system settings</p>
            <div style={{ background: "var(--muted)", padding: "2rem", borderRadius: "8px", textAlign: "center", color: "var(--muted-foreground)" }}>
              <p>Coming soon...</p>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "var(--background)" }} className="admin-panel">
      <style>{`
        .admin-panel {
          background-image: none !important;
          overflow: hidden !important;
        }
        .admin-panel::before,
        .admin-panel::after {
          display: none !important;
        }
        body::before,
        body::after,
        html::before,
        html::after {
          display: none !important;
        }
        img[src*="visanix"],
        img[src*="logo"],
        img[alt*="logo"],
        [class*="logo"],
        [id*="logo"] {
          display: none !important;
        }
      `}</style>
      {/* Sidebar */}
      <div
        style={{
          width: sidebarOpen ? "250px" : "0",
          background: "var(--muted)",
          borderRight: "1px solid var(--border)",
          transition: "width 0.3s ease",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ padding: "1.5rem", borderBottom: "1px solid var(--border)" }}>
          <h1 style={{ fontSize: "1.25rem", fontWeight: "600", margin: "0" }}>VisaNix Admin</h1>
        </div>

        <nav style={{ flex: 1, padding: "1rem", overflow: "auto" }}>
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveMenu(item.id)}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  padding: "0.75rem",
                  marginBottom: "0.5rem",
                  border: "none",
                  background: isActive ? "var(--primary)" : "transparent",
                  color: isActive ? "var(--primary-foreground)" : "var(--foreground)",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "0.95rem",
                  fontWeight: "500",
                  transition: "all 0.2s",
                }}
                onMouseOver={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = "var(--accent)";
                  }
                }}
                onMouseOut={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = "transparent";
                  }
                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div style={{ padding: "1rem", borderTop: "1px solid var(--border)" }}>
          <button
            onClick={handleLogout}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: "0.75rem",
              padding: "0.75rem",
              border: "none",
              background: "transparent",
              color: "var(--destructive)",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "0.95rem",
              fontWeight: "500",
              transition: "all 0.2s",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = "var(--destructive-light, rgba(220, 38, 38, 0.1))";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = "transparent";
            }}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Top Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "1rem 2rem",
            borderBottom: "1px solid var(--border)",
            background: "var(--background)",
          }}
        >
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              color: "var(--foreground)",
              padding: "0.5rem",
            }}
          >
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <span style={{ color: "var(--muted-foreground)", fontSize: "0.9rem" }}>Welcome, {username}</span>
            <div style={{ width: "40px", height: "40px", borderRadius: "50%", background: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--primary-foreground)", fontWeight: "600" }}>
              {username.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>

        {/* Page Content */}
        <div style={{ flex: 1, overflow: "auto" }}>
          {renderContent()}
        </div>
      </div>
    </div>
  );
}
