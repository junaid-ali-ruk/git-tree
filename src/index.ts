import { serve } from "bun";
import index from "./index.html";

interface GitHubTreeItem {
  path: string;
  mode: string;
  type: "blob" | "tree";
  sha: string;
  size?: number;
  url: string;
}

interface GitHubRepoInfo {
  name: string;
  full_name: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  default_branch: string;
}

// Cache configuration
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes in milliseconds
const MAX_CACHE_SIZE = 100; // Maximum number of cached repositories

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  etag?: string;
}

// In-memory cache for GitHub API responses
const repoCache = new Map<string, CacheEntry<any>>();

function getCacheKey(owner: string, repo: string): string {
  return `${owner}/${repo}`;
}

function getCachedData<T>(key: string): T | null {
  const entry = repoCache.get(key);
  if (!entry) return null;
  
  // Check if cache has expired
  if (Date.now() - entry.timestamp > CACHE_TTL) {
    repoCache.delete(key);
    return null;
  }
  
  return entry.data as T;
}

function setCachedData<T>(key: string, data: T, etag?: string): void {
  // Implement LRU-style cache size limit
  if (repoCache.size >= MAX_CACHE_SIZE) {
    const firstKey = repoCache.keys().next().value;
    if (firstKey) {
      repoCache.delete(firstKey);
    }
  }
  
  repoCache.set(key, {
    data,
    timestamp: Date.now(),
    etag,
  });
}

// GitHub API headers with optional authentication for increased rate limits
const getGitHubHeaders = (etag?: string) => {
  const headers: Record<string, string> = {
    "Accept": "application/vnd.github.v3+json",
    "User-Agent": "git-tree-app",
  };
  
  // Add GitHub token if available (increases rate limit from 60/hr to 5000/hr)
  const githubToken = process.env.GITHUB_TOKEN;
  if (githubToken) {
    headers["Authorization"] = `Bearer ${githubToken}`;
  }
  
  // Add ETag for conditional requests (GitHub-specific caching)
  if (etag) {
    headers["If-None-Match"] = etag;
  }
  
  return headers;
};

const server = serve({
  routes: {
    // Serve index.html for all unmatched routes.
    "/*": index,

    "/api/hello": {
      async GET(req) {
        return Response.json({
          message: "Hello, world!",
          method: "GET",
        });
      },
      async PUT(req) {
        return Response.json({
          message: "Hello, world!",
          method: "PUT",
        });
      },
    },

    "/api/hello/:name": async req => {
      const name = req.params.name;
      return Response.json({
        message: `Hello, ${name}!`,
      });
    },

    "/api/repo/:owner/:repo": async req => {
      const { owner, repo } = req.params;
      const cacheKey = getCacheKey(owner, repo);
      
      try {
        // Check cache first
        const cachedData = getCachedData<any>(cacheKey);
        if (cachedData) {
          return Response.json({
            ...cachedData,
            cached: true,
            cachedAt: new Date(cachedData.timestamp).toISOString(),
          });
        }

        // Fetch repository info
        const repoResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
          headers: getGitHubHeaders(),
        });

        if (!repoResponse.ok) {
          if (repoResponse.status === 404) {
            return Response.json({ error: "Repository not found" }, { status: 404 });
          }
          if (repoResponse.status === 403) {
            const errorData = await repoResponse.json().catch(() => ({}));
            if (errorData.message?.includes("rate limit")) {
              return Response.json({ 
                error: "GitHub API rate limit exceeded. Please wait a few minutes or add a GITHUB_TOKEN for increased limits.",
                rateLimited: true 
              }, { status: 403 });
            }
            return Response.json({ error: "Failed to fetch repository. The repository may be private or access is restricted." }, { status: 403 });
          }
          return Response.json({ error: "Failed to fetch repository" }, { status: 500 });
        }

        const repoInfo: GitHubRepoInfo = await repoResponse.json();
        const repoEtag = repoResponse.headers.get("etag");

        // Fetch tree structure
        const treeResponse = await fetch(
          `https://api.github.com/repos/${owner}/${repo}/git/trees/${repoInfo.default_branch}?recursive=1`,
          {
            headers: getGitHubHeaders(),
          }
        );

        if (!treeResponse.ok) {
          return Response.json({ error: "Failed to fetch tree structure" }, { status: 500 });
        }

        const treeData: { tree: GitHubTreeItem[] } = await treeResponse.json();
        const treeEtag = treeResponse.headers.get("etag");

        // Build hierarchical structure
        const buildTree = (items: GitHubTreeItem[]) => {
          const root: { [key: string]: any } = {
            name: repo,
            path: "",
            type: "directory",
            children: [],
            size: 0,
          };

          items.forEach((item) => {
            const parts = item.path.split("/");
            let current = root;

            parts.forEach((part, index) => {
              const isFile = index === parts.length - 1 && item.type === "blob";
              const fullPath = parts.slice(0, index + 1).join("/");

              let existing = current.children?.find((c: any) => c.name === part);

              if (!existing) {
                existing = {
                  name: part,
                  path: fullPath,
                  type: isFile ? "file" : "directory",
                  children: isFile ? undefined : [],
                  size: isFile ? item.size : 0,
                  sha: item.sha,
                };
                current.children?.push(existing);
              }

              current = existing;
            });
          });

          // Sort: directories first, then files, alphabetically
          const sortTree = (node: any) => {
            if (!node.children) return;
            node.children.sort((a: any, b: any) => {
              if (a.type === b.type) return a.name.localeCompare(b.name);
              return a.type === "directory" ? -1 : 1;
            });
            node.children.forEach(sortTree);
          };

          sortTree(root);
          return root;
        };

        const tree = buildTree(treeData.tree);

        const responseData = {
          repo: repoInfo,
          tree,
          stats: {
            totalFiles: treeData.tree.filter((item) => item.type === "blob").length,
            totalFolders: new Set(treeData.tree.filter((item) => item.type === "tree").map((item) => item.path.split("/").length)).size,
          },
          timestamp: Date.now(),
        };

        // Cache the response
        setCachedData(cacheKey, responseData);

        return Response.json(responseData);
      } catch (error) {
        console.error("Error fetching repo:", error);
        return Response.json({ error: "Internal server error" }, { status: 500 });
      }
    },

    // Cache statistics endpoint
    "/api/cache/stats": () => {
      return Response.json({
        cachedRepos: repoCache.size,
        maxCacheSize: MAX_CACHE_SIZE,
        cacheTTL: CACHE_TTL / 1000 / 60, // in minutes
        entries: Array.from(repoCache.entries()).map(([key, entry]) => ({
          repo: key,
          cachedAt: new Date(entry.timestamp).toISOString(),
          age: Math.floor((Date.now() - entry.timestamp) / 1000), // seconds
        })),
      });
    },

    // Clear cache endpoint
    "/api/cache/clear": {
      POST: () => {
        repoCache.clear();
        return Response.json({ success: true, message: "Cache cleared" });
      },
    },
  },

  development: process.env.NODE_ENV !== "production" && {
    // Enable browser hot reloading in development
    hmr: true,

    // Echo console logs from the browser to the server
    console: true,
  },
});

console.log(`🚀 Server running at ${server.url}`);
