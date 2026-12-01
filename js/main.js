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
  const revealTargets = document.querySelectorAll(
    ".hero-grid > *, .about-layout, .section-heading, .project-list, .projects-footnote, .seminar-item, .toolkit-list, .contact-inner > *"
  );

  if (!reducedMotion.matches && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-visible", entry.isIntersecting);
      });
    }, { threshold: 0.12 });
    revealTargets.forEach((target) => {
      target.classList.add("scroll-reveal");
      revealObserver.observe(target);
    });
  }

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

  const githubOwner = "Kinaray-aShikikantagaSanJose";
  const projectList = document.getElementById("project-list");

  function getNextPageUrl(linkHeader) {
    const nextLink = linkHeader?.split(",").find((link) => /;\s*rel="?next"?/.test(link));
    if (!nextLink) return null;

    const match = nextLink.match(/<([^>]+)>/);
    if (!match) throw new Error("GitHub returned an invalid pagination link");

    const url = new URL(match[1]);
    if (url.origin !== "https://api.github.com" || !url.pathname.startsWith(`/users/${githubOwner}/repos`)) {
      throw new Error("GitHub returned an unexpected pagination URL");
    }
    return url.href;
  }

  async function fetchRepositoriesPage(url) {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(url, {
        headers: { Accept: "application/vnd.github+json" },
        signal: controller.signal
      });
      if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status}`);
      const repositories = await response.json();
      if (!Array.isArray(repositories)) throw new Error("GitHub returned an invalid repository list");
      return {
        repositories,
        nextPageUrl: getNextPageUrl(response.headers.get("Link"))
      };
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  async function fetchRepositoryLanguages(repo) {
    const url = new URL(repo.languages_url);
    if (url.origin !== "https://api.github.com"
      || !url.pathname.startsWith(`/repos/${githubOwner}/`)
      || !url.pathname.endsWith("/languages")) {
      throw new Error("GitHub returned an unexpected repository languages URL");
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(url.href, {
        headers: { Accept: "application/vnd.github+json" },
        signal: controller.signal
      });
      if (!response.ok) throw new Error(`GitHub returned HTTP ${response.status}`);
      const languages = await response.json();
      if (!languages || typeof languages !== "object" || Array.isArray(languages)
        || Object.entries(languages).some(([name, bytes]) => !name || !Number.isFinite(bytes) || bytes < 0)) {
        throw new Error("GitHub returned invalid repository language data");
      }
      return Object.entries(languages)
        .sort(([, firstBytes], [, secondBytes]) => secondBytes - firstBytes)
        .map(([name]) => name);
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

  function renderProjectLanguages(languageList, languages) {
    languageList.replaceChildren();
    if (languages.length === 0) {
      const status = document.createElement("li");
      status.className = "project-language-status";
      status.textContent = "No programming or markup languages detected.";
      languageList.append(status);
      return;
    }

    languages.forEach((language) => {
      const pill = document.createElement("li");
      pill.className = "project-language-pill";
      pill.textContent = language;
      languageList.append(pill);
    });
  }

  function createProjectCard(repo, languages = null) {
    const article = document.createElement("article");
    article.className = "project-row";

    const content = document.createElement("div");
    content.className = "project-content";

    const category = document.createElement("p");
    category.className = "project-category";
    category.textContent = "GitHub repository";

    const title = document.createElement("h3");
    title.textContent = repo.name;

    const description = document.createElement("p");
    description.className = "project-description";
    description.textContent = repo.description || "No description provided.";

    const languageGroup = document.createElement("div");
    languageGroup.className = "project-language-group";
    const languageLabel = document.createElement("p");
    languageLabel.className = "project-language-label";
    languageLabel.textContent = "Languages";
    const languageList = document.createElement("ul");
    languageList.className = "project-languages";
    languageList.setAttribute("aria-label", `Programming and markup languages used in ${repo.name}`);
    if (Array.isArray(languages)) {
      renderProjectLanguages(languageList, languages);
    } else {
      const languageStatus = document.createElement("li");
      languageStatus.className = "project-language-status";
      languageStatus.textContent = "Loading languages…";
      languageList.append(languageStatus);
    }
    languageGroup.append(languageLabel, languageList);

    const updatedAt = repo.pushed_at ? new Date(repo.pushed_at) : null;
    const facts = updatedAt && !Number.isNaN(updatedAt.getTime())
      ? document.createElement("p")
      : null;
    if (facts) {
      facts.className = "repo-fact";
      facts.textContent = `Updated ${updatedAt.toLocaleDateString(undefined, { month: "short", year: "numeric" })}`;
    }

    const links = document.createElement("div");
    links.className = "project-links";
    const repositoryLink = document.createElement("a");
    repositoryLink.href = repo.html_url;
    repositoryLink.target = "_blank";
    repositoryLink.rel = "noopener noreferrer";
    repositoryLink.append("View repository ");
    const repositoryArrow = document.createElement("span");
    repositoryArrow.setAttribute("aria-hidden", "true");
    repositoryArrow.textContent = "↗";
    repositoryLink.append(repositoryArrow);
    links.append(repositoryLink);

    if (isSafeHttpUrl(repo.homepage || "")) {
      const homepageLink = document.createElement("a");
      homepageLink.href = repo.homepage;
      homepageLink.target = "_blank";
      homepageLink.rel = "noopener noreferrer";
      homepageLink.append("Live project ");
      const homepageArrow = document.createElement("span");
      homepageArrow.setAttribute("aria-hidden", "true");
      homepageArrow.textContent = "↗";
      homepageLink.append(homepageArrow);
      links.append(homepageLink);
    }

    content.append(category, title, description, languageGroup);
    if (facts) content.append(facts);
    content.append(links);
    article.append(content);
    return article;
  }

  async function loadProjectLanguages(repo, card) {
    const languageList = card.querySelector(".project-languages");
    if (!languageList) return;

    try {
      const languages = await fetchRepositoryLanguages(repo);
      renderProjectLanguages(languageList, languages);
      return true;
    } catch (error) {
      console.error(`Unable to load languages for ${repo.name}.`, error);
      const status = document.createElement("li");
      status.className = "project-language-status";
      status.textContent = "Unable to load language data.";
      languageList.replaceChildren(status);
      return false;
    }
  }

  function isValidProjectSnapshot(repositories) {
    return Array.isArray(repositories) && repositories.length > 0
      && repositories.every((repo) => {
        if (!repo || typeof repo.name !== "string" || typeof repo.description !== "string"
          || !Array.isArray(repo.languages) || repo.languages.some((language) => typeof language !== "string")) {
          return false;
        }
        try {
          const url = new URL(repo.html_url);
          return url.protocol === "https:"
            && url.hostname === "github.com"
            && url.pathname.startsWith(`/${githubOwner}/`);
        } catch {
          return false;
        }
      });
  }

  async function loadSavedProjectSnapshot() {
    const response = await fetch("data/projects.json");
    if (!response.ok) throw new Error(`Saved project data returned HTTP ${response.status}`);
    const repositories = await response.json();
    if (!isValidProjectSnapshot(repositories)) throw new Error("Saved project data is invalid");

    projectList.replaceChildren(
      ...repositories.map((repo) => createProjectCard(repo, repo.languages))
    );
    projectList.setAttribute("aria-busy", "false");
  }

  async function loadPublicRepositories() {
    if (!projectList) return;

    const repositories = [];
    let nextPageUrl = `https://api.github.com/users/${githubOwner}/repos?type=owner&sort=updated&direction=desc&per_page=100`;
    while (nextPageUrl) {
      const page = await fetchRepositoriesPage(nextPageUrl);
      repositories.push(...page.repositories);
      nextPageUrl = page.nextPageUrl;
    }

    projectList.replaceChildren();
    if (repositories.length === 0) {
      const emptyState = document.createElement("p");
      emptyState.className = "project-status";
      emptyState.textContent = "No public repositories were found for this account.";
      projectList.append(emptyState);
    } else {
      const cards = repositories.map(createProjectCard);
      projectList.append(...cards);
      const languageResults = await Promise.all(
        cards.map((card, index) => loadProjectLanguages(repositories[index], card))
      );
      if (languageResults.some((loaded) => !loaded)) {
        throw new Error("Unable to load language data for all public repositories");
      }
    }
    projectList.setAttribute("aria-busy", "false");
  }

  loadPublicRepositories().catch(async (error) => {
    console.error("Unable to load public GitHub repositories.", error);
    if (!projectList) return;
    try {
      await loadSavedProjectSnapshot();
    } catch (snapshotError) {
      console.error("Unable to load the saved project list.", snapshotError);
      const errorState = document.createElement("p");
      errorState.className = "project-status";
      errorState.textContent = "Unable to load projects from GitHub or the saved project list. Use the account link above to browse them.";
      projectList.replaceChildren(errorState);
      projectList.setAttribute("aria-busy", "false");
    }
  });
})();
