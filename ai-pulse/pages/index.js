// pages/index.js
// Uses Next.js ISR — page auto-rebuilds every REVALIDATE_SECONDS on Vercel
// No manual work needed, Vercel handles scheduling

import { useState, useEffect, useCallback } from "react";
import Head from "next/head";
import { fetchAllNews, CATEGORIES } from "../lib/feeds";

const REVALIDATE = parseInt(process.env.REVALIDATE_SECONDS || "14400");

// ─── SOURCE LOGOS ─────────────────────────────────────────────────────────────
const SOURCE_COLORS = {
  OpenAI: "#10a37f",
  Anthropic: "#c96442",
  DeepMind: "#4285f4",
  HuggingFace: "#ff9d00",
  MIT: "#8a1a2e",
  VentureBeat: "#e31c3d",
  DeepLearning: "#0059b3",
  Reddit: "#ff4500",
  News: "#6c63ff",
};

function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

// ─── COMPONENTS ───────────────────────────────────────────────────────────────
function CategoryBadge({ cat }) {
  const colors = {
    "New Tools": "#00d4aa",
    "Model Updates": "#6c63ff",
    Research: "#ff6b9d",
    "Industry News": "#ffa94d",
  };
  return (
    <span className="badge" style={{ "--badge-color": colors[cat] || "#999" }}>
      {cat}
    </span>
  );
}

function NewsCard({ item, index }) {
  const accentColor = SOURCE_COLORS[item.logo] || "#6c63ff";
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="card"
      style={{ "--accent": accentColor, animationDelay: `${index * 0.04}s` }}
    >
      <div className="card-accent" />
      <div className="card-body">
        <div className="card-meta">
          <span className="source-dot" style={{ background: accentColor }} />
          <span className="source-name">{item.source}</span>
          <span className="divider">·</span>
          <span className="time">{timeAgo(item.publishedAt)}</span>
          {item.type === "discussion" && <span className="tag-discuss">Discussion</span>}
        </div>
        <h2 className="card-title">{item.title}</h2>
        <p className="card-summary">{item.summary}</p>
        <div className="card-footer">
          <CategoryBadge cat={item.category} />
          <span className="read-more">Read →</span>
        </div>
      </div>
    </a>
  );
}

// ─── PAGE ─────────────────────────────────────────────────────────────────────
export default function Home({ initialNews, lastUpdated }) {
  const [activeCategory, setActiveCategory] = useState("All");
  const [news, setNews] = useState(initialNews);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const filterNews = useCallback(() => {
    let filtered = initialNews;
    if (activeCategory !== "All") {
      filtered = filtered.filter((n) => n.category === activeCategory);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          n.summary.toLowerCase().includes(q) ||
          n.source.toLowerCase().includes(q)
      );
    }
    setNews(filtered);
  }, [activeCategory, search, initialNews]);

  useEffect(() => { filterNews(); }, [filterNews]);

  return (
    <>
      <Head>
        <title>AI Pulse — Daily AI News for Professionals</title>
        <meta name="description" content="Stay ahead with AI Pulse — curated daily news on AI tools, model updates, research breakthroughs, and industry moves. Updated every 4 hours." />
        <meta name="keywords" content="AI news, artificial intelligence, LLM, GPT, Claude, Gemini, machine learning, deep learning" />
        <meta property="og:title" content="AI Pulse — Daily AI News for Professionals" />
        <meta property="og:description" content="Curated AI news updated every 4 hours. Tools, models, research, industry." />
        <meta property="og:type" content="website" />
        <meta name="robots" content="index, follow" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:ital,wght@0,300;0,400;0,500;1,300&display=swap" rel="stylesheet" />
      </Head>

      <div className="app">
        {/* ── HEADER ── */}
        <header className="header">
          <div className="header-inner">
            <div className="logo">
              <span className="logo-mark">◈</span>
              <span className="logo-text">AI<strong>Pulse</strong></span>
            </div>
            <p className="header-sub">
              {news.length} stories · Updated {timeAgo(lastUpdated)}
            </p>
          </div>
          <div className="header-tagline">
            The pulse of artificial intelligence — curated for builders, researchers, and leaders.
          </div>
        </header>

        {/* ── CONTROLS ── */}
        <div className="controls">
          <div className="controls-inner">
            <div className="search-wrap">
              <span className="search-icon">⌕</span>
              <input
                type="text"
                placeholder="Search news…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="search-input"
              />
            </div>
            <div className="categories">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`cat-btn ${activeCategory === cat ? "active" : ""}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── GRID ── */}
        <main className="main">
          {loading ? (
            <div className="loading">
              <div className="spinner" />
              <p>Fetching latest…</p>
            </div>
          ) : news.length === 0 ? (
            <div className="empty">
              <p>No results found. Try a different filter.</p>
            </div>
          ) : (
            <div className="grid">
              {news.map((item, i) => (
                <NewsCard key={item.id} item={item} index={i} />
              ))}
            </div>
          )}
        </main>

        {/* ── FOOTER ── */}
        <footer className="footer">
          <p>
            <span className="logo-mark small">◈</span> AI Pulse · Built by{" "}
            <strong>SQube</strong> · Auto-refreshes every 4 hours
          </p>
          <p className="footer-sub">
            Sources: OpenAI · Anthropic · DeepMind · HuggingFace · MIT Tech Review · VentureBeat · Reddit
          </p>
        </footer>
      </div>

      <style jsx global>{`
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        :root {
          --bg: #09090f;
          --surface: #111118;
          --surface2: #16161f;
          --border: #1e1e2e;
          --text: #e8e8f0;
          --muted: #6b6b80;
          --accent: #6c63ff;
          --accent2: #00d4aa;
          --font-display: 'Syne', sans-serif;
          --font-body: 'DM Sans', sans-serif;
        }
        html { scroll-behavior: smooth; }
        body {
          background: var(--bg);
          color: var(--text);
          font-family: var(--font-body);
          font-size: 15px;
          line-height: 1.6;
          min-height: 100vh;
        }
        a { text-decoration: none; color: inherit; }

        /* HEADER */
        .header {
          border-bottom: 1px solid var(--border);
          background: linear-gradient(180deg, #0d0d18 0%, var(--bg) 100%);
          padding: 2.5rem 1.5rem 1.5rem;
        }
        .header-inner {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          align-items: center;
          gap: 2rem;
          flex-wrap: wrap;
        }
        .logo {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-family: var(--font-display);
          font-size: 1.7rem;
          letter-spacing: -0.03em;
        }
        .logo-mark {
          color: var(--accent2);
          font-size: 1.4rem;
          animation: pulse 3s ease-in-out infinite;
        }
        .logo-mark.small { font-size: 0.9rem; }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
        .logo-text { color: #c0c0d8; }
        .logo-text strong { color: var(--text); }
        .header-sub { color: var(--muted); font-size: 0.8rem; }
        .header-tagline {
          max-width: 1200px;
          margin: 1rem auto 0;
          color: var(--muted);
          font-size: 0.9rem;
          font-style: italic;
          font-family: var(--font-body);
          font-weight: 300;
          border-left: 2px solid var(--accent2);
          padding-left: 1rem;
        }

        /* CONTROLS */
        .controls {
          position: sticky;
          top: 0;
          z-index: 10;
          background: rgba(9,9,15,0.92);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--border);
          padding: 0.8rem 1.5rem;
        }
        .controls-inner {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          gap: 1rem;
          align-items: center;
          flex-wrap: wrap;
        }
        .search-wrap {
          position: relative;
          flex: 0 0 220px;
        }
        .search-icon {
          position: absolute;
          left: 0.75rem;
          top: 50%;
          transform: translateY(-50%);
          color: var(--muted);
          font-size: 1.1rem;
          pointer-events: none;
        }
        .search-input {
          width: 100%;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 8px;
          padding: 0.5rem 0.75rem 0.5rem 2.2rem;
          color: var(--text);
          font-family: var(--font-body);
          font-size: 0.85rem;
          outline: none;
          transition: border-color 0.2s;
        }
        .search-input:focus { border-color: var(--accent); }
        .categories {
          display: flex;
          gap: 0.4rem;
          flex-wrap: wrap;
        }
        .cat-btn {
          background: none;
          border: 1px solid var(--border);
          border-radius: 6px;
          padding: 0.35rem 0.9rem;
          color: var(--muted);
          font-family: var(--font-display);
          font-size: 0.78rem;
          font-weight: 600;
          letter-spacing: 0.02em;
          cursor: pointer;
          transition: all 0.15s;
          white-space: nowrap;
        }
        .cat-btn:hover { border-color: var(--accent); color: var(--text); }
        .cat-btn.active {
          background: var(--accent);
          border-color: var(--accent);
          color: #fff;
        }

        /* MAIN */
        .main {
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem 1.5rem 4rem;
        }
        .grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 1.2rem;
        }

        /* CARD */
        .card {
          display: block;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 12px;
          overflow: hidden;
          position: relative;
          transition: transform 0.2s, border-color 0.2s, box-shadow 0.2s;
          animation: fadeUp 0.4s ease both;
          cursor: pointer;
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .card:hover {
          transform: translateY(-3px);
          border-color: var(--accent);
          box-shadow: 0 8px 32px rgba(108,99,255,0.15);
        }
        .card-accent {
          height: 3px;
          background: var(--accent);
          opacity: 0.8;
        }
        .card-body { padding: 1.1rem 1.2rem 1rem; }
        .card-meta {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 0.6rem;
          font-size: 0.78rem;
          color: var(--muted);
        }
        .source-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          flex-shrink: 0;
        }
        .source-name { font-weight: 500; color: #9999b3; }
        .divider { color: var(--border); }
        .time { font-size: 0.75rem; }
        .tag-discuss {
          margin-left: auto;
          background: rgba(255,165,0,0.12);
          color: #ffa94d;
          border-radius: 4px;
          padding: 0.1rem 0.45rem;
          font-size: 0.68rem;
          font-weight: 600;
          letter-spacing: 0.05em;
        }
        .card-title {
          font-family: var(--font-display);
          font-size: 0.97rem;
          font-weight: 700;
          line-height: 1.35;
          color: var(--text);
          margin-bottom: 0.55rem;
          letter-spacing: -0.01em;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .card:hover .card-title { color: #fff; }
        .card-summary {
          font-size: 0.82rem;
          color: var(--muted);
          line-height: 1.55;
          display: -webkit-box;
          -webkit-line-clamp: 3;
          -webkit-box-orient: vertical;
          overflow: hidden;
          margin-bottom: 0.9rem;
        }
        .card-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }
        .badge {
          font-size: 0.7rem;
          font-weight: 700;
          font-family: var(--font-display);
          letter-spacing: 0.04em;
          color: var(--badge-color);
          background: color-mix(in srgb, var(--badge-color) 12%, transparent);
          border: 1px solid color-mix(in srgb, var(--badge-color) 25%, transparent);
          padding: 0.2rem 0.55rem;
          border-radius: 4px;
        }
        .read-more {
          font-size: 0.78rem;
          color: var(--muted);
          font-family: var(--font-display);
          font-weight: 600;
          transition: color 0.2s;
        }
        .card:hover .read-more { color: var(--accent2); }

        /* LOADING / EMPTY */
        .loading, .empty {
          text-align: center;
          padding: 5rem 2rem;
          color: var(--muted);
        }
        .spinner {
          width: 36px;
          height: 36px;
          border: 3px solid var(--border);
          border-top-color: var(--accent);
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          margin: 0 auto 1rem;
        }
        @keyframes spin { to { transform: rotate(360deg); } }

        /* FOOTER */
        .footer {
          border-top: 1px solid var(--border);
          padding: 2rem 1.5rem;
          text-align: center;
          color: var(--muted);
          font-size: 0.8rem;
        }
        .footer-sub { margin-top: 0.3rem; font-size: 0.72rem; opacity: 0.6; }

        /* RESPONSIVE */
        @media (max-width: 640px) {
          .header { padding: 1.5rem 1rem 1rem; }
          .logo { font-size: 1.3rem; }
          .controls { padding: 0.6rem 1rem; }
          .search-wrap { flex: 1 1 100%; }
          .main { padding: 1.2rem 1rem 3rem; }
          .grid { grid-template-columns: 1fr; gap: 0.9rem; }
        }
      `}</style>
    </>
  );
}

// ─── ISR — Auto refresh without any manual work ───────────────────────────────
export async function getStaticProps() {
  try {
    const news = await fetchAllNews();
    return {
      props: {
        initialNews: news,
        lastUpdated: new Date().toISOString(),
      },
      revalidate: REVALIDATE, // Vercel rebuilds this page automatically
    };
  } catch (err) {
    console.error("getStaticProps error:", err);
    return {
      props: { initialNews: [], lastUpdated: new Date().toISOString() },
      revalidate: 300,
    };
  }
}
