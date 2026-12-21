import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Lock, Mail, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { loginAdmin } from "./-api.auth.server";
import "@/lib/security";

export const Route = createFileRoute("/admin")({
  component: AdminLogin,
});

function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@visanix.in");
  const [password, setPassword] = useState("admin@123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [username, setUsername] = useState("");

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
        setUsername(result.data.username);
        setSuccess(true);
        // Redirect after 2 seconds
        setTimeout(() => {
          navigate({ to: "/admin/dashboard" });
        }, 2000);
      } else {
        setError("Login failed. Please try again.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  };

  // Show success page instead of form
  if (success) {
    return (
      <div className="site-shell" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem", background: "var(--background)" }}>
        <div className="site-container" style={{ maxWidth: "500px", width: "100%", textAlign: "center" }}>
          <CheckCircle size={64} style={{ margin: "0 auto 1.5rem", color: "var(--primary)" }} />
          <h1 style={{ fontSize: "1.75rem", marginBottom: "0.5rem", fontWeight: "600", color: "var(--primary)" }}>Login Successful! ✓</h1>
          <p style={{ color: "var(--muted-foreground)", fontSize: "1rem", marginBottom: "2rem" }}>Welcome, {username}</p>
          <p style={{ color: "var(--muted-foreground)", fontSize: "0.9rem" }}>Redirecting to dashboard...</p>
          <div style={{ marginTop: "2rem", display: "flex", justifyContent: "center" }}>
            <div style={{ width: "40px", height: "40px", border: "3px solid var(--primary)", borderTop: "3px solid transparent", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
          </div>
          <style>{`
            @keyframes spin {
              to { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      </div>
    );
  }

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
