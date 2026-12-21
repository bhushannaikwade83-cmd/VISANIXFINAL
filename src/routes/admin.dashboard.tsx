import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Bell, LogOut, Menu, X, Home, MessageSquare, Settings, Users, Edit2, Trash2, Plus } from "lucide-react";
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

  // News management state
  const [newsList, setNewsList] = useState([]);
  const [showNewsForm, setShowNewsForm] = useState(false);
  const [editingNews, setEditingNews] = useState(null);
  const [newsForm, setNewsForm] = useState({ title: "", content: "", excerpt: "", date_published: "", featured_image: "", is_published: 1 });
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Load news on component mount
  useEffect(() => {
    if (activeMenu === "news") {
      loadNews();
    }
  }, [activeMenu]);

  const loadNews = async () => {
    setLoading(true);
    try {
      console.log("🔄 Loading news...");
      const url = "https://api1.digitrixmedia.com/visanix/api/news-api.php?action=list&limit=100";
      console.log("📍 API URL:", url);

      const response = await fetch(url);
      console.log("📡 Response Status:", response.status);
      console.log("📡 Response Headers:", response.headers);

      const text = await response.text();
      console.log("📝 Raw Response:", text);

      const data = JSON.parse(text);
      console.log("✅ Parsed JSON:", data);

      if (data.success) {
        console.log("🎉 News loaded successfully:", data.data?.length || 0, "items");
        setNewsList(data.data || []);
      } else {
        console.error("❌ API Error:", data.error);
      }
    } catch (err) {
      console.error("❌ Exception:", err);
      console.error("❌ Stack:", err.stack);
    }
    setLoading(false);
  };

  const handleSaveNews = async () => {
    if (!newsForm.title.trim() || !newsForm.content.trim()) {
      alert("Title and content are required");
      return;
    }

    setLoading(true);
    try {
      const token = sessionStorage.getItem("admin-token");
      console.log("🔑 Token:", token ? "✅ Present (" + token.substring(0, 20) + "...)" : "❌ Missing");

      const method = editingNews ? "PUT" : "POST";
      const url = editingNews
        ? `https://api1.digitrixmedia.com/visanix/api/news-api.php?action=update&id=${editingNews.id}`
        : "https://api1.digitrixmedia.com/visanix/api/news-api.php?action=create";

      console.log("🔄 Saving news...");
      console.log("📍 Method:", method);
      console.log("📍 URL:", url);
      console.log("📝 Data:", newsForm);

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(newsForm)
      });

      console.log("📡 Response Status:", response.status);

      const text = await response.text();
      console.log("📝 Raw Response:", text);

      const data = JSON.parse(text);
      console.log("✅ Parsed JSON:", data);

      if (data.success) {
        console.log("🎉 News saved successfully!");
        setShowNewsForm(false);
        setEditingNews(null);
        setNewsForm({ title: "", content: "", excerpt: "", date_published: "", featured_image: "", is_published: 1 });
        loadNews();
      } else {
        console.error("❌ Save Error:", data.error);
        alert("Error: " + (data.error || "Failed to save news"));
      }
    } catch (err) {
      console.error("❌ Exception:", err);
      console.error("❌ Stack:", err.stack);
      alert("Error saving news: " + err.message);
    }
    setLoading(false);
  };

  const handleDeleteNews = async (id) => {
    if (!confirm("Delete this news?")) return;

    setLoading(true);
    try {
      const token = sessionStorage.getItem("admin-token");
      console.log("🗑️  Deleting news ID:", id);
      console.log("🔑 Token:", token ? "✅ Present" : "❌ Missing");

      const response = await fetch(`https://api1.digitrixmedia.com/visanix/api/news-api.php?action=delete&id=${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      console.log("📡 Response Status:", response.status);

      const text = await response.text();
      console.log("📝 Raw Response:", text);

      const data = JSON.parse(text);
      console.log("✅ Parsed JSON:", data);

      if (data.success) {
        console.log("🎉 News deleted successfully!");
        loadNews();
      } else {
        console.error("❌ Delete Error:", data.error);
        alert("Error: " + (data.error || "Failed to delete news"));
      }
    } catch (err) {
      console.error("❌ Exception:", err);
      alert("Error deleting news: " + err.message);
    }
    setLoading(false);
  };

  const handleEditNews = (news) => {
    setEditingNews(news);
    setNewsForm({
      title: news.title,
      content: news.content,
      excerpt: news.excerpt,
      date_published: news.date_published,
      featured_image: news.featured_image || "",
      is_published: news.is_published
    });
    setShowNewsForm(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    console.log("📸 Uploading image:", file.name, "(" + (file.size / 1024).toFixed(2) + " KB)");

    setUploadingImage(true);
    try {
      const formData = new FormData();
      formData.append('image', file);

      const token = sessionStorage.getItem("admin-token");
      console.log("🔑 Token from storage:", token ? "✅ Present (" + token.substring(0, 30) + "...)" : "❌ Missing");

      const url = "https://api1.digitrixmedia.com/visanix/api/news_upload_image.php";
      console.log("📍 Upload URL:", url);
      console.log("📋 Headers:", { Authorization: `Bearer ${token}` });

      const response = await fetch(url, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData
      });

      console.log("📡 Response Status:", response.status);

      const text = await response.text();
      console.log("📝 Raw Response:", text);

      const data = JSON.parse(text);
      console.log("✅ Parsed JSON:", data);

      if (data.success) {
        console.log("🎉 Image uploaded successfully!");
        console.log("🔗 Image URL:", data.url);
        setNewsForm({...newsForm, featured_image: data.url});
        alert("Image uploaded successfully!");
      } else {
        console.error("❌ Upload Error:", data.error);
        alert("Error: " + (data.error || "Failed to upload image"));
      }
    } catch (err) {
      console.error("❌ Exception:", err);
      console.error("❌ Stack:", err.stack);
      alert("Error uploading image: " + err.message);
    }
    setUploadingImage(false);
  };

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
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
              <div>
                <h2 style={{ fontSize: "1.75rem", fontWeight: "600", marginBottom: "0.5rem" }}>News</h2>
                <p style={{ color: "var(--muted-foreground)" }}>Manage and publish news updates</p>
              </div>
              <Button onClick={() => { setShowNewsForm(true); setEditingNews(null); setNewsForm({ title: "", content: "", excerpt: "", date_published: "", is_published: 1 }); }} variant="hero" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Plus size={18} /> Add News
              </Button>
            </div>

            {showNewsForm && (
              <div style={{ background: "var(--muted)", padding: "2rem", borderRadius: "8px", marginBottom: "2rem" }}>
                <h3 style={{ marginBottom: "1rem", fontWeight: "600" }}>{editingNews ? "Edit News" : "Add New News"}</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  <input type="text" placeholder="News Title *" value={newsForm.title} onChange={(e) => setNewsForm({...newsForm, title: e.target.value})} style={{ padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "6px", fontFamily: "inherit" }} />
                  <input type="date" value={newsForm.date_published} onChange={(e) => setNewsForm({...newsForm, date_published: e.target.value})} style={{ padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "6px", fontFamily: "inherit" }} />

                  <div>
                    <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500", fontSize: "0.9rem" }}>Featured Image</label>
                    <input type="file" accept="image/*" onChange={handleImageUpload} disabled={uploadingImage} style={{ padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "6px", width: "100%" }} />
                    {newsForm.featured_image && (
                      <div style={{ marginTop: "1rem" }}>
                        <img src={newsForm.featured_image} alt="Featured" style={{ maxWidth: "200px", maxHeight: "150px", borderRadius: "6px" }} />
                        <button onClick={() => setNewsForm({...newsForm, featured_image: ""})} style={{ marginTop: "0.5rem", padding: "0.5rem", background: "var(--destructive)", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>Remove</button>
                      </div>
                    )}
                  </div>

                  <textarea placeholder="News Content *" rows={6} value={newsForm.content} onChange={(e) => setNewsForm({...newsForm, content: e.target.value})} style={{ padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "6px", fontFamily: "inherit" }} />
                  <textarea placeholder="Short Excerpt (optional)" rows={3} value={newsForm.excerpt} onChange={(e) => setNewsForm({...newsForm, excerpt: e.target.value})} style={{ padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "6px", fontFamily: "inherit" }} />
                  <label style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    <input type="checkbox" checked={newsForm.is_published} onChange={(e) => setNewsForm({...newsForm, is_published: e.target.checked ? 1 : 0})} />
                    <span>Publish</span>
                  </label>
                  <div style={{ display: "flex", gap: "1rem" }}>
                    <Button onClick={handleSaveNews} variant="hero" disabled={loading || uploadingImage}>{loading ? "Saving..." : "Save"}</Button>
                    <Button onClick={() => { setShowNewsForm(false); setEditingNews(null); }} variant="outline">Cancel</Button>
                  </div>
                </div>
              </div>
            )}

            {loading && !showNewsForm && <p style={{ textAlign: "center", color: "var(--muted-foreground)" }}>Loading...</p>}

            <div style={{ display: "grid", gap: "1rem" }}>
              {newsList.map((news) => (
                <div key={news.id} style={{ background: "var(--muted)", padding: "1.5rem", borderRadius: "8px", display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ fontWeight: "600", marginBottom: "0.5rem" }}>{news.title}</h4>
                    <p style={{ fontSize: "0.9rem", color: "var(--muted-foreground)", marginBottom: "0.5rem" }}>{news.date_published}</p>
                    <p style={{ fontSize: "0.9rem", color: "var(--muted-foreground)" }}>{news.excerpt ? news.excerpt.substring(0, 100) + "..." : "No excerpt"}</p>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <button onClick={() => handleEditNews(news)} style={{ padding: "0.5rem", background: "transparent", border: "none", cursor: "pointer", color: "var(--hero)" }}>
                      <Edit2 size={18} />
                    </button>
                    <button onClick={() => handleDeleteNews(news.id)} style={{ padding: "0.5rem", background: "transparent", border: "none", cursor: "pointer", color: "var(--destructive)" }}>
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))}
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
