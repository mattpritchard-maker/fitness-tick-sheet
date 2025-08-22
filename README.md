# Fitness Tick Sheet (Full PWA)

Installable checklist with a 3‑week rolling strength/mobility plan, weekly logging, and charts.

## Deploy to GitHub Pages
1. Create a new repo on GitHub, e.g. `fitness-tick-sheet` (public).
2. Upload all files from this folder to the repo root (or push via Git).
3. Go to **Settings → Pages**:
   - Source: **Deploy from a branch**
   - Branch: **main** (or master), Folder: **/ (root)**
4. Save. Your site will be at: `https://<username>.github.io/<repo>/`

## iPhone install
Open your site in **Safari** → Share → **Add to Home Screen**. Runs offline; ticks & logs are saved locally.

## Files
- `index.html` – layout, CSS, script tags
- `app.js` – full React app (Plan/Stats tabs, weekly logs, Recharts charts)
- `manifest.json` – PWA metadata
- `sw.js` – offline cache
- `icons/` – app icons
- `.nojekyll` – makes GitHub Pages serve everything as-is
