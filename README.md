# Anthony Brusca — Digital Resume Website (`anthonybrusca.com`)

A clean, modular static website for your digital resume with interactive experience filters, skill-to-role cross-filtering, dark mode, print styling, and a direct PDF resume download.

## File Structure

- `index.html` — Semantic page layout (Hero, Experience, Featured Projects, Skills, Education & Certifications, Contact).
- `styles.css` — Custom typography, focus accessibility, and print/PDF layout styles.
- `data.js` — All structured resume content (`roles`, `exactStart`/`exactEnd`, `featuredProjects`, `skillGroups`, `categories`). Edit this file whenever you want to add a role, update a date, or add a project.
- `app.js` — Interactive UI behavior (category & skill filtering, search, expand/collapse, dark mode, clipboard copy, toast alerts, and PDF download).
- `headshot.jpg` — Professional headshot used in the hero and contact cards.
- `Anthony_Brusca_Resume_2026-12-07.pdf` — Your latest resume wired to every "Download Resume (PDF)" button.
