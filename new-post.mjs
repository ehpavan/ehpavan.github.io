import fs from "node:fs";
import path from "node:path";

const title = process.argv.slice(2).join(" ").trim();

if (!title) {
  console.error('Usage: npm run new -- "How I found a bug in a login flow"');
  process.exit(1);
}

const slug = title
  .toLowerCase()
  .replace(/['’]/g, "")
  .replace(/[^a-z0-9]+/g, "-")
  .replace(/^-+|-+$/g, "");

const date = new Date().toISOString().slice(0, 10);
const file = path.join("content", "posts", `${slug}.md`);

if (fs.existsSync(file)) {
  console.error(`Already exists: ${file}`);
  process.exit(1);
}

const template = `---
title: "${title.replace(/"/g, '\\"')}"
slug: "${slug}"
date: "${date}"
category: "Bug bounty"
tags: ["web", "bug bounty"]
excerpt: "One or two sentences that explain why someone should read this note."
featured: false
---

## The short version

Start with the result. What did you find, and why did it matter?

## How I found it

Walk through the actual timeline. Keep the dead ends — they are the useful part.

## The impact

Explain what an attacker could actually do, and what you could not do before.

## What I learned

One or two concrete takeaways.
`;

fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, template, "utf8");

console.log(`\nCreated ${file}`);
console.log(`Add images to assets/blog/, reference them as /assets/blog/<name>.png`);
console.log(`Then run: npm run build\n`);
