# OEB App（MVP）

Vite + React + TypeScript 單頁應用，可部署至 GitHub Pages。

## 開發

```bash
cd app
npm install
npm run dev
```

## 測試（§9.1 案例）

```bash
cd app
npm test
```

## 建置（離線可用靜態檔）

```bash
cd app
npm run build
npm run preview
```

建置輸出在 `app/dist/`。以相對路徑 `base: './'` 打包，可用靜態伺服器離線提供。

> 注意：`npm run dev` 需要開發伺服器；現場離線請用 `build` 後的 `dist`。  
> 網頁字型若無網路會回退系統字型（如 Microsoft JhengHei），功能不受影響。

## 設定檔

可匯入/匯出 `oeb-config-bundle`（見 repo `data/oeb-config.example.oeb.json`）。
