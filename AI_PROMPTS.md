# Portfolio maintenance prompts

This project is a single-page static website. Main content lives in `index.html`, styling in `css/style.css`, and interactions in `js/main.js`.

## Update a section

```text
Update the [section name] section in index.html. Preserve the current visual system,
responsive behavior, accessibility attributes, and section anchor IDs. Prefer open
layouts, readable type, restrained colors, and meaningful separators over decorative
cards, pills, gradients, or repeated labels. Do not add unverified personal details.
```

## Add a project

```text
Add this verified project to the project list in index.html. Include its real repository
URL, concise description, technologies, and a live demo only when one exists. Use the
current two-column project-row layout and ensure it works on mobile. Do not invent
project details or screenshots.
```

## Update GitHub metadata integration

```text
Review js/main.js and update public GitHub REST API enrichment carefully. Use only
public repository endpoints, never add a token or secret to frontend code, and keep
saved fallback details so the portfolio still works when the API fails.
```

## Review the site

```text
Audit this static portfolio for HTML, CSS, JavaScript, responsive layout, keyboard
accessibility, reduced-motion behavior, theme persistence, external links, and Vercel
compatibility. Prefer purposeful interaction feedback and short ease-out transitions.
Report exactly which checks were run.
```

## Content and design rules

The original archive included tutorial placeholders. Do not restore fictional internships,
education details, certifications, awards, grades, skill percentages, email addresses,
or social links. Avoid decorative UI that does not improve the experience: no repetitive
eyebrows, excess pills, gratuitous gradients, pulsing indicators, needless statistics,
or scroll-triggered reveals on every section.
