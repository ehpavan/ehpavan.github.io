import fs from "node:fs";
import path from "node:path";
import { marked } from "marked";

/* ------------------------------------------------------------------ */
/*  Site constants                                                     */
/* ------------------------------------------------------------------ */

const SITE = {
  url: "https://ehpavan.github.io",
  name: "Pavan",
  alias: "eh_pavan",
  title: "Pavan (eh_pavan) — Security Researcher & Bug Bounty Hunter",
  description:
    "Security research, bug bounty blog posts and open-source recon tools by Pavan (eh_pavan), a 17-year-old security researcher from India working across web, mobile, API, AI and cloud security.",
  socials: [
    { label: "GitHub", handle: "ehpavan", href: "https://github.com/ehpavan" },
    { label: "X", handle: "@eh_pavan", href: "https://x.com/eh_pavan" },
    { label: "HackerOne", handle: "eh_pavan", href: "https://hackerone.com/eh_pavan" },
    { label: "Bugcrowd", handle: "eh_pavan", href: "https://bugcrowd.com/eh_pavan" },
    {
      label: "Intigriti",
      handle: "ehpavan",
      href: "https://app.intigriti.com/profile/ehpavan",
    },
  ],
};

const PROJECTS = [
  {
    num: "01",
    name: "Bug Bounty Playbook",
    status: "living document",
    description:
      "My working field guide to the bug classes, bypasses, payloads and triage notes I keep coming back to. 23 stars, 10 forks, and still growing.",
    tags: ["knowledge", "playbook"],
    href: "https://github.com/ehpavan/Pavan-BugBounty-PlayBook",
    foot: "23 stars · 10 forks",
    points: [
      "Vulnerability classes and bypasses",
      "Triage notes and PoC patterns",
      "Reporting templates",
    ],
  },
  {
    num: "02",
    name: "SubTrail",
    description:
      "Pulls subdomains from the SecurityTrails API, checks which hosts are actually alive, and writes normalized output that drops straight into a scanner pipeline.",
    tags: ["recon", "python"],
    href: "https://github.com/ehpavan/SubTrail",
    foot: "Open source · MIT",
  },
  {
    num: "03",
    name: "SubFury",
    description:
      "A high-throughput subdomain bruteforcer that combines passive sources with active enumeration. Streams results to stdout so it plays well with everything else.",
    tags: ["recon", "python"],
    href: "https://github.com/ehpavan/SubFury",
    foot: "Open source",
  },
  {
    num: "04",
    name: "Google Dorks",
    description:
      "A dorking kit for turning search engines into a recon surface — the queries I use to find exposed panels, leaked files and forgotten staging hosts.",
    tags: ["osint", "recon"],
    href: "https://github.com/ehpavan/bugbounty-google-dorks",
    foot: "Open source",
  },
  {
    num: "05",
    name: "Profundis Enum",
    description:
      "A small Python utility for subdomain enumeration through the Profundis API, built for quick recon runs when you need a clean list fast.",
    tags: ["recon", "python"],
    href: "https://github.com/ehpavan/Subdomains-enumeration-via-profundis-API",
    foot: "Open source · MIT",
  },
];

const SIDE_PROJECTS = [
  {
    num: "SIDE",
    name: "ZeroClyne",
    status: "concept",
    description:
      "An idea I sketched a year ago for continuous attack-surface management across cloud, web and API. It is not active right now — it lives on the shelf while I focus on bug bounty, AI security and cloud security.",
    tags: ["product idea", "security ops"],
    foot: "Parked · not active",
  },
];

const TOOLBOX = [
  { label: "Languages", value: "Python · Bash · SQL · JavaScript" },
  { label: "Security", value: "Web · API · Mobile · Android · Red Teaming · Active Directory" },
  { label: "AI / Cloud", value: "AI security · LLM testing · Cloud security" },
  { label: "Platforms", value: "Linux · AWS · Docker · Android · Network / Infrastructure" },
];

const KNOWS_ABOUT = [
  "Web security",
  "API security",
  "Mobile security",
  "Android security",
  "AI security",
  "LLM testing",
  "Cloud security",
  "Red teaming",
  "Active Directory",
  "Reconnaissance",
  "OSINT",
  "Network security",
  "Bug bounty",
  "Python automation",
];

const LEGACY_POSTS = {
  "how-a-simple-text-parameter-led-to-1-click-data-exfiltration-my-first-ai-bug.md":
    "/blogs/one-click-ai-data-exfiltration/",
  "how-i-escalated-a-simple-email-html-injection-from-p4-to-p3.md":
    "/blogs/email-html-injection-p4-to-p3/",
  "iis-filename-enum-ctf-source-disclosure-to-file-upload-rce.md":
    "/blogs/iis-filename-enum-to-rce/",
  "one-click-ai-data-exfiltration.md": "/blogs/one-click-ai-data-exfiltration/",
  "email-html-injection-p4-to-p3.md": "/blogs/email-html-injection-p4-to-p3/",
  "iis-filename-enum-to-rce.md": "/blogs/iis-filename-enum-to-rce/",
};

/* ------------------------------------------------------------------ */
/*  Small helpers                                                      */
/* ------------------------------------------------------------------ */

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const stripTags = (s) =>
  String(s ?? "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();

const formatDate = (date) => {
  const d = new Date(`${date}T12:00:00Z`);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
};

const isoDate = (date) => new Date(`${date}T12:00:00Z`).toISOString();

const slugify = (text) => {
  return stripTags(text)
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
};

/* ------------------------------------------------------------------ */
/*  Front matter + markdown                                            */
/* ------------------------------------------------------------------ */

function parseFrontMatter(raw) {
  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {}, body: raw };

  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim();
    let value = line.slice(colon + 1).trim();
    if (!key) continue;

    if (value.startsWith("[") && value.endsWith("]")) {
      data[key] = value
        .slice(1, -1)
        .split(",")
        .map((item) => item.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean);
    } else if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      data[key] = value.slice(1, -1).replace(/\\"/g, '"');
    } else if (value === "true" || value === "false") {
      data[key] = value === "true";
    } else {
      data[key] = value;
    }
  }

  return { data, body: raw.slice(match[0].length) };
}

function normalizePostHtml(html) {
  let out = html;

  // Inline styles from the original markdown fight the design system.
  out = out.replace(/\sstyle=("[^"]*"|'[^']*')/g, "");

  // Turn the old <div><img><p>caption</p></div> blocks into real figures.
  out = out.replace(
    /<div[^>]*>\s*(<img\b[^>]*>)\s*(?:<p[^>]*>([\s\S]*?)<\/p>)?\s*<\/div>/gi,
    (_match, img, caption) => {
      const cap = stripTags(caption || "");
      return `<figure>${img}${cap ? `<figcaption>${esc(cap)}</figcaption>` : ""}</figure>`;
    },
  );

  out = out.replace(/<p>\s*<\/p>/gi, "");

  // Images should never block the first paint.
  out = out.replace(/<img\b([^>]*)>/gi, (match, attrs) => {
    let next = attrs;
    if (!/\bloading=/.test(next)) next += ' loading="lazy"';
    if (!/\bdecoding=/.test(next)) next += ' decoding="async"';
    return `<img${next}>`;
  });

  // External links open in a new tab.
  out = out.replace(
    /<a\s+href="(https?:\/\/[^"]+)"([^>]*)>/gi,
    (match, href, attrs) => {
      if (/target=/.test(attrs)) return match;
      return `<a href="${href}"${attrs} target="_blank" rel="noopener noreferrer">`;
    },
  );

  return out;
}

function addHeadingIds(html) {
  const toc = [];
  const used = new Map();

  const withIds = html.replace(/<h([23])>([\s\S]*?)<\/h\1>/gi, (_m, level, inner) => {
    const text = stripTags(inner);
    let id = slugify(text) || `section-${toc.length + 1}`;
    if (used.has(id)) {
      used.set(id, used.get(id) + 1);
      id = `${id}-${used.get(id)}`;
    } else {
      used.set(id, 1);
    }
    toc.push({ level: Number(level), id, text });
    return `<h${level} id="${id}">${inner}<a class="heading-anchor" href="#${id}" aria-hidden="true">#</a></h${level}>`;
  });

  return { html: withIds, toc };
}

function renderMarkdown(body) {
  const rendered = marked.parse(body, { gfm: true, breaks: false });
  const cleaned = normalizePostHtml(rendered);
  return addHeadingIds(cleaned);
}

/* ------------------------------------------------------------------ */
/*  Templates                                                          */
/* ------------------------------------------------------------------ */

const navItems = [
  { key: "about", label: "About", href: "/about/" },
  { key: "blogs", label: "Blog", href: "/blogs/" },
  { key: "projects", label: "Work", href: "/projects/" },
  { key: "contact", label: "Contact", href: "/#contact" },
];

function header(active = "") {
  const links = navItems
    .map(
      (item) =>
        `<a href="${item.href}"${item.key === active ? ' aria-current="page"' : ""}>${item.label}</a>`,
    )
    .join("");

  const mobileLinks = navItems
    .map(
      (item, index) =>
        `<a href="${item.href}"${item.key === active ? ' aria-current="page"' : ""}><span>${item.label}</span><span class="mobile-index">0${index + 1}</span></a>`,
    )
    .join("");

  return `
<header class="site-header">
  <div class="shell header-inner">
    <a class="brand" href="/" aria-label="Pavan — home">
      <span class="brand-bracket" aria-hidden="true">[</span><span class="brand-name">eh<span class="brand-underscore">_</span>pavan</span><span class="brand-bracket" aria-hidden="true">]</span>
    </a>
    <nav class="primary-nav" aria-label="Main">${links}</nav>
    <div class="header-tools">
      <span class="status-pill" title="Current status"><span class="status-dot" aria-hidden="true"></span> Open to collabs</span>
      <button class="icon-btn command-trigger" type="button" data-command-open aria-label="Search the site" title="Search (⌘K)"><span class="command-key">⌘K</span></button>
      <button class="icon-btn motion-toggle" type="button" data-motion-toggle aria-pressed="true" aria-label="Turn animations off" title="Toggle animations"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 12h3l2.5-7 4 14 2.5-7H21"/></svg></button>
      <button class="icon-btn theme-toggle" type="button" data-theme-toggle aria-label="Switch to light theme" title="Switch theme">
        <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
        <svg class="icon-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 1 1 9.5 3.5a7 7 0 0 0 11 11Z"/></svg>
      </button>
      <button class="icon-btn menu-toggle" type="button" data-menu-toggle aria-expanded="false" aria-controls="mobile-nav" aria-label="Open menu"><span></span><span></span></button>
    </div>
  </div>
  <div class="mobile-nav" id="mobile-nav" data-mobile-nav hidden>
    <nav aria-label="Mobile">${mobileLinks}</nav>
    <p class="mobile-meta">Security research · Bug bounty<br>India · UTC+05:30</p>
  </div>
</header>`;
}

function footer() {
  const socials = SITE.socials
    .map(
      (s) =>
        `<a href="${s.href}" target="_blank" rel="noopener noreferrer">${s.label} <span class="muted">${s.handle}</span> <span aria-hidden="true">↗</span></a>`,
    )
    .join("");

  return `
<footer class="site-footer" id="contact">
  <div class="shell footer-cta reveal">
    <p class="eyebrow"><span class="eyebrow-index">04</span> Open channel</p>
    <h2>Want a second pair of eyes <em>on something?</em></h2>
    <p>I'm open to collabs and research conversations. If you want to talk about a target, a bug, or something you're learning, X is the fastest way to reach me.</p>
    <div class="footer-actions">
      <a class="btn btn-primary" href="https://x.com/eh_pavan" target="_blank" rel="noopener noreferrer">DM on X <span class="arrow" aria-hidden="true">↗</span></a>
      <a class="btn btn-ghost" href="https://github.com/ehpavan" target="_blank" rel="noopener noreferrer">GitHub <span class="arrow" aria-hidden="true">↗</span></a>
    </div>
  </div>
  <div class="shell footer-links">
    <div>
      <p class="footer-label">Elsewhere</p>
      <div class="footer-socials">${socials}</div>
    </div>
    <div>
      <p class="footer-label">Index</p>
      <div class="footer-index">
        <a href="/projects/">Work</a>
        <a href="/blogs/">Blogs</a>
        <a href="/about/">About</a>
      </div>
    </div>
  </div>
  <div class="shell footer-bottom">
    <span>© 2026 Pavan</span>
    <a href="#top">Back to top <span aria-hidden="true">↑</span></a>
  </div>
  <div class="footer-mark reveal" aria-hidden="true">eh_pavan</div>
</footer>`;
}

function commandPalette() {
  return `
<dialog class="command" data-command aria-label="Site search">
  <div class="command-head">
    <span class="command-label">Command</span>
    <button class="command-close" type="button" data-command-close aria-label="Close search">Esc</button>
  </div>
  <label class="command-search">
    <span aria-hidden="true">⌕</span>
    <input type="search" placeholder="Search blogs, pages, links…" autocomplete="off" data-command-input aria-label="Search">
  </label>
  <div class="command-results" data-command-results role="listbox" aria-label="Results"></div>
  <p class="command-hint"><span>↑↓ navigate</span><span>↵ open</span><span>esc close</span></p>
</dialog>`;
}

function layout({
  title,
  description,
  canonical,
  active = "",
  bodyClass = "",
  content,
  jsonLd = [],
  ogType = "website",
  ogImage = `${SITE.url}/assets/img/og.png`,
}) {
  const fullTitle = title === SITE.title ? title : `${title} — ${SITE.name} (${SITE.alias})`;
  const ld = (Array.isArray(jsonLd) ? jsonLd : [jsonLd])
    .filter(Boolean)
    .map((item) => `<script type="application/ld+json">${JSON.stringify(item)}</script>`)
    .join("\n");

  return `<!doctype html>
<html lang="en" data-theme="ink" data-motion="on">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(fullTitle)}</title>
  <meta name="description" content="${esc(description)}">
  <link rel="canonical" href="${canonical}">
  <meta name="theme-color" content="#0A0A0B">
  <meta property="og:type" content="${ogType}">
  <meta property="og:site_name" content="${SITE.name} (${SITE.alias})">
  <meta property="og:title" content="${esc(fullTitle)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${ogImage}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(fullTitle)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${ogImage}">
  <meta name="twitter:creator" content="@eh_pavan">
  <link rel="icon" href="/assets/img/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32.png">
  <link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
  <link rel="alternate" type="application/rss+xml" title="Pavan — Blog" href="/rss.xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..600&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@300..700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/assets/css/site.css">
  <script>
    (function () {
      document.documentElement.classList.add("js");
      try {
        var t = localStorage.getItem("eh-theme");
        if (t === "paper" || t === "ink") document.documentElement.dataset.theme = t;
        var m = localStorage.getItem("eh-motion");
        if (m === "off") document.documentElement.dataset.motion = "off";
      } catch (e) {}
    })();
  </script>
  ${ld}
</head>
<body id="top" class="${bodyClass}">
  <a class="skip-link" href="#main">Skip to content</a>
  <div class="grain" aria-hidden="true"></div>
  <div class="scroll-progress" aria-hidden="true"><span data-scroll-progress></span></div>
  ${header(active)}
  <main id="main">${content}</main>
  ${footer()}
  ${commandPalette()}
  <script src="/assets/js/site.js" defer></script>
</body>
</html>`;
}

/* ------------------------------------------------------------------ */
/*  Page content                                                       */
/* ------------------------------------------------------------------ */

function hero(latestPost) {
  return `
<section class="hero">
  <div class="shell hero-grid">
    <div class="hero-copy">
      <p class="eyebrow hero-eyebrow"><span class="eyebrow-index">00</span> Security research / bug bounty</p>
      <h1 class="hero-title">I'm Pavan.<br><em>I find the bugs that slip through.</em></h1>
      <p class="hero-dek">17, from India. Bug bounty across web, mobile and APIs, with AI and cloud security next. The good ones end up on the blog.</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="/blogs/">Read the blog <span class="arrow" aria-hidden="true">↗</span></a>
        <a class="btn btn-ghost" href="/projects/">See the tools <span class="arrow" aria-hidden="true">→</span></a>
      </div>
      <ul class="hero-tags" aria-label="Focus areas">
        <li>web</li><li>mobile</li><li>api</li><li>ai</li><li>cloud</li>
      </ul>
    </div>
    <aside class="terminal" aria-label="Terminal introduction">
      <div class="terminal-bar">
        <span class="terminal-dots" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="terminal-title">eh_pavan@localhost</span>
        <span class="terminal-mode">zsh</span>
      </div>
      <div class="terminal-body">
        <div class="term-line term-reveal" style="--i:0"><span class="prompt">$</span> <span class="cmd">whoami</span></div>
        <div class="term-out term-reveal" style="--i:1">pavan — security researcher</div>
        <div class="term-line term-reveal" style="--i:2"><span class="prompt">$</span> <span class="cmd">cat focus.txt</span></div>
        <div class="term-out term-reveal" style="--i:3">web / mobile / api / ai / cloud</div>
        <div class="term-line term-reveal" style="--i:4"><span class="prompt">$</span> <span class="cmd">ls ./now</span></div>
        <div class="term-out term-reveal" style="--i:5">bounties/&nbsp;&nbsp;ai-security/&nbsp;&nbsp;cloud/&nbsp;&nbsp;blog/</div>
        <div class="term-line term-reveal" style="--i:6"><span class="prompt">$</span> <span class="cmd" data-typewriter data-text="status --availability"></span><span class="caret" aria-hidden="true"></span></div>
        <div class="term-out term-final term-reveal" style="--i:7">open to collabs &amp; research</div>
      </div>
      <div class="terminal-foot"><span>STATUS</span><span class="term-status"><i></i> hunting &amp; learning</span></div>
    </aside>
  </div>
  <div class="shell signal-strip reveal">
    <div class="signal-item"><span class="signal-label">local</span><span>India</span></div>
    <div class="signal-item"><span class="signal-label">ist</span><span data-clock>--:--:--</span></div>
    <div class="signal-item"><span class="signal-label">currently</span><span>bug bounty / AI security / cloud security</span></div>
    <a class="signal-item signal-link" href="/blogs/${latestPost.slug}/"><span class="signal-label">latest post</span><span>${esc(latestPost.shortTitle)} <span aria-hidden="true">↗</span></span></a>
  </div>
</section>`;
}

function workRows(list, limit) {
  const rows = list.slice(0, limit).map((project, index) => {
    const tags = [
      project.status
        ? `<span class="tag tag-status">${esc(project.status)}</span>`
        : "",
      ...project.tags.map((tag) => `<span class="tag">${esc(tag)}</span>`),
    ].join("");
    const arrow = project.href ? "↗" : "·";
    const inner = `
      <span class="work-num">${project.num}</span>
      <div class="work-main">
        <h3>${esc(project.name)}</h3>
        <p>${esc(project.description)}</p>
      </div>
      <div class="work-meta">${tags}</div>
      <span class="work-arrow" aria-hidden="true">${arrow}</span>`;
    return project.href
      ? `<a class="work-row reveal" style="--i:${index}" href="${project.href}" target="_blank" rel="noopener noreferrer">${inner}</a>`
      : `<div class="work-row work-row-static reveal" style="--i:${index}">${inner}</div>`;
  });

  return `<div class="work-list">${rows.join("")}</div>`;
}

function sectionHead({ index, label, title, dek }) {
  return `
<header class="section-head reveal">
  <div class="section-kicker"><span class="index">${index}</span><span>${label}</span></div>
  <h2 class="section-title">${title}</h2>
  ${dek ? `<p class="section-dek">${dek}</p>` : ""}
</header>`;
}

function featuredNote(post) {
  return `
<a class="featured-note reveal" href="/blogs/${post.slug}/">
  <div class="featured-top">
    <span class="note-cat">${esc(post.category)}</span>
    <span class="featured-flag">Latest</span>
  </div>
  <h3>${esc(post.title)}</h3>
  <p>${esc(post.excerpt)}</p>
  <div class="featured-foot">
    <span>${post.dateLabel}</span>
    <span class="note-arrow" aria-hidden="true">↗</span>
  </div>
</a>`;
}

function noteRow(post, index = 0) {
  return `
<a class="note-row reveal" style="--i:${index}" href="/blogs/${post.slug}/">
  <div class="note-top">
    <span class="note-cat">${esc(post.category)}</span>
    <time datetime="${post.date}">${post.dateLabel}</time>
  </div>
  <h3>${esc(post.title)}</h3>
  <p>${esc(post.excerpt)}</p>
  <span class="note-arrow" aria-hidden="true">↗</span>
</a>`;
}

function homePage(posts) {
  const latest = posts.slice(0, 3);
  const [first, ...rest] = latest;

  const work = `
<section class="section section-work" id="work">
  <div class="shell">
    ${sectionHead({
      index: "03",
      label: "Selected work",
      title: "Tools I use on <em>my own hunts.</em>",
      dek: "Recon tools and a playbook I built because I kept doing the same boring parts by hand.",
    })}
    ${workRows(PROJECTS, 4)}
    <a class="text-link" href="/projects/">See all projects <span aria-hidden="true">→</span></a>
  </div>
</section>`;

  const writing = `
<section class="section section-writing" id="writing">
  <div class="shell">
    ${sectionHead({
      index: "02",
      label: "Blog",
      title: "I write down <em>how the bug worked.</em>",
      dek: "What I tried, what failed, and what finally worked. Mostly so I remember, and in case it helps someone else.",
    })}
    <div class="writing-grid">
      ${featuredNote(first)}
      <div class="note-list">${rest.map((post, index) => noteRow(post, index)).join("")}</div>
    </div>
    <a class="text-link" href="/blogs/">All posts <span aria-hidden="true">→</span></a>
  </div>
</section>`;

  const about = `
<section class="section section-about" id="about">
  <div class="shell about-grid">
    <div class="about-copy">
      ${sectionHead({
        index: "01",
        label: "Whoami",
        title: "The <em>short version.</em>",
      })}
      <p>I started at ten with a phone, a copy of <strong>Kali NetHunter</strong>, and no real idea what I was doing. At thirteen, a laptop turned that curiosity into a habit: Linux, Python, networking, and a growing pile of tabs about how things break.</p>
      <p>Today I hunt bugs on <strong>HackerOne</strong>, <strong>Bugcrowd</strong> and <strong>Intigriti</strong>. I like the bugs that don't look like bugs at first: the missing authorization check, the parameter that trusts too much, the redirect that goes one hop too far. I report them, write down the process, and build tools that make the next hunt faster.</p>
      <div class="now-block">
        <p class="side-label">Right now</p>
        <ul class="now-list">
          <li><span>Hunting</span> web, mobile and API bugs on HackerOne, Bugcrowd and Intigriti</li>
          <li><span>Learning</span> AI security and cloud security</li>
          <li><span>Connecting</span> with researchers and learning from people who are better at this than me</li>
          <li><span>Writing</span> blog posts from real hunts</li>
        </ul>
      </div>
      <a class="text-link" href="/about/">More about me <span aria-hidden="true">→</span></a>
      <div class="toolbox">
        ${TOOLBOX.map(
          (group) => `<div class="toolbox-row"><span class="side-label">${group.label}</span><p>${group.value}</p></div>`,
        ).join("")}
      </div>
    </div>
    <ol class="timeline">
      <li class="timeline-item reveal" style="--i:0">
        <span class="timeline-age">AGE 10</span>
        <div class="timeline-body"><h3>First contact</h3><p>A phone, Kali NetHunter, and a lot of trial and error. I learned the vocabulary before I understood the grammar.</p></div>
      </li>
      <li class="timeline-item reveal" style="--i:1">
        <span class="timeline-age">AGE 13</span>
        <div class="timeline-body"><h3>The laptop</h3><p>My parents got me a laptop. I disappeared into Linux, Python, Bash, SQL and networking fundamentals.</p></div>
      </li>
      <li class="timeline-item reveal" style="--i:2">
        <span class="timeline-age">NOW</span>
        <div class="timeline-body"><h3>Bug bounty &amp; learning</h3><p>Reporting web, mobile, API and cloud issues across three platforms. Learning AI security and cloud security between hunts.</p></div>
      </li>
      <li class="timeline-item reveal" style="--i:3">
        <span class="timeline-age">NEXT</span>
        <div class="timeline-body"><h3>AI, cloud, automation</h3><p>Getting properly good at the places where the next wave of bugs will live.</p></div>
      </li>
    </ol>
  </div>
</section>`;

  return layout({
    title: SITE.title,
    description: SITE.description,
    canonical: `${SITE.url}/`,
    active: "",
    bodyClass: "page-home",
    content: `${hero(posts[0])}${about}${writing}${work}`,
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "Person",
        name: "Pavan",
        alternateName: "eh_pavan",
        url: SITE.url,
        jobTitle: "Security Researcher",
        description: SITE.description,
        knowsAbout: KNOWS_ABOUT,
        sameAs: SITE.socials.map((s) => s.href),
      },
      {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "Pavan (eh_pavan)",
        url: SITE.url,
        description: SITE.description,
      },
    ],
  });
}

function blogIndexPage(posts) {
  const featured = posts.find((post) => post.featured) || posts[0];
  const rest = posts.filter((post) => post.slug !== featured.slug);
  const categories = [...new Set(posts.map((post) => post.category))];
  const counts = Object.fromEntries(
    categories.map((category) => [
      category,
      posts.filter((post) => post.category === category).length,
    ]),
  );

  const chips = [
    `<button class="chip is-active" type="button" data-filter="all">All <span>${posts.length}</span></button>`,
    ...categories.map(
      (category) =>
        `<button class="chip" type="button" data-filter="${esc(category)}">${esc(category)} <span>${counts[category]}</span></button>`,
    ),
  ].join("");

  const listRows = posts
    .map(
      (post, index) => `
<a class="note-row note-row-filterable reveal" style="--i:${index}" href="/blogs/${post.slug}/" data-post${post.slug === featured.slug ? ' data-featured-row="true"' : ""} data-category="${esc(post.category)}" data-search="${esc((post.title + " " + post.excerpt + " " + post.category + " " + post.tags.join(" ")).toLowerCase())}">
  <div class="note-top">
    <span class="note-cat">${esc(post.category)}</span>
    <time datetime="${post.date}">${post.dateLabel}</time>
  </div>
  <h3>${esc(post.title)}</h3>
  <p>${esc(post.excerpt)}</p>
  <span class="note-arrow" aria-hidden="true">↗</span>
</a>`,
    )
    .join("");

  const content = `
<header class="page-header">
  <div class="shell">
    <p class="eyebrow"><span class="eyebrow-index">02</span> Blog</p>
    <h1 class="page-title">Bugs I found,<br><em>and how I found them.</em></h1>
    <p class="page-dek">Write-ups from bug bounty hunts, CTFs, and the odd accidental discovery. I try to include the dead ends too, because that's usually where the useful part is.</p>
    <div class="blog-toolbar">
      <div class="filter-chips" role="group" aria-label="Filter blog posts">${chips}</div>
      <label class="search-box">
        <span class="search-icon" aria-hidden="true">⌕</span>
        <input type="search" placeholder="Search blogs" data-blog-search aria-label="Search blogs">
      </label>
    </div>
  </div>
</header>
<div class="shell blog-layout">
  <div class="blog-main">
    <div data-featured-wrap>${featuredNote(featured)}</div>
    <div class="note-list note-list-all" data-blog-list>${listRows}</div>
    <p class="empty-state" data-empty hidden>No posts match that filter. Try a different word.</p>
  </div>
  <aside class="blog-sidebar">
    <div class="side-card">
      <p class="side-label">Index</p>
      <div class="side-links">
        ${categories
          .map(
            (category) =>
              `<a href="/blogs/?tag=${encodeURIComponent(category)}" data-side-filter="${esc(category)}">${esc(category)} <span>${counts[category]}</span></a>`,
          )
          .join("")}
      </div>
    </div>
    <div class="side-card side-note">
      <p class="side-label">How I write</p>
      <p>I write these from my actual notes, not the clean version. If a step was dumb, it's in here.</p>
    </div>
    <div class="side-card">
      <p class="side-label">Elsewhere</p>
      <div class="side-links">
        <a href="https://github.com/ehpavan" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>
        <a href="https://x.com/eh_pavan" target="_blank" rel="noopener noreferrer">X <span aria-hidden="true">↗</span></a>
        <a href="https://hackerone.com/eh_pavan" target="_blank" rel="noopener noreferrer">HackerOne <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </aside>
</div>`;

  return layout({
    title: "Blog",
    description:
      "Blog posts from Pavan (eh_pavan): bugs found in web apps, APIs, AI products and CTFs, including the dead ends.",
    canonical: `${SITE.url}/blogs/`,
    active: "blogs",
    bodyClass: "page-blog",
    content,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Blog",
      name: "Blog — Pavan (eh_pavan)",
      url: `${SITE.url}/blogs/`,
      description:
        "Blog posts from bug bounty hunts, CTFs and accidental discoveries.",
      author: { "@type": "Person", name: "Pavan", alternateName: "eh_pavan" },
    },
  });
}

function postPage(post, posts) {
  const index = posts.findIndex((item) => item.slug === post.slug);
  const newer = posts[index - 1];
  const older = posts[index + 1];

  const tocLinksHtml = post.toc
    .map(
      (item) =>
        `<a class="toc-link toc-h${item.level}" href="#${item.id}" data-toc-link="${item.id}">${esc(item.text)}</a>`,
    )
    .join("");

  const toc = post.toc.length
    ? `<nav class="toc-nav" aria-label="On this page">${tocLinksHtml}</nav>`
    : "";

  const mobileToc = post.toc.length
    ? `<details class="mobile-toc">
        <summary>On this page <span>${post.toc.length} sections</span></summary>
        <nav aria-label="On this page">${tocLinksHtml}</nav>
      </details>`
    : "";

  const pagination = `
<nav class="post-pagination reveal" aria-label="More posts">
  ${
    older
      ? `<a class="pagination-link pagination-prev" href="/blogs/${older.slug}/"><span class="pagination-label">Previous post</span><span class="pagination-title">${esc(older.title)}</span></a>`
      : `<span class="pagination-link pagination-empty"></span>`
  }
  ${
    newer
      ? `<a class="pagination-link pagination-next" href="/blogs/${newer.slug}/"><span class="pagination-label">Next post</span><span class="pagination-title">${esc(newer.title)}</span></a>`
      : `<span class="pagination-link pagination-empty"></span>`
  }
</nav>`;

  const content = `
<article class="post">
  <header class="post-header">
    <div class="shell post-header-inner">
      <a class="back-link" href="/blogs/"><span aria-hidden="true">←</span> All posts</a>
      <div class="post-meta">
        <span class="note-cat">${esc(post.category)}</span>
        <time datetime="${post.date}">${post.dateLabel}</time>
      </div>
      <h1 class="post-title">${esc(post.title)}</h1>
      <p class="post-dek">${esc(post.excerpt)}</p>
      <div class="post-byline">
        <span class="byline-avatar" aria-hidden="true">P</span>
        <span class="byline-name">Pavan <span class="muted">/ eh_pavan</span></span>
        <span class="byline-sep" aria-hidden="true"></span>
        <span class="muted">Security researcher</span>
      </div>
    </div>
  </header>
  <div class="shell post-layout">
    <aside class="post-toc">
      <p class="side-label">On this page</p>
      ${toc}
      <a class="toc-back" href="#top">Back to top <span aria-hidden="true">↑</span></a>
    </aside>
    ${mobileToc}
    <div class="post-content" data-post-content>
      ${post.html}
    </div>
  </div>
  <div class="shell post-footer">
    <div class="post-share">
      <span class="side-label">Share this post</span>
      <button class="share-btn" type="button" data-copy-link>Copy link</button>
      <a class="share-btn" href="https://x.com/eh_pavan" target="_blank" rel="noopener noreferrer">Find me on X <span aria-hidden="true">↗</span></a>
    </div>
    ${pagination}
    <div class="author-card reveal">
      <div class="author-mark" aria-hidden="true">P</div>
      <div>
        <p class="side-label">Written by</p>
        <h2>Pavan <span class="muted">/ eh_pavan</span></h2>
        <p>17, from India. Bug bounty across web, mobile and APIs, currently learning AI and cloud security. I write down what I find so the next hunt is faster.</p>
        <div class="author-links">
          <a href="https://github.com/ehpavan" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
          <a href="https://x.com/eh_pavan" target="_blank" rel="noopener noreferrer">X ↗</a>
          <a href="/about/">About ↗</a>
        </div>
      </div>
    </div>
  </div>
</article>`;

  return layout({
    title: post.title,
    description: post.excerpt,
    canonical: `${SITE.url}/blogs/${post.slug}/`,
    active: "blogs",
    bodyClass: "page-post",
    content,
    ogType: "article",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: post.title,
      description: post.excerpt,
      datePublished: post.isoDate,
      dateModified: post.isoDate,
      url: `${SITE.url}/blogs/${post.slug}/`,
      mainEntityOfPage: `${SITE.url}/blogs/${post.slug}/`,
      author: {
        "@type": "Person",
        name: "Pavan",
        alternateName: "eh_pavan",
        url: SITE.url,
      },
      publisher: {
        "@type": "Person",
        name: "Pavan",
        alternateName: "eh_pavan",
        url: SITE.url,
      },
      keywords: post.tags.join(", "),
      articleSection: post.category,
    },
  });
}

function projectsPage() {
  const featured = PROJECTS[0];
  const cards = PROJECTS.slice(1)
    .map(
      (project) => `
<article class="project-card reveal">
  <div class="project-top">
    <span class="project-num">${project.num}</span>
    <a class="project-link" href="${project.href}" target="_blank" rel="noopener noreferrer">Repository <span aria-hidden="true">↗</span></a>
  </div>
  <h2>${esc(project.name)}</h2>
  <p>${esc(project.description)}</p>
  <div class="project-foot">
    <div class="project-tags">${project.tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join("")}</div>
    <span class="project-note">${esc(project.foot)}</span>
  </div>
</article>`,
    )
    .join("");

  const sideProjects = SIDE_PROJECTS.map(
    (project) => `
<article class="side-project-card reveal">
  <div class="project-top">
    <span class="project-num">${project.num}</span>
    <span class="status-pill status-pill-sm"><span class="status-dot" aria-hidden="true"></span> ${esc(project.status)}</span>
  </div>
  <h2>${esc(project.name)}</h2>
  <p>${esc(project.description)}</p>
  <div class="project-foot">
    <div class="project-tags">${project.tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join("")}</div>
    <span class="project-note">${esc(project.foot)}</span>
  </div>
</article>`,
  ).join("");

  const content = `
<header class="page-header">
  <div class="shell">
    <p class="eyebrow"><span class="eyebrow-index">03</span> Work</p>
    <h1 class="page-title">Tools from<br><em>my own workflow.</em></h1>
    <p class="page-dek">Recon tools and a playbook I built for my own hunts. The main ones are open source; the rest are ideas I'm still poking at.</p>
  </div>
</header>
<div class="shell projects-body">
  <article class="project-card project-featured reveal">
    <div class="project-top">
      <span class="project-num">${featured.num}</span>
      <span class="status-pill status-pill-sm"><span class="status-dot" aria-hidden="true"></span> ${esc(featured.status)}</span>
    </div>
    <h2>${esc(featured.name)}</h2>
    <p class="project-lede">${esc(featured.description)}</p>
    <ul class="project-points">${featured.points.map((point) => `<li>${esc(point)}</li>`).join("")}</ul>
    <div class="project-foot">
      <div class="project-tags">${featured.tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join("")}</div>
      <div class="project-foot-right">
        <span class="project-note">${esc(featured.foot)}</span>
        <a class="project-link" href="${featured.href}" target="_blank" rel="noopener noreferrer">Repository <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </article>
  <div class="project-grid">${cards}</div>
  <section class="side-projects reveal">
    <div class="section-kicker"><span class="index">03.2</span><span>Side projects &amp; ideas</span></div>
    <h2 class="section-title">On the <em>shelf.</em></h2>
    <p class="side-projects-dek">Things I'm curious about but not actively building right now.</p>
    ${sideProjects}
  </section>
  <section class="toolbox-section reveal">
    <div class="section-kicker"><span class="index">03.3</span><span>Toolbox</span></div>
    <h2 class="section-title">Stuff I <em>use.</em></h2>
    <div class="toolbox">
      ${TOOLBOX.map(
        (group) => `<div class="toolbox-row"><span class="side-label">${group.label}</span><p>${group.value}</p></div>`,
      ).join("")}
    </div>
  </section>
  <a class="big-link reveal" href="https://github.com/ehpavan" target="_blank" rel="noopener noreferrer">More on GitHub <span aria-hidden="true">↗</span></a>
</div>`;

  return layout({
    title: "Work",
    description:
      "Open-source recon tools, a bug bounty playbook and security experiments by Pavan (eh_pavan). SubTrail, SubFury, Google Dorks and more.",
    canonical: `${SITE.url}/projects/`,
    active: "projects",
    bodyClass: "page-projects",
    content,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Work — Pavan (eh_pavan)",
      url: `${SITE.url}/projects/`,
      about: [...PROJECTS, ...SIDE_PROJECTS].map((project) => project.name),
    },
  });
}

function aboutPage() {
  const content = `
<header class="page-header">
  <div class="shell">
    <p class="eyebrow"><span class="eyebrow-index">01</span> About</p>
    <h1 class="page-title">The longer <em>version.</em></h1>
    <p class="page-dek">I'm Pavan — eh_pavan online. 17, from India. I spend most of my time on web, mobile and API bug bounty, and I'm learning AI and cloud security.</p>
  </div>
</header>
<div class="shell prose-layout">
  <aside class="about-aside reveal">
    <div class="profile-card">
      <div class="profile-mark" aria-hidden="true">P</div>
      <p class="side-label">Profile</p>
      <h2>Pavan <span class="muted">/ eh_pavan</span></h2>
      <p class="profile-role">Security researcher &amp; bug bounty hunter</p>
      <dl class="fact-list">
        <div><dt>Based in</dt><dd>India</dd></div>
        <div><dt>Age</dt><dd>17</dd></div>
        <div><dt>Started</dt><dd>Age 10</dd></div>
        <div><dt>Focus</dt><dd>Web · Mobile · API · AI · Cloud</dd></div>
        <div><dt>Currently</dt><dd>Bug bounty + learning</dd></div>
      </dl>
      <div class="profile-links">
        <a href="https://github.com/ehpavan" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
        <a href="https://x.com/eh_pavan" target="_blank" rel="noopener noreferrer">X ↗</a>
        <a href="https://hackerone.com/eh_pavan" target="_blank" rel="noopener noreferrer">HackerOne ↗</a>
      </div>
    </div>
  </aside>
  <div class="prose">
    <h2 id="short-version" class="reveal">The short version</h2>
    <p>I look for the things that shouldn't work. A parameter that trusts its input, an endpoint that forgets to check who is asking, a redirect that goes one hop too far. Then I write it up clearly enough that someone can fix it without guessing.</p>
    <p>I started at ten, got a laptop at thirteen, and have been learning in public ever since. Today I hunt on HackerOne, Bugcrowd and Intigriti, build recon tooling, and spend the rest of my time learning AI security and cloud security.</p>
    <blockquote class="reveal">I like the bugs that don't look like bugs at first. The ones where you have to sit with the request for a minute.</blockquote>

    <h2 id="how-it-started" class="reveal">How it started</h2>
    <p>My first exposure to security was a phone, a copy of <strong>Kali NetHunter</strong>, and a lot of videos about ethical hacking. I was ten. I didn't understand most of it, but I understood enough to keep going.</p>
    <p>At thirteen, my parents got me a laptop. That changed the pace. I spent hours in Linux, learning Python and Bash, breaking my own lab setups, and reading everything I could find about networking and web applications. The more I learned, the more I realized that most security problems are not exotic. They are small assumptions, stacked on top of each other.</p>

    <h2 id="how-i-work" class="reveal">How I work</h2>
    <p>My process is deliberately boring: map the surface, form a hypothesis, test it carefully, and keep the evidence. I care about reproducibility. A finding is only useful if someone else can follow the same steps and see the same result.</p>
    <p>I spend most of my time in web, mobile and API security. I build automation for the repetitive parts: subdomain discovery, live-host filtering, endpoint collection. That leaves more attention for the parts that actually need a human. I also maintain a bug bounty playbook for the classes and bypasses I keep coming back to.</p>

    <h2 id="now" class="reveal">What I'm focused on right now</h2>
    <p>Most of my time goes into bug bounty. I like the part where a small assumption turns into a real impact, and I like explaining it clearly even more.</p>
    <ul class="focus-list reveal">
      <li><strong>Bug bounty.</strong> Web, mobile and API surfaces across HackerOne, Bugcrowd and Intigriti.</li>
      <li><strong>AI security.</strong> Prompt injection, model behavior, and the new trust boundaries around AI products.</li>
      <li><strong>Cloud security.</strong> IAM, storage, and the configuration mistakes that turn into exposure.</li>
      <li><strong>Writing.</strong> Blog posts from real hunts, with the dead ends left in.</li>
    </ul>
    <p>I want to connect with researchers who are better than me and learn from how they work. That's the fastest way to get better.</p>
    <p>I have one parked product idea, <strong>ZeroClyne</strong>, around continuous attack-surface management. It's on the shelf for now; bug bounty and learning come first.</p>

    <h2 id="next" class="reveal">What's next</h2>
    <p>I want to get properly good at <strong>AI security</strong>, <strong>cloud security</strong> and automation. That's where a lot of the new attack surface is, and I'd rather learn it now than later. I also want to keep getting better at explaining failures clearly enough that they actually get fixed.</p>

    <h2 id="toolbox" class="reveal">Stuff I use</h2>
    <div class="toolbox">
      ${TOOLBOX.map(
        (group) => `<div class="toolbox-row"><span class="side-label">${group.label}</span><p>${group.value}</p></div>`,
      ).join("")}
    </div>

    <h2 id="elsewhere" class="reveal">Elsewhere</h2>
    <p>You can find my work and reports on the platforms below. If you want to talk about a target, a collaboration, or something you're learning, X is the fastest way to reach me.</p>
    <div class="profile-grid reveal">
      ${SITE.socials
        .map(
          (social) => `
<a class="profile-tile" href="${social.href}" target="_blank" rel="noopener noreferrer">
  <span class="profile-tile-label">${esc(social.label)}</span>
  <span class="profile-tile-handle">${esc(social.handle)}</span>
  <span class="profile-tile-arrow" aria-hidden="true">↗</span>
</a>`,
        )
        .join("")}
    </div>
  </div>
</div>`;

  return layout({
    title: "About",
    description:
      "Pavan (eh_pavan) is a 17-year-old security researcher from India working across web, mobile and API security, currently learning AI and cloud security.",
    canonical: `${SITE.url}/about/`,
    active: "about",
    bodyClass: "page-about",
    content,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Person",
      name: "Pavan",
      alternateName: "eh_pavan",
      url: `${SITE.url}/about/`,
      description:
        "17-year-old security researcher from India working across web, mobile, API, AI and cloud security.",
      jobTitle: "Security Researcher",
      knowsAbout: KNOWS_ABOUT,
      sameAs: SITE.socials.map((social) => social.href),
    },
  });
}

function notFoundPage() {
  return `<!doctype html>
<html lang="en" data-theme="ink" data-motion="on">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>404 — Pavan (eh_pavan)</title>
  <meta name="description" content="404. This route doesn't resolve.">
  <meta name="robots" content="noindex">
  <meta name="theme-color" content="#0A0A0B">
  <link rel="icon" href="/assets/img/favicon.ico" sizes="any">
  <link rel="icon" type="image/png" sizes="32x32" href="/assets/img/favicon-32.png">
  <link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..600&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@300..700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/assets/css/site.css">
  <script>
    (function () {
      document.documentElement.classList.add("js");
      try {
        var t = localStorage.getItem("eh-theme");
        if (t === "paper" || t === "ink") document.documentElement.dataset.theme = t;
        var m = localStorage.getItem("eh-motion");
        if (m === "off") document.documentElement.dataset.motion = "off";
      } catch (e) {}
    })();
  </script>
</head>
<body class="page-error">
  <a class="skip-link" href="#main">Skip to content</a>
  <div class="grain" aria-hidden="true"></div>
  <div class="error-shell">
    <header class="error-top">
      <a class="brand" href="/" aria-label="Pavan — home">
        <span class="brand-bracket" aria-hidden="true">[</span><span class="brand-name">eh<span class="brand-underscore">_</span>pavan</span><span class="brand-bracket" aria-hidden="true">]</span>
      </a>
      <a class="error-back" href="/"><span aria-hidden="true">←</span> Back home</a>
    </header>
    <main id="main" class="error-main">
      <section class="error-copy">
        <p class="eyebrow"><span class="eyebrow-index">404</span> Route not found</p>
        <div class="error-code-wrap"><span class="error-code" data-text="404">404</span></div>
        <h1 class="error-title">This route <em>doesn't resolve.</em></h1>
        <p class="error-dek">The URL you followed isn't here. It may have moved when I rebuilt the site.</p>
        <div class="error-actions">
          <a class="btn btn-primary" href="/">Return home <span class="arrow" aria-hidden="true">↗</span></a>
          <a class="btn btn-ghost" href="/blogs/">Read the blog <span class="arrow" aria-hidden="true">→</span></a>
        </div>
      </section>
      <aside class="error-side">
        <div class="terminal error-terminal">
          <div class="terminal-bar">
            <span class="terminal-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <span class="terminal-title">eh_pavan@localhost</span>
            <span class="terminal-mode">zsh</span>
          </div>
          <div class="terminal-body">
            <div class="term-line"><span class="prompt">$</span> <span class="cmd">curl -I https://ehpavan.github.io/this-page</span></div>
            <div class="term-out">HTTP/2 404</div>
            <div class="term-line"><span class="prompt">$</span> <span class="cmd">find / -name "the-page-you-wanted"</span></div>
            <div class="term-out">find: no such file or directory</div>
            <div class="term-line"><span class="prompt">$</span> <span class="cmd">cd /home</span><span class="caret" aria-hidden="true"></span></div>
          </div>
          <div class="terminal-foot"><span>STATUS</span><span class="term-status"><i></i> not found</span></div>
        </div>
        <p class="error-hint">The site is still here. Just not this route.</p>
      </aside>
    </main>
    <footer class="error-foot">
      <span>© 2026 Pavan</span>
      <span>404 / no route</span>
    </footer>
  </div>
  <script>
  (function () {
    var map = ${JSON.stringify(LEGACY_POSTS)};
    var file = new URLSearchParams(location.search).get("file") || "";
    if (map[file]) return location.replace(map[file]);
    var match = decodeURIComponent(location.pathname).match(/\\/blogs\\/([^/]+\\.md)$/);
    if (match && map[match[1]]) return location.replace(map[match[1]]);
    if (location.pathname.replace(/\\/$/, "") === "/blogs/blog.html") {
      return location.replace("/blogs/");
    }
  })();
  </script>
</body>
</html>`;
}

function legacyRedirectPage() {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <title>Redirecting — Pavan (eh_pavan)</title>
  <script>
    (function () {
      var map = ${JSON.stringify(LEGACY_POSTS)};
      var file = new URLSearchParams(location.search).get("file") || "";
      location.replace(map[file] || "/blogs/");
    })();
  </script>
</head>
<body>
  <p>Redirecting to <a href="/blogs/">the blog</a>…</p>
</body>
</html>`;
}

/* ------------------------------------------------------------------ */
/*  Feeds + data                                                       */
/* ------------------------------------------------------------------ */

function sitemap(posts) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    { loc: "/", lastmod: today },
    { loc: "/blogs/", lastmod: posts[0]?.date || today },
    { loc: "/projects/", lastmod: today },
    { loc: "/about/", lastmod: today },
    ...posts.map((post) => ({ loc: `/blogs/${post.slug}/`, lastmod: post.date })),
  ];

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (item) => `  <url>
    <loc>${SITE.url}${item.loc}</loc>
    <lastmod>${item.lastmod}</lastmod>
  </url>`,
  )
  .join("\n")}
</urlset>
`;
}

function rss(posts) {
  const items = posts
    .map(
      (post) => `    <item>
      <title>${esc(post.title)}</title>
      <link>${SITE.url}/blogs/${post.slug}/</link>
      <guid>${SITE.url}/blogs/${post.slug}/</guid>
      <pubDate>${new Date(post.isoDate).toUTCString()}</pubDate>
      <category>${esc(post.category)}</category>
      <description>${esc(post.excerpt)}</description>
    </item>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Pavan — Blog</title>
    <link>${SITE.url}/blogs/</link>
    <description>Blog posts from bug bounty hunts, CTFs and accidental discoveries.</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${SITE.url}/rss.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`;
}

function searchIndex(posts) {
  return posts.map((post) => ({
    title: post.title,
    url: `/blogs/${post.slug}/`,
    category: post.category,
    date: post.dateLabel,
    excerpt: post.excerpt,
    tags: post.tags,
    text: post.searchText,
    type: "post",
  }));
}

/* ------------------------------------------------------------------ */
/*  Build                                                              */
/* ------------------------------------------------------------------ */

function readPosts() {
  const dir = path.join("content", "posts");
  const files = fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".md"))
    .sort();

  return files
    .map((file) => {
      const raw = fs.readFileSync(path.join(dir, file), "utf8");
      const { data, body } = parseFrontMatter(raw);

      if (!data.title || !data.slug || !data.date) {
        throw new Error(
          `${file}: front matter needs at least title, slug and date.`,
        );
      }
      if (!/^[a-z0-9-]+$/.test(data.slug)) {
        throw new Error(`${file}: slug must be lowercase letters, numbers and hyphens.`);
      }

      const { html, toc } = renderMarkdown(body);
      const category = data.category || "Blog";
      const tags = Array.isArray(data.tags) ? data.tags : [];

      return {
        file,
        title: data.title,
        shortTitle: data.shortTitle || data.title,
        slug: data.slug,
        date: data.date,
        dateLabel: formatDate(data.date),
        isoDate: isoDate(data.date),
        category,
        tags,
        excerpt: data.excerpt || stripTags(html).slice(0, 180).trim() + "…",
        featured: Boolean(data.featured),
        html,
        toc,
        searchText: stripTags(html).slice(0, 4000),
      };
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));
}

function write(file, content) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, "utf8");
}

function build() {
  const posts = readPosts();
  if (!posts.length) throw new Error("No posts found in content/posts.");

  // Clean only generated output. Source and assets stay untouched.
  for (const dir of ["blogs", "projects", "about"]) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
  for (const file of ["index.html", "404.html", "sitemap.xml", "rss.xml"]) {
    fs.rmSync(file, { force: true });
  }

  write("index.html", homePage(posts));
  write("blogs/index.html", blogIndexPage(posts));
  for (const post of posts) {
    write(`blogs/${post.slug}/index.html`, postPage(post, posts));
  }
  write("blogs/blog.html", legacyRedirectPage());

  // Keep the original blog images available at their old /blogs/images/ URLs.
  const legacyImages = path.join("assets", "legacy-blog-images");
  if (fs.existsSync(legacyImages)) {
    fs.cpSync(legacyImages, path.join("blogs", "images"), { recursive: true });
    console.log(
      `  Preserved legacy blog images: ${fs.readdirSync(legacyImages).length} files`,
    );
  }

  write("projects/index.html", projectsPage());
  write("about/index.html", aboutPage());
  write("404.html", notFoundPage());
  write("sitemap.xml", sitemap(posts));
  write("rss.xml", rss(posts));
  write("assets/data/search.json", JSON.stringify(searchIndex(posts), null, 2));
  write(
    "robots.txt",
    `User-agent: *
Allow: /
Disallow: /content/
Disallow: /src/
Disallow: /build.mjs
Disallow: /new-post.mjs
Disallow: /README.md
Disallow: /MIGRATION.md
Disallow: /package.json
Disallow: /package-lock.json

Sitemap: ${SITE.url}/sitemap.xml
`,
  );

  // Sanity check: every local image referenced by a post exists.
  const missing = [];
  for (const post of posts) {
    for (const match of post.html.matchAll(/<img[^>]+src="([^"]+)"/g)) {
      const src = match[1];
      if (!src.startsWith("/")) continue;
      const disk = src.replace(/^\//, "");
      if (!fs.existsSync(disk)) missing.push(`${post.slug}: ${src}`);
    }
  }

  console.log(`\n  Built ${posts.length} blog posts`);
  console.log(`  Home, writing index, ${posts.length} posts, work, about, 404`);
  console.log(`  Sitemap, RSS and search index written`);
  if (missing.length) {
    console.log(`\n  Missing images:`);
    for (const item of missing) console.log(`   - ${item}`);
  } else {
    console.log(`  All referenced post images found`);
  }
  console.log("");
}

build();
