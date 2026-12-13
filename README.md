# Anthony Brusca — Digital Resume Website (`anthonybrusca.com`)

A clean, modular static website for your digital resume with interactive experience filters, skill-to-role cross-filtering, dark mode, print styling, and a direct PDF resume download.

## File Structure

- `index.html` — Semantic page layout (Hero, Experience, Featured Projects, Skills, Education & Certifications, Contact).
- `styles.css` — Custom typography, focus accessibility, and print/PDF layout styles.
- `data.js` — All structured resume content (`roles`, `exactStart`/`exactEnd`, `featuredProjects`, `skillGroups`, `categories`). Edit this file whenever you want to add a role, update a date, or add a project.
- `app.js` — Interactive UI behavior (category & skill filtering, search, expand/collapse, dark mode, clipboard copy, toast alerts, and PDF download).
- `headshot.jpg` — Professional headshot used in the hero and contact cards.
- `Anthony_Brusca_Resume_2026-12-07.pdf` — Your latest resume wired to every "Download Resume (PDF)" button.

## Local Preview

Open `index.html` directly in any modern browser, or run a quick local server from this folder:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Deploying to `anthonybrusca.com` (Squarespace Domains)

1. Push all files in this folder to a free static host such as **GitHub Pages**, **Cloudflare Pages**, or **Netlify**.
2. In your **Squarespace Domains** dashboard (`domains.squarespace.com`), point `anthonybrusca.com` and `www.anthonybrusca.com` DNS records (`A` / `CNAME`) to your host.
3. Enable HTTPS/SSL in your hosting dashboard (automatic on GitHub Pages, Cloudflare Pages, and Netlify).
