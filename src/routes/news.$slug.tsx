import { createFileRoute, useNavigate, useParams } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { headMeta } from "@/components/page-primitives";

export const Route = createFileRoute("/news/$slug")({
  head: () => headMeta("News", "Read the full news article"),
  component: NewsDetail,
});

interface NewsDetail {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  date_published: string;
  featured_image?: string;
}

function NewsDetail() {
  const navigate = useNavigate();
  const { slug } = useParams({ from: "/news/$slug" });
  const [news, setNews] = useState<NewsDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    console.log("🔍 Loading news with slug:", slug);
    loadNews();
  }, [slug]);

  const loadNews = async () => {
    setLoading(true);
    setError("");
    try {
      console.log("📡 Fetching news list...");
      // First get the news by slug from the list
      const response = await fetch(
        `https://api1.digitrixmedia.com/visanix/api/news-api.php?action=list&limit=1000`
      );
      const data = await response.json();
      console.log("✅ News list fetched:", data.data?.length, "items");
      
      if (data.success && data.data) {
        const newsItem = data.data.find((n) => n.slug === slug);
        console.log("🔎 Looking for slug:", slug, "Found:", !!newsItem);
        
        if (newsItem) {
          console.log("📄 Fetching full article details for ID:", newsItem.id);
          // Then get the full details
          const detailResponse = await fetch(
            `https://api1.digitrixmedia.com/visanix/api/news-api.php?action=get&id=${newsItem.id}`
          );
          const detailData = await detailResponse.json();
          console.log("✅ Article details fetched:", detailData.data?.title);
          
          if (detailData.success) {
            setNews(detailData.data);
          } else {
            setError("Failed to load article details");
          }
        } else {
          console.log("❌ Article not found in list");
          setError("Article not found");
        }
      } else {
        setError("Failed to load news list");
      }
    } catch (err) {
      console.error("❌ Error loading news:", err);
      setError("Error loading article");
    }
    setLoading(false);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  if (loading) {
    return (
      <div style={{ padding: "100px 20px", textAlign: "center", color: "var(--muted-foreground)" }}>
        <p style={{ fontSize: "1.2rem", fontWeight: "600" }}>⏳ Loading article...</p>
      </div>
    );
  }

  if (!news || error) {
    return (
      <div style={{ padding: "100px 20px", textAlign: "center", color: "var(--muted-foreground)" }}>
        <p style={{ fontSize: "1.2rem", fontWeight: "600", marginBottom: "1rem" }}>❌ {error || "Article not found"}</p>
        <button onClick={() => navigate({ to: "/news" })} style={{ marginTop: "1rem", padding: "0.75rem 1.5rem", border: "1px solid var(--border)", borderRadius: "6px", cursor: "pointer", background: "var(--background)" }}>
          Back to News
        </button>
      </div>
    );
  }

  return (
    <>
      {news.featured_image && (
        <div style={{ width: "100%", height: "400px", overflow: "hidden" }}>
          <img src={news.featured_image} alt={news.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        </div>
      )}

      <section className="section">
        <div className="site-container" style={{ maxWidth: "800px" }}>
          <button
            onClick={() => navigate({ to: "/news" })}
            style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.75rem", border: "none", background: "transparent", cursor: "pointer", color: "var(--hero)", marginBottom: "2rem", fontSize: "1rem", fontWeight: "600" }}
          >
            <ArrowLeft size={20} /> Back to News
          </button>

          <article>
            <p style={{ fontSize: "0.9rem", color: "var(--primary)", fontWeight: "600", marginBottom: "1rem", textTransform: "uppercase", letterSpacing: "0.1em" }}>
              {formatDate(news.date_published)}
            </p>

            <h1 style={{ fontSize: "2.5rem", fontWeight: "600", marginBottom: "2rem", lineHeight: "1.2", fontFamily: "var(--font-display)" }}>
              {news.title}
            </h1>

            <div style={{ fontSize: "1.05rem", lineHeight: "1.8", color: "var(--foreground)", whiteSpace: "pre-wrap", wordWrap: "break-word" }}>
              {news.content}
            </div>
          </article>

          <div style={{ marginTop: "3rem", paddingTop: "2rem", borderTop: "1px solid var(--border)" }}>
            <button
              onClick={() => navigate({ to: "/news" })}
              style={{ padding: "0.75rem 1.5rem", border: "1px solid var(--border)", borderRadius: "6px", cursor: "pointer", background: "var(--background)", fontWeight: "600" }}
            >
              ← Back to All News
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
