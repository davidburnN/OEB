---
name: oeb-config-bundle
description: >-
  Builds and validates OEB config bundles (schemaVersion 1.0, type oeb-config-bundle)
  for Tier I mapping, excluded H-codes, and Taiwan PEL CAS lists. Use when the user
  mentions 設定檔, import/export, .oeb.json, tier1Mapping, pelTwCasList, or expanding
  mapping/CAS data for the OEB app. Keep full organizational mapping out of public git.
---

# OEB config bundle

## Know-how boundary
- **Public repo / GitHub Pages**: only `PUBLIC_DEMO` mapping in app + `data/oeb-config.example.oeb.json`
- **Full C/D/E rules** (incl. `H317 1B（皮膚）`, `H300 第1級`, …): store under `data/private/` or any local `*.oeb.json`
- Root `.gitignore` ignores `data/private/` and `*.oeb.json` (except the example)
- Never commit the full table into `app/src` — it would ship inside the JS bundle

## Schema (v1)
`h_code` is the **exact selectable label** (not only bare H###):

```json
{
  "schemaVersion": "1.0",
  "type": "oeb-config-bundle",
  "appVersionMin": "0.1.0",
  "exportedAt": "ISO-8601",
  "settings": { "language": "zh-TW", "unit": "both", "largeText": false },
  "policy": {
    "mappingVersion": "string",
    "excludedCodesVersion": "string",
    "pelTwCasVersion": "string"
  },
  "data": {
    "tier1Mapping": [
      {
        "h_code": "H317 1B（皮膚）",
        "ghs_category": "Skin Sens. 1B",
        "health_endpoint": "皮膚致敏",
        "assigned_band": "C"
      }
    ],
    "excludedHCodes": ["H303"],
    "pelTwCasList": ["64-19-7"]
  }
}
```

- `assigned_band` ∈ `A|B|C|D|E`
- Variant labels must match UI options character-for-character (after trim / case-fold)

## Workflow
1. Edit local full file: `data/private/oeb-config.full.oeb.json` (gitignored).
2. In app **設定 → 匯入設定檔**.
3. Bump `policy.*Version` + `exportedAt` when rules change.
4. Distribute the `.oeb.json` via internal channel — not public git.
5. `cd app && npm test` (public demo cases). Optional private tests run only if the private file exists.

## Load priority (app)
Builtin public demo → localStorage → manual import (highest). Failed import keeps previous runtime config.
