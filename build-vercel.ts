#!/usr/bin/env bun
import plugin from "bun-plugin-tailwind";
import { existsSync } from "fs";
import { rm, cp } from "fs/promises";
import path from "path";

const outdir = process.env.VERCEL ? "/vercel/output" : path.join(process.cwd(), "dist");

console.log("\n🚀 Starting build process...\n");

if (!process.env.VERCEL && existsSync(outdir)) {
  console.log(`🗑️ Cleaning previous build at ${outdir}`);
  await rm(outdir, { recursive: true, force: true });
}

const start = performance.now();

// Build frontend
const entrypoints = [...new Bun.Glob("**.html").scanSync("src")]
  .map(a => path.resolve("src", a))
  .filter(dir => !dir.includes("node_modules"));

console.log(`📄 Found ${entrypoints.length} HTML ${entrypoints.length === 1 ? "file" : "files"} to process\n`);

const result = await Bun.build({
  entrypoints,
  outdir,
  plugins: [plugin],
  minify: true,
  target: "browser",
  sourcemap: "linked",
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
});

const formatFileSize = (bytes: number): string => {
  const units = ["B", "KB", "MB", "GB"];
  let size = bytes;
  let unitIndex = 0;
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024;
    unitIndex++;
  }
  return `${size.toFixed(2)} ${units[unitIndex]}`;
};

const outputTable = result.outputs.map(output => ({
  File: path.relative(process.cwd(), output.path),
  Type: output.kind,
  Size: formatFileSize(output.size),
}));

console.table(outputTable);

// For Vercel: Copy static assets
if (process.env.VERCEL) {
  console.log("\n📦 Preparing for Vercel deployment...");
  
  // Create public directory for static files
  const publicDir = path.join(outdir, "static");
  if (!existsSync(publicDir)) {
    await cp(path.join(process.cwd(), "dist"), publicDir, { recursive: true });
  }
}

const end = performance.now();
console.log(`\n✅ Build completed in ${(end - start).toFixed(2)}ms\n`);
