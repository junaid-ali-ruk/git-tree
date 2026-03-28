"use client";

import { motion } from "framer-motion";
import { GithubIcon, GitBranchIcon, TreeIcon } from "./Icons";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border/50 py-12 md:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <motion.div
              className="flex items-center gap-2.5 mb-4"
              whileHover={{ scale: 1.02 }}
            >
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center border border-border/50">
                <TreeIcon className="w-5 h-5 text-primary" animate />
              </div>
              <span className="font-bold text-lg">git-tree</span>
            </motion.div>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-sm">
              Beautiful, interactive GitHub repository visualizer. Transform any
              repository into an explorable tree structure with instant navigation
              and smart file detection.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-sm mb-4">Product</h4>
            <ul className="space-y-2.5">
              {["Features", "Examples", "Documentation", "Changelog"].map(
                (item) => (
                  <li key={item}>
                    <a
                      href="#"
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {item}
                    </a>
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="font-semibold text-sm mb-4">Resources</h4>
            <ul className="space-y-2.5">
              {["GitHub", "API Reference", "Support", "Privacy"].map((item) => (
                <li key={item}>
                  <a
                    href="#"
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4 mt-12 pt-8 border-t border-border/50">
          <p className="text-xs text-muted-foreground">
            © {currentYear} git-tree. Built with care for developers.
          </p>
          <div className="flex items-center gap-4">
            <motion.a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <GithubIcon className="w-5 h-5" />
            </motion.a>
            <motion.div
              className="flex items-center gap-1.5 text-xs text-muted-foreground"
              whileHover={{ scale: 1.02 }}
            >
              <GitBranchIcon className="w-3.5 h-3.5" />
              <span>v1.0.0</span>
            </motion.div>
          </div>
        </div>
      </div>
    </footer>
  );
}
