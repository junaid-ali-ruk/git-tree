# Git Tree 🌳

**Visualize any GitHub repository instantly** - Transform complex codebases into beautiful, interactive tree structures.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Bun](https://img.shields.io/badge/runtime-Bun-orange.svg)
![React](https://img.shields.io/badge/framework-React-61dafb.svg)

## ✨ Features

- 🌳 **Interactive Tree View** - Expandable folder structure with file icons
- 🔍 **Real-time Search** - Fuzzy search through all files (Cmd+K)
- 📄 **File Preview** - View file contents with syntax highlighting
- 💾 **Smart Caching** - 5-minute cache with GitHub ETag support
- 🔖 **Bookmarks** - Save your favorite repositories
- 🕐 **Recent History** - Quick access to last 10 viewed repos
- ⬇️ **Download** - Download entire repos or individual files
- 📋 **Export** - Copy tree structure as text or JSON
- 🎨 **Dark/Light Mode** - Toggle between themes
- 📱 **Mobile Responsive** - Works on all devices
- ⚡ **Fast** - Optimized with intelligent caching

## 🚀 Quick Start

### Local Development

```bash
# Install dependencies
bun install

# Start development server
bun run dev

# Build for production
bun run build

# Run production build
bun run start
```

### Environment Variables (Optional)

Create a `.env` file:

```bash
GITHUB_TOKEN=your_github_token_here
NODE_ENV=production
```

Get your GitHub token at: https://github.com/settings/tokens
(No scopes required for public repositories)

## 🌐 Deployment

### 🚀 Deploy to Vercel (Recommended - 2 Minutes)

**Quick Deploy:**

```bash
# 1. Install Vercel CLI
npm install -g vercel

# 2. Login
vercel login

# 3. Deploy
vercel --prod
```

**Add Environment Variable:**
- Go to Vercel Dashboard
- Project Settings → Environment Variables
- Add: `GITHUB_TOKEN=your_token_here`
- Redeploy

**Done!** Your app is live at `https://your-project.vercel.app`

---

### Other Deployment Options

#### Railway

```bash
# Run the deployment script
deploy.bat

# Choose your platform:
# 1) Railway (Recommended)
# 2) Render
# 3) Fly.io
# 4) Docker
# 5) Build only
```

### Quick Deploy (Linux/Mac)

```bash
chmod +x deploy.sh
./deploy.sh
```

### Manual Deployment

#### Railway (Recommended - Easiest)

1. Push your code to GitHub
2. Go to https://railway.app
3. Click "New Project" → "Deploy from GitHub repo"
4. Select your repository
5. Add environment variable: `GITHUB_TOKEN=your_token`
6. Done! Your app is live

#### Render

1. Go to https://render.com
2. Click "New +" → "Web Service"
3. Connect your GitHub repo
4. Settings:
   - **Build Command:** `curl -fsSL https://bun.sh/install | bash && ~/.bun/bin/bun run build`
   - **Start Command:** `~/.bun/bin/bun run start`
5. Add environment variable: `GITHUB_TOKEN=your_token`

#### Fly.io

```bash
# Install Fly CLI
curl -L https://fly.io/install.sh | sh

# Login and deploy
fly auth login
fly launch
fly secrets set GITHUB_TOKEN=your_token
fly deploy
fly open
```

#### Docker

```bash
# Build and run
docker build -t git-tree .
docker run -p 3000:3000 -e GITHUB_TOKEN=your_token git-tree
```

### More Deployment Options

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed guides on:
- DigitalOcean App Platform
- Google Cloud Run
- AWS ECS
- Azure Container Instances
- Custom domains
- SSL certificates

## 📱 Usage

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Cmd+K` / `Ctrl+K` | Focus search |
| `Escape` | Close modal / Clear search |

### Features Guide

1. **Search Files** - Press `Cmd+K`, type to search
2. **View File Content** - Click any file
3. **Download Repo** - Click "Download" button
4. **Bookmark Repo** - Click "Save" button
5. **Export Tree** - Click "Tree" or "JSON" buttons
6. **Toggle Theme** - Click Sun/Moon icon

## 🛠️ Tech Stack

- **Runtime:** Bun
- **Framework:** React 19
- **Styling:** Tailwind CSS v4
- **Routing:** React Router v7
- **Search:** Fuse.js (fuzzy search)
- **Icons:** Lucide React
- **Animations:** Framer Motion
- **State:** React Context

## 📊 API Rate Limits

| Authentication | Requests/Hour |
|---------------|---------------|
| None | 60 |
| With GitHub Token | 5,000 |

**Recommendation:** Always add `GITHUB_TOKEN` for production use.

## 🔧 Configuration

### Caching

- **TTL:** 5 minutes
- **Max Size:** 100 repositories
- **Strategy:** LRU (Least Recently Used)
- **GitHub ETag:** Enabled

### Cache Endpoints

```bash
# View cache stats
GET /api/cache/stats

# Clear cache
POST /api/cache/clear
```

## 📁 Project Structure

```
git-tree/
├── src/
│   ├── App.tsx              # Home page
│   ├── TreeView.tsx         # Tree visualization
│   ├── ThemeContext.tsx     # Dark mode context
│   ├── index.ts             # Bun server
│   ├── frontend.tsx         # React entry point
│   └── components/          # UI components
├── styles/
│   └── globals.css          # Global styles
├── DEPLOYMENT.md            # Detailed deployment guide
├── Dockerfile               # Docker configuration
├── fly.toml                 # Fly.io configuration
├── railway.json             # Railway configuration
├── deploy.sh                # Linux/Mac deploy script
├── deploy.bat               # Windows deploy script
└── package.json
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

MIT License - feel free to use this project for anything.

## 🔗 Links

- [Detailed Deployment Guide](./DEPLOYMENT.md)
- [GitHub API Docs](https://docs.github.com/en/rest)
- [Bun Documentation](https://bun.sh)
- [React Documentation](https://react.dev)

## 💡 Tips

- ✅ Add `GITHUB_TOKEN` for 83x more API requests (60 → 5,000/hr)
- ✅ Use bookmarks for frequently viewed repositories
- ✅ Search supports fuzzy matching (type "btn" finds "Button.tsx")
- ✅ Cache reduces API calls - same repo = 1 request per 5 min
- ✅ Download individual files from the preview modal
- ✅ Copy tree structure for documentation

## 🐛 Troubleshooting

### "Rate limit exceeded"
- Add `GITHUB_TOKEN` environment variable
- Wait a few minutes for cache to help

### Build fails
- Ensure `bun.lock` is committed
- Clear node_modules: `rm -rf node_modules && bun install`

### App won't start
- Check logs: `railway logs` or `fly logs`
- Verify environment variables are set

---

**Built with ❤️ using Bun and React**

Made for developers who want to understand codebases quickly.
