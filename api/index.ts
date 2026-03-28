import { VercelRequest, VercelResponse } from '@vercel/node';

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
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
const repoCache = new Map<string, { data: any; timestamp: number }>();

function getGitHubHeaders() {
  const headers: Record<string, string> = {
    "Accept": "application/vnd.github.v3+json",
    "User-Agent": "git-tree-app",
  };
  
  const githubToken = process.env.GITHUB_TOKEN;
  if (githubToken) {
    headers["Authorization"] = `Bearer ${githubToken}`;
  }
  
  return headers;
}

function buildTree(items: GitHubTreeItem[]) {
  const root: any = {
    name: "",
    path: "",
    type: "directory" as const,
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

  // Sort: directories first, then files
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
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Enable CORS
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle preflight
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Only allow GET
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { owner, repo } = req.query as { owner: string; repo: string };

  if (!owner || !repo) {
    return res.status(400).json({ error: 'Missing owner or repo' });
  }

  const cacheKey = `${owner}/${repo}`;

  try {
    // Check cache
    const cached = repoCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return res.status(200).json({
        ...cached.data,
        cached: true,
      });
    }

    // Fetch repository info
    const repoResponse = await fetch(
      `https://api.github.com/repos/${owner}/${repo}`,
      { headers: getGitHubHeaders() }
    );

    if (!repoResponse.ok) {
      if (repoResponse.status === 404) {
        return res.status(404).json({ error: 'Repository not found' });
      }
      if (repoResponse.status === 403) {
        const errorData = await repoResponse.json().catch(() => ({}));
        if (errorData.message?.includes('rate limit')) {
          return res.status(403).json({
            error: 'GitHub API rate limit exceeded. Add GITHUB_TOKEN to environment variables.',
            rateLimited: true,
          });
        }
        return res.status(403).json({
          error: 'Failed to fetch repository. The repository may be private.',
        });
      }
      return res.status(500).json({ error: 'Failed to fetch repository' });
    }

    const repoInfo: GitHubRepoInfo = await repoResponse.json();

    // Fetch tree structure
    const treeResponse = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/git/trees/${repoInfo.default_branch}?recursive=1`,
      { headers: getGitHubHeaders() }
    );

    if (!treeResponse.ok) {
      return res.status(500).json({ error: 'Failed to fetch tree structure' });
    }

    const treeData: { tree: GitHubTreeItem[] } = await treeResponse.json();

    // Build tree
    const tree = buildTree(treeData.tree);

    const responseData = {
      repo: repoInfo,
      tree,
      stats: {
        totalFiles: treeData.tree.filter((item) => item.type === "blob").length,
        totalFolders: new Set(
          treeData.tree
            .filter((item) => item.type === "tree")
            .map((item) => item.path.split("/").length)
        ).size,
      },
      timestamp: Date.now(),
    };

    // Cache the response
    repoCache.set(cacheKey, {
      data: responseData,
      timestamp: Date.now(),
    });

    return res.status(200).json(responseData);
  } catch (error) {
    console.error('Error fetching repo:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
