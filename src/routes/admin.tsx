import { createFileRoute, Navigate, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useState } from "react";
import { Lock, Mail } from "lucide-react";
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

  // If logged in and on /admin, redirect to dashboard
  if (isLoggedIn && (pathname === "/admin" || pathname === "/admin/")) {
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
        navigate({ to: "/admin/dashboard" });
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
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem", background: "linear-gradient(135deg, var(--background) 0%, color-mix(in oklab, var(--background) 85%, var(--hero)) 100%)", position: "relative", overflow: "hidden" }}>
      {/* Animated background elements */}
      <div style={{ position: "absolute", width: "400px", height: "400px", background: "radial-gradient(circle, var(--primary) 0%, transparent 70%)", opacity: "0.1", borderRadius: "50%", top: "-100px", left: "-100px", animation: "float 20s ease-in-out infinite" }} />
      <div style={{ position: "absolute", width: "300px", height: "300px", background: "radial-gradient(circle, var(--hero) 0%, transparent 70%)", opacity: "0.1", borderRadius: "50%", bottom: "-50px", right: "-50px", animation: "float 15s ease-in-out infinite reverse" }} />

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(30px); }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .admin-login-card {
          animation: slideUp 0.6s ease-out;
        }
        .admin-login-header {
          animation: slideUp 0.6s ease-out 0.1s both;
        }
        .admin-login-form {
          animation: slideUp 0.6s ease-out 0.2s both;
        }
        .admin-login-footer {
          animation: fadeIn 0.6s ease-out 0.5s both;
        }
        input:focus {
          outline: none;
          border-color: var(--hero) !important;
          box-shadow: 0 0 0 3px rgba(var(--primary-rgb), 0.1) !important;
          transform: translateY(-2px);
        }
        input {
          transition: all 0.3s ease;
        }
        button {
          transition: all 0.3s ease;
        }
        button:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(0,0,0,0.15) !important;
        }
        button:active:not(:disabled) {
          transform: translateY(0px);
        }
      `}</style>

      <div style={{ maxWidth: "480px", width: "100%", position: "relative", zIndex: 1 }} className="admin-login-card">
        {/* Card container */}
        <div style={{ background: "var(--background)", borderRadius: "16px", padding: "3rem 2.5rem", boxShadow: "0 20px 60px rgba(0,0,0,0.12)", border: "1px solid var(--border)", backdropFilter: "blur(10px)" }}>

          {/* Header */}
          <div style={{ textAlign: "center", marginBottom: "2.5rem" }} className="admin-login-header">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "72px", height: "72px", background: "linear-gradient(135deg, var(--hero) 0%, var(--primary) 100%)", borderRadius: "16px", margin: "0 auto 1.5rem", boxShadow: "0 8px 20px rgba(var(--hero-rgb), 0.3)" }}>
              <Lock size={36} style={{ color: "white" }} />
            </div>
            <h1 style={{ fontSize: "2rem", marginBottom: "0.5rem", fontWeight: "700", background: "linear-gradient(135deg, var(--hero) 0%, var(--primary) 100%)", backgroundClip: "text", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Admin Access</h1>
            <p style={{ color: "var(--muted-foreground)", fontSize: "0.95rem", fontWeight: "500" }}>VisaNix Administration Portal</p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }} className="admin-login-form">

            {/* Email Input */}
            <div>
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", fontWeight: "600", marginBottom: "0.75rem", color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                <Mail size={18} style={{ color: "var(--primary)" }} />
                Email Address
              </label>
              <input
                type="email"
                placeholder="admin@visanix.in"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  padding: "12px 16px",
                  border: "2px solid var(--border)",
                  borderRadius: "10px",
                  fontSize: "1rem",
                  fontFamily: "inherit",
                  width: "100%",
                  boxSizing: "border-box",
                  background: "var(--secondary)",
                  color: "var(--foreground)",
                  transition: "all 0.3s ease"
                }}
              />
            </div>

            {/* Password Input */}
            <div>
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", fontWeight: "600", marginBottom: "0.75rem", color: "var(--foreground)", textTransform: "uppercase", letterSpacing: "0.5px" }}>
                <Lock size={18} style={{ color: "var(--primary)" }} />
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  padding: "12px 16px",
                  border: "2px solid var(--border)",
                  borderRadius: "10px",
                  fontSize: "1rem",
                  fontFamily: "inherit",
                  width: "100%",
                  boxSizing: "border-box",
                  background: "var(--secondary)",
                  color: "var(--foreground)",
                  transition: "all 0.3s ease"
                }}
              />
            </div>

            {/* Error Message */}
            {error && (
              <div style={{
                background: "linear-gradient(135deg, rgba(200, 50, 50, 0.1) 0%, rgba(255, 100, 100, 0.1) 100%)",
                color: "var(--destructive)",
                padding: "12px 16px",
                borderRadius: "10px",
                fontSize: "0.875rem",
                border: "1px solid var(--destructive)",
                fontWeight: "500",
                animation: "slideUp 0.3s ease-out"
              }}>
                ⚠️ {error}
              </div>
            )}

            {/* Login Button */}
            <Button
              type="submit"
              disabled={loading}
              variant="hero"
              style={{
                width: "100%",
                padding: "14px 24px",
                fontSize: "1rem",
                fontWeight: "600",
                background: loading ? "var(--primary)" : "linear-gradient(135deg, var(--hero) 0%, var(--primary) 100%)",
                color: "white",
                border: "none",
                borderRadius: "10px",
                cursor: loading ? "not-allowed" : "pointer",
                opacity: loading ? 0.8 : 1,
                boxShadow: "0 8px 20px rgba(var(--hero-rgb), 0.3)",
                transition: "all 0.3s ease",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                fontWeight: "700"
              }}
            >
              {loading ? "🔄 Logging in..." : "🔓 Login"}
            </Button>
          </form>

          {/* Footer */}
          <div style={{ textAlign: "center", marginTop: "2.5rem", paddingTop: "2rem", borderTop: "1px solid var(--border)" }} className="admin-login-footer">
            <p style={{ fontSize: "0.75rem", color: "var(--muted-foreground)", margin: 0 }}>© 2026 VisaNix • Admin Access Only</p>
            <p style={{ fontSize: "0.7rem", color: "var(--muted-foreground)", margin: "0.5rem 0 0", fontStyle: "italic" }}>Secure authentication required</p>
          </div>
        </div>
      </div>
    </div>
  );
}
