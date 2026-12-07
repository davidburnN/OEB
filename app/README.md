# OEB App

Vite + React + TypeScript 單頁應用，可部署至 GitHub Pages。

- **批次評估**提供桌面表格和手機卡片，可記錄物理型態、OEL 查核結果與 GHS 資料來源，並下載單筆或整批 PDF。
- **Tier I 與 Tier II 說明**提供操作流程和分級限制。Tier II 頁面包含 EDS／TDS 判讀及 Benzo(k)fluoranthene 案例。
- **繁中／英文**可在頂部切換。手機透過選單按鈕切換頁面。
- **新手教學**位於語言切換旁。評估頁有四步操作練習，設定頁有五步設定導覽，練習資料與正式資料分開。

## 開發

```bash
cd app
npm ci
npm run dev
```

CI 使用 Node.js 22。完整流程參見[專案 README](../README.md)。

## 靜態檢查與測試

```bash
cd app
npm run lint
npm test
```

測試涵蓋 Tier I 判定、H-code 貼上解析、設定檔驗證及 PDF 分頁。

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

在 **設定 → 匯入／匯出** 管理 `oeb-config-bundle`。可從[公開範例](../data/oeb-config.example.oeb.json)開始；組織完整映射以本機設定檔管理。

## CI/CD

GitHub Actions 會對指向 `main` 的 PR 和 `main` 的 push 執行 lint、測試與建置。`main` 通過檢查後，由 push 或手動執行部署至 GitHub Pages。
