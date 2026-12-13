/* ==========================================================================
   eh_pavan — site interactions
   No dependencies. Everything degrades to readable HTML.
   ========================================================================== */

(() => {
  "use strict";

  const root = document.documentElement;
  let reduceMotion = root.dataset.motion === "off";
  const canHover = window.matchMedia("(hover: hover)").matches;

  /* ------------------------------------------------------------------------
     Theme
     ------------------------------------------------------------------------ */

  const themeButton = document.querySelector("[data-theme-toggle]");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    if (themeMeta) {
      themeMeta.setAttribute("content", theme === "paper" ? "#F4EFE6" : "#0A0A0B");
    }
    if (themeButton) {
      const next = theme === "paper" ? "dark" : "light";
      themeButton.setAttribute("aria-label", `Switch to ${next} mode`);
      themeButton.setAttribute("title", `Switch to ${next} mode`);
    }
  };

  const storedTheme = (() => {
    try {
      return localStorage.getItem("eh-theme");
    } catch {
      return null;
    }
  })();

  applyTheme(storedTheme === "paper" ? "paper" : "ink");

  themeButton?.addEventListener("click", () => {
    const next = root.dataset.theme === "paper" ? "ink" : "paper";
    applyTheme(next);
    try {
      localStorage.setItem("eh-theme", next);
    } catch {
      /* storage is optional */
    }
  });

  /* ------------------------------------------------------------------------
     Mobile navigation
     ------------------------------------------------------------------------ */

  const menuButton = document.querySelector("[data-menu-toggle]");
  const mobileNav = document.querySelector("[data-mobile-nav]");

  const closeMenu = () => {
    if (!mobileNav || !menuButton) return;
    mobileNav.hidden = true;
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open menu");
  };

  menuButton?.addEventListener("click", () => {
    if (!mobileNav) return;
    const isOpen = !mobileNav.hidden;
    if (isOpen) {
      closeMenu();
    } else {
      mobileNav.hidden = false;
      menuButton.setAttribute("aria-expanded", "true");
      menuButton.setAttribute("aria-label", "Close menu");
    }
  });

  mobileNav?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 960) closeMenu();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  /* ------------------------------------------------------------------------
     Reveal on scroll
     ------------------------------------------------------------------------ */

  const revealItems = [...document.querySelectorAll(".reveal")];

  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.01, rootMargin: "0px 0px -20px 0px" },
    );
    revealItems.forEach((item) => observer.observe(item));
  }

  const sections = [...document.querySelectorAll(".section")];

  if (sections.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      sections.forEach((section) => section.classList.add("is-visible"));
    } else {
      const sectionObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            sectionObserver.unobserve(entry.target);
          });
        },
        { threshold: 0.01, rootMargin: "0px 0px -10% 0px" },
      );
      sections.forEach((section) => sectionObserver.observe(section));
    }
  }

  /* ------------------------------------------------------------------------
     Motion toggle (defaults to on, stored locally)
     ------------------------------------------------------------------------ */

  const motionToggle = document.querySelector("[data-motion-toggle]");

  const setMotion = (on) => {
    root.dataset.motion = on ? "on" : "off";
    reduceMotion = !on;

    if (motionToggle) {
      motionToggle.setAttribute("aria-pressed", String(on));
      motionToggle.setAttribute(
        "aria-label",
        on ? "Turn animations off" : "Turn animations on",
      );
      motionToggle.setAttribute("title", on ? "Animations on" : "Animations off");
    }
  };

  setMotion(root.dataset.motion !== "off");

  motionToggle?.addEventListener("click", () => {
    const next = root.dataset.motion === "off";
    setMotion(next);

    try {
      localStorage.setItem("eh-motion", next ? "on" : "off");
    } catch {
      /* storage is optional */
    }

    if (next) {
      revealItems.forEach((item) => {
        if (!item.hidden && item.getBoundingClientRect().top < window.innerHeight) {
          item.classList.add("is-visible");
        }
      });
    }
  });

  /* ------------------------------------------------------------------------
     Sticky header state + subtle hero parallax
     ------------------------------------------------------------------------ */

  const siteHeader = document.querySelector(".site-header");
  const heroCopy = document.querySelector(".hero-copy");
  const heroTerminal = document.querySelector(".hero .terminal");

  let headerTicking = false;
  let parallaxTicking = false;

  const updateHeader = () => {
    siteHeader?.classList.toggle("is-scrolled", window.scrollY > 20);
    headerTicking = false;
  };

  const updateParallax = () => {
    if (heroCopy && heroTerminal) {
      if (!reduceMotion && window.innerWidth > 960) {
        const y = Math.min(window.scrollY, 700);
        heroCopy.style.translate = `0 ${y * 0.035}px`;
        heroTerminal.style.translate = `0 ${y * -0.05}px`;
      } else {
        heroCopy.style.translate = "";
        heroTerminal.style.translate = "";
      }
    }

    // Fallback for anchor jumps / fast scrolls that skip an observer frame.
    revealItems.forEach((item) => {
      if (item.hidden || item.classList.contains("is-visible")) return;
      if (item.getBoundingClientRect().top < window.innerHeight) {
        item.classList.add("is-visible");
      }
    });

    parallaxTicking = false;
  };

  const requestHeader = () => {
    if (headerTicking) return;
    headerTicking = true;
    window.requestAnimationFrame(updateHeader);
  };

  const requestParallax = () => {
    if (parallaxTicking) return;
    parallaxTicking = true;
    window.requestAnimationFrame(updateParallax);
  };

  window.addEventListener("scroll", requestHeader, { passive: true });
  window.addEventListener("scroll", requestParallax, { passive: true });
  window.addEventListener("resize", requestParallax);
  updateHeader();
  updateParallax();

  /* ------------------------------------------------------------------------
     Live clock (IST)
     ------------------------------------------------------------------------ */

  const clock = document.querySelector("[data-clock]");
  const timeFormatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const tick = () => {
    if (clock) clock.textContent = `${timeFormatter.format(new Date())} IST`;
  };

  tick();
  if (clock && !reduceMotion) window.setInterval(tick, 1000);

  /* ------------------------------------------------------------------------
     Terminal typewriter
     ------------------------------------------------------------------------ */

  const typeTarget = document.querySelector("[data-typewriter]");
  const typeText = typeTarget?.getAttribute("data-text") || "";

  if (typeTarget) {
    if (reduceMotion) {
      typeTarget.textContent = typeText;
    } else {
      let index = 0;
      const type = () => {
        typeTarget.textContent = typeText.slice(0, index);
        index += 1;
        if (index <= typeText.length) {
          window.setTimeout(type, 38);
        }
      };
      window.setTimeout(type, 1450);
    }
  }

  /* ------------------------------------------------------------------------
     Work-row spotlight
     ------------------------------------------------------------------------ */

  if (canHover && !reduceMotion) {
    document.querySelectorAll(".work-row").forEach((row) => {
      row.addEventListener("pointermove", (event) => {
        const rect = row.getBoundingClientRect();
        row.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        row.style.setProperty("--my", `${event.clientY - rect.top}px`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Writing filters + search
     ------------------------------------------------------------------------ */

  const blogList = document.querySelector("[data-blog-list]");
  const filterButtons = [...document.querySelectorAll("[data-filter]")];
  const sideFilters = [...document.querySelectorAll("[data-side-filter]")];
  const searchInput = document.querySelector("[data-blog-search]");
  const featuredWrap = document.querySelector("[data-featured-wrap]");
  const emptyState = document.querySelector("[data-empty]");

  if (blogList) {
    const rows = [...blogList.querySelectorAll("[data-post]")];
    let activeFilter = "all";
    let query = "";

    const applyFilters = (animate = false) => {
      let visible = 0;
      const normalizedQuery = query.trim().toLowerCase();
      const filtering = activeFilter !== "all" || normalizedQuery.length > 0;

      rows.forEach((row) => {
        const category = (row.dataset.category || "").toLowerCase();
        const haystack = row.dataset.search || "";
        const categoryMatch =
          activeFilter === "all" || category === activeFilter.toLowerCase();
        const queryMatch = !normalizedQuery || haystack.includes(normalizedQuery);
        const isFeaturedRow = row.dataset.featuredRow === "true";
        const show = categoryMatch && queryMatch && (filtering || !isFeaturedRow);
        row.hidden = !show;
        if (show) visible += 1;
      });

      if (animate && filtering && !reduceMotion) {
        let order = 0;
        rows.forEach((row) => {
          if (row.hidden) return;
          if (typeof row.animate === "function") {
            row.animate(
              [
                { opacity: 0, transform: "translateY(8px)" },
                { opacity: 1, transform: "none" },
              ],
              {
                duration: 260,
                delay: order * 35,
                easing: "cubic-bezier(.2,.8,.2,1)",
                fill: "both",
              },
            );
          }
          order += 1;
        });
      }

      if (featuredWrap) featuredWrap.hidden = filtering;
      if (emptyState) emptyState.hidden = visible !== 0;

      filterButtons.forEach((button) => {
        const isActive =
          button.dataset.filter.toLowerCase() === activeFilter.toLowerCase();
        button.classList.toggle("is-active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
      });

      const url = new URL(window.location.href);
      if (activeFilter === "all") url.searchParams.delete("tag");
      else url.searchParams.set("tag", activeFilter);
      window.history.replaceState({}, "", url);
    };

    const setFilter = (value) => {
      activeFilter = value;
      applyFilters(true);
    };

    filterButtons.forEach((button) => {
      button.addEventListener("click", () => setFilter(button.dataset.filter));
    });

    sideFilters.forEach((link) => {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        setFilter(link.dataset.sideFilter);
        blogList.scrollIntoView({
          behavior: reduceMotion ? "auto" : "smooth",
          block: "start",
        });
      });
    });

    searchInput?.addEventListener("input", () => {
      query = searchInput.value;
      applyFilters(false);
    });

    const requested = new URLSearchParams(window.location.search).get("tag");
    if (requested) {
      const match = filterButtons.find(
        (button) => button.dataset.filter.toLowerCase() === requested.toLowerCase(),
      );
      if (match) activeFilter = match.dataset.filter;
    }

    applyFilters(Boolean(requested));
  }

  /* ------------------------------------------------------------------------
     Global scroll progress + active TOC
     ------------------------------------------------------------------------ */

  const scrollProgress = document.querySelector("[data-scroll-progress]");
  let progressTicking = false;

  const updateScrollProgress = () => {
    if (scrollProgress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max <= 0 ? 0 : Math.min(1, Math.max(0, window.scrollY / max));
      scrollProgress.style.transform = `scaleX(${progress})`;
    }
    progressTicking = false;
  };

  const requestScrollProgress = () => {
    if (progressTicking) return;
    progressTicking = true;
    window.requestAnimationFrame(updateScrollProgress);
  };

  window.addEventListener("scroll", requestScrollProgress, { passive: true });
  window.addEventListener("resize", requestScrollProgress);
  updateScrollProgress();

  const tocLinks = [...document.querySelectorAll("[data-toc-link]")];
  const headings = [...document.querySelectorAll(".post-content h2[id], .post-content h3[id]")];

  if (tocLinks.length && headings.length && "IntersectionObserver" in window) {
    const byId = new Map();
    tocLinks.forEach((link) => {
      const id = link.dataset.tocLink;
      if (!byId.has(id)) byId.set(id, []);
      byId.get(id).push(link);
    });

    const activeObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (!visible) return;
        tocLinks.forEach((link) => link.classList.remove("is-active"));
        byId.get(visible.target.id)?.forEach((link) => link.classList.add("is-active"));
      },
      { rootMargin: "-110px 0px -68% 0px", threshold: [0, 1] },
    );
    headings.forEach((heading) => activeObserver.observe(heading));
  }

  /* ------------------------------------------------------------------------
     Mobile table of contents: close after choosing a section
     ------------------------------------------------------------------------ */

  document.querySelectorAll(".mobile-toc a").forEach((link) => {
    link.addEventListener("click", () => {
      const details = link.closest("details");
      if (details) details.open = false;
    });
  });

  /* ------------------------------------------------------------------------
     Copy code blocks
     ------------------------------------------------------------------------ */

  document.querySelectorAll(".post-content pre").forEach((pre) => {
    const code = pre.querySelector("code");
    if (!code) return;

    const language =
      [...code.classList]
        .find((name) => name.startsWith("language-"))
        ?.replace("language-", "") || "code";
    pre.dataset.lang = language;

    const button = document.createElement("button");
    button.type = "button";
    button.className = "copy-code";
    button.textContent = "Copy";
    button.setAttribute("aria-label", "Copy code to clipboard");
    pre.appendChild(button);

    button.addEventListener("click", async () => {
      const text = code.innerText;
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const area = document.createElement("textarea");
        area.value = text;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        area.remove();
      }
      button.textContent = "Copied";
      window.setTimeout(() => {
        button.textContent = "Copy";
      }, 1600);
    });
  });

  /* ------------------------------------------------------------------------
     Copy current link
     ------------------------------------------------------------------------ */

  document.querySelectorAll("[data-copy-link]").forEach((button) => {
    button.addEventListener("click", async () => {
      const url = window.location.href.split("#")[0];
      try {
        await navigator.clipboard.writeText(url);
        button.textContent = "Copied";
      } catch {
        button.textContent = "Copy failed";
      }
      window.setTimeout(() => {
        button.textContent = "Copy link";
      }, 1600);
    });
  });

  /* ------------------------------------------------------------------------
     Command palette
     ------------------------------------------------------------------------ */

  const command = document.querySelector("[data-command]");
  const commandOpeners = [...document.querySelectorAll("[data-command-open]")];
  const commandClose = document.querySelector("[data-command-close]");
  const commandInput = document.querySelector("[data-command-input]");
  const commandResults = document.querySelector("[data-command-results]");

  const escapeHtml = (value) =>
    String(value ?? "").replace(
      /[&<>"']/g,
      (character) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[character],
    );

  const staticCommands = [
    { title: "Work", url: "/projects/", category: "Page", text: "projects tools subtrail subfury playbook" },
    { title: "Blog", url: "/blogs/", category: "Page", text: "writing blog posts articles" },
    { title: "About", url: "/about/", category: "Page", text: "pavan biography background" },
    { title: "GitHub", url: "https://github.com/ehpavan", category: "Elsewhere", text: "code repositories" },
    { title: "X / Twitter", url: "https://x.com/eh_pavan", category: "Elsewhere", text: "twitter dm contact" },
    { title: "HackerOne", url: "https://hackerone.com/eh_pavan", category: "Elsewhere", text: "bug bounty reports" },
    { title: "Bugcrowd", url: "https://bugcrowd.com/eh_pavan", category: "Elsewhere", text: "bug bounty reports" },
    { title: "Intigriti", url: "https://app.intigriti.com/profile/ehpavan", category: "Elsewhere", text: "bug bounty reports" },
  ];

  let commandItems = [...staticCommands];
  let commandLoaded = false;
  let activeIndex = -1;

  const renderCommand = (query = "") => {
    if (!commandResults) return;
    const normalized = query.trim().toLowerCase();
    const matches = commandItems
      .filter((item) => {
        if (!normalized) return true;
        return `${item.title} ${item.category} ${item.text || ""}`
          .toLowerCase()
          .includes(normalized);
      })
      .slice(0, 9);

    activeIndex = matches.length ? 0 : -1;
    commandResults.innerHTML = matches.length
      ? matches
          .map(
            (item, index) => `
        <a class="command-result${index === 0 ? " is-active" : ""}" href="${escapeHtml(item.url)}" role="option" aria-selected="${index === 0}">
          <span>${escapeHtml(item.title)}</span>
          <small>${escapeHtml(item.category)}</small>
        </a>`,
          )
          .join("")
      : `<p class="command-empty">No results. Try “writing”, “work”, or “about”.</p>`;
  };

  const loadCommandIndex = async () => {
    if (commandLoaded) return;
    commandLoaded = true;
    try {
      const response = await fetch("/assets/data/search.json", { cache: "force-cache" });
      if (!response.ok) return;
      const posts = await response.json();
      commandItems = [
        ...posts.map((post) => ({
          title: post.title,
          url: post.url,
          category: post.category,
          text: `${post.excerpt} ${post.tags?.join(" ") || ""} ${post.text || ""}`,
        })),
        ...staticCommands,
      ];
    } catch {
      /* static commands are enough */
    }
  };

  const openCommand = async () => {
    if (!command) return;
    if (typeof command.showModal === "function") command.showModal();
    else command.setAttribute("open", "");
    await loadCommandIndex();
    renderCommand("");
    window.setTimeout(() => commandInput?.focus(), 30);
  };

  const closeCommand = () => {
    if (!command) return;
    if (typeof command.close === "function") command.close();
    else command.removeAttribute("open");
  };

  commandOpeners.forEach((button) => {
    button.addEventListener("click", openCommand);
  });

  commandClose?.addEventListener("click", closeCommand);

  command?.addEventListener("click", (event) => {
    if (event.target === command) closeCommand();
  });

  commandInput?.addEventListener("input", () => {
    renderCommand(commandInput.value);
  });

  commandResults?.addEventListener("click", (event) => {
    const result = event.target.closest(".command-result");
    if (result) closeCommand();
  });

  commandResults?.addEventListener("mousemove", (event) => {
    const result = event.target.closest(".command-result");
    if (!result) return;
    const all = [...commandResults.querySelectorAll(".command-result")];
    const index = all.indexOf(result);
    if (index === -1 || index === activeIndex) return;
    activeIndex = index;
    all.forEach((item, i) => {
      item.classList.toggle("is-active", i === index);
      item.setAttribute("aria-selected", String(i === index));
    });
  });

  document.addEventListener("keydown", (event) => {
    const target = event.target;
    const isTyping =
      target instanceof HTMLElement &&
      (target.matches("input, textarea, select") || target.isContentEditable);

    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      openCommand();
      return;
    }

    if (event.key === "/" && !isTyping && !command?.open) {
      event.preventDefault();
      openCommand();
      return;
    }

    if (!command?.open) return;

    const results = [...commandResults?.querySelectorAll(".command-result") || []];

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!results.length) return;
      activeIndex = (activeIndex + 1) % results.length;
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (!results.length) return;
      activeIndex = (activeIndex - 1 + results.length) % results.length;
    } else if (event.key === "Enter") {
      if (activeIndex >= 0 && results[activeIndex]) {
        event.preventDefault();
        results[activeIndex].click();
      }
      return;
    } else {
      return;
    }

    results.forEach((item, index) => {
      item.classList.toggle("is-active", index === activeIndex);
      item.setAttribute("aria-selected", String(index === activeIndex));
    });

    results[activeIndex]?.scrollIntoView({ block: "nearest" });
  });

  /* ------------------------------------------------------------------------
     Smooth scroll for same-page anchors (respect reduced motion)
     ------------------------------------------------------------------------ */

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const id = link.getAttribute("href");
      if (!id || id === "#") return;
      const target = document.querySelector(id);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start",
      });
      history.pushState({}, "", id);
    });
  });
})();
