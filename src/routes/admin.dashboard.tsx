import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Bell, LogOut, Menu, X, Home, MessageSquare, Settings, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import "@/lib/security";

export const Route = createFileRoute("/admin/dashboard")({
  component: AdminDashboard,
});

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
    { id: "news", label: "Connect News", icon: Bell, description: "Manage and publish news" },
    { id: "enquiries", label: "Enquiries", icon: MessageSquare, description: "View form submissions" },
    { id: "users", label: "Users", icon: Users, description: "Manage admin users" },
    { id: "settings", label: "Settings", icon: Settings, description: "System settings" },
  ];

  const renderContent = () => {
    switch (activeMenu) {
      case "news":
        return (
          <div style={{ padding: "2rem" }}>
            <h2 style={{ fontSize: "1.75rem", fontWeight: "600", marginBottom: "1rem" }}>Connect News</h2>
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
