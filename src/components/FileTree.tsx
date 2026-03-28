"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import {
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
} from "./Icons";

interface FileNode {
  name: string;
  path: string;
  type: "file" | "directory";
  children?: FileNode[];
  size?: number;
}

interface FileTreeItemProps {
  node: FileNode;
  depth: number;
  onSelect: (path: string) => void;
  selectedPath?: string;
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
  if (lowerName.includes("git")) {
    return GitBranchIcon;
  }
  return FileIcon;
}

function FileTreeItem({ node, depth, onSelect, selectedPath }: FileTreeItemProps) {
  const [isExpanded, setIsExpanded] = useState(depth < 2);
  const [isHovered, setIsHovered] = useState(false);
  const Icon = getFileIcon(node.name, node.type);
  const hasChildren = node.children && node.children.length > 0;
  const isSelected = selectedPath === node.path;

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -10 }}
      transition={{ duration: 0.2 }}
      className="select-none"
    >
      <motion.div
        className={`flex items-center gap-2 py-1.5 px-2 rounded-lg cursor-pointer transition-colors ${
          isSelected
            ? "bg-accent/70"
            : isHovered
            ? "bg-accent/30"
            : ""
        }`}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => {
          if (hasChildren) {
            setIsExpanded(!isExpanded);
          } else {
            onSelect(node.path);
          }
        }}
        whileTap={{ scale: 0.98 }}
      >
        {/* Expand/collapse chevron */}
        {hasChildren ? (
          <motion.div
            animate={{ rotate: isExpanded ? 90 : 0 }}
            transition={{ duration: 0.2 }}
            className="w-4 h-4 flex items-center justify-center text-muted-foreground/70"
          >
            <ChevronRightIcon className="w-3.5 h-3.5" />
          </motion.div>
        ) : (
          <div className="w-4 h-4" />
        )}

        {/* File/Folder icon */}
        <Icon
          className={`w-4 h-4 flex-shrink-0 ${
            node.type === "directory"
              ? "text-primary/80"
              : isSelected
              ? "text-primary"
              : "text-muted-foreground/70"
          }`}
          animate={isHovered}
        />

        {/* Name */}
        <span
          className={`text-sm truncate ${
            isSelected ? "font-medium text-foreground" : "text-muted-foreground"
          }`}
        >
          {node.name}
        </span>

        {/* Size badge for files */}
        {node.type === "file" && node.size && (
          <span className="text-xs text-muted-foreground/50 font-mono ml-auto">
            {node.size < 1024 ? `${node.size}B` : `${(node.size / 1024).toFixed(1)}KB`}
          </span>
        )}
      </motion.div>

      {/* Children */}
      <AnimatePresence>
        {hasChildren && isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            {node.children!.map((child, index) => (
              <FileTreeItem
                key={child.path}
                node={child}
                depth={depth + 1}
                onSelect={onSelect}
                selectedPath={selectedPath}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

interface FileTreeProps {
  treeData: FileNode[];
  repoName: string;
}

export function FileTree({ treeData, repoName }: FileTreeProps) {
  const [selectedPath, setSelectedPath] = useState<string>();
  const [copied, setCopied] = useState(false);

  const handleCopyPath = () => {
    if (selectedPath) {
      navigator.clipboard.writeText(selectedPath);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Sample mock data if no treeData provided
  const mockTree: FileNode[] = treeData.length > 0 ? treeData : [
    {
      name: "src",
      path: "/src",
      type: "directory",
      children: [
        {
          name: "components",
          path: "/src/components",
          type: "directory",
          children: [
            { name: "Button.tsx", path: "/src/components/Button.tsx", type: "file", size: 2048 },
            { name: "Card.tsx", path: "/src/components/Card.tsx", type: "file", size: 1536 },
            { name: "Input.tsx", path: "/src/components/Input.tsx", type: "file", size: 1024 },
          ],
        },
        {
          name: "lib",
          path: "/src/lib",
          type: "directory",
          children: [
            { name: "utils.ts", path: "/src/lib/utils.ts", type: "file", size: 512 },
            { name: "api.ts", path: "/src/lib/api.ts", type: "file", size: 768 },
          ],
        },
        { name: "App.tsx", path: "/src/App.tsx", type: "file", size: 3072 },
        { name: "index.tsx", path: "/src/index.tsx", type: "file", size: 256 },
      ],
    },
    {
      name: "docs",
      path: "/docs",
      type: "directory",
      children: [
        { name: "getting-started.md", path: "/docs/getting-started.md", type: "file", size: 4096 },
        { name: "api-reference.md", path: "/docs/api-reference.md", type: "file", size: 8192 },
      ],
    },
    { name: "package.json", path: "/package.json", type: "file", size: 1280 },
    { name: "tsconfig.json", path: "/tsconfig.json", type: "file", size: 640 },
    { name: "README.md", path: "/README.md", type: "file", size: 2560 },
    { name: ".gitignore", path: "/.gitignore", type: "file", size: 128 },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-4xl mx-auto"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl border-2 border-border flex items-center justify-center bg-card">
            <GitBranchIcon className="w-5 h-5 text-primary" animate />
          </div>
          <div>
            <h3 className="font-semibold text-lg">{repoName}</h3>
            <p className="text-xs text-muted-foreground">File Tree Visualization</p>
          </div>
        </div>
        <motion.button
          onClick={handleCopyPath}
          disabled={!selectedPath}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
            selectedPath
              ? "bg-accent hover:bg-accent/70 text-foreground"
              : "bg-muted text-muted-foreground cursor-not-allowed"
          }`}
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
      </div>

      {/* Tree container with clean flat border */}
      <div className="relative rounded-2xl border-2 border-border bg-card shadow-lg overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-muted/50">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/80" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
            <div className="w-3 h-3 rounded-full bg-green-500/80" />
          </div>
          <div className="flex-1 text-center">
            <span className="text-xs text-muted-foreground font-mono">{repoName}</span>
          </div>
        </div>

        {/* Tree content */}
        <div className="p-3 max-h-[500px] overflow-y-auto">
          <AnimatePresence>
            {mockTree.map((node, index) => (
              <motion.div
                key={node.path}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <FileTreeItem
                  node={node}
                  depth={0}
                  onSelect={setSelectedPath}
                  selectedPath={selectedPath}
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Selected file preview */}
        <AnimatePresence>
          {selectedPath && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="px-4 py-3 border-t border-border bg-accent/20"
            >
              <p className="text-xs text-muted-foreground">
                <span className="font-medium text-foreground">Selected:</span>{" "}
                <span className="font-mono">{selectedPath}</span>
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
