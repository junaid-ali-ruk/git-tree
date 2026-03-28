"use client";

import { motion } from "framer-motion";
import {
  TreeIcon,
  SparklesIcon,
  CodeFileIcon,
  GitBranchIcon,
  PackageIcon,
  ConfigIcon,
} from "./Icons";

interface FeatureCardProps {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  className?: string;
  delay?: number;
  accent?: "purple" | "blue" | "green" | "orange";
}

function FeatureCard({
  title,
  description,
  icon: Icon,
  className = "",
  delay = 0,
  accent = "purple",
}: FeatureCardProps) {
  const accentColors = {
    purple: "from-purple-500/20 to-purple-500/5",
    blue: "from-blue-500/20 to-blue-500/5",
    green: "from-green-500/20 to-green-500/5",
    orange: "from-orange-500/20 to-orange-500/5",
  };

  const iconColors = {
    purple: "text-purple-500",
    blue: "text-blue-500",
    green: "text-green-500",
    orange: "text-orange-500",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className={`relative group p-6 rounded-2xl bg-gradient-to-br ${accentColors[accent]} border border-border/50 overflow-hidden ${className}`}
    >
      {/* Background decoration */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
        <div className="absolute -top-20 -right-20 w-40 h-40 rounded-full bg-gradient-to-br from-primary/10 to-transparent blur-2xl" />
      </div>

      {/* Content */}
      <div className="relative z-10">
        <motion.div
          className="w-12 h-12 rounded-xl bg-card/80 backdrop-blur-sm border border-border/50 flex items-center justify-center mb-4 shadow-sm"
          whileHover={{ scale: 1.05, rotate: 5 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
        >
          <Icon className={`w-6 h-6 ${iconColors[accent]}`} animate />
        </motion.div>

        <h3 className="text-lg font-semibold mb-2">{title}</h3>
        <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
      </div>
    </motion.div>
  );
}

export function FeaturesSection() {
  const features = [
    {
      title: "Instant Visualization",
      description:
        "Transform any GitHub repository into an interactive tree visualization in milliseconds. No setup required.",
      icon: TreeIcon,
      accent: "purple" as const,
      span: "md:col-span-2 md:row-span-2",
    },
    {
      title: "Smart File Detection",
      description:
        "Automatically detects and categorizes files by type with custom icons for code, config, docs, and more.",
      icon: CodeFileIcon,
      accent: "blue" as const,
      span: "",
    },
    {
      title: "Branch Navigation",
      description:
        "Seamlessly switch between branches, tags, and commits to explore repository history.",
      icon: GitBranchIcon,
      accent: "green" as const,
      span: "",
    },
    {
      title: "Dependency Mapping",
      description:
        "Visualize package dependencies and project structure at a glance with intelligent parsing.",
      icon: PackageIcon,
      accent: "orange" as const,
      span: "",
    },
    {
      title: "Config Quick-Access",
      description:
        "Instantly locate and preview configuration files like tsconfig, package.json, and more.",
      icon: ConfigIcon,
      accent: "purple" as const,
      span: "",
    },
  ];

  return (
    <section className="py-24 md:py-32 relative">
      {/* Section header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.5 }}
        className="max-w-3xl mx-auto text-center mb-16 px-4"
      >
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/50 border border-border/50 text-xs font-medium mb-6">
          <SparklesIcon className="w-3.5 h-3.5 text-primary" animate />
          Features
        </div>
        <h2 className="text-3xl md:text-5xl font-bold mb-6 tracking-tight">
          Everything you need to{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/60">
            understand codebases
          </span>
        </h2>
        <p className="text-lg text-muted-foreground leading-relaxed">
          Git-tree provides powerful visualization tools to help developers,
          reviewers, and contributors navigate repositories with unprecedented clarity.
        </p>
      </motion.div>

      {/* Bento grid */}
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 auto-rows-min">
          {features.map((feature, index) => (
            <FeatureCard
              key={feature.title}
              title={feature.title}
              description={feature.description}
              icon={feature.icon}
              delay={index * 0.1}
              accent={feature.accent}
              className={feature.span}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
