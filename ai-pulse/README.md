# ◈ AI Pulse — Automated AI News Aggregator

A fully automated AI news aggregator built with Next.js, deployed free on Vercel.
Auto-refreshes every 4 hours with zero manual work.

## Features
- **7 RSS sources**: OpenAI, Anthropic, DeepMind, HuggingFace, MIT, VentureBeat, DeepLearning.AI
- **Reddit**: r/MachineLearning, r/artificial, r/LocalLLaMA (no API key needed)
- **NewsAPI**: Optional — adds 20 more articles (free tier)
- **Auto-refresh**: Vercel ISR rebuilds the page automatically every 4 hours
- **Category filters**: New Tools, Model Updates, Research, Industry News
- **Search**: Live client-side search across all articles
- **SEO**: Sitemap, robots.txt, Open Graph meta tags
- **Mobile-first**: Fully responsive

## Tech Stack
- **Framework**: Next.js 14 (ISR for auto-refresh)
- **Hosting**: Vercel (free tier)
- **Data**: RSS + Reddit JSON API (no key needed) + NewsAPI (optional)
- **Styling**: CSS-in-JS (no external CSS framework needed)

---

## 🚀 Deploy to Vercel — Step by Step

### Step 1: Get API Keys (Optional but recommended)
- **NewsAPI** (free): Go to https://newsapi.org/register → Sign up → Copy your API key
- Reddit: No key needed (uses public JSON endpoint)

### Step 2: Push to GitHub
```bash
cd ai-pulse
git init
git add .
git commit -m "Initial commit — AI Pulse"
# Create a new repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/ai-pulse.git
git branch -M main
git push -u origin main
```

### Step 3: Deploy on Vercel
1. Go to https://vercel.com → Sign up with GitHub (free)
2. Click **"Add New Project"**
3. Import your `ai-pulse` GitHub repo
4. Click **"Deploy"** — Vercel auto-detects Next.js

### Step 4: Add Environment Variables
In your Vercel project dashboard:
1. Go to **Settings → Environment Variables**
2. Add these:

| Key | Value |
|-----|-------|
| `NEWS_API_KEY` | Your NewsAPI key (or leave blank) |
| `REVALIDATE_SECONDS` | `14400` (= 4 hours) |
| `NEXT_PUBLIC_SITE_URL` | `https://your-domain.xyz` |

3. Click **Save** → Go to **Deployments** → **Redeploy**

### Step 5: Connect Your Domain
1. In Vercel: **Settings → Domains** → Add `your-domain.xyz`
2. In your domain registrar (e.g. Namecheap), add these DNS records:
   - Type: `A` | Name: `@` | Value: `76.76.21.21`
   - Type: `CNAME` | Name: `www` | Value: `cname.vercel-dns.com`
3. Wait 5–30 minutes for propagation

### Step 6: Submit to Google Search Console
1. Go to https://search.google.com/search-console
2. Add property → Enter your domain
3. Verify ownership (Vercel makes this easy — add the TXT record)
4. Submit `https://your-domain.xyz/sitemap.xml`

---

## Auto-Refresh — How It Works

This uses **Next.js ISR (Incremental Static Regeneration)**:
- The page is pre-built as a static HTML file
- Vercel serves it instantly (fast!)
- After `REVALIDATE_SECONDS` (4 hours), the next visitor triggers a background rebuild
- The new page is served to subsequent visitors
- **You don't need to do anything.** No cron jobs, no scripts, no manual deploys.

---

## Local Development

```bash
# Install dependencies
npm install

# Create .env.local
cp .env.example .env.local
# Edit .env.local and add your NewsAPI key

# Run dev server
npm run dev
# Open http://localhost:3000
```

---

## Customization

**Change refresh interval**: Edit `REVALIDATE_SECONDS` in Vercel env vars
**Add RSS sources**: Edit `RSS_SOURCES` array in `lib/feeds.js`
**Change site name/branding**: Edit `pages/index.js` header section
**Add your LinkedIn**: Add a link in the footer section of `pages/index.js`

---

## File Structure
```
ai-pulse/
├── lib/
│   └── feeds.js          # All data fetching (RSS + Reddit + NewsAPI)
├── pages/
│   ├── _app.js           # Next.js app wrapper
│   ├── _document.js      # HTML document with SEO tags
│   ├── index.js          # Main homepage (ISR enabled)
│   ├── sitemap.xml.js    # Auto-generated sitemap
│   ├── robots.txt.js     # SEO robots file
│   └── api/
│       └── news.js       # API route (optional direct access)
├── .env.example          # Environment variable template
├── next.config.js        # Next.js configuration
├── vercel.json           # Vercel headers and caching
└── package.json
```

---

Built by SQube · AI Architect & Performer
