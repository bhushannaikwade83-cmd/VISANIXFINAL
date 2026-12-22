import { createFileRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Eyebrow, PageHero, headMeta } from "@/components/page-primitives";
import hero from "@/assets/visanix-hero.jpg";

export const Route = createFileRoute("/news")({
  head: () => headMeta("News", "Stay updated with the latest visa and travel news from VisaNix"),
  component: NewsPage,
});

interface NewsItem {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  date_published: string;
  featured_image?: string;
}

// Parent route: /news/<slug> is a child route, so it must render through <Outlet />.
// Without this, the article URL shows the news list instead of the article.
function NewsPage() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (pathname !== "/news" && pathname !== "/news/") {
    return <Outlet />;
  }
  return <NewsList />;
}

function NewsList() {
  const navigate = useNavigate();
  const [newsList, setNewsList] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    loadNews();
  }, [page]);

  const loadNews = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `https://api1.digitrixmedia.com/visanix/api/news-api.php?action=list&page=${page}&limit=10`
      );
      const data = await response.json();
      if (data.success) {
        setNewsList(data.data || []);
        setTotalPages(data.pagination?.pages || 1);
      }
    } catch (err) {
      console.error("Error loading news:", err);
    }
    setLoading(false);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: '2-digit', day: '2-digit' });
  };

  return (
    <>
      <section style={{ padding: "100px 0 60px", background: "var(--hero)", color: "var(--hero-foreground)" }}>
        <div className="site-container">
          <p style={{ textTransform: "uppercase", letterSpacing: ".18em", fontSize: ".68rem", fontWeight: "600", color: "var(--primary)", marginBottom: "10px" }}>
            Latest Updates
          </p>
          <h1 style={{ fontSize: "2.5rem", marginBottom: "15px", fontFamily: "var(--font-display)", fontWeight: "400" }}>
            Visa & Travel <span style={{ color: "var(--primary)" }}>News</span>
          </h1>
          <p style={{ maxWidth: "560px", color: "color-mix(in oklab,var(--hero-foreground) 80%,transparent)", fontSize: "1rem", lineHeight: "1.6" }}>
            Stay informed with the latest updates on visa policies, travel requirements, and important announcements.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="site-container">
          {loading ? (
            <div style={{ textAlign: "center", padding: "2rem", color: "var(--muted-foreground)" }}>
              Loading news...
            </div>
          ) : newsList.length === 0 ? (
            <div style={{ textAlign: "center", padding: "2rem", color: "var(--muted-foreground)" }}>
              No news articles yet.
            </div>
          ) : (
            <div style={{ display: "grid", gap: "2rem" }}>
              {newsList.map((news) => (
                <div
                  key={news.id}
                  onClick={() => navigate({ to: `/news/${news.slug}` })}
                  style={{
                    display: "flex",
                    gap: "2rem",
                    padding: "2rem",
                    borderRadius: "8px",
                    background: "var(--muted)",
                    cursor: "pointer",
                    transition: "all 0.3s",
                    border: "1px solid var(--border)",
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.borderColor = "var(--primary)";
                    e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)";
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.borderColor = "var(--border)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  {news.featured_image && (
                    <div style={{ width: "150px", height: "150px", borderRadius: "8px", overflow: "hidden", flexShrink: 0 }}>
                      <img src={news.featured_image} alt={news.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    </div>
                  )}
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: "0.85rem", color: "var(--primary)", fontWeight: "600", marginBottom: "0.5rem" }}>
                      {formatDate(news.date_published)}
                    </p>
                    <h3 style={{ fontSize: "1.5rem", fontWeight: "600", marginBottom: "0.75rem", color: "var(--foreground)" }}>
                      {news.title}
                    </h3>
                    <a href="#" onClick={(e) => { e.preventDefault(); navigate({ to: `/news/${news.slug}` }); }} style={{ display: "inline-block", background: "var(--hero)", color: "#fff", fontWeight: "700", padding: "0.6rem 1.25rem", borderRadius: "6px", textDecoration: "none", boxShadow: "0 4px 12px rgba(0,0,0,0.15)" }}>
                      Read full news →
                    </a>
                  </div>
                </div>
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div style={{ display: "flex", justifyContent: "center", gap: "1rem", marginTop: "3rem" }}>
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                style={{
                  padding: "0.75rem 1.5rem",
                  border: "1px solid var(--border)",
                  borderRadius: "6px",
                  cursor: page === 1 ? "not-allowed" : "pointer",
                  opacity: page === 1 ? 0.5 : 1,
                }}
              >
                Previous
              </button>
              <span style={{ padding: "0.75rem 1.5rem", color: "var(--muted-foreground)" }}>
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                style={{
                  padding: "0.75rem 1.5rem",
                  border: "1px solid var(--border)",
                  borderRadius: "6px",
                  cursor: page === totalPages ? "not-allowed" : "pointer",
                  opacity: page === totalPages ? 0.5 : 1,
                }}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
