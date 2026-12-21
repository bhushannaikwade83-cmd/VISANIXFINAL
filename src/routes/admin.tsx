import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { loginAdmin } from "./-api.auth.server";

export const Route = createFileRoute("/admin")({
  component: AdminLogin,
});

function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@visanix.in");
  const [password, setPassword] = useState("admin@123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await loginAdmin({ email, password });

      if (result.success && result.data?.token) {
        localStorage.setItem("admin-token", result.data.token);
        localStorage.setItem("admin-email", result.data.email);
        localStorage.setItem("admin-username", result.data.username);
        setError(""); // Clear any errors
        alert("Login successful! Welcome " + result.data.username);
        // TODO: Create /admin/dashboard page and uncomment below
        // navigate({ to: "/admin/dashboard" });
        navigate({ to: "/" });
      } else {
        setError("Login failed. Please try again.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
      console.error("Login error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-container" style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "100vh",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      padding: "1rem"
    }}>
      <div className="admin-login-box" style={{
        background: "white",
        borderRadius: "1rem",
        boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        maxWidth: "400px",
        width: "100%",
        padding: "2rem"
      }}>
        <div className="admin-login-header" style={{ textAlign: "center", marginBottom: "2rem" }}>
          <Lock size={48} style={{ margin: "0 auto 1rem", color: "#667eea" }} />
          <h1 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>Admin Login</h1>
          <p style={{ color: "#666", fontSize: "0.875rem" }}>VisaNix Admin Panel</p>
        </div>

        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", fontWeight: "500" }}>
              <Mail size={16} />
              Email Address
            </label>
            <input
              type="email"
              placeholder="admin@visanix.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                padding: "0.75rem",
                border: "1px solid #ddd",
                borderRadius: "0.5rem",
                fontSize: "1rem",
                fontFamily: "inherit"
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem", fontWeight: "500" }}>
              <Lock size={16} />
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                padding: "0.75rem",
                border: "1px solid #ddd",
                borderRadius: "0.5rem",
                fontSize: "1rem",
                fontFamily: "inherit"
              }}
            />
          </div>

          {error && (
            <div style={{
              background: "#fee",
              color: "#c33",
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
            style={{
              background: "#667eea",
              color: "white",
              padding: "0.75rem 1rem",
              border: "none",
              borderRadius: "0.5rem",
              fontSize: "1rem",
              cursor: loading ? "not-allowed" : "pointer",
              opacity: loading ? 0.6 : 1
            }}
          >
            {loading ? "Logging in..." : "Login"}
          </Button>
        </form>

        <div style={{ textAlign: "center", marginTop: "1rem", fontSize: "0.75rem", color: "#999" }}>
          <p>© 2026 VisaNix • Admin Access Only</p>
        </div>
      </div>
    </div>
  );
}
