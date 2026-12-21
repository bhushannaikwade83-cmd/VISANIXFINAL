import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Lock, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { loginServerFn } from "./api.auth.server";

export const Route = createFileRoute("/admin")({
  component: AdminLogin,
});

function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (!email || !password) {
      setError("Please enter email and password");
      setLoading(false);
      return;
    }

    try {
      const result = await loginServerFn({ email, password });

      if (result.success && result.data?.token) {
        localStorage.setItem("admin-token", result.data.token);
        localStorage.setItem("admin-email", result.data.email);
        localStorage.setItem("admin-username", result.data.username);

        navigate({ to: "/admin/dashboard" });
      } else {
        setError("Login failed. Please try again.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed. Please try again.");
      console.error("Login error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-container">
      <div className="admin-login-box">
        <div className="admin-login-header">
          <Lock className="admin-lock-icon" />
          <h1>Admin Login</h1>
          <p>VisaNix Admin Panel</p>
        </div>

        <form onSubmit={handleLogin} className="admin-login-form">
          <div className="form-group">
            <label htmlFor="email">
              <Mail size={18} />
              Email Address
            </label>
            <input
              id="email"
              type="email"
              placeholder="admin@visanix.in"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">
              <Lock size={18} />
              Password
            </label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
            />
          </div>

          {error && <div className="form-error">{error}</div>}

          <Button
            type="submit"
            disabled={loading}
            variant="hero"
            size="lg"
            className="admin-login-btn"
          >
            {loading ? "Logging in..." : "Login"}
          </Button>
        </form>

        <div className="admin-login-footer">
          <p>© 2026 VisaNix • Admin Access Only</p>
        </div>
      </div>
    </div>
  );
}
