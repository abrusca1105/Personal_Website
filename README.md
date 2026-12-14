# Anthony Brusca — Digital Resume Website (`anthonybrusca.com`)

A clean, modular static website for your digital resume with interactive experience filters, skill-to-role cross-filtering, dark mode, print styling, and a direct PDF resume download.

## File Structure

- `resume.yaml` — **Single source of truth** for all website content (profile/hero, KPIs, certifications, work experience, unified projects linked via `roleIds`, skills, education, honors, volunteer work, and contact info). All dates use ISO 8601 (`"YYYY-MM-DD"`, `"YYYY-MM"`, `"YYYY"`, or `null` for Present) and are formatted automatically.
- `index.html` — Semantic page layout shell (loads Tailwind CSS, Lucide icons, and `js-yaml` from CDN).
- `styles.css` — Custom typography, focus accessibility, and print/PDF layout styles.
- `data.js` — Fetches and parses `resume.yaml` via `js-yaml`, formats ISO dates timezone-safely, links `projects` to `roles` via `roleIds`, computes skill-to-role counts, and surfaces clear error/warning messages.
- `app.js` — Renders all sections dynamically from `resume.yaml` and handles interactive UI behavior (category & skill filtering, search, expand/collapse, dark mode, clipboard copy, toast alerts, and PDF download).
- `preview.bat` / `preview.ps1` — Zero-dependency local preview launcher for Windows (double-click `preview.bat` to open at `http://localhost:8080`).
- `headshot.jpg` — Professional headshot used in the hero and contact cards.
- `Anthony_Brusca_Resume_2026-12-07.pdf` — Latest resume wired to every "Download Resume (PDF)" button (configured in `resume.yaml`).

## Editing Content

1. Open `resume.yaml` and edit any section (profile, certifications, experience, projects, skills, education, honors, volunteer, or contact).
2. Double-click `preview.bat` in File Explorer (or run `.\preview.bat` in terminal) to preview locally at `http://localhost:8080` — no Node or Python required.
   *(Browsers block `fetch('resume.yaml')` when opening `index.html` directly via `file://`, so use `preview.bat` or VS Code Live Server for local previews. On GitHub Pages / `anthonybrusca.com`, it works automatically.)*
3. Commit and push to GitHub to publish.
