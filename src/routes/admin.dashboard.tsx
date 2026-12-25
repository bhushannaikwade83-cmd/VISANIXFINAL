import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect, useRef } from "react";
import { Bell, LogOut, Menu, X, Home, MessageSquare, Settings, Users, Edit2, Trash2, Plus, Bold, Italic, Underline, RotateCcw, Building } from "lucide-react";
import { Button } from "@/components/ui/button";
import AdminBranches from "./-admin.branches";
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
  const [newsForm, setNewsForm] = useState({ title: "", content: "", date_published: "", featured_image: "", is_published: 1 });
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const contentEditorRef = useRef(null);

  // Contact info state
  const [contactInfo, setContactInfo] = useState({ phone: "", email: "", alt_email: "", address: "", city: "", state: "", zip: "", country: "" });
  const [contactLoading, setContactLoading] = useState(false);

  // Social media state
  const [socialMedia, setSocialMedia] = useState([]);
  const [socialLoading, setSocialLoading] = useState(false);

  // Load data based on active menu
  useEffect(() => {
    if (activeMenu === "news") {
      loadNews();
    } else if (activeMenu === "contact") {
      loadContactInfo();
    } else if (activeMenu === "social") {
      loadSocialMedia();
    }
  }, [activeMenu]);

  const loadContactInfo = async () => {
    setContactLoading(true);
    try {
      const response = await fetch("https://api1.digitrixmedia.com/visanix/api/contact-api.php?action=contact");
      const data = await response.json();
      if (data.success) {
        setContactInfo(data.data);
      }
    } catch (err) {
      console.error("Error loading contact info:", err);
    }
    setContactLoading(false);
  };

  const loadSocialMedia = async () => {
    setSocialLoading(true);
    try {
      const response = await fetch("https://api1.digitrixmedia.com/visanix/api/contact-api.php?action=social");
      const data = await response.json();
      if (data.success) {
        setSocialMedia(data.data);
      }
    } catch (err) {
      console.error("Error loading social media:", err);
    }
    setSocialLoading(false);
  };

  const handleSaveContact = async () => {
    setContactLoading(true);
    try {
      const token = sessionStorage.getItem("admin-token");
      const response = await fetch("https://api1.digitrixmedia.com/visanix/api/contact-api.php?action=contact", {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify(contactInfo)
      });
      const data = await response.json();
      if (data.success) {
        alert("Contact info updated!");
        loadContactInfo();
      } else {
        alert("Error: " + data.error);
      }
    } catch (err) {
      alert("Error saving contact info: " + err.message);
    }
    setContactLoading(false);
  };

  const handleSaveSocial = async (socialId, url) => {
    setSocialLoading(true);
    try {
      const token = sessionStorage.getItem("admin-token");
      const response = await fetch("https://api1.digitrixmedia.com/visanix/api/contact-api.php?action=social", {
        method: "PUT",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        body: JSON.stringify({ id: socialId, url: url })
      });
      const data = await response.json();
      if (data.success) {
        alert("Social media link updated!");
        loadSocialMedia();
      } else {
        alert("Error: " + data.error);
      }
    } catch (err) {
      alert("Error saving social media: " + err.message);
    }
    setSocialLoading(false);
  };

  // Clear content editor when creating new news
  useEffect(() => {
    if (contentEditorRef.current && showNewsForm && !editingNews) {
      contentEditorRef.current.innerHTML = "";
    }
  }, [showNewsForm, editingNews]);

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

      const dataToSend = {
        ...newsForm
      };

      const method = editingNews ? "PUT" : "POST";
      const url = editingNews
        ? `https://api1.digitrixmedia.com/visanix/api/news-api.php?action=update&id=${editingNews.id}`
        : "https://api1.digitrixmedia.com/visanix/api/news-api.php?action=create";

      console.log("🔄 Saving news...");
      console.log("📍 Method:", method);
      console.log("📍 URL:", url);
      console.log("📝 Data:", dataToSend);

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(dataToSend)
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
        setNewsForm({ title: "", content: "", date_published: "", featured_image: "", is_published: 1 });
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
    setShowNewsForm(true);

    fetch(
      `https://api1.digitrixmedia.com/visanix/api/news-api.php?action=get&id=${news.id}`
    )
      .then((response) => response.json())
      .then((data) => {
        if (data.success && data.data) {
          const fullNews = data.data;
          setNewsForm({
            title: fullNews.title,
            content: fullNews.content,
            excerpt: fullNews.excerpt,
            date_published: fullNews.date_published,
            featured_image: fullNews.featured_image || "",
            is_published: fullNews.is_published
          });

          setTimeout(() => {
            if (contentEditorRef.current) {
              contentEditorRef.current.innerHTML = fullNews.content || "";
            }
          }, 100);
        }
      })
      .catch((err) => {
        console.error("Error fetching full news:", err);
      });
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

  const [activeFormats, setActiveFormats] = useState({ bold: false, italic: false, underline: false });

  const applyFormat = (command) => {
    document.execCommand(command, false, null);
    contentEditorRef.current?.focus();
    updateFormatState();
  };

  const updateFormatState = () => {
    setTimeout(() => {
      setActiveFormats({
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        underline: document.queryCommandState("underline"),
      });
    }, 50);
  };

  const clearFormatting = () => {
    document.execCommand("removeFormat", false, null);
    contentEditorRef.current?.focus();
    updateFormatState();
  };

  const handleLogout = () => {
    sessionStorage.removeItem("admin-token");
    sessionStorage.removeItem("admin-email");
    sessionStorage.removeItem("admin-username");
    navigate({ to: "/admin" });
  };

  const menuItems = [
    { id: "news", label: "News", icon: Bell, description: "Manage and publish news" },
    { id: "contact", label: "Contact Info", icon: MessageSquare, description: "Manage contact details" },
    { id: "branches", label: "Branches", icon: Building, description: "Manage office branches" },
    { id: "social", label: "Social Media", icon: Users, description: "Manage social media links" },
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
              <Button onClick={() => { setShowNewsForm(true); setEditingNews(null); setNewsForm({ title: "", content: "", date_published: "", is_published: 1 }); }} variant="hero" style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <Plus size={18} /> Add News
              </Button>
            </div>

            {showNewsForm && (
              <div style={{ background: "var(--muted)", padding: "2rem", borderRadius: "8px", marginBottom: "2rem" }}>
                <h3 style={{ marginBottom: "1rem", fontWeight: "600" }}>{editingNews ? "Edit News" : "Add New News"}</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  <input type="text" placeholder="News Title *" value={newsForm.title} onChange={(e) => setNewsForm({...newsForm, title: e.target.value})} style={{ padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "6px", fontFamily: "inherit" }} />
                  <input type="date" value={newsForm.date_published} min={new Date().toLocaleDateString("en-CA")} max={new Date(Date.now() + 864e5).toLocaleDateString("en-CA")} onChange={(e) => { const v = e.target.value; const today = new Date().toLocaleDateString("en-CA"); const tomorrow = new Date(Date.now() + 864e5).toLocaleDateString("en-CA"); if (v && (v < today || v > tomorrow)) return; setNewsForm({...newsForm, date_published: v}); }} style={{ padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "6px", fontFamily: "inherit" }} />

                  <div>
                    <style>{`
                      @keyframes pulse {
                        0%, 100% { opacity: 1; }
                        50% { opacity: 0.5; }
                      }
                      @keyframes slideIn {
                        from { opacity: 0; transform: translateY(10px); }
                        to { opacity: 1; transform: translateY(0); }
                      }
                      .upload-btn {
                        background: var(--primary);
                        color: white;
                        padding: 0.75rem 1.5rem;
                        border: 2px dashed var(--primary);
                        border-radius: 8px;
                        cursor: pointer;
                        font-weight: 600;
                        transition: all 0.3s ease;
                        display: inline-block;
                      }
                      .upload-btn:hover {
                        background: var(--hero);
                        border-color: var(--hero);
                        transform: translateY(-2px);
                      }
                      .upload-btn:disabled {
                        opacity: 0.5;
                        cursor: not-allowed;
                      }
                      .upload-loading {
                        animation: pulse 1.5s infinite;
                      }
                      .upload-preview {
                        animation: slideIn 0.5s ease;
                        margin-top: 1rem;
                        padding: 1rem;
                        border-radius: 8px;
                        background: rgba(34, 197, 94, 0.1);
                        border: 2px solid var(--primary);
                      }
                      .upload-preview img {
                        max-width: 200px;
                        max-height: 150px;
                        border-radius: 6px;
                        display: block;
                      }
                      .upload-success {
                        margin-top: 0.75rem;
                        padding: 0.75rem;
                        background: rgba(34, 197, 94, 0.2);
                        color: var(--hero);
                        border-radius: 6px;
                        font-size: 0.9rem;
                        font-weight: 500;
                      }
                      .remove-btn {
                        margin-top: 0.75rem;
                        padding: 0.5rem 1rem;
                        background: var(--destructive);
                        color: white;
                        border: none;
                        border-radius: 4px;
                        cursor: pointer;
                        font-weight: 600;
                        transition: all 0.3s ease;
                      }
                      .remove-btn:hover {
                        opacity: 0.8;
                        transform: scale(1.05);
                      }
                      .upload-error {
                        margin-top: 1rem;
                        padding: 1rem;
                        background: rgba(220, 38, 38, 0.1);
                        border: 2px solid var(--destructive);
                        border-radius: 8px;
                        color: var(--destructive);
                        animation: slideIn 0.5s ease;
                      }
                      .retry-btn {
                        margin-top: 0.75rem;
                        padding: 0.5rem 1rem;
                        background: var(--destructive);
                        color: white;
                        border: none;
                        border-radius: 4px;
                        cursor: pointer;
                        font-weight: 600;
                        transition: all 0.3s ease;
                      }
                      .retry-btn:hover {
                        opacity: 0.8;
                      }
                    `}</style>

                    <input
                      type="file"
                      id="image-input"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploadingImage}
                      style={{ display: "none" }}
                    />

                    {!newsForm.featured_image && !uploadingImage && (
                      <button
                        onClick={() => document.getElementById('image-input')?.click()}
                        className="upload-btn"
                        disabled={uploadingImage}
                      >
                        📷 Add Photo
                      </button>
                    )}

                    {uploadingImage && (
                      <div style={{ marginTop: "1rem", textAlign: "center" }}>
                        <div className="upload-loading" style={{ fontSize: "2rem", marginBottom: "0.5rem" }}>
                          ⏳
                        </div>
                        <p style={{ color: "var(--muted-foreground)", fontWeight: "600" }}>Uploading photo...</p>
                        <div style={{ marginTop: "0.75rem", width: "100%", height: "4px", background: "var(--border)", borderRadius: "2px", overflow: "hidden" }}>
                          <div style={{ height: "100%", background: "var(--primary)", animation: "pulse 1.5s infinite", width: "30%" }}></div>
                        </div>
                      </div>
                    )}

                    {newsForm.featured_image && (
                      <div className="upload-preview">
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                          <div>
                            <img
                              src={newsForm.featured_image}
                              alt="Featured"
                              width={200}
                              height={200}
                              style={{ width: "200px", height: "200px", objectFit: "cover", display: "block", borderRadius: "6px", background: "var(--muted)" }}
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                                e.currentTarget.insertAdjacentHTML("afterend", `<div style="font-size:0.8rem;word-break:break-all;color:var(--destructive,#c33)">Image preview failed. URL: ${newsForm.featured_image}</div>`);
                              }}
                            />
                            <div className="upload-success">✅ Photo uploaded successfully!</div>
                            <a href={newsForm.featured_image} target="_blank" rel="noreferrer" style={{ display: "inline-block", marginTop: "0.5rem", fontSize: "0.8rem", color: "var(--primary)" }}>Open full image</a>
                          </div>
                          <button
                            onClick={() => setNewsForm({...newsForm, featured_image: ""})}
                            className="remove-btn"
                          >
                            ✕ Remove
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <div style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem", padding: "0.5rem", background: "var(--background)", border: "1px solid var(--border)", borderRadius: "6px" }}>
                      <button onClick={() => applyFormat("bold")} onMouseUp={updateFormatState} style={{ padding: "0.5rem", background: activeFormats.bold ? "var(--primary)" : "transparent", color: activeFormats.bold ? "white" : "inherit", border: `2px solid ${activeFormats.bold ? "var(--primary)" : "var(--border)"}`, borderRadius: "4px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: activeFormats.bold ? "700" : "400", transition: "all 0.2s" }} title="Bold (Ctrl+B)">
                        <Bold size={18} />
                      </button>
                      <button onClick={() => applyFormat("italic")} onMouseUp={updateFormatState} style={{ padding: "0.5rem", background: activeFormats.italic ? "var(--primary)" : "transparent", color: activeFormats.italic ? "white" : "inherit", border: `2px solid ${activeFormats.italic ? "var(--primary)" : "var(--border)"}`, borderRadius: "4px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontStyle: activeFormats.italic ? "italic" : "normal", transition: "all 0.2s" }} title="Italic (Ctrl+I)">
                        <Italic size={18} />
                      </button>
                      <button onClick={() => applyFormat("underline")} onMouseUp={updateFormatState} style={{ padding: "0.5rem", background: activeFormats.underline ? "var(--primary)" : "transparent", color: activeFormats.underline ? "white" : "inherit", border: `2px solid ${activeFormats.underline ? "var(--primary)" : "var(--border)"}`, borderRadius: "4px", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", textDecoration: activeFormats.underline ? "underline" : "none", transition: "all 0.2s" }} title="Underline (Ctrl+U)">
                        <Underline size={18} />
                      </button>
                    </div>
                    <div
                      ref={contentEditorRef}
                      contentEditable
                      suppressContentEditableWarning
                      onInput={(e) => { setNewsForm({...newsForm, content: e.currentTarget.innerHTML}); updateFormatState(); }}
                      onMouseUp={updateFormatState}
                      onMouseDown={updateFormatState}
                      onKeyUp={updateFormatState}
                      onKeyDown={updateFormatState}
                      onClick={updateFormatState}
                      onPaste={(e) => {
                        e.preventDefault();
                        const text = e.clipboardData?.getData("text/plain") || "";
                        document.execCommand("insertText", false, text);
                      }}
                      style={{ padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "6px", fontFamily: "inherit", minHeight: "150px", whiteSpace: "pre-wrap", wordBreak: "break-word", background: "var(--background)", color: "var(--foreground)", outline: "none" }}
                    />

                  </div>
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
              {newsList.filter((news) => !editingNews || news.id !== editingNews.id).map((news) => (
                <div key={news.id} style={{ background: "var(--muted)", padding: "1.5rem", borderRadius: "8px", display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ fontWeight: "600", marginBottom: "0.5rem" }}>{news.title}</h4>
                    <p style={{ fontSize: "0.9rem", color: "var(--muted-foreground)", marginBottom: "0.5rem" }}>{news.date_published}</p>
                    <p style={{ fontSize: "0.9rem", color: "var(--muted-foreground)" }}>{news.content ? news.content.replace(/<[^>]*>/g, '').split(/[.!?]+/).slice(0, 2).join('. ').substring(0, 150) + "..." : "No content"}</p>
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
      case "branches":
        return <AdminBranches />;
      case "contact":
        return (
          <div style={{ padding: "2rem" }}>
            <h2 style={{ fontSize: "1.75rem", fontWeight: "600", marginBottom: "1rem" }}>Contact Information</h2>
            <p style={{ color: "var(--muted-foreground)", marginBottom: "2rem" }}>Manage contact details</p>
            <div style={{ background: "var(--background)", border: "1px solid var(--border)", borderRadius: "8px", padding: "2rem", maxWidth: "600px" }}>
              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>Phone</label>
                <input type="text" value={contactInfo.phone} onChange={(e) => setContactInfo({...contactInfo, phone: e.target.value})} style={{ width: "100%", padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "6px", fontFamily: "inherit" }} />
              </div>
              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>Email</label>
                <input type="email" value={contactInfo.email} onChange={(e) => setContactInfo({...contactInfo, email: e.target.value})} style={{ width: "100%", padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "6px", fontFamily: "inherit" }} />
              </div>
              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>Alt Email</label>
                <input type="email" value={contactInfo.alt_email} onChange={(e) => setContactInfo({...contactInfo, alt_email: e.target.value})} style={{ width: "100%", padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "6px", fontFamily: "inherit" }} />
              </div>
              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>Website</label>
                <input type="url" value={contactInfo.website || ""} onChange={(e) => setContactInfo({...contactInfo, website: e.target.value})} placeholder="https://www.visanix.in" style={{ width: "100%", padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "6px", fontFamily: "inherit" }} />
              </div>
              <div style={{ marginBottom: "1rem" }}>
                <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>Address</label>
                <textarea value={contactInfo.address} onChange={(e) => setContactInfo({...contactInfo, address: e.target.value})} rows={3} style={{ width: "100%", padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "6px", fontFamily: "inherit" }} />
              </div>
              <div style={{ marginBottom: "1rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>City</label>
                  <input type="text" value={contactInfo.city} onChange={(e) => setContactInfo({...contactInfo, city: e.target.value})} style={{ width: "100%", padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "6px", fontFamily: "inherit" }} />
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>State</label>
                  <input type="text" value={contactInfo.state} onChange={(e) => setContactInfo({...contactInfo, state: e.target.value})} style={{ width: "100%", padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "6px", fontFamily: "inherit" }} />
                </div>
              </div>
              <div style={{ marginBottom: "2rem", display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>ZIP</label>
                  <input type="text" value={contactInfo.zip} onChange={(e) => setContactInfo({...contactInfo, zip: e.target.value})} style={{ width: "100%", padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "6px", fontFamily: "inherit" }} />
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>Country</label>
                  <input type="text" value={contactInfo.country} onChange={(e) => setContactInfo({...contactInfo, country: e.target.value})} style={{ width: "100%", padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "6px", fontFamily: "inherit" }} />
                </div>
              </div>
              <button onClick={handleSaveContact} disabled={contactLoading} style={{ padding: "0.75rem 1.5rem", background: "var(--hero)", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600" }}>
                {contactLoading ? "Saving..." : "Save Contact Info"}
              </button>
            </div>
          </div>
        );
      case "social":
        return (
          <div style={{ padding: "2rem" }}>
            <h2 style={{ fontSize: "1.75rem", fontWeight: "600", marginBottom: "1rem" }}>Social Media Links</h2>
            <p style={{ color: "var(--muted-foreground)", marginBottom: "2rem" }}>Manage social media links</p>
            <div style={{ display: "grid", gap: "1.5rem", maxWidth: "600px" }}>
              {socialMedia.map((social) => (
                <div key={social.id} style={{ background: "var(--background)", border: "1px solid var(--border)", borderRadius: "8px", padding: "1.5rem" }}>
                  <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600", textTransform: "capitalize" }}>{social.platform}</label>
                  <input type="url" defaultValue={social.url} onChange={(e) => { const updated = [...socialMedia]; const idx = updated.findIndex(s => s.id === social.id); updated[idx].url = e.target.value; setSocialMedia(updated); }} style={{ width: "100%", padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "6px", fontFamily: "inherit", marginBottom: "1rem" }} />
                  <button onClick={() => handleSaveSocial(social.id, socialMedia.find(s => s.id === social.id).url)} disabled={socialLoading} style={{ padding: "0.5rem 1rem", background: "var(--hero)", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "600", fontSize: "0.9rem" }}>
                    Save Link
                  </button>
                </div>
              ))}
            </div>
          </div>
        );
      case "branches":
        return (
          <div style={{ padding: "2rem" }}>
            <h2 style={{ fontSize: "1.75rem", fontWeight: "600", marginBottom: "1rem" }}>Office Branches</h2>
            <p style={{ color: "var(--muted-foreground)", marginBottom: "2rem" }}>Manage office branch locations</p>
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
    <div style={{ display: "flex", minHeight: "100vh", background: "linear-gradient(135deg, var(--background) 0%, color-mix(in oklab, var(--background) 90%, var(--hero)) 100%)" }} className="admin-panel">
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
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(-20px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .admin-sidebar {
          animation: slideIn 0.3s ease-out;
        }
        .admin-topbar {
          animation: fadeIn 0.3s ease-out;
        }
        .admin-content {
          animation: fadeIn 0.4s ease-out 0.1s both;
        }
      `}</style>

      {/* Sidebar */}
      <div
        className="admin-sidebar"
        style={{
          width: sidebarOpen ? "280px" : "0",
          background: "var(--background)",
          borderRight: "2px solid var(--primary)",
          transition: "width 0.3s ease",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
          boxShadow: "4px 0 20px rgba(0, 0, 0, 0.1)",
        }}
      >
        {/* Sidebar Header */}
        <div style={{ padding: "2rem 1.5rem", borderBottom: "2px solid var(--primary)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.5rem" }}>
            <div style={{ width: "40px", height: "40px", borderRadius: "12px", background: "linear-gradient(135deg, var(--hero) 0%, var(--primary) 100%)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: "700", fontSize: "1.3rem", boxShadow: "0 4px 12px rgba(var(--primary-rgb), 0.3)" }}>V</div>
            <h1 style={{ fontSize: "1.4rem", fontWeight: "700", margin: "0", color: "var(--hero)", letterSpacing: "0.5px" }}>VisaNix</h1>
          </div>
          <p style={{ fontSize: "0.75rem", color: "var(--muted-foreground)", margin: "0", textTransform: "uppercase", letterSpacing: "1px", fontWeight: "600" }}>Admin Panel</p>
        </div>

        {/* Navigation */}
        <nav style={{ flex: 1, padding: "1.5rem", overflow: "auto" }}>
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
                  gap: "1rem",
                  padding: "12px 1rem",
                  marginBottom: "0.75rem",
                  border: "2px solid transparent",
                  background: isActive ? "var(--secondary)" : "transparent",
                  borderColor: isActive ? "var(--primary)" : "transparent",
                  color: isActive ? "var(--hero)" : "var(--muted-foreground)",
                  borderRadius: "10px",
                  cursor: "pointer",
                  fontSize: "0.95rem",
                  fontWeight: isActive ? "700" : "600",
                  transition: "all 0.3s ease",
                  boxShadow: isActive ? "0 4px 15px rgba(var(--primary-rgb), 0.2)" : "none",
                }}
                onMouseOver={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = "var(--secondary)";
                    e.currentTarget.style.borderColor = "var(--primary)";
                    e.currentTarget.style.transform = "translateX(4px)";
                  }
                }}
                onMouseOut={(e) => {
                  if (!isActive) {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.borderColor = "transparent";
                    e.currentTarget.style.transform = "translateX(0)";
                  }
                }}
              >
                <Icon size={20} style={{ color: isActive ? "var(--primary)" : "var(--muted-foreground)" }} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Logout Button */}
        <div style={{ padding: "1.5rem", borderTop: "2px solid var(--primary)" }}>
          <button
            onClick={handleLogout}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              gap: "1rem",
              padding: "12px 1rem",
              border: "2px solid #dc2626",
              background: "rgba(220, 38, 38, 0.05)",
              color: "#dc2626",
              borderRadius: "10px",
              cursor: "pointer",
              fontSize: "0.95rem",
              fontWeight: "700",
              transition: "all 0.3s ease",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = "rgba(220, 38, 38, 0.1)";
              e.currentTarget.style.transform = "translateX(4px)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = "rgba(220, 38, 38, 0.05)";
              e.currentTarget.style.transform = "translateX(0)";
            }}
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Top Bar */}
        <div
          className="admin-topbar"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "1.5rem 2rem",
            background: "rgba(255, 255, 255, 0.5)",
            backdropFilter: "blur(10px)",
            borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
            boxShadow: "0 2px 10px rgba(0, 0, 0, 0.05)",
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
              transition: "all 0.3s ease",
              borderRadius: "8px",
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.background = "rgba(0, 0, 0, 0.05)";
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.background = "transparent";
            }}
          >
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
            <span style={{ color: "var(--muted-foreground)", fontSize: "0.95rem", fontWeight: "500" }}>👋 Welcome back, <strong style={{ color: "var(--hero)" }}>{username}</strong></span>
            <div style={{ width: "44px", height: "44px", borderRadius: "12px", background: "linear-gradient(135deg, var(--hero) 0%, var(--primary) 100%)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontWeight: "700", fontSize: "1.2rem", boxShadow: "0 4px 12px rgba(var(--primary-rgb), 0.3)" }}>
              {username.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>

        {/* Page Content */}
        <div className="admin-content" style={{ flex: 1, overflow: "auto", padding: "2rem" }}>
          {renderContent()}
        </div>
      </div>
    </div>
  );
}
