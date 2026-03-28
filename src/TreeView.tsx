"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import Fuse from "fuse.js";
import { useTheme } from "@/ThemeContext";
import {
  SunIcon,
  MoonIcon,
  FolderIcon,
  FileIcon,
  CodeFileIcon,
  MarkdownIcon,
  ConfigIcon,
  PackageIcon,
  GitBranchIcon,
  ChevronRightIcon,
  CopyIcon,
  CheckIcon,
  ArrowLeftIcon,
  StarIcon,
  ForkIcon,
  LinkIcon,
  DownloadIcon,
  BookmarkIcon,
  SearchIcon,
  XIcon,
  ClockIcon,
} from "./components/Icons";

interface FileNode {
  name: string;
  path: string;
  type: "file" | "directory";
  children?: FileNode[];
  size?: number;
  sha?: string;
  content?: string;
}

interface RepoInfo {
  name: string;
  full_name: string;
  description: string | null;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  default_branch: string;
}

interface TreeViewResponse {
  repo: RepoInfo;
  tree: FileNode;
  stats: {
    totalFiles: number;
    totalFolders: number;
  };
  cached?: boolean;
  cachedAt?: string;
  timestamp?: number;
}

interface SearchResult {
  item: FileNode;
  refIndex: number;
}

interface Bookmark {
  repo: string;
  name: string;
  addedAt: number;
}

interface RecentRepo {
  repo: string;
  name: string;
  accessedAt: number;
}

function getFileIcon(name: string, type: "file" | "directory") {
  if (type === "directory") return FolderIcon;

  const lowerName = name.toLowerCase();
  if (lowerName.endsWith(".tsx") || lowerName.endsWith(".ts") || lowerName.endsWith(".jsx") || lowerName.endsWith(".js")) {
    return CodeFileIcon;
  }
  if (lowerName.endsWith(".md") || lowerName.endsWith(".mdx")) {
    return MarkdownIcon;
  }
  if (lowerName === "package.json" || lowerName === "package-lock.json" || lowerName.endsWith(".lock")) {
    return PackageIcon;
  }
  if (lowerName.includes("config") || lowerName.includes(".config.") || lowerName.endsWith(".toml") || lowerName.endsWith(".yaml") || lowerName.endsWith(".yml")) {
    return ConfigIcon;
  }
  return FileIcon;
}

// Flatten tree for search
function flattenTree(node: FileNode): FileNode[] {
  const result: FileNode[] = [node];
  if (node.children) {
    node.children.forEach(child => {
      result.push(...flattenTree(child));
    });
  }
  return result;
}

// Generate tree text format
function generateTreeText(node: FileNode, prefix = "", isLast = true): string {
  let result = "";
  const connector = isLast ? "└── " : "├── ";
  const extension = isLast ? "    " : "│   ";
  
  if (node.path !== "") {
    result += `${prefix}${connector}${node.name}${node.type === "directory" ? "/" : ""}\n`;
  }
  
  if (node.children && node.children.length > 0) {
    const newPrefix = node.path === "" ? "" : prefix + extension;
    const sortedChildren = [...node.children].sort((a, b) => {
      if (a.type === b.type) return a.name.localeCompare(b.name);
      return a.type === "directory" ? -1 : 1;
    });
    
    sortedChildren.forEach((child, index) => {
      result += generateTreeText(child, newPrefix, index === sortedChildren.length - 1);
    });
  }
  
  return result;
}

function FileTreeItem({ node, depth, onSelect, selectedPath, expandedPaths, toggleExpand, searchQuery }: {
  node: FileNode;
  depth: number;
  onSelect: (path: string) => void;
  selectedPath?: string;
  expandedPaths: Set<string>;
  toggleExpand: (path: string) => void;
  searchQuery: string;
}) {
  const [isHovered, setIsHovered] = useState(false);
  const Icon = getFileIcon(node.name, node.type);
  const hasChildren = node.children && node.children.length > 0;
  const isSelected = selectedPath === node.path;
  const isExpanded = expandedPaths.has(node.path);

  // Check if node matches search
  const matchesSearch = searchQuery === "" || 
    node.name.toLowerCase().includes(searchQuery.toLowerCase());

  // Check if any children match search
  const hasMatchingChildren = searchQuery === "" || 
    node.children?.some(child => 
      child.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      child.children?.some(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
    );

  if (searchQuery && !matchesSearch && !hasMatchingChildren) {
    return null;
  }

  // Auto-expand when searching
  useEffect(() => {
    if (searchQuery && hasMatchingChildren && !isExpanded) {
      toggleExpand(node.path);
    }
  }, [searchQuery, hasMatchingChildren, isExpanded, node.path, toggleExpand]);

  const indentSizes = [0, 20, 40, 60, 80, 100, 120];
  const indent = indentSizes[depth] || (depth * 20);

  // Highlight search match
  const highlightMatch = (text: string) => {
    if (!searchQuery) return text;
    const parts = text.split(new RegExp(`(${searchQuery})`, "gi"));
    return parts.map((part, i) => 
      part.toLowerCase() === searchQuery.toLowerCase() ? (
        <mark key={i} className="bg-primary/30 text-primary font-semibold rounded px-0.5">{part}</mark>
      ) : part
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -10 }}
      transition={{ duration: 0.15 }}
      className="select-none"
    >
      <motion.div
        className={`flex items-center gap-2 py-1.5 px-2 rounded-lg cursor-pointer transition-all ${
          isSelected
            ? "bg-primary/10 border border-primary/30"
            : isHovered
            ? "bg-accent/50 border border-border/50"
            : "border border-transparent"
        }`}
        style={{ marginLeft: `${indent}px` }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => {
          if (hasChildren) {
            toggleExpand(node.path);
          } else {
            onSelect(node.path);
          }
        }}
        whileTap={{ scale: 0.98 }}
      >
        {hasChildren ? (
          <motion.div
            animate={{ rotate: isExpanded ? 90 : 0 }}
            transition={{ duration: 0.2 }}
            className="w-4 h-4 flex items-center justify-center text-muted-foreground/70"
          >
            <ChevronRightIcon className="w-3.5 h-3.5" />
          </motion.div>
        ) : (
          <div className="w-4" />
        )}

        <Icon
          className={`w-4 h-4 flex-shrink-0 ${
            node.type === "directory"
              ? "text-primary"
              : isSelected
              ? "text-primary"
              : "text-muted-foreground/70"
          }`}
          animate={isHovered}
        />

        <span
          className={`text-sm truncate ${
            isSelected ? "font-medium text-foreground" : "text-muted-foreground"
          }`}
        >
          {highlightMatch(node.name)}
        </span>

        {node.type === "file" && node.size && (
          <span className="text-xs text-muted-foreground/50 font-mono ml-auto">
            {node.size < 1024 ? `${node.size}B` : node.size < 1024 * 1024 ? `${(node.size / 1024).toFixed(1)}KB` : `${(node.size / (1024 * 1024)).toFixed(1)}MB`}
          </span>
        )}

        {hasChildren && (
          <span className="text-xs text-muted-foreground/50 bg-muted px-1.5 py-0.5 rounded-full">
            {node.children!.length}
          </span>
        )}
      </motion.div>

      <AnimatePresence>
        {hasChildren && isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            {node.children!.map((child) => (
              <FileTreeItem
                key={child.path}
                node={child}
                depth={depth + 1}
                onSelect={onSelect}
                selectedPath={selectedPath}
                expandedPaths={expandedPaths}
                toggleExpand={toggleExpand}
                searchQuery={searchQuery}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// Loading Skeleton Component
function TreeSkeleton() {
  return (
    <div className="animate-pulse space-y-2">
      {[...Array(8)].map((_, i) => (
        <div key={i} className="flex items-center gap-2" style={{ paddingLeft: `${Math.min(i * 20, 60)}px` }}>
          <div className="w-4 h-4 rounded bg-muted" />
          <div className="h-4 bg-muted rounded flex-1" />
        </div>
      ))}
    </div>
  );
}

// File Preview Component with Syntax Highlighting
function FilePreview({ node, repo, onClose }: { node: FileNode; repo: RepoInfo; onClose: () => void }) {
  const [content, setContent] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchContent = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await fetch(
          `https://raw.githubusercontent.com/${repo.full_name}/${repo.default_branch}/${node.path}`
        );
        if (!response.ok) {
          throw new Error("Failed to fetch file content");
        }
        const text = await response.text();
        setContent(text);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load file");
      } finally {
        setLoading(false);
      }
    };

    if (node.type === "file") {
      fetchContent();
    }
  }, [node, repo]);

  const handleDownload = () => {
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = node.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(content);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm" onClick={onClose}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-4xl max-h-[80vh] bg-card rounded-xl border border-border overflow-hidden shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30">
          <div className="flex items-center gap-3">
            {getFileIcon(node.name, node.type)({ className: "w-5 h-5 text-primary" } as any)}
            <span className="font-medium text-sm">{node.path}</span>
          </div>
          <div className="flex items-center gap-2">
            {node.type === "file" && (
              <>
                <motion.button
                  onClick={handleCopy}
                  className="p-2 rounded-lg hover:bg-accent transition-colors"
                  whileTap={{ scale: 0.95 }}
                  title="Copy content"
                >
                  <CopyIcon className="w-4 h-4" />
                </motion.button>
                <motion.button
                  onClick={handleDownload}
                  className="p-2 rounded-lg hover:bg-accent transition-colors"
                  whileTap={{ scale: 0.95 }}
                  title="Download file"
                >
                  <DownloadIcon className="w-4 h-4" />
                </motion.button>
              </>
            )}
            <motion.button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-accent transition-colors"
              whileTap={{ scale: 0.95 }}
            >
              <XIcon className="w-4 h-4" />
            </motion.button>
          </div>
        </div>

        {/* Content */}
        <div className="overflow-auto max-h-[calc(80vh-60px)] p-4">
          {loading ? (
            <div className="space-y-2 animate-pulse">
              {[...Array(20)].map((_, i) => (
                <div key={i} className="h-4 bg-muted rounded" />
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>{error}</p>
            </div>
          ) : node.type === "file" ? (
            <pre className="text-sm font-mono text-foreground whitespace-pre-wrap break-all">
              {content}
            </pre>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <FolderIcon className="w-16 h-16 mx-auto mb-4 opacity-20" />
              <p>This is a directory</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export function TreeView() {
  const navigate = useNavigate();
  const location = useLocation();
  const { darkMode, toggleDarkMode } = useTheme();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<TreeViewResponse | null>(null);
  const [selectedPath, setSelectedPath] = useState<string>();
  const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);
  const [copied, setCopied] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);
  const [copiedTree, setCopiedTree] = useState(false);
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [bookmarks, setBookmarks] = useState<Bookmark[]>([]);
  const [recentRepos, setRecentRepos] = useState<RecentRepo[]>([]);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Load bookmarks and recent repos from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("git-tree-bookmarks");
    if (stored) {
      setBookmarks(JSON.parse(stored));
    }
    const recent = localStorage.getItem("git-tree-recent");
    if (recent) {
      setRecentRepos(JSON.parse(recent));
    }
  }, []);

  // Check if current repo is bookmarked
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const repo = params.get("repo");
    if (repo) {
      setIsBookmarked(bookmarks.some(b => b.repo === repo));
    }
  }, [bookmarks, location.search]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd+K or Ctrl+K to focus search
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      // Escape to close modal or clear search
      if (e.key === "Escape") {
        if (selectedFile) {
          setSelectedFile(null);
        } else if (searchQuery) {
          setSearchQuery("");
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedFile, searchQuery]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const repo = params.get("repo");
    
    if (!repo) {
      navigate("/");
      return;
    }

    const fetchRepo = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // Call GitHub API directly from browser
        const headers: Record<string, string> = {
          "Accept": "application/vnd.github.v3+json",
          "User-Agent": "git-tree-app",
        };
        
        // For Vercel: GitHub token is not needed for basic usage (60 req/hr)
        // Users can add their own token in browser console if needed:
        // localStorage.setItem('github_token', 'ghp_...')
        const storedToken = localStorage.getItem('github_token');
        if (storedToken) {
          headers["Authorization"] = `Bearer ${storedToken}`;
        }
        
        // Fetch repo info
        const repoResponse = await fetch(`https://api.github.com/repos/${repo}`, { headers });
        
        if (!repoResponse.ok) {
          if (repoResponse.status === 404) {
            throw new Error("Repository not found");
          }
          if (repoResponse.status === 403) {
            const errorData = await repoResponse.json().catch(() => ({}));
            if (errorData.message?.includes("rate limit")) {
              throw new Error("GitHub API rate limit exceeded. Please add GITHUB_TOKEN in Vercel settings.");
            }
            throw new Error("Failed to fetch repository. The repository may be private.");
          }
          throw new Error("Failed to fetch repository");
        }
        
        const repoInfo: RepoInfo = await repoResponse.json();
        
        // Fetch tree
        const treeResponse = await fetch(
          `https://api.github.com/repos/${repo}/git/trees/${repoInfo.default_branch}?recursive=1`,
          { headers }
        );
        
        if (!treeResponse.ok) {
          throw new Error("Failed to fetch tree structure");
        }
        
        const treeData: { tree: any[] } = await treeResponse.json();
        
        // Build tree structure
        const buildTree = (items: any[]) => {
          const root: any = { name: repoInfo.name, path: "", type: "directory" as const, children: [], size: 0 };
          items.forEach((item) => {
            const parts = item.path.split("/");
            let current = root;
            parts.forEach((part: string, index: number) => {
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
                };
                current.children?.push(existing);
              }
              current = existing;
            });
          });
          // Sort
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
        
        const result = {
          repo: repoInfo,
          tree,
          stats: {
            totalFiles: treeData.tree.filter((item: any) => item.type === "blob").length,
            totalFolders: new Set(treeData.tree.filter((item: any) => item.type === "tree").map((item: any) => item.path.split("/").length)).size,
          },
        };
        
        setData(result);
        
        // Add to recent repos
        const [owner, name] = repo.split("/");
        const newRecent: RecentRepo = {
          repo,
          name: `${owner}/${name}`,
          accessedAt: Date.now(),
        };
        const updatedRecent = [newRecent, ...recentRepos.filter(r => r.repo !== repo)].slice(0, 10);
        setRecentRepos(updatedRecent);
        localStorage.setItem("git-tree-recent", JSON.stringify(updatedRecent));
        
        // Auto-expand first level
        const firstLevel = new Set<string>();
        result.tree.children?.forEach((child: FileNode) => {
          firstLevel.add(child.path);
        });
        setExpandedPaths(firstLevel);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to fetch repository");
      } finally {
        setLoading(false);
      }
    };

    fetchRepo();
  }, [location.search, navigate]);

  const toggleExpand = useCallback((path: string) => {
    setExpandedPaths(prev => {
      const next = new Set(prev);
      if (next.has(path)) {
        next.delete(path);
      } else {
        next.add(path);
      }
      return next;
    });
  }, []);

  const handleCopyPath = () => {
    if (selectedPath) {
      navigator.clipboard.writeText(selectedPath);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCopyUrl = () => {
    if (data) {
      navigator.clipboard.writeText(`https://github.com/${data.repo.full_name}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleCopyJson = () => {
    if (data) {
      const jsonStructure = JSON.stringify(data.tree, null, 2);
      navigator.clipboard.writeText(jsonStructure);
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2000);
    }
  };

  const handleCopyTree = () => {
    if (data) {
      const treeText = generateTreeText(data.tree);
      navigator.clipboard.writeText(treeText);
      setCopiedTree(true);
      setTimeout(() => setCopiedTree(false), 2000);
    }
  };

  const handleDownloadRepo = () => {
    if (data) {
      window.open(`https://github.com/${data.repo.full_name}/archive/${data.repo.default_branch}.zip`, "_blank");
    }
  };

  const handleBookmark = () => {
    if (!data) return;
    
    if (isBookmarked) {
      const updated = bookmarks.filter(b => b.repo !== data.repo.full_name);
      setBookmarks(updated);
      localStorage.setItem("git-tree-bookmarks", JSON.stringify(updated));
      setIsBookmarked(false);
    } else {
      const newBookmark: Bookmark = {
        repo: data.repo.full_name,
        name: data.repo.name,
        addedAt: Date.now(),
      };
      const updated = [newBookmark, ...bookmarks];
      setBookmarks(updated);
      localStorage.setItem("git-tree-bookmarks", JSON.stringify(updated));
      setIsBookmarked(true);
    }
  };

  const handleFileSelect = (path: string) => {
    setSelectedPath(path);
    if (data) {
      // Find the file node
      const findNode = (node: FileNode): FileNode | null => {
        if (node.path === path) return node;
        if (node.children) {
          for (const child of node.children) {
            const found = findNode(child);
            if (found) return found;
          }
        }
        return null;
      };
      const node = findNode(data.tree);
      if (node && node.type === "file") {
        setSelectedFile(node);
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        {/* Header Skeleton */}
        <header className="sticky top-0 z-50 border-b border-border bg-background/95">
          <div className="max-w-[1600px] mx-auto px-4 py-4">
            <div className="flex items-center gap-4 animate-pulse">
              <div className="w-20 h-8 bg-muted rounded" />
              <div className="w-px h-6 bg-border" />
              <div className="w-8 h-8 bg-muted rounded" />
              <div className="h-8 bg-muted rounded flex-1 max-w-xs" />
            </div>
          </div>
        </header>
        
        {/* Content Skeleton */}
        <main className="max-w-[1600px] mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="p-5 rounded-xl border border-border bg-card animate-pulse">
                <div className="h-4 bg-muted rounded w-20 mb-3" />
                <div className="h-8 bg-muted rounded w-16" />
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
              <div className="rounded-xl border border-border bg-card p-4">
                <TreeSkeleton />
              </div>
            </div>
            <div className="lg:col-span-2">
              <div className="rounded-xl border border-border bg-card min-h-[400px] animate-pulse">
                <div className="p-8 text-center">
                  <div className="w-16 h-16 bg-muted rounded-full mx-auto mb-4" />
                  <div className="h-4 bg-muted rounded w-32 mx-auto mb-2" />
                  <div className="h-3 bg-muted rounded w-48 mx-auto" />
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md mx-auto px-4"
        >
          <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">❌</span>
          </div>
          <h2 className="text-xl font-semibold mb-2">Failed to load repository</h2>
          <p className="text-muted-foreground mb-6">{error || "Repository not found"}</p>
          <motion.button
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <ArrowLeftIcon className="w-4 h-4" />
            Go Back
          </motion.button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <motion.button
                onClick={() => navigate("/")}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                whileHover={{ x: -4 }}
                whileTap={{ scale: 0.95 }}
              >
                <ArrowLeftIcon className="w-4 h-4" />
                <span className="font-medium text-sm">Back</span>
              </motion.button>
              
              <div className="h-6 w-px bg-border hidden sm:block" />
              
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg border border-border flex items-center justify-center bg-card">
                  <GitBranchIcon className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h1 className="font-semibold text-sm">{data.repo.name}</h1>
                  <div className="flex items-center gap-2">
                    <p className="text-xs text-muted-foreground">{data.repo.default_branch}</p>
                    {data.cached && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary flex items-center gap-1">
                        <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10" />
                          <path d="M12 6v6l4 2" />
                        </svg>
                        Cached
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Dark mode toggle */}
              <motion.button
                onClick={toggleDarkMode}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-accent transition-colors"
                whileTap={{ scale: 0.95 }}
                title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              >
                {darkMode ? (
                  <SunIcon className="w-4 h-4" />
                ) : (
                  <MoonIcon className="w-4 h-4" />
                )}
                <span className="hidden sm:inline text-sm">{darkMode ? "Light" : "Dark"}</span>
              </motion.button>
            
              <motion.button
                onClick={handleBookmark}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-medium transition-colors ${
                  isBookmarked
                    ? "border-primary/50 bg-primary/10 text-primary"
                    : "border-border bg-card hover:bg-accent"
                }`}
                whileTap={{ scale: 0.95 }}
              >
                <BookmarkIcon className={`w-4 h-4 ${isBookmarked ? "fill-primary" : ""}`} />
                <span className="hidden sm:inline">{isBookmarked ? "Saved" : "Save"}</span>
              </motion.button>
              
              <motion.button
                onClick={handleDownloadRepo}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-card text-sm font-medium hover:bg-accent transition-colors"
                whileTap={{ scale: 0.95 }}
              >
                <DownloadIcon className="w-4 h-4" />
                <span className="hidden sm:inline">Download</span>
              </motion.button>
              
              <motion.button
                onClick={handleCopyTree}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-card text-sm font-medium hover:bg-accent transition-colors"
                whileTap={{ scale: 0.95 }}
              >
                {copiedTree ? (
                  <>
                    <CheckIcon className="w-4 h-4 text-green-500" />
                    <span className="hidden sm:inline">Copied!</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M12 3v18m0-18H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-4" />
                      <path d="M8 7h8" />
                      <path d="M8 11h8" />
                      <path d="M8 15h4" />
                    </svg>
                    <span className="hidden sm:inline">Tree</span>
                  </>
                )}
              </motion.button>
              
              <motion.button
                onClick={handleCopyJson}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-card text-sm font-medium hover:bg-accent transition-colors"
                whileTap={{ scale: 0.95 }}
              >
                {copiedJson ? (
                  <>
                    <CheckIcon className="w-4 h-4 text-green-500" />
                    <span className="hidden sm:inline">Copied!</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
                      <path d="M14 2v6h6" />
                      <path d="m10 13-2 2 2 2" />
                      <path d="m14 13 2 2-2 2" />
                    </svg>
                    <span className="hidden sm:inline">JSON</span>
                  </>
                )}
              </motion.button>
              
              <motion.button
                onClick={handleCopyUrl}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-card text-sm font-medium hover:bg-accent transition-colors"
                whileTap={{ scale: 0.95 }}
              >
                {copied ? (
                  <>
                    <CheckIcon className="w-4 h-4 text-green-500" />
                    <span className="hidden sm:inline">Copied!</span>
                  </>
                ) : (
                  <>
                    <LinkIcon className="w-4 h-4" />
                    <span className="hidden sm:inline">URL</span>
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Repo info cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="sm:col-span-2 p-5 rounded-xl border border-border bg-card"
          >
            <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Description</h3>
            <p className="text-foreground">
              {data.repo.description || "No description provided"}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-5 rounded-xl border border-border bg-card"
          >
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <StarIcon className="w-4 h-4" />
              <span className="text-xs font-medium uppercase tracking-wide">Stars</span>
            </div>
            <p className="text-3xl font-bold text-foreground">{data.repo.stargazers_count.toLocaleString()}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="p-5 rounded-xl border border-border bg-card"
          >
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <ForkIcon className="w-4 h-4" />
              <span className="text-xs font-medium uppercase tracking-wide">Forks</span>
            </div>
            <p className="text-3xl font-bold text-foreground">{data.repo.forks_count.toLocaleString()}</p>
          </motion.div>
        </div>

        {/* Tree visualization */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* File tree */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-1"
          >
            <div className="sticky top-24 rounded-xl border border-border bg-card overflow-hidden">
              {/* Search */}
              <div className="p-3 border-b border-border bg-muted/30">
                <div className="relative">
                  <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Search files... (⌘K)"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-8 py-2 rounded-lg border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      <XIcon className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Tree header */}
              <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/30">
                <div className="flex items-center gap-2">
                  <FolderIcon className="w-4 h-4 text-primary" />
                  <span className="font-medium text-sm">Files</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span>{data.stats.totalFiles} files</span>
                  <span>{data.stats.totalFolders} folders</span>
                </div>
              </div>

              {/* Tree content */}
              <div className="p-2 max-h-[calc(100vh-400px)] overflow-y-auto">
                {data.tree.children?.map((node) => (
                  <FileTreeItem
                    key={node.path}
                    node={node}
                    depth={0}
                    onSelect={handleFileSelect}
                    selectedPath={selectedPath}
                    expandedPaths={expandedPaths}
                    toggleExpand={toggleExpand}
                    searchQuery={searchQuery}
                  />
                ))}
              </div>
            </div>
          </motion.div>

          {/* Preview panel */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-2"
          >
            <div className="rounded-xl border border-border bg-card overflow-hidden min-h-[calc(100vh-320px)]">
              {/* Preview header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/30">
                <div className="flex items-center gap-2">
                  <FileIcon className="w-4 h-4 text-muted-foreground" />
                  <span className="font-medium text-sm">Preview</span>
                </div>
                {selectedPath && (
                  <motion.button
                    onClick={handleCopyPath}
                    className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs font-medium border border-border hover:bg-accent transition-colors"
                    whileTap={{ scale: 0.95 }}
                  >
                    {copied ? (
                      <>
                        <CheckIcon className="w-3.5 h-3.5 text-green-500" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <CopyIcon className="w-3.5 h-3.5" />
                        Copy Path
                      </>
                    )}
                  </motion.button>
                )}
              </div>

              {/* Preview content */}
              <div className="p-8 flex items-center justify-center">
                {selectedPath ? (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center max-w-md"
                  >
                    <div className="w-16 h-16 rounded-xl border border-border bg-card flex items-center justify-center mx-auto mb-4">
                      {getFileIcon(selectedPath.split("/").pop() || "", "file")(
                        { className: "w-8 h-8 text-primary" } as any
                      )}
                    </div>
                    <h3 className="font-semibold text-base mb-2">{selectedPath.split("/").pop()}</h3>
                    <p className="text-sm text-muted-foreground font-mono break-all">{selectedPath}</p>
                    <div className="mt-6 flex items-center justify-center gap-3">
                      <button
                        onClick={() => handleFileSelect(selectedPath)}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
                      >
                        <FileIcon className="w-4 h-4" />
                        View Content
                      </button>
                      <a
                        href={`https://github.com/${data.repo.full_name}/blob/${data.repo.default_branch}/${selectedPath}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-card hover:bg-accent font-medium transition-colors"
                      >
                        <LinkIcon className="w-4 h-4" />
                        GitHub
                      </a>
                    </div>
                  </motion.div>
                ) : (
                  <div className="text-center text-muted-foreground">
                    <FolderIcon className="w-16 h-16 mx-auto mb-4 opacity-20" />
                    <p className="text-base font-medium mb-2">No file selected</p>
                    <p className="text-sm">Select a file from the tree to view details</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </main>

      {/* File Preview Modal */}
      <AnimatePresence>
        {selectedFile && (
          <FilePreview
            node={selectedFile}
            repo={data.repo}
            onClose={() => setSelectedFile(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

export default TreeView;
