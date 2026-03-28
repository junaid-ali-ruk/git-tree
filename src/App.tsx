"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useTheme } from "@/ThemeContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { GitHubInput } from "@/components/GitHubInput";
import { SparklesIcon } from "@/components/Icons";
import "./index.css";

export function App() {
  const { darkMode, toggleDarkMode } = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleVisualize = async (url: string) => {
    setIsLoading(true);

    try {
      // Extract owner and repo from URL
      let owner: string;
      let repo: string;

      if (url.startsWith("http")) {
        const urlParts = url.replace(/^https?:\/\/github\.com\//, "").split("/");
        owner = urlParts[0];
        repo = urlParts[1]?.replace(/\/tree\/.*$/, "") || urlParts[1];
      } else {
        const parts = url.split("/");
        owner = parts[0];
        repo = parts[1];
      }

      if (!owner || !repo) {
        throw new Error("Invalid repository URL");
      }

      // Verify repo exists by calling our API
      const response = await fetch(`/api/repo/${owner}/${repo}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Repository not found");
      }

      // Navigate to tree view
      navigate(`/tree?repo=${owner}/${repo}`);
    } catch (error) {
      console.error("Error:", error);
      throw error; // Re-throw to let GitHubInput handle the error
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`min-h-screen bg-background text-foreground transition-colors duration-300 ${darkMode ? "dark" : ""}`}>
      <Header darkMode={darkMode} toggleDarkMode={toggleDarkMode} />

      <main>
        {/* Hero Section */}
        <section className="relative pt-32 pb-20 md:pt-40 md:pb-32 overflow-hidden">
          {/* Subtle background pattern */}
          <div className="absolute inset-0 opacity-[0.03]">
            <div
              style={{
                backgroundImage: `radial-gradient(circle at 1px 1px, hsl(var(--foreground)) 1px, transparent 0)`,
                backgroundSize: "32px 32px",
              }}
              className="w-full h-full"
            />
          </div>

          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            {/* Hero content */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-center mb-12"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border text-xs font-medium mb-6 bg-muted/50"
              >
                <SparklesIcon className="w-3.5 h-3.5 text-primary" animate />
                GitHub Repository Visualizer
              </motion.div>

              <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6">
                Visualize any GitHub
                <br />
                <span className="text-primary">
                  repository instantly
                </span>
              </h1>

              <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-8">
                Transform complex codebases into beautiful, interactive tree structures.
                Understand repository structure at a glance.
              </p>
            </motion.div>

            {/* Input section */}
            <GitHubInput onVisualize={handleVisualize} isLoading={isLoading} />
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-24 md:py-32 relative border-t border-border/50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5 }}
              className="text-center mb-16"
            >
              <h2 className="text-3xl md:text-5xl font-bold mb-6 tracking-tight">
                Why use{" "}
                <span className="text-primary">
                  Git Tree?
                </span>
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Everything you need to understand a codebase quickly
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: "🌳",
                  title: "Visual Tree Structure",
                  description:
                    "See the entire repository hierarchy in an interactive, expandable tree view",
                },
                {
                  icon: "⚡",
                  title: "Lightning Fast",
                  description:
                    "Fetch and display repository structure in seconds using the GitHub API with intelligent caching",
                },
                {
                  icon: "📊",
                  title: "Repository Insights",
                  description:
                    "View stars, forks, description, and file statistics at a glance",
                },
              ].map((item, index) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: index * 0.15 }}
                  className="relative p-6 rounded-xl border border-border bg-card hover:border-primary/50 transition-colors"
                >
                  <div className="text-4xl mb-4">{item.icon}</div>
                  <div className="relative z-10">
                    <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                    <p className="text-muted-foreground text-sm">{item.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default App;
