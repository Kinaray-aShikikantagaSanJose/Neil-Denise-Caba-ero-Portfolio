(() => {
  "use strict";

  const root = document.documentElement;
  const themeToggle = document.querySelector(".theme-toggle");
  const menuToggle = document.querySelector(".menu-toggle");
  const navLinksContainer = document.querySelector(".nav-links");
  const navLinks = [...document.querySelectorAll(".nav-link")];
  const backToTop = document.querySelector(".back-to-top");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function setTheme(theme, persist = true) {
    root.dataset.theme = theme;
    if (themeToggle) {
      const nextLabel = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
      themeToggle.setAttribute("aria-label", nextLabel);
      themeToggle.setAttribute("title", nextLabel);
    }

    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      "content",
      theme === "dark" ? "#111820" : "#f7f8fa"
    );

    if (persist) {
      try { localStorage.setItem("portfolio-theme", theme); } catch { /* Storage may be disabled. */ }
    }
  }

  setTheme(root.dataset.theme || "light", false);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      setTheme(root.dataset.theme === "dark" ? "light" : "dark");
    });
  }

  // Follow system theme only until the visitor makes an explicit choice.
  try {
    if (!localStorage.getItem("portfolio-theme")) {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
      systemTheme.addEventListener?.("change", (event) => setTheme(event.matches ? "dark" : "light", false));
    }
  } catch { /* Keep the initial theme selected by the head script. */ }

  function setMenuOpen(isOpen) {
    if (!menuToggle || !navLinksContainer) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    navLinksContainer.classList.toggle("is-open", isOpen);
  }

  if (menuToggle && navLinksContainer) {
    menuToggle.addEventListener("click", () => {
      setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
    });
    navLinks.forEach((link) => link.addEventListener("click", () => setMenuOpen(false)));
    document.addEventListener("click", (event) => {
      if (menuToggle.getAttribute("aria-expanded") === "true"
        && !navLinksContainer.contains(event.target)
        && !menuToggle.contains(event.target)) {
        setMenuOpen(false);
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenuOpen(false);
        menuToggle.focus();
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 760) setMenuOpen(false);
    });
  }

  const sections = [...document.querySelectorAll("main section[id]")];
  function setActiveSection(id) {
    navLinks.forEach((link) => {
      const active = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("is-active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveSection(visible.target.id);
    }, { rootMargin: "-24% 0px -62% 0px", threshold: [0, 0.15, 0.35, 0.6] });
    sections.forEach((section) => sectionObserver.observe(section));
  } else {
    const current = sections.find((section) => section.id === location.hash.slice(1));
    if (current) setActiveSection(current.id);
  }

  let scrollPending = false;
  function updateScrollControls() {
    if (scrollPending) return;
    scrollPending = true;
    window.requestAnimationFrame(() => {
      backToTop?.classList.toggle("is-visible", window.scrollY > 480);
      scrollPending = false;
    });
  }
  window.addEventListener("scroll", updateScrollControls, { passive: true });
  updateScrollControls();
  backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" });
  });

  const year = document.getElementById("current-year");
  if (year) year.textContent = String(new Date().getFullYear());

  // Enrich saved project details from public GitHub metadata. No token is used.
  const githubOwner = "Kinaray-aShikikantagaSanJose";
  const publicProjects = [
    {
      repo: "A-Mobile-Based-Rice-Pest-Detection-and-Predictive-Infestation-Monitoring-System",
      factsId: "repo-facts-palay",
      fallbackLanguage: "Dart"
    },
    {
      repo: "MyMEEDO-An-Integrated-Web-Based-Information-and-Transaction-Management-System",
      factsId: "repo-facts-meedo",
      fallbackLanguage: "HTML",
      homepageLinkId: "meedo-live-link"
    }
  ];

  async function fetchRepository(repoName) {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 6500);
    try {
      const response = await fetch(`https://api.github.com/repos/${githubOwner}/${repoName}`, {
        headers: { Accept: "application/vnd.github+json" },
        cache: "no-cache",
        signal: controller.signal
      });
      if (!response.ok) throw new Error(`GitHub returned ${response.status}`);
      return await response.json();
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  function isSafeHttpUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === "https:" || url.protocol === "http:";
    } catch {
      return false;
    }
  }

  async function syncGitHubDetails() {
    const results = await Promise.allSettled(publicProjects.map((project) => fetchRepository(project.repo)));
    results.forEach((result, index) => {
      const project = publicProjects[index];
      const facts = document.getElementById(project.factsId);
      if (result.status !== "fulfilled") {
        if (facts) facts.textContent = `GitHub primary language: ${project.fallbackLanguage} · saved details shown`;
        return;
      }

      const repo = result.value;
      const language = typeof repo.language === "string" && repo.language.trim()
        ? repo.language
        : project.fallbackLanguage;
      if (facts) {
        const updatedAt = repo.pushed_at || repo.updated_at;
        const updatedLabel = updatedAt
          ? ` · Updated ${new Date(updatedAt).toLocaleDateString(undefined, { month: "short", year: "numeric" })}`
          : "";
        facts.textContent = `GitHub primary language: ${language}${updatedLabel}`;
        facts.title = updatedAt ? `Last pushed ${new Date(updatedAt).toLocaleString()}` : "Repository metadata retrieved from GitHub";
      }

      if (project.homepageLinkId && isSafeHttpUrl(repo.homepage || "")) {
        const liveLink = document.getElementById(project.homepageLinkId);
        if (liveLink) liveLink.href = repo.homepage;
      }
    });
  }

  syncGitHubDetails().catch(() => {
    // Saved repository information remains visible if GitHub is unavailable.
  });
})();
