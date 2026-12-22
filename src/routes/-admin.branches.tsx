import { useState, useEffect } from "react";
import { Edit2, Trash2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

const API_BASE = "https://api1.digitrixmedia.com/visanix";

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

interface BranchForm {
  name: string;
  city: string;
  address: string;
  phone: string;
  email: string;
  is_active: number;
  sort_order: number;
}

export default function AdminBranches() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<BranchForm>({
    name: "",
    city: "",
    address: "",
    phone: "",
    email: "",
    is_active: 1,
    sort_order: 0,
  });

  useEffect(() => {
    loadBranches();
  }, []);

  const loadBranches = async () => {
    setLoading(true);
    try {
      const token = sessionStorage.getItem("admin-token");
      const response = await fetch(`${API_BASE}/api/branches-api.php?action=list-admin`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.success && data.data) {
        setBranches(data.data);
      }
    } catch (err) {
      console.error("Error loading branches:", err);
      alert("Error loading branches");
    }
    setLoading(false);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.city.trim() || !form.address.trim()) {
      alert("Name, city, and address are required");
      return;
    }

    setLoading(true);
    try {
      const token = sessionStorage.getItem("admin-token");
      const method = editingBranch ? "PUT" : "POST";
      const url = editingBranch
        ? `${API_BASE}/api/branches-api.php?action=update&id=${editingBranch.id}`
        : `${API_BASE}/api/branches-api.php?action=create`;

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
        setShowForm(false);
        setEditingBranch(null);
        setForm({
          name: "",
          city: "",
          address: "",
          phone: "",
          email: "",
          is_active: 1,
          sort_order: 0,
        });
        await loadBranches();
        alert(editingBranch ? "Branch updated!" : "Branch added!");
      } else {
        alert("Error: " + (data.error || "Failed to save"));
      }
    } catch (err) {
      console.error("Error saving branch:", err);
      alert("Error saving branch: " + (err as Error).message);
    }
    setLoading(false);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this branch?")) return;

    setLoading(true);
    try {
      const token = sessionStorage.getItem("admin-token");
      const response = await fetch(`${API_BASE}/api/branches-api.php?action=delete&id=${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();
      if (data.success) {
        await loadBranches();
        alert("Branch deleted!");
      } else {
        alert("Error: " + (data.error || "Failed to delete"));
      }
    } catch (err) {
      console.error("Error deleting branch:", err);
      alert("Error deleting branch: " + (err as Error).message);
    }
    setLoading(false);
  };

  const handleEdit = (branch: Branch) => {
    setEditingBranch(branch);
    setForm({
      name: branch.name,
      city: branch.city,
      address: branch.address,
      phone: branch.phone,
      email: branch.email,
      is_active: branch.is_active,
      sort_order: branch.sort_order,
    });
    setShowForm(true);
  };

  return (
    <div style={{ padding: "2rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <div>
          <h2 style={{ fontSize: "1.75rem", fontWeight: "600", marginBottom: "0.5rem" }}>Branches</h2>
          <p style={{ color: "var(--muted-foreground)" }}>Manage your office locations</p>
        </div>
        <Button
          onClick={() => {
            setShowForm(true);
            setEditingBranch(null);
            setForm({ name: "", city: "", address: "", phone: "", email: "", is_active: 1, sort_order: 0 });
          }}
          variant="hero"
          style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}
        >
          <Plus size={18} /> Add Branch
        </Button>
      </div>

      {showForm && (
        <div style={{ background: "var(--muted)", padding: "2rem", borderRadius: "8px", marginBottom: "2rem" }}>
          <h3 style={{ marginBottom: "1rem", fontWeight: "600" }}>{editingBranch ? "Edit Branch" : "Add New Branch"}</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
            <input
              type="text"
              placeholder="Branch Name *"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              style={{ padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "6px" }}
            />
            <input
              type="text"
              placeholder="City *"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              style={{ padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "6px" }}
            />
            <input
              type="text"
              placeholder="Address *"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              style={{ padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "6px", gridColumn: "1 / -1" }}
            />
            <input
              type="tel"
              placeholder="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              style={{ padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "6px" }}
            />
            <input
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              style={{ padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "6px" }}
            />
            <input
              type="number"
              placeholder="Sort Order"
              value={form.sort_order}
              onChange={(e) => setForm({ ...form, sort_order: parseInt(e.target.value) || 0 })}
              style={{ padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "6px" }}
            />
            <label style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <input
                type="checkbox"
                checked={form.is_active === 1}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked ? 1 : 0 })}
              />
              <span>Active</span>
            </label>
          </div>
          <div style={{ display: "flex", gap: "1rem" }}>
            <Button onClick={handleSave} variant="hero" disabled={loading}>
              {loading ? "Saving..." : "Save"}
            </Button>
            <Button
              onClick={() => {
                setShowForm(false);
                setEditingBranch(null);
              }}
              variant="outline"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}

      {loading && !showForm && <p style={{ textAlign: "center", color: "var(--muted-foreground)" }}>Loading...</p>}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "1rem" }}>
        {branches.map((branch) => (
          <div
            key={branch.id}
            style={{
              background: "var(--muted)",
              padding: "1.5rem",
              borderRadius: "8px",
              border: `1px solid ${branch.is_active ? "var(--border)" : "var(--destructive)"}`,
              opacity: branch.is_active ? 1 : 0.6,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: "1rem" }}>
              <div>
                <h4 style={{ fontWeight: "600", marginBottom: "0.5rem" }}>{branch.name}</h4>
                <p style={{ fontSize: "0.9rem", color: "var(--muted-foreground)", margin: 0 }}>
                  {branch.city}
                </p>
              </div>
              {!branch.is_active && (
                <span style={{ fontSize: "0.75rem", background: "var(--destructive)", color: "white", padding: "0.25rem 0.5rem", borderRadius: "3px" }}>
                  Inactive
                </span>
              )}
            </div>
            <p style={{ fontSize: "0.9rem", color: "var(--muted-foreground)", marginBottom: "0.5rem" }}>{branch.address}</p>
            {branch.phone && (
              <p style={{ fontSize: "0.9rem", color: "var(--muted-foreground)", marginBottom: "0.5rem" }}>
                📞 {branch.phone}
              </p>
            )}
            {branch.email && (
              <p style={{ fontSize: "0.9rem", color: "var(--muted-foreground)", marginBottom: "1rem" }}>
                ✉️ {branch.email}
              </p>
            )}
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <button
                onClick={() => handleEdit(branch)}
                style={{ padding: "0.5rem", background: "transparent", border: "none", cursor: "pointer", color: "var(--hero)" }}
              >
                <Edit2 size={18} />
              </button>
              <button
                onClick={() => handleDelete(branch.id)}
                style={{ padding: "0.5rem", background: "transparent", border: "none", cursor: "pointer", color: "var(--destructive)" }}
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {branches.length === 0 && !showForm && (
        <div style={{ textAlign: "center", padding: "3rem", color: "var(--muted-foreground)" }}>
          <p>No branches yet. Add one to get started!</p>
        </div>
      )}
    </div>
  );
}
