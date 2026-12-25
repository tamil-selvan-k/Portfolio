import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputPath = path.join(rootDir, "dist", "index.html");
const template = await readFile(outputPath, "utf8");

if (!template.includes('<div id="root"></div>')) {
  throw new Error('Prerender failed: expected empty #root in dist/index.html.');
}

const vite = await createServer({
  configFile: path.join(rootDir, "vite.config.ts"),
  root: rootDir,
  mode: "production",
  server: { middlewareMode: true },
  appType: "custom",
  logLevel: "error"
});

try {
  const [{ PrerenderApp }] = await Promise.all([
    vite.ssrLoadModule("/src/App.tsx")
  ]);
  const markup = renderToString(createElement(PrerenderApp));

  const requiredContent = [
    "Tamil Selvan",
    "SODAK Technology",
    "serving thousands of users daily",
    "AI-powered placement-readiness platform",
    "Placement Readiness Platform",
    "DocGen",
    "GateZentry",
    "HackerRank"
  ];

  const missing = requiredContent.filter((content) => !markup.includes(content));
  if (missing.length > 0) {
    throw new Error("Prerender output is missing expected portfolio content: " + missing.join(", "));
  }

  const prerenderedDocument = template.replace(
    '<div id="root"></div>',
    '<div id="root" data-prerendered="true">' + markup + "</div>"
  );

  await writeFile(outputPath, prerenderedDocument, "utf8");
  console.info("Prerendered / with " + markup.length + " characters of React HTML.");
} finally {
  await vite.close();
}
