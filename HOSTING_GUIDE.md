# Hosting and customization guide

This portfolio is a static, single-page website built with plain HTML, CSS, and JavaScript. It does not require a framework build or server-side secrets.

## Deploy to Vercel when ready

The site has **not been deployed** by this update. To deploy it later:

1. Put the contents of this project folder at the root of the Git repository you plan to use.
2. Import that repository into Vercel.
3. Set **Framework Preset** to **Other**.
4. Leave **Build Command** blank.
5. Set **Output Directory** to `.` (the project root).
6. Leave **Install Command** blank.
7. Deploy when you are ready.

There is no `vercel.json` because this is a static root-level `index.html` site and it needs no custom routing or rewrite rules. Vercel serves the `index.html` entry point directly. Do not add an API token to the frontend: the project uses only public, unauthenticated GitHub API endpoints and saved fallback details.

For local review, run:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Update project information

Project content and links are in `index.html`. Repository metadata is also fetched from the public GitHub API in `js/main.js`.

- Palay Patrol: `A-Mobile-Based-Rice-Pest-Detection-and-Predictive-Infestation-Monitoring-System`
- Palay Patrol Vercel version: `A-Mobile-Based-Rice-Pest-Detection-and-Predictive-Infestation-Monitoring-System-vercel-version-`
- MyMEEDO: `MyMEEDO-An-Integrated-Web-Based-Information-and-Transaction-Management-System`

The JavaScript refreshes each repository's primary language and, when GitHub explicitly provides a valid homepage URL, the MyMEEDO live link. Saved details remain available when the API is offline or rate-limited.

## Personal details not present in the supplied starter archive

The source archive did not contain verified personal records for a résumé, profile photo, direct email, LinkedIn URL, or confirmed education history. The redesign intentionally leaves these out rather than inventing them.

Add the following only when you have the actual information:

- **Education:** exact degree/program, institution, and attendance or expected graduation dates.
- **Résumé:** place the actual PDF at `files/resume.pdf`, then add a download link in the contact section.
- **Email:** add a real `mailto:` link.
- **LinkedIn:** add the verified profile URL beside GitHub.
- **Profile photo:** add an optimized image in `images/` with descriptive alternative text.
- **Credentials / activities:** include only awards, certifications, or activities you can verify.

Do not reintroduce the sample internships, school, grades, awards, certifications, or skill percentages from the original tutorial template.

## Theme and accessibility

The initial theme follows the visitor's operating-system preference. Once a visitor selects a theme, the choice is saved in `localStorage`. Motion is reduced when the visitor enables `prefers-reduced-motion`. Navigation and theme controls are keyboard accessible.
