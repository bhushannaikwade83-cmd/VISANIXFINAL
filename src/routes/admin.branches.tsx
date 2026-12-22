import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Trash2, Plus, Edit2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin/branches")({
  component: BranchesManager,
});

interface Branch {
  id: number;
  name: string;
  city: string;
  address: string;
  phone: string;
  email: string;
  is_active: number;
  sort_order: number;
}

function BranchesManager() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Branch | null>(null);
  const [form, setForm] = useState({ name: "", city: "", address: "", phone: "", email: "", is_active: 1, sort_order: 0 });

  useEffect(() => {
    loadBranches();
  }, []);

  const loadBranches = async () => {
    setLoading(true);
    try {
      const token = sessionStorage.getItem("admin-token");
      const response = await fetch(
        `https://api1.digitrixmedia.com/visanix/api/branches-api.php?action=list-admin`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const data = await response.json();
      if (data.success) setBranches(data.data || []);
    } catch (err) {
      console.error("Error loading branches:", err);
    }
    setLoading(false);
  };

  const saveBranch = async () => {
    if (!form.name || !form.city || !form.address) {
      alert("Please fill all required fields");
      return;
    }

    const token = sessionStorage.getItem("admin-token");
    const method = editing ? "PUT" : "POST";
    const action = editing ? `update&id=${editing.id}` : "create";
    const url = `https://api1.digitrixmedia.com/visanix/api/branches-api.php?action=${action}`;

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();
      if (data.success) {
        loadBranches();
        setForm({ name: "", city: "", address: "", phone: "", email: "", is_active: 1, sort_order: 0 });
        setEditing(null);
      }
    } catch (err) {
      console.error("Error saving branch:", err);
    }
  };

  const deleteBranch = async (id: number) => {
    if (!confirm("Delete this branch?")) return;

    const token = sessionStorage.getItem("admin-token");
    try {
      const response = await fetch(
        `https://api1.digitrixmedia.com/visanix/api/branches-api.php?action=delete&id=${id}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      const data = await response.json();
      if (data.success) loadBranches();
    } catch (err) {
      console.error("Error deleting branch:", err);
    }
  };

  const editBranch = (branch: Branch) => {
    setEditing(branch);
    setForm(branch);
  };

  return (
    <div style={{ padding: "20px" }}>
      <h1>Manage Branches</h1>

      <div style={{ background: "var(--muted)", padding: "20px", borderRadius: "8px", marginBottom: "20px" }}>
        <h3>{editing ? "Edit Branch" : "Add New Branch"}</h3>

        <div style={{ display: "grid", gap: "10px" }}>
          <input
            type="text"
            placeholder="Branch Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            style={{ padding: "8px", border: "1px solid var(--border)", borderRadius: "4px" }}
          />

          <input
            type="text"
            placeholder="City"
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            style={{ padding: "8px", border: "1px solid var(--border)", borderRadius: "4px" }}
          />

          <textarea
            placeholder="Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            style={{ padding: "8px", border: "1px solid var(--border)", borderRadius: "4px", minHeight: "80px" }}
          />

          <input
            type="tel"
            placeholder="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            style={{ padding: "8px", border: "1px solid var(--border)", borderRadius: "4px" }}
          />

          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            style={{ padding: "8px", border: "1px solid var(--border)", borderRadius: "4px" }}
          />

          <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <input
              type="checkbox"
              checked={form.is_active === 1}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked ? 1 : 0 })}
            />
            Active
          </label>

          <div style={{ display: "flex", gap: "10px" }}>
            <Button onClick={saveBranch} variant="hero" size="sm">
              {editing ? "Update" : "Add"} Branch
            </Button>
            {editing && (
              <Button
                onClick={() => {
                  setEditing(null);
                  setForm({ name: "", city: "", address: "", phone: "", email: "", is_active: 1, sort_order: 0 });
                }}
                variant="outline"
                size="sm"
              >
                Cancel
              </Button>
            )}
          </div>
        </div>
      </div>

      <h3>All Branches ({branches.length})</h3>

      {loading ? (
        <p>Loading branches...</p>
      ) : branches.length === 0 ? (
        <p>No branches yet. Add one!</p>
      ) : (
        <div style={{ display: "grid", gap: "15px" }}>
          {branches.map((branch) => (
            <div
              key={branch.id}
              style={{
                border: "1px solid var(--border)",
                padding: "15px",
                borderRadius: "8px",
                background: branch.is_active ? "var(--background)" : "var(--muted)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                <div>
                  <h4 style={{ margin: "0 0 5px" }}>{branch.name}</h4>
                  <p style={{ margin: "0", fontSize: "0.9rem", color: "var(--muted-foreground)" }}>
                    📍 {branch.city} | {branch.address}
                  </p>
                  {branch.phone && <p style={{ margin: "5px 0 0", fontSize: "0.9rem" }}>☎️ {branch.phone}</p>}
                  {branch.email && <p style={{ margin: "5px 0 0", fontSize: "0.9rem" }}>📧 {branch.email}</p>}
                  <span style={{ display: "inline-block", marginTop: "8px", padding: "4px 8px", fontSize: "0.75rem", background: branch.is_active ? "var(--primary)" : "var(--muted-foreground)", color: "white", borderRadius: "4px" }}>
                    {branch.is_active ? "Active" : "Inactive"}
                  </span>
                </div>

                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    onClick={() => editBranch(branch)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "var(--primary)" }}
                    title="Edit"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button
                    onClick={() => deleteBranch(branch.id)}
                    style={{ background: "none", border: "none", cursor: "pointer", color: "var(--destructive)" }}
                    title="Delete"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
