# Vercel Deployment Guide for Git Tree

## Quick Deploy (Recommended)

### Option 1: Deploy to Vercel (Easiest)

**1. Install Vercel CLI**
```bash
npm install -g vercel
```

**2. Login to Vercel**
```bash
vercel login
```

**3. Deploy**
```bash
vercel --prod
```

**4. Add Environment Variable**
- Go to your project in Vercel dashboard
- Settings → Environment Variables
- Add: `GITHUB_TOKEN=your_token_here`
- Redeploy

**Done!** Your app is live at `https://your-project.vercel.app`

---

## Step-by-Step Manual Deployment

### Step 1: Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/your-username/git-tree.git
git push -u origin main
```

### Step 2: Connect to Vercel

1. Go to https://vercel.com/new
2. Click "Import Git Repository"
3. Select your GitHub repository
4. Click "Import"

### Step 3: Configure Build Settings

Vercel auto-detects Bun! Configure as follows:

- **Framework Preset:** `Other`
- **Build Command:** `bun run build:vercel`
- **Output Directory:** `dist`
- **Install Command:** `bun install`

### Step 4: Add Environment Variables

In Vercel dashboard:

1. Go to Project Settings
2. Navigate to "Environment Variables"
3. Add the following:

```
GITHUB_TOKEN=ghp_your_github_token_here
NODE_ENV=production
```

**Get GitHub Token:**
- Go to https://github.com/settings/tokens
- Click "Generate new token (classic)"
- Name: "Git Tree Vercel"
- **No scopes needed** for public repos
- Copy the token

### Step 5: Deploy

Click "Deploy" and wait for the build to complete.

---

## Project Structure for Vercel

```
git-tree/
├── api/
│   └── index.ts          # Vercel Function (Bun runtime)
├── dist/                 # Built frontend
├── src/
│   ├── App.tsx
│   ├── TreeView.tsx
│   └── ...
├── vercel.json           # Vercel configuration
├── package.json
└── build-vercel.ts       # Vercel build script
```

---

## How It Works

### Frontend
- Built as static files (HTML, CSS, JS)
- Served from `dist/` directory
- SPA routing handled by rewrites in `vercel.json`

### Backend API
- Vercel Functions with Bun runtime
- Located in `api/index.ts`
- Handles GitHub API requests
- Includes in-memory caching (5 min TTL)

### API Routes

```
GET /api/repo?owner=vercel&repo=next.js
→ Returns repository tree structure

GET /api/cache/stats
→ View cache statistics

POST /api/cache/clear
→ Clear cache
```

---

## Local Development with Vercel

### Test Locally

```bash
# Development server
bun run dev

# Test Vercel build
bun run build:vercel

# Vercel CLI (optional)
vercel dev
```

### Environment Variables (.env)

```bash
GITHUB_TOKEN=your_token_here
NODE_ENV=production
```

---

## Configuration Files

### vercel.json

```json
{
  "framework": null,
  "buildCommand": "bun run build:vercel",
  "outputDirectory": "dist",
  "functions": {
    "api/**/*.ts": {
      "runtime": "bun@1"
    }
  },
  "rewrites": [
    { "source": "/api/(.*)", "destination": "/api/index.ts" },
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

### api/index.ts

- Handles all `/api/repo` requests
- Fetches data from GitHub API
- Caches responses for 5 minutes
- Returns JSON to frontend

---

## Troubleshooting

### Build Fails

**Error: Bun not found**
```bash
# Vercel auto-installs Bun, but you can specify:
# In vercel.json add:
{
  "installCommand": "curl -fsSL https://bun.sh/install | bash && ~/.bun/bin/bun install"
}
```

### API Returns 403 Rate Limit

**Solution:** Add `GITHUB_TOKEN` environment variable
1. Vercel Dashboard → Project Settings
2. Environment Variables
3. Add `GITHUB_TOKEN`
4. Redeploy

### Frontend Shows White Screen

**Check:**
1. Build completed successfully
2. `dist/` directory contains `index.html`
3. Browser console for errors
4. Vercel Functions logs: `vercel logs`

### CORS Errors

Already handled in `api/index.ts` with proper headers.

---

## Performance Optimization

### Edge Caching

Vercel automatically caches:
- Static assets (JS, CSS, images)
- API responses (configure in `vercel.json`)

### Add Cache Headers

In `vercel.json`:
```json
"headers": [
  {
    "source": "/api/(.*)",
    "headers": [
      {
        "key": "Cache-Control",
        "value": "public, s-maxage=300, stale-while-revalidate=600"
      }
    ]
  }
]
```

### Reduce Function Cold Starts

- Keep functions small
- Use Bun (faster than Node.js)
- Enable "Function Concurrency" in Vercel

---

## Custom Domain

1. Go to Vercel Dashboard
2. Select your project
3. Settings → Domains
4. Add your domain
5. Update DNS records as shown

**DNS Configuration:**
```
Type: CNAME
Name: www
Value: cname.vercel-dns.com
```

---

## Monitoring

### View Logs

```bash
# Production logs
vercel logs

# Development logs
vercel logs --env=development

# Follow logs in real-time
vercel logs --follow
```

### Vercel Analytics

Enable in Vercel Dashboard:
1. Analytics tab
2. Click "Enable"
3. View real-time metrics

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GITHUB_TOKEN` | Recommended | GitHub PAT (60→5000 req/hr) |
| `NODE_ENV` | Auto-set | `production` for deployments |

---

## Deployment Commands

```bash
# Preview deployment
vercel

# Production deployment
vercel --prod

# Deploy with specific environment
vercel --environment=production

# View deployment status
vercel ls
```

---

## Cost

**Vercel Free Tier:**
- ✅ Unlimited deployments
- ✅ 100GB bandwidth/month
- ✅ Serverless Functions (10GB-hours)
- ✅ Automatic SSL
- ✅ Custom domains

**Pro Tier ($20/month):**
- More bandwidth
- More function execution time
- Priority support

---

## Comparison: Vercel vs Other Platforms

| Feature | Vercel | Railway | Render |
|---------|--------|---------|--------|
| **Free Tier** | ✅ Best | $5 credit | Limited |
| **Setup Time** | 2 min | 5 min | 10 min |
| **Auto SSL** | ✅ | ✅ | ✅ |
| **Custom Domain** | ✅ Free | ✅ | ✅ |
| **Edge Functions** | ✅ | ❌ | ❌ |
| **Bun Support** | ✅ Native | ✅ | Manual |
| **Global CDN** | ✅ | ❌ | ❌ |

---

## Quick Reference

### Deploy
```bash
vercel --prod
```

### Add Secret
```bash
vercel secrets add github-token your_token_here
```

### View Logs
```bash
vercel logs
```

### Open Deployment
```bash
vercel open
```

---

## Support

- **Vercel Docs:** https://vercel.com/docs
- **Bun on Vercel:** https://bun.com/docs/guides/deployment/vercel
- **Vercel Functions:** https://vercel.com/docs/functions

---

## Next Steps

1. ✅ Deploy to Vercel
2. ✅ Add custom domain (optional)
3. ✅ Enable Vercel Analytics
4. ✅ Set up Vercel Speed Insights
5. ✅ Configure automatic deployments from Git

**Your Git Tree is now live! 🎉**

Share your URL: `https://your-project.vercel.app`
