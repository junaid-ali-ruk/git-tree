"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";

interface TreeNode {
  id: string;
  name: string;
  type: "file" | "folder";
  children?: TreeNode[];
  level: number;
}

const sampleTreeData: TreeNode = {
  id: "root",
  name: "git-tree",
  type: "folder",
  level: 0,
  children: [
    {
      id: "src",
      name: "src",
      type: "folder",
      level: 1,
      children: [
        {
          id: "components",
          name: "components",
          type: "folder",
          level: 2,
          children: [
            { id: "button", name: "Button.tsx", type: "file", level: 3 },
            { id: "card", name: "Card.tsx", type: "file", level: 3 },
            { id: "input", name: "Input.tsx", type: "file", level: 3 },
          ],
        },
        {
          id: "lib",
          name: "lib",
          type: "folder",
          level: 2,
          children: [
            { id: "utils", name: "utils.ts", type: "file", level: 3 },
            { id: "api", name: "api.ts", type: "file", level: 3 },
          ],
        },
        { id: "app", name: "App.tsx", type: "file", level: 2 },
        { id: "index", name: "index.tsx", type: "file", level: 2 },
      ],
    },
    {
      id: "docs",
      name: "docs",
      type: "folder",
      level: 1,
      children: [
        { id: "getting-started", name: "getting-started.md", type: "file", level: 2 },
        { id: "api-ref", name: "api-reference.md", type: "file", level: 2 },
      ],
    },
    { id: "package", name: "package.json", type: "file", level: 1 },
    { id: "tsconfig", name: "tsconfig.json", type: "file", level: 1 },
    { id: "readme", name: "README.md", type: "file", level: 1 },
  ],
};

function getFileIcon(name: string, type: "file" | "folder") {
  if (type === "folder") {
    return (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19.5 21a3 3 0 0 0 3-3v-4.5a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3V18a3 3 0 0 0 3 3h15ZM1.5 10.146V6a3 3 0 0 1 3-3h5.379a2.25 2.25 0 0 1 1.59.659l2.122 2.121c.14.141.331.22.53.22H19.5a3 3 0 0 1 3 3v1.146A4.478 4.478 0 0 0 19.5 10h-15c-1.075 0-2.098.058-3 .146Z" />
      </svg>
    );
  }
  
  const ext = name.split(".").pop()?.toLowerCase();
  if (ext === "tsx" || ext === "ts" || ext === "jsx" || ext === "js") {
    return (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" d="M5.625 1.5c-1.036 0-1.875.84-1.875 1.875v17.25c0 1.035.84 1.875 1.875 1.875h12.75c1.035 0 1.875-.84 1.875-1.875V12.75A3.75 3.75 0 0 0 16.5 9h-1.875a1.875 1.875 0 0 1-1.875-1.875V5.25A3.75 3.75 0 0 0 9 1.5H5.625ZM7.5 15a.75.75 0 0 1 .75-.75h7.5a.75.75 0 0 1 0 1.5h-7.5A.75.75 0 0 1 7.5 15Zm.75 2.25a.75.75 0 0 0 0 1.5H12a.75.75 0 0 0 0-1.5H8.25Z" clipRule="evenodd" />
        <path d="M12.971 1.816A5.23 5.23 0 0 1 14.25 5.25v1.875c0 .207.168.375.375.375H16.5a5.23 5.23 0 0 1 3.434 1.279 9.768 9.768 0 0 0-6.963-6.963Z" />
      </svg>
    );
  }
  if (ext === "md" || ext === "mdx") {
    return (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" d="M5.625 1.5c-1.036 0-1.875.84-1.875 1.875v17.25c0 1.035.84 1.875 1.875 1.875h12.75c1.035 0 1.875-.84 1.875-1.875V12.75A3.75 3.75 0 0 0 16.5 9h-1.875a1.875 1.875 0 0 1-1.875-1.875V5.25A3.75 3.75 0 0 0 9 1.5H5.625ZM12 12.75a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1-.75-.75Zm0-3a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1-.75-.75Zm-3.75 6a.75.75 0 0 1 .75-.75h1.5a.75.75 0 0 1 0 1.5h-1.5a.75.75 0 0 1-.75-.75Z" clipRule="evenodd" />
      </svg>
    );
  }
  if (ext === "json") {
    return (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
        <path fillRule="evenodd" d="M5.625 1.5c-1.036 0-1.875.84-1.875 1.875v17.25c0 1.035.84 1.875 1.875 1.875h12.75c1.035 0 1.875-.84 1.875-1.875V12.75A3.75 3.75 0 0 0 16.5 9h-1.875a1.875 1.875 0 0 1-1.875-1.875V5.25A3.75 3.75 0 0 0 9 1.5H5.625ZM6.75 12a.75.75 0 0 1-.75.75.75.75 0 0 0-.75.75.75.75 0 0 0 .75.75.75.75 0 0 1 .75.75.75.75 0 0 1-.75.75.75.75 0 0 0-.75.75.75.75 0 0 0 .75.75.75.75 0 0 1 .75.75.75.75 0 0 1-.75.75H5.25a.75.75 0 0 1-.75-.75v-4.5a.75.75 0 0 1 .75-.75h.75a.75.75 0 0 1 .75.75Zm10.5 0a.75.75 0 0 1 .75-.75h.75a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-.75.75h-.75a.75.75 0 0 1-.75-.75.75.75 0 0 1 .75-.75.75.75 0 0 0 .75-.75.75.75 0 0 0-.75-.75.75.75 0 0 1-.75-.75.75.75 0 0 1 .75-.75.75.75 0 0 0 .75-.75.75.75 0 0 0-.75-.75Z" clipRule="evenodd" />
      </svg>
    );
  }
  return (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
      <path fillRule="evenodd" d="M5.625 1.5c-1.036 0-1.875.84-1.875 1.875v17.25c0 1.035.84 1.875 1.875 1.875h12.75c1.035 0 1.875-.84 1.875-1.875V12.75A3.75 3.75 0 0 0 16.5 9h-1.875a1.875 1.875 0 0 1-1.875-1.875V5.25A3.75 3.75 0 0 0 9 1.5H5.625ZM12 12.75a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1-.75-.75Zm0-3a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1-.75-.75Zm0-3a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1-.75-.75Z" clipRule="evenodd" />
    </svg>
  );
}

function TreeNodeItem({ node, index, total }: { node: TreeNode; index: number; total: number }) {
  const [isExpanded, setIsExpanded] = useState(node.level < 2);
  const hasChildren = node.children && node.children.length > 0;
  
  const indentSizes = [0, 24, 48, 72, 96];
  const indent = indentSizes[node.level] || 96;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.03, duration: 0.3 }}
      className="relative"
    >
      {/* Connection line */}
      {node.level > 0 && (
        <div
          className="absolute left-0 top-0 bottom-0 w-px bg-border"
          style={{ left: `${indent - 12}px`, height: "100%" }}
        />
      )}
      
      <motion.div
        className="group flex items-center gap-2 py-1.5 px-2 rounded-lg cursor-pointer transition-all hover:bg-accent/50"
        style={{ paddingLeft: `${indent + 8}px` }}
        whileHover={{ scale: 1.01, x: 2 }}
        onClick={() => hasChildren && setIsExpanded(!isExpanded)}
      >
        {/* Expand/collapse indicator */}
        {hasChildren ? (
          <motion.div
            className="w-4 h-4 flex items-center justify-center text-muted-foreground"
            animate={{ rotate: isExpanded ? 90 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
              <path fillRule="evenodd" d="M16.28 11.47a.75.75 0 0 1 0 1.06l-7.5 7.5a.75.75 0 0 1-1.06-1.06L14.69 12 7.72 5.03a.75.75 0 0 1 1.06-1.06l7.5 7.5Z" clipRule="evenodd" />
            </svg>
          </motion.div>
        ) : (
          <div className="w-4" />
        )}

        {/* Icon */}
        <motion.div
          className={`flex items-center justify-center ${
            node.type === "folder" ? "text-primary" : "text-muted-foreground"
          }`}
          whileHover={{ scale: 1.1 }}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
        >
          {getFileIcon(node.name, node.type)}
        </motion.div>

        {/* Name */}
        <span className="text-sm font-medium text-foreground truncate">
          {node.name}
        </span>

        {/* Badge for folders */}
        {hasChildren && (
          <span className="text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">
            {node.children!.length}
          </span>
        )}
      </motion.div>

      {/* Children */}
      {hasChildren && isExpanded && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden"
        >
          {node.children!.map((child, i) => (
            <TreeNodeItem key={child.id} node={child} index={i} total={node.children!.length} />
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}

export function AnimatedTreeVisualization() {
  const [activeNode, setActiveNode] = useState<string | null>(null);
  const [stats, setStats] = useState({ files: 0, folders: 0 });

  useEffect(() => {
    const countItems = (node: TreeNode) => {
      let files = 0;
      let folders = 0;
      if (node.type === "file") files++;
      else folders++;
      if (node.children) {
        node.children.forEach((child) => {
          const childStats = countItems(child);
          files += childStats.files;
          folders += childStats.folders;
        });
      }
      return { files, folders };
    };
    setStats(countItems(sampleTreeData));
  }, []);

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Main visualization card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative rounded-2xl border-2 border-border bg-card overflow-hidden shadow-lg"
      >
        {/* Header bar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/50">
          <div className="flex items-center gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-red-500/80" />
              <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
              <div className="w-3 h-3 rounded-full bg-green-500/80" />
            </div>
            <span className="text-xs font-mono text-muted-foreground ml-2">git-tree</span>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                <path fillRule="evenodd" d="M5.625 1.5c-1.036 0-1.875.84-1.875 1.875v17.25c0 1.035.84 1.875 1.875 1.875h12.75c1.035 0 1.875-.84 1.875-1.875V12.75A3.75 3.75 0 0 0 16.5 9h-1.875a1.875 1.875 0 0 1-1.875-1.875V5.25A3.75 3.75 0 0 0 9 1.5H5.625ZM12 9.75a2.25 2.25 0 1 0 0 4.5 2.25 2.25 0 0 0 0-4.5Z" clipRule="evenodd" />
              </svg>
              {stats.files} files
            </span>
            <span className="flex items-center gap-1">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.5 21a3 3 0 0 0 3-3v-4.5a3 3 0 0 0-3-3h-15a3 3 0 0 0-3 3V18a3 3 0 0 0 3 3h15ZM1.5 10.146V6a3 3 0 0 1 3-3h5.379a2.25 2.25 0 0 1 1.59.659l2.122 2.121c.14.141.331.22.53.22H19.5a3 3 0 0 1 3 3v1.146A4.478 4.478 0 0 0 19.5 10h-15c-1.075 0-2.098.058-3 .146Z" />
              </svg>
              {stats.folders} folders
            </span>
          </div>
        </div>

        {/* Tree content */}
        <div className="p-4 max-h-[400px] overflow-y-auto">
          {sampleTreeData.children?.map((node, index) => (
            <div key={node.id} onClick={() => setActiveNode(node.id)}>
              <TreeNodeItem node={node} index={index} total={sampleTreeData.children!.length} />
            </div>
          ))}
        </div>

        {/* Footer status bar */}
        <div className="flex items-center justify-between px-4 py-2 border-t border-border bg-muted/30 text-xs text-muted-foreground">
          <span>Ready</span>
          {activeNode && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-1"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              Selected: {activeNode}
            </motion.span>
          )}
        </div>
      </motion.div>

      {/* Decorative elements - clean geometric shapes */}
      <div className="relative mt-6 flex justify-center gap-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.4 }}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-card text-xs text-muted-foreground"
        >
          <svg className="w-4 h-4 text-primary" viewBox="0 0 24 24" fill="currentColor">
            <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 6a.75.75 0 0 0-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 0 0 0-1.5h-3.75V6Z" clipRule="evenodd" />
          </svg>
          <span>Real-time updates</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 0.4 }}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-card text-xs text-muted-foreground"
        >
          <svg className="w-4 h-4 text-primary" viewBox="0 0 24 24" fill="currentColor">
            <path fillRule="evenodd" d="M14.447 3.026a.75.75 0 0 1 .527.92l-4.5 16.5a.75.75 0 0 1-1.448-.396l4.5-16.5a.75.75 0 0 1 .92-.524ZM16.72 5.22a.75.75 0 0 1 1.06.06l5.25 6a.75.75 0 0 1 0 .99l-5.25 6a.75.75 0 1 1-1.12-.98l4.72-5.42-4.72-5.42a.75.75 0 0 1 .06-1.06ZM7.28 5.22a.75.75 0 0 0-1.06.06l-5.25 6a.75.75 0 0 0 0 .99l5.25 6a.75.75 0 1 0 1.12-.98L2.63 11.87l4.72-5.42a.75.75 0 0 0-.07-1.23Z" clipRule="evenodd" />
          </svg>
          <span>Interactive navigation</span>
        </motion.div>
      </div>
    </div>
  );
}
