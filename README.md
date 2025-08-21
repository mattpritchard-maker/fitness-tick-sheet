# Fitness Tick Sheet (PWA)
Installable checklist app with a 3‑week rolling strength/mobility plan.

## Deploy to GitHub Pages
1. Create a new repo on GitHub, e.g. `fitness-tick-sheet`.
2. Upload all files from this folder (or push via git).
3. In **Settings → Pages**:
   - Source: **Deploy from a branch**
   - Branch: **main** (or `master`), Folder: **/ (root)**
4. Save. After it builds, your site will be live at:
   `https://<your-username>.github.io/<repo-name>/`

### Local development (optional)
You can serve locally with any static server, e.g. Python:
```bash
python3 -m http.server 8080
```
Then open http://localhost:8080

## iPhone (iOS) install
1. Open your site in **Safari**.
2. Share → **Add to Home Screen**.
3. Launch from the Home Screen. The app works offline and saves progress.

## Files
- `index.html` – UI layout
- `app.js` – app logic (localStorage)
- `manifest.json` – PWA manifest
- `sw.js` – service worker for offline caching
- `icons/` – app icons
- `.nojekyll` – disables Jekyll on GitHub Pages (so all files are served)
