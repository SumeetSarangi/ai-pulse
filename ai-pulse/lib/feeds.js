// lib/feeds.js
// Fetches from RSS feeds, Reddit, and NewsAPI
// All sources are free-tier only

import Parser from "rss-parser";

const parser = new Parser({
  timeout: 10000,
  headers: { "User-Agent": "AIPulse/1.0 (+https://aipulse.xyz)" },
});

// ─── RSS SOURCES ─────────────────────────────────────────────────────────────
const RSS_SOURCES = [
  {
    name: "OpenAI Blog",
    url: "https://openai.com/blog/rss.xml",
    category: "Model Updates",
    logo: "OpenAI",
  },
  {
    name: "Anthropic News",
    url: "https://www.anthropic.com/news/rss",
    category: "Model Updates",
    logo: "Anthropic",
  },
  {
    name: "Google DeepMind",
    url: "https://deepmind.google/blog/rss.xml",
    category: "Research",
    logo: "DeepMind",
  },
  {
    name: "Hugging Face Blog",
    url: "https://huggingface.co/blog/feed.xml",
    category: "New Tools",
    logo: "HuggingFace",
  },
  {
    name: "MIT Technology Review AI",
    url: "https://www.technologyreview.com/topic/artificial-intelligence/feed",
    category: "Industry News",
    logo: "MIT",
  },
  {
    name: "VentureBeat AI",
    url: "https://venturebeat.com/category/ai/feed/",
    category: "Industry News",
    logo: "VentureBeat",
  },
  {
    name: "The Batch (DeepLearning.AI)",
    url: "https://www.deeplearning.ai/the-batch/feed/",
    category: "Research",
    logo: "DeepLearning",
  },
];

// ─── CATEGORY KEYWORDS ────────────────────────────────────────────────────────
const CATEGORY_RULES = {
  "New Tools": [
    "launch", "release", "tool", "api", "sdk", "open source", "github",
    "plugin", "app", "platform", "product", "feature", "available",
  ],
  "Model Updates": [
    "gpt", "claude", "gemini", "llama", "mistral", "model", "weights",
    "benchmark", "sota", "finetune", "training", "inference", "multimodal",
  ],
  Research: [
    "paper", "research", "study", "arxiv", "findings", "dataset",
    "algorithm", "method", "neural", "transformer", "diffusion",
  ],
  "Industry News": [
    "funding", "acquisition", "partnership", "regulation", "policy",
    "ceo", "billion", "valuation", "investment", "enterprise", "startup",
  ],
};

function inferCategory(title, description, defaultCategory) {
  const text = `${title} ${description}`.toLowerCase();
  for (const [cat, keywords] of Object.entries(CATEGORY_RULES)) {
    if (keywords.some((kw) => text.includes(kw))) return cat;
  }
  return defaultCategory || "Industry News";
}

function cleanText(str = "") {
  return str
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(str, len = 160) {
  const clean = cleanText(str);
  return clean.length > len ? clean.slice(0, len).replace(/\s\S*$/, "") + "…" : clean;
}

// ─── FETCH RSS ────────────────────────────────────────────────────────────────
async function fetchRSS() {
  const results = await Promise.allSettled(
    RSS_SOURCES.map(async (source) => {
      const feed = await parser.parseURL(source.url);
      return feed.items.slice(0, 8).map((item) => ({
        id: `rss-${Buffer.from(item.link || item.guid || item.title).toString("base64").slice(0, 16)}`,
        title: cleanText(item.title || "Untitled"),
        summary: truncate(item.contentSnippet || item.content || item.summary || ""),
        url: item.link || item.guid,
        source: source.name,
        logo: source.logo,
        category: inferCategory(item.title, item.contentSnippet, source.category),
        publishedAt: item.pubDate ? new Date(item.pubDate).toISOString() : new Date().toISOString(),
        type: "article",
      }));
    })
  );

  return results
    .filter((r) => r.status === "fulfilled")
    .flatMap((r) => r.value);
}

// ─── FETCH REDDIT ─────────────────────────────────────────────────────────────
async function fetchReddit() {
  const subs = ["MachineLearning", "artificial", "LocalLLaMA"];
  const results = await Promise.allSettled(
    subs.map(async (sub) => {
      const res = await fetch(
        `https://www.reddit.com/r/${sub}/hot.json?limit=8`,
        {
          headers: { "User-Agent": "AIPulse/1.0" },
          next: { revalidate: parseInt(process.env.REVALIDATE_SECONDS || "14400") },
        }
      );
      if (!res.ok) throw new Error(`Reddit ${sub}: ${res.status}`);
      const data = await res.json();
      return data.data.children
        .filter((p) => !p.data.stickied && p.data.score > 50)
        .slice(0, 5)
        .map((p) => ({
          id: `reddit-${p.data.id}`,
          title: cleanText(p.data.title),
          summary: truncate(p.data.selftext || `${p.data.score} upvotes · ${p.data.num_comments} comments on r/${sub}`),
          url: `https://reddit.com${p.data.permalink}`,
          source: `r/${sub}`,
          logo: "Reddit",
          category: inferCategory(p.data.title, p.data.selftext, "Research"),
          publishedAt: new Date(p.data.created_utc * 1000).toISOString(),
          type: "discussion",
        }));
    })
  );
  return results.filter((r) => r.status === "fulfilled").flatMap((r) => r.value);
}

// ─── FETCH NEWSAPI ────────────────────────────────────────────────────────────
async function fetchNewsAPI() {
  const key = process.env.NEWS_API_KEY;
  if (!key || key === "your_newsapi_key_here") return [];

  try {
    const res = await fetch(
      `https://newsapi.org/v2/everything?q=artificial+intelligence+OR+large+language+model+OR+generative+AI&sortBy=publishedAt&pageSize=20&language=en&apiKey=${key}`,
      { next: { revalidate: parseInt(process.env.REVALIDATE_SECONDS || "14400") } }
    );
    if (!res.ok) return [];
    const data = await res.json();
    if (!data.articles) return [];

    return data.articles
      .filter((a) => a.title && a.url && !a.title.includes("[Removed]"))
      .map((a) => ({
        id: `news-${Buffer.from(a.url).toString("base64").slice(0, 16)}`,
        title: cleanText(a.title),
        summary: truncate(a.description || a.content || ""),
        url: a.url,
        source: a.source?.name || "News",
        logo: "News",
        category: inferCategory(a.title, a.description, "Industry News"),
        publishedAt: a.publishedAt || new Date().toISOString(),
        type: "article",
      }));
  } catch {
    return [];
  }
}

// ─── MAIN EXPORT ─────────────────────────────────────────────────────────────
export async function fetchAllNews() {
  const [rss, reddit, newsapi] = await Promise.all([
    fetchRSS(),
    fetchReddit(),
    fetchNewsAPI(),
  ]);

  const all = [...rss, ...reddit, ...newsapi];

  // Deduplicate by title similarity
  const seen = new Set();
  const deduped = all.filter((item) => {
    const key = item.title.toLowerCase().slice(0, 60);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // Sort by date, newest first
  return deduped.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export const CATEGORIES = ["All", "New Tools", "Model Updates", "Research", "Industry News"];
