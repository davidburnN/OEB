---
name: oeb-config-bundle
description: >-
  Builds and validates OEB config bundles (schemaVersion 1.0, type oeb-config-bundle)
  for Tier I mapping, excluded H-codes, and Taiwan PEL CAS lists. Use when the user
  mentions 設定檔, import/export, .oeb.json, tier1Mapping, pelTwCasList, or expanding
  mapping/CAS data for the OEB app.
---

# OEB config bundle

## Schema (v1)
Required shape:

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
        "h_code": "H314",
        "ghs_category": "…",
        "health_endpoint": "…",
        "assigned_band": "E"
      }
    ],
    "excludedHCodes": ["H303"],
    "pelTwCasList": ["64-19-7"]
  }
}
```

- `assigned_band` ∈ `A|B|C|D|E`
- Prefer writing examples under `data/`; keep proprietary full tables out of public commits (see root `.gitignore`)

## Workflow
1. Start from `data/oeb-config.example.oeb.json` or app **設定 → 匯出**.
2. Merge / replace `data.tier1Mapping`, `excludedHCodes`, `pelTwCasList`.
3. Bump `policy.*Version` strings and set `exportedAt`.
4. Validate mentally (or via app import): wrong `type` / `schemaVersion` must fail without wiping prior config.
5. Smoke-test in UI: import → evaluate §9.1 samples (`npm test` in `app/` still uses built-in defaults unless tests are pointed at the bundle).

## Load priority (app)
Builtin defaults → localStorage → manual import (highest). Failed import keeps previous runtime config.
