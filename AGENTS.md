# OEB — Agent notes

## Layout
- App: `app/` (Vite + React + TS)
- Example config: `data/oeb-config.example.oeb.json`
- Acceptance cases: `tests/tier1-cases.json` (mirrored in `app/src/fixtures/`)
- Domain rules: `.cursor/rules/oeb-domain.mdc`
- Config skill: `.cursor/skills/oeb-config-bundle/`
- Full org mapping: `data/private/*.oeb.json` (**gitignored**); public demo mapping only in app defaults
- Import full rules via UI **設定 → 匯入設定檔**

## Commands
```bash
cd app
npm test
npm run build
npm run dev
```

## GitHub Pages
- Do **not** deploy from branch root (that only shows README).
- Use **Settings → Pages → Source: GitHub Actions**.
- Workflow: `.github/workflows/deploy-pages.yml` builds `app/` → deploys `app/dist`.
- Site URL pattern: `https://<user>.github.io/OEB/`

## Boundaries
- Tier I only for now; no crawling of PEL/GESTIS.
- Full proprietary mapping stays out of public git; ship examples + import/export.
