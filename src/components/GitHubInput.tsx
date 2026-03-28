"use client";

import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GithubIcon, ArrowRightIcon, SparklesIcon } from "./Icons";

interface MagneticButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

function MagneticButton({ children, onClick, className }: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const { clientX, clientY } = e;
    const { left, top, width, height } = ref.current!.getBoundingClientRect();
    const centerX = left + width / 2;
    const centerY = top + height / 2;
    const distanceX = clientX - centerX;
    const distanceY = clientY - centerY;

    animate(x, distanceX * 0.15, { duration: 0.3 });
    animate(y, distanceY * 0.15, { duration: 0.3 });
  };

  const handleMouseLeave = () => {
    animate(x, 0, { duration: 0.5, type: "spring", stiffness: 100, damping: 20 });
    animate(y, 0, { duration: 0.5, type: "spring", stiffness: 100, damping: 20 });
  };

  return (
    <motion.button
      ref={ref}
      style={{ x, y }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      whileTap={{ scale: 0.95 }}
      className={className}
    >
      {children}
    </motion.button>
  );
}

interface GitHubInputProps {
  onVisualize: (url: string) => Promise<void>;
  isLoading?: boolean;
}

export function GitHubInput({ onVisualize, isLoading = false }: GitHubInputProps) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  const validateGitHubUrl = (input: string): { valid: boolean; owner?: string; repo?: string } => {
    // Full URL pattern: https://github.com/owner/repo or https://github.com/owner/repo/tree/branch
    const githubUrlPattern = /^https?:\/\/(www\.)?github\.com\/([\w-]+)\/([\w.-]+)(\/tree\/[\w-./]+)?$/;
    // Short pattern: owner/repo
    const shortPattern = /^([\w-]+)\/([\w.-]+)$/;
    
    const githubMatch = input.match(githubUrlPattern);
    if (githubMatch) {
      return { valid: true, owner: githubMatch[2], repo: githubMatch[3] };
    }
    
    const shortMatch = input.match(shortPattern);
    if (shortMatch) {
      return { valid: true, owner: shortMatch[1], repo: shortMatch[2] };
    }
    
    return { valid: false };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!url.trim()) {
      setError("Please enter a GitHub repository URL");
      return;
    }

    const validation = validateGitHubUrl(url.trim());
    if (!validation.valid) {
      setError("Please enter a valid GitHub URL (e.g., github.com/user/repo or user/repo)");
      return;
    }

    try {
      await onVisualize(url.trim());
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch repository");
    }
  };

  const handleQuickFill = () => {
    setUrl("vercel/next.js");
    setError("");
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      className="w-full max-w-2xl mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      {/* Input container with clean flat border */}
      <div className="relative flex items-center gap-2 p-2 rounded-2xl border-2 border-border bg-card shadow-lg">
        {/* GitHub icon */}
        <motion.div
          className="flex-shrink-0 w-10 h-10 rounded-full border-2 border-border flex items-center justify-center bg-card"
          whileHover={{ scale: 1.1, rotate: 5 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
          <GithubIcon className="w-5 h-5 text-foreground" />
        </motion.div>

        {/* Input field */}
        <div className="flex-1 min-w-0">
          <Input
            type="text"
            value={url}
            onChange={(e) => {
              setUrl(e.target.value);
              setError("");
            }}
            placeholder="github.com/username/repository or username/repository"
            className="border-0 bg-transparent text-base md:text-lg focus-visible:ring-0 focus-visible:ring-offset-0 px-0 placeholder:text-muted-foreground/50"
            disabled={isLoading}
          />
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs text-destructive mt-1"
            >
              {error}
            </motion.p>
          )}
        </div>

        {/* Submit button */}
        <MagneticButton
          className="flex-shrink-0"
          onClick={handleSubmit}
        >
          <Button
            type="submit"
            size="lg"
            disabled={isLoading}
            className="relative overflow-hidden rounded-full px-6 h-11 group"
          >
            <span className="relative z-10 flex items-center gap-2">
              {isLoading ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full"
                />
              ) : (
                <>
                  Visualize
                  <ArrowRightIcon className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </span>
          </Button>
        </MagneticButton>
      </div>

      {/* Quick actions */}
      <motion.div
        className="flex flex-wrap items-center justify-center gap-3 mt-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
      >
        <button
          type="button"
          onClick={handleQuickFill}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border hover:bg-accent/50"
        >
          <SparklesIcon className="w-3.5 h-3.5" />
          Try example: vercel/next.js
        </button>
        
        <button
          type="button"
          onClick={() => setUrl("facebook/react")}
          className="text-xs text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border hover:bg-accent/50"
        >
          <SparklesIcon className="w-3.5 h-3.5" />
          facebook/react
        </button>
      </motion.div>
    </motion.form>
  );
}
