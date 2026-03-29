// pages/api/news.js
// API endpoint - called by the frontend
// ISR (Incremental Static Regeneration) handles auto-refresh

import { fetchAllNews } from "../../lib/feeds";

export default async function handler(req, res) {
  try {
    const revalidate = parseInt(process.env.REVALIDATE_SECONDS || "14400");
    res.setHeader("Cache-Control", `s-maxage=${revalidate}, stale-while-revalidate`);

    const category = req.query.category || "All";
    const news = await fetchAllNews();

    const filtered =
      category === "All" ? news : news.filter((n) => n.category === category);

    res.status(200).json({ items: filtered, total: filtered.length, lastUpdated: new Date().toISOString() });
  } catch (err) {
    console.error("News API error:", err);
    res.status(500).json({ error: "Failed to fetch news", items: [] });
  }
}
