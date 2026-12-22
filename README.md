# Anthony Brusca — Digital Resume Website (`anthonybrusca.com`)

A clean, modular static website for your digital resume with interactive experience filters, skill-to-role cross-filtering, dark mode, print styling, and a direct PDF resume download.

## File Structure

- `resume.yaml` — **Single source of truth** for all website content (profile/hero, KPIs, certifications, work experience, unified projects linked via `roleIds`, skills, education, honors, volunteer work, and contact info). All dates use ISO 8601 (`"YYYY-MM-DD"`, `"YYYY-MM"`, `"YYYY"`, or `null` for Present) and are formatted automatically.
- `index.html` — Semantic page layout shell with SEO/Open Graph metadata, inline SVG favicon, and pre-compiled Tailwind CSS.
- `tailwind.css` — Pre-compiled, minified Tailwind CSS bundle (built from `src/input.css` via `tailwind.config.js`).
- `styles.css` — Custom typography, scroll offsets, reduced-motion, focus accessibility, commute map styling, and print/PDF layout styles.
- `vendor/js-yaml.min.js` & `vendor/lucide.min.js` — Self-hosted `js-yaml` 4.1.0 parser and Lucide 0.460.0 icon library so the site works offline and on localhost with zero external CDN dependencies.
- `data.js` — Fetches and parses `resume.yaml`, formats ISO dates timezone-safely, links `projects` to `roles` via `roleIds`, computes skill-to-role counts, and surfaces clear error/warning messages.
- `app.js` — Renders all sections dynamically from `resume.yaml` and handles interactive UI behavior (category & skill filtering, search, expand/collapse, dark mode, clipboard copy, toast alerts, and PDF download).
- `preview.bat` / `preview.ps1` — Zero-dependency local preview launcher for Windows (double-click `preview.bat` to open at `http://localhost:8080`).
- `headshot.jpg` — Professional headshot used in the hero and contact cards.
- `Anthony_Brusca_Resume_2026-12-07.pdf` — Latest resume wired to every "Download Resume (PDF)" button (configured in `resume.yaml`).

## Editing Resume Content (No Build Required)

1. Open `resume.yaml` and edit any section (profile, certifications, experience, projects, skills, education, honors, volunteer, or contact).
2. Double-click `preview.bat` in File Explorer (or run `.\preview.bat` in terminal) to preview locally at `http://localhost:8080` — no Node or Python required.
   *(Browsers block `fetch('resume.yaml')` when opening `index.html` directly via `file://`, so use `preview.bat` or VS Code Live Server for local previews. On GitHub Pages / `anthonybrusca.com`, it works automatically.)*
3. Commit and push to GitHub to publish.

## Rebuilding Tailwind CSS (Development Only)

Editing `resume.yaml` never requires rebuilding CSS. If you change Tailwind utility classes in `index.html` or `app.js`, either:
- Run `npm install && npm run build:css` locally to regenerate `tailwind.css`, or
- Push your changes to GitHub — the `.github/workflows/build-tailwind.yml` workflow automatically compiles and commits the updated `tailwind.css`.
