# Deployment Guide

This guide covers deploying Git Tree to various platforms.

## Quick Deploy Options

### Option 1: Railway (Recommended - Easiest)

Railway is the easiest way to deploy with automatic GitHub integration.

**Steps:**

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/your-username/git-tree.git
   git push -u origin main
   ```

2. **Deploy to Railway**
   - Go to https://railway.app
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository
   - Railway auto-detects Bun and deploys

3. **Add Environment Variables**
   - In Railway dashboard, go to Variables
   - Add: `GITHUB_TOKEN=your_token_here`
   - Add: `NODE_ENV=production`

4. **Done!** Your app is live at `https://your-app.railway.app`

---

### Option 2: Render

**Steps:**

1. **Create Web Service**
   - Go to https://render.com
   - Click "New +" → "Web Service"
   - Connect your GitHub repo

2. **Configure**
   - **Name:** git-tree
   - **Environment:** Node
   - **Build Command:** `curl -fsSL https://bun.sh/install | bash && ~/.bun/bin/bun run build`
   - **Start Command:** `~/.bun/bin/bun run start`

3. **Environment Variables**
   ```
   GITHUB_TOKEN=your_token_here
   NODE_ENV=production
   ```

4. **Deploy** - Click "Create Web Service"

---

### Option 3: Fly.io

**Prerequisites:** Install Fly CLI
```bash
curl -L https://fly.io/install.sh | sh
fly auth login
```

**Steps:**

1. **Initialize Fly**
   ```bash
   fly launch
   ```
   - App name: git-tree
   - Region: choose closest to you
   - Yes to deploy

2. **Set Secrets**
   ```bash
   fly secrets set GITHUB_TOKEN=your_token_here
   fly secrets set NODE_ENV=production
   ```

3. **Deploy**
   ```bash
   fly deploy
   ```

4. **Open**
   ```bash
   fly open
   ```

---

### Option 4: Docker (Any Platform)

**Build and Run:**

```bash
# Build Docker image
docker build -t git-tree .

# Run container
docker run -p 3000:3000 \
  -e GITHUB_TOKEN=your_token_here \
  -e NODE_ENV=production \
  git-tree
```

**Deploy to any Docker-compatible platform:**
- DigitalOcean App Platform
- Google Cloud Run
- AWS ECS
- Azure Container Instances

---

### Option 5: Vercel (Frontend Only)

⚠️ **Note:** Vercel doesn't support Bun servers well. Use this only for static frontend.

For full functionality, use Railway, Render, or Fly.io instead.

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GITHUB_TOKEN` | Optional | GitHub PAT for increased API limits (60→5000/hr) |
| `NODE_ENV` | Recommended | Set to `production` for production builds |
| `PORT` | Optional | Server port (default: 3000) |

### Getting GitHub Token

1. Go to https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Name: "Git Tree App"
4. **No scopes needed** for public repos
5. Click "Generate token"
6. Copy and save securely

---

## Platform Comparison

| Platform | Free Tier | Ease | Best For |
|----------|-----------|------|----------|
| **Railway** | $5 credit/month | ⭐⭐⭐⭐⭐ | Quick deployment |
| **Render** | Free (with limits) | ⭐⭐⭐⭐⭐ | Hobby projects |
| **Fly.io** | Free allowance | ⭐⭐⭐⭐ | Global deployment |
| **Docker** | Self-hosted | ⭐⭐⭐ | Full control |
| **Vercel** | Free | ⭐⭐⭐ | Frontend only |

---

## Post-Deployment Checklist

- [ ] Add `GITHUB_TOKEN` environment variable
- [ ] Test repository loading (try `vercel/next.js`)
- [ ] Verify dark mode toggle works
- [ ] Test file search functionality
- [ ] Check file preview modal
- [ ] Test download functionality
- [ ] Verify bookmarks persist
- [ ] Test on mobile device

---

## Troubleshooting

### App won't start
```bash
# Check logs (Railway)
railway logs

# Check logs (Fly.io)
fly logs

# Check logs (Render)
View in dashboard
```

### GitHub API rate limiting
- Add `GITHUB_TOKEN` environment variable
- Token doesn't need any scopes for public repos

### Build fails
- Ensure `bun.lock` file is committed
- Check Node.js version (Bun is standalone)

---

## Custom Domain

### Railway
1. Go to project settings
2. Click "Domains"
3. Add your domain
4. Update DNS records

### Render
1. Go to service settings
2. Scroll to "Custom Domains"
3. Add domain
4. Update DNS

### Fly.io
```bash
fly certs add yourdomain.com
fly domains add yourdomain.com
```

---

## Performance Optimization

### Enable CDN
- Use Cloudflare in front of your deployment
- Cache static assets
- Cache API responses for 5 minutes

### Database (Future)
For persistent cache and bookmarks across instances:
- Add Redis for caching
- Add PostgreSQL for user data

---

## Security Notes

- Never commit `.env` file
- Use HTTPS only
- Rotate GitHub tokens periodically
- Monitor API usage

---

## Support

For issues:
1. Check deployment logs
2. Verify environment variables
3. Test locally first: `bun run dev`
4. Check GitHub API status: https://www.githubstatus.com
