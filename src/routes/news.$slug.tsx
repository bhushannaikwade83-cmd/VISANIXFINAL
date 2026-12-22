import { createFileRoute, useNavigate, useParams } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { ArrowLeft, Clock } from "lucide-react";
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

// Matches URLs, email addresses and phone numbers in article text
const LINK_PATTERN = /((?:https?:\/\/|www\.)[^\s<>"']+[^\s<>"'.,;:!?)]|[\w.+-]+@[\w-]+(?:\.[\w-]+)+|\+?\d[\d\s()-]{8,}\d)/g;
const HTML_TAG_PATTERN = /(<\/?[bi]>)/g;

function linkify(html: string) {
  // Split by HTML tags to preserve formatting
  const parts = html.split(HTML_TAG_PATTERN);
  const linkStyle = { color: "var(--hero)", textDecoration: "underline", textDecorationColor: "var(--primary)", textUnderlineOffset: "3px", fontWeight: 600 };

  return parts.map((part, i) => {
    // Keep HTML tags as-is
    if (/<\/?[bi]>/.test(part)) return part;

    // Apply linkify to text parts
    return part.split(LINK_PATTERN).map((textPart, j) => {
      if (j % 2 === 0) return textPart; // plain text
      if (/^(https?:\/\/|www\.)/i.test(textPart)) {
        const href = textPart.startsWith("www.") ? `https://${textPart}` : textPart;
        return <a key={`${i}-${j}`} href={href} target="_blank" rel="noopener noreferrer" style={linkStyle}>{textPart}</a>;
      }
      if (textPart.includes("@")) {
        return <a key={`${i}-${j}`} href={`mailto:${textPart}`} style={linkStyle}>{textPart}</a>;
      }
      const digits = textPart.replace(/[^\d+]/g, "");
      return <a key={`${i}-${j}`} href={`tel:${digits}`} style={linkStyle}>{textPart}</a>;
    });
  });
}

function NewsDetail() {
  const navigate = useNavigate();
  const { slug } = useParams({ from: "/news/$slug" });
  const [news, setNews] = useState<NewsDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadNews();
  }, [slug]);

  const loadNews = async () => {
    setLoading(true);
    setError("");
    try {
      // Find the article in the list by slug, then fetch its full details
      const response = await fetch(
        `https://api1.digitrixmedia.com/visanix/api/news-api.php?action=list&limit=1000`
      );
      const data = await response.json();

      if (data.success && data.data) {
        const newsItem = data.data.find((n: { slug: string }) => n.slug === slug);

        if (newsItem) {
          const detailResponse = await fetch(
            `https://api1.digitrixmedia.com/visanix/api/news-api.php?action=get&id=${newsItem.id}`
          );
          const detailData = await detailResponse.json();

          if (detailData.success) {
            setNews(detailData.data);
          } else {
            setError("Failed to load article details");
          }
        } else {
          setError("Article not found");
        }
      } else {
        setError("Failed to load news list");
      }
    } catch (err) {
      console.error("Error loading news:", err);
      setError("Error loading article");
    }
    setLoading(false);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  };

  if (loading) {
    return (
      <div style={{ padding: "120px 20px", textAlign: "center", color: "var(--muted-foreground)" }}>
        <p style={{ fontSize: "1.1rem", fontWeight: 600 }}>Loading article...</p>
      </div>
    );
  }

  if (!news || error) {
    return (
      <div style={{ padding: "120px 20px", textAlign: "center", color: "var(--muted-foreground)" }}>
        <p style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "1rem" }}>{error || "Article not found"}</p>
        <button
          onClick={() => navigate({ to: "/news" })}
          style={{ padding: "0.75rem 1.5rem", border: "1px solid var(--border)", borderRadius: "6px", cursor: "pointer", background: "var(--background)" }}
        >
          Back to News
        </button>
      </div>
    );
  }

  // Split the saved content into paragraphs on blank lines, so each one gets proper spacing
  const paragraphs = news.content.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  return (
    <>
      <section style={{ padding: "100px 0 60px", background: "var(--hero)", color: "var(--hero-foreground)" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "0 16px" }}>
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

      <section style={{ background: "var(--warm-ivory)", padding: "40px 16px 80px", minHeight: "70vh" }}>
        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
        <article
          style={{
            background: "var(--card)",
            border: "1px solid var(--border)",
            borderRadius: "10px",
            boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
            overflow: "hidden",
          }}
        >
          <div style={{ padding: "clamp(16px, 3vw, 32px)" }}>
            <h1
              style={{
                fontFamily: "var(--font-display)",
                fontSize: "clamp(1.5rem, 3.5vw, 2.1rem)",
                fontWeight: 700,
                color: "var(--hero)",
                textTransform: "uppercase",
                letterSpacing: "0.02em",
                lineHeight: 1.25,
                margin: 0,
              }}
            >
              {news.title}
            </h1>

            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginTop: "0.5rem", color: "var(--primary)", fontWeight: 600, fontSize: "0.95rem" }}>
              <Clock size={16} /> {formatDate(news.date_published)}
            </div>

            <div style={{ marginTop: "1.5rem", color: "var(--foreground)", fontSize: "1.05rem", lineHeight: 1.85, wordBreak: "break-word" }}>
              {paragraphs.map((p, i) => (
                <p key={i} style={{ margin: "0 0 1rem", whiteSpace: "pre-line" }} dangerouslySetInnerHTML={{
                  __html: p
                    .replace(/<b>(.*?)<\/b>/g, '<strong style="font-weight: 700;">$1</strong>')
                    .replace(/<i>(.*?)<\/i>/g, '<em style="font-style: italic;">$1</em>')
                    .replace(/<u>(.*?)<\/u>/g, '<span style="text-decoration: underline;">$1</span>')
                    .replace(LINK_PATTERN, (match) => {
                      if (/^(https?:\/\/|www\.)/i.test(match)) {
                        const href = match.startsWith("www.") ? `https://${match}` : match;
                        return `<a href="${href}" target="_blank" rel="noopener noreferrer" style="color: var(--hero); text-decoration: underline; text-decoration-color: var(--primary); text-underline-offset: 3px; font-weight: 600;">${match}</a>`;
                      }
                      if (match.includes("@")) {
                        return `<a href="mailto:${match}" style="color: var(--hero); text-decoration: underline; text-decoration-color: var(--primary); text-underline-offset: 3px; font-weight: 600;">${match}</a>`;
                      }
                      const digits = match.replace(/[^\d+]/g, "");
                      return `<a href="tel:${digits}" style="color: var(--hero); text-decoration: underline; text-decoration-color: var(--primary); text-underline-offset: 3px; font-weight: 600;">${match}</a>`;
                    })
                }} />
              ))}
            </div>
          </div>

          <div style={{ height: "6px", background: "var(--primary)" }} />
        </article>

        <div style={{ marginTop: "2rem", textAlign: "center" }}>
          <button
            onClick={() => navigate({ to: "/news" })}
            style={{ padding: "0.75rem 1.75rem", border: "none", borderRadius: "6px", cursor: "pointer", background: "var(--hero)", color: "var(--hero-foreground)", fontWeight: 700 }}
          >
            ← Back to All News
          </button>
        </div>
      </div>
      </section>
    </>
  );
}
