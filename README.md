# OEB 職業暴露分級工具 — 需求與架構說明

> **用途**：本文件供專案溝通、需求對齊與開發實作之用。  
> **版本**：v0.4 · 2026-07-29  
> **參考**：NIOSH *Occupational Exposure Banding Process for Chemical Risk Management*（[CDC/NIOSH 2019-132](https://www.cdc.gov/niosh/docs/2019-132/default.html)）

---

## 1. 專案背景與目標

### 1.1 現況

- 本計畫已依 NIOSH OEB 方法論，以 **估算濃度現值** 作為全面性暴露評估與風險管理起點。
- **OEB Tier I**：以 GHS 危害分類／H-statements 為主的 **定性篩選**，適用於 **缺乏 OEL（職業暴露限值）** 的化學物質。
- 已完成 **Excel + 巨集** 版 Tier I 工具（原始實作基準；**不提供原始檔**，邏輯以本文件與測試案例對齊）。
- 目標：將 Excel 邏輯轉為 **可維護、可稽核、易推廣** 的 Web 應用程式。

### 1.2 產品目標

| 目標 | 說明 |
|------|------|
| 流程標準化 | 引導使用者依「法定 PEL → 國際 PEL → Tier I」順序決策 |
| 降低誤用 | 自動排除不適用 H-code、物理／環境危害 |
| 最嚴苛終點 | 多終點時取最保守 OEB（與 NIOSH Table 2-1 一致） |
| 離線可用 | 核心 Tier I 計算不依賴網路；PEL／GESTIS 以引導連結輔助 |
| 可推廣 | MVP 部署於 **GitHub Pages**；設定檔以範例公開、實際資料不入版控 |

### 1.3 使用者與情境（已確認）

| 項目 | 決議 |
|------|------|
| 主要使用者 | **職安衛主管** 與 **現場人員** |
| 使用情境 | **即時單筆評估** 與 **PDF 報告** |
| 介面語言 | **繁中為主**，關鍵術語提供 **英／德對照**（配合 GESTIS） |
| 使用裝置 | **現場平板** 為主要考量（字級、觸控友善） |
| 視覺風格 | 簡潔流暢、適合成人閱讀；偏好 **大地色系** |

---

## 2. 方法論摘要（Tier I）

### 2.1 建議執行流程

```mermaid
flowchart TD
    A(["需要參考濃度<br/>（風險值得分母）"]) --> B{我國法定 PEL數值<br/>勞工作業場所容許暴露標準}
    B -->|有| F(["獲得參考濃度<br/>（風險值得分母）"])
    B -->|無| C{國際 PEL數值<br/>如 GESTIS 等資料庫}
    C -->|有| F
    C -->|無| D

    subgraph TIER1["NIOSH OEB Tier I"]
        direction TB
        D(["進入 Tier I"]) --> E["排除低關聯危害<br/>H200／H400 系列等"]
        E --> G["GHS 分類／H-codes<br/>→ 最嚴苛 OEB Band"]
    end

    G --> F

    classDef pill fill:#f5f5f5,stroke:#616161,color:#212121
    classDef done fill:#e8f5e9,stroke:#2e7d32,color:#1b5e20,stroke-width:2px
    classDef gate fill:#fff8e1,stroke:#f9a825,color:#e65100
    classDef step fill:#e3f2fd,stroke:#1565c0,color:#0d47a1

    class A,D,F pill
    class F done
    class B,C gate
    class E,G step
```

### 2.2 資料來源

| 來源 | 用途 | 維護方式 |
|------|------|----------|
| [勞工作業場所容許暴露標準](https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=N0060004) | 我國法定 PEL | **僅提供官網 URL**；程式內建 CAS 對照表（對應 Excel Sheet 5） |
| [GESTIS](https://ilv.ifa.dguv.de/) | 國際 PEL 參考 | **深連結引導**；使用者手動查詢 |
| GHS（ECHA Annex VI、REACH、SDS 等） | H-statement 輸入依據 | 使用者依 SDS 填寫；映射表內建於設定檔 |
| [NIOSH 2019-132](https://www.cdc.gov/niosh/docs/2019-132/default.html) | Table 2-1 方法論 | **僅參考 URL**；映射表不隨原文自動更新 |

### 2.3 不適用 Tier I 的 H-code

**整類排除**

- 物理危害：H200 系列
- 環境危害：H400 系列

**個別排除（與職業暴露關聯性低）**

`H303`, `H304`, `H305`, `H313`, `H316`, `H320`, `H333`, `H336`, `H362`

### 2.4 健康危害終點（Tier I 聚焦 9 項）

1. 致癌性  
2. 生殖細胞致突變毒性  
3. 特定標的器官毒性（重複暴露）  
4. 急性毒性  
5. 生殖毒性  
6. 皮膚腐蝕／刺激  
7. 呼吸致敏  
8. 皮膚致敏  
9. 嚴重眼損傷／刺激  

**規則**：多終點時採 **最保守（最嚴格／濃度限值最低）** 之 OEB（E > D > C > B > A）。  
**範例**：H341（遺傳毒性 Cat.2 → D）+ H360（生殖毒性 Cat.1A → E）→ **最終 E 級**。

### 2.5 OEB Band 與濃度區間（UI 顯示用）

| Band | 粒狀物（mg/m³） | 氣狀物（ppm） |
|------|----------------|---------------|
| A | — | — |
| B | — | — |
| C | > 0.1 至 ≤ 1 | > 1 至 ≤ 10 |
| D | > 0.01 至 ≤ 0.1 | > 0.1 至 ≤ 1 |
| E | ≤ 0.01 | ≤ 0.1 |

> Tier I **無法分配 A/B 級**（方法論限制）；測試案例中實際輸出為 C 或 E 級。

### 2.6 Tier I 限制（應在 UI 明示）

- 可能 **高估** 危害；**無法分配 A/B 級**
- 無 GHS 分類或 H-statement 時 **無法 Tier I**
- H-statement 為「無」時：**不適用 OEB Tier I 分類模型**
- 僅為風險管理 **起點**，非終局評估

---

## 3. Tier I 計算規則（對應 Excel 邏輯）

以下為 MVP 必須實作之決策樹，順序與 Excel 巨集一致：

```
1. 若 CAS NO. 存在於「有容許濃度之 CAS 清單」（對應 Excel Sheet 5）
   → 結果：「請參考：勞工作業場所容許暴露標準」（可點擊開啟官網）

2. 若未輸入 H statement
   → 結果：「缺少 H statement，無法進行 OEB 推估」

3. 若 H statement 為「無」
   → 結果：「不適用 OEB Tier I 分類模型」
   → 同時顯示：「或請查詢德國 GESTIS 資料庫」（可點擊開啟）

4. 若已輸入 H statement（且非「無」）
   → 依 H-code 對照「CodeGHS 映射表」（對應 Excel Sheet 4）
   → 套用「OEB Tier I 區分標準」（對應 Excel Sheet 3）
   → 多終點取最嚴苛 Band（E > D > C）
   → 同時顯示：「或請查詢德國 GESTIS 資料庫」（可點擊開啟）
```

**引擎虛擬碼**

```
輸入: { cas_rn, h_statements[] }

1. if cas_rn in pel_tw_cas_list:
     return PEL_TW_REFERENCE + link

2. if h_statements is empty:
     return MISSING_H_STATEMENT

3. if h_statements == ["無"]:
     return NOT_APPLICABLE_TIER1 + gestis_link

4. codes = filter_excluded(h_statements)
   bands = map_to_bands(codes)          // Sheet 4 → Sheet 3
   if bands empty → NO_BAND / NEED_GESTIS
   final_band = max_severity(bands)     // E > D > C > B > A
   return { final_band, breakdown[], excluded[], gestis_link }
```

---

## 4. 使用者流程（User Story）

### 4.1 輸入

| # | 欄位 | 必填 | 說明 |
|---|------|------|------|
| 1 | 項次 | ✓ | 使用者自訂編號 |
| 2 | 化學品名稱（中／英） | ✓ | 可合併或分欄顯示 |
| 3 | CAS NO. | ✓ | 用於 PEL 清單比對 |

### 4.2 操作步驟

1. 填寫物質基本資料（§4.1）
2. 以 **選單** 選取 H statement（可多選；含「無」選項）
3. 執行 Tier I 計算
4. 顯示該化學品計算結果；可匯出 **PDF 報告**

### 4.3 MVP 功能邊界（已確認）

| 項目 | 決議 |
|------|------|
| 範圍 | **僅 Tier I**（不預留 Tier II 入口） |
| 登入／協作 | **不需要**（無帳號、無專案／廠區、無多人協作、無歷史紀錄） |
| PEL 查詢 | **引導開啟官網 + 手動確認**（非自動爬蟲） |
| 匯出 | **PDF 報告** |
| 設定檔 | **支援匯入/匯出 JSON**（手動選檔） |
| 平台 | Web 為主（GitHub Pages）；響應式設計支援桌面與平板 |
| 離線 | **核心計算可離線**；外部連結需網路 |

---

## 5. 應用程式結構

### 5.1 模組劃分

```
┌─────────────────────────────────────────────────────────────┐
│                        Presentation                         │
│  評估表單 │ H-code 選單 │ 結果頁 │ 方法說明 │ 設定（範例）      │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────┐
│                     Application / Workflow                  │
│  PEL CAS 比對 │ Tier I 引擎 │ 排除規則 │ 最嚴苛合併 │ PDF 匯出 │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────┐
│                          Domain Data                          │
│  pel-tw-cas.json │ tier1-mapping.json │ excluded-h-codes.json │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────┐
│                    Integration (optional)                   │
│  法規官網深連結 │ GESTIS 深連結 │ 本機快取 / Service Worker    │
└─────────────────────────────────────────────────────────────┘
```

### 5.2 主要畫面（MVP）

| # | 畫面 | 功能 |
|---|------|------|
| 1 | **評估表單** | 項次、化學品名稱、CAS、H statement 選單 |
| 2 | **結果頁** | 最終結果、依終點拆解、排除項、外部連結、PDF 匯出 |
| 3 | **方法說明** | Tier I 限制、排除清單、資料來源、免責聲明 |

### 5.3 技術棧（已決議）

| 項目 | 選擇 |
|------|------|
| 前端 | **Web 單頁應用**（React 或 Vue，實作時定案） |
| 部署 | **GitHub Pages**（公開靜態站） |
| 資料 | **內建 JSON 設定檔**；離線可算 Tier I |
| PEL／GESTIS | 深連結；不作後端爬蟲 |
| 離線 | Service Worker 或純靜態快取（實作時評估） |

**設定檔策略**：repo 內放 **範例設定檔**（可為實際檔之一部分）；完整映射表等敏感或客製資料列入 `.gitignore`，由部署方自行替換。

---

## 6. 設定檔匯入／匯出（單一 HTML）

### 6.1 設定資料分層（建議）

為兼顧單一 HTML 的可攜性與維護性，設定分為 3 層：

1. **內建預設（App Default）**：寫在程式內，保證離線可用。
2. **使用者偏好（User Settings）**：語言、字級、單位、顯示選項等，預設存於 `localStorage`。
3. **業務規則資料（Policy/Data Pack）**：`tier1-mapping`、`excluded-h-codes`、`pel-tw-cas`，可由 JSON 檔匯入覆蓋。

### 6.2 設定檔格式（Schema v1）

建議使用單一 JSON 容器（例如副檔名 `.oeb.json`）：

```json
{
  "schemaVersion": "1.0",
  "type": "oeb-config-bundle",
  "appVersionMin": "0.1.0",
  "exportedAt": "2026-07-28T14:00:00Z",
  "settings": {
    "language": "zh-TW",
    "unit": "ppm"
  },
  "policy": {
    "mappingVersion": "2026-07-28",
    "excludedCodesVersion": "2026-07-28",
    "pelTwCasVersion": "2026-07-28"
  },
  "data": {
    "tier1Mapping": [],
    "excludedHCodes": [],
    "pelTwCasList": []
  }
}
```

### 6.3 載入優先順序（避免衝突）

1. 先載入 **內建預設**
2. 再套用 **localStorage 使用者偏好**
3. 最後套用 **手動匯入設定檔**（最高優先）

若匯入檔驗證失敗，必須保留前一版可用設定，不中斷主流程。

### 6.4 設定流程（手機／電腦共用）

1. 首次開啟：使用內建預設，立即可計算 Tier I。
2. 需要客製資料：由「設定」頁點選 **匯入設定檔**，選擇 `.json/.oeb.json`。
3. 系統驗證：檢查 `schemaVersion`、必要欄位、資料型別、陣列結構。
4. 驗證通過：套用設定並寫入本機快取（`localStorage`）；提示版本與匯入時間。
5. 日常備份：由「設定」頁點選 **匯出設定檔**，下載當前有效設定。
6. 異常回復：提供 **恢復預設** 按鈕，清除本機覆蓋設定並回到內建預設。

### 6.5 UI 與行為需求（MVP）

- 設定頁需顯示：目前 `schemaVersion`、`mappingVersion`、最後匯入時間。
- 匯入前顯示覆蓋提示（目前版本 vs 新版本）。
- 匯入失敗時顯示可讀錯誤（缺欄位、格式錯誤、版本不相容）。
- 匯出檔名建議：`oeb-config-YYYYMMDD-HHmm.oeb.json`。
- 不支援自動遠端抓檔；採手動匯入，符合離線與法遵需求。

---

## 7. 網路與外部依賴

| 功能 | 是否需網路 | 說明 |
|------|------------|------|
| Tier I 計算 | **否** | 映射表內建於 JSON |
| 我國 PEL（CAS 比對） | **否** | 內建 CAS 清單（Sheet 5 對應） |
| 開啟法規／GESTIS 連結 | **是** | 新分頁開啟官網 |
| 軟體更新 | **是**（若從 GitHub 拉版） | 亦可手動替換 JSON |

### 6.1 外部資料整合策略

| 來源 | 挑戰 | 採用策略 |
|------|------|----------|
| law.moj.gov.tw | 無公開 API | 內建 CAS 清單 + 官網深連結；**不提供定期 CSV 更新** |
| GESTIS | 網頁查詢 | 深連結 + 使用者手動查詢 |
| NIOSH Table 2-1 | 原文可能修訂 | **映射表固定不更新**；文件僅附參考 URL |

---

## 8. 資料模型（草案）

### 8.1 單次評估 `Assessment`

| 欄位 | 類型 | 說明 |
|------|------|------|
| item_no | string | 項次（必填） |
| substance_name | string | 化學品名稱中／英（必填） |
| cas_rn | string | CAS NO.（必填） |
| h_statements | string[] | H-code 選單值；空或 `["無"]` 有特殊結果 |
| result_type | enum | `pel_reference` / `missing_h` / `not_applicable` / `band` |
| tier1_band | Band? | C 或 E（Tier I 可分配者） |
| band_display | string? | 如「E級: 粒狀物 ≤ 0.01 mg/m³…」 |
| endpoint_breakdown | EndpointResult[] | 各終點映射 |
| excluded_codes | string[] | 排除原因 |
| created_at | datetime | 評估時間 |

### 8.2 設定檔結構

| 檔案 | 對應 Excel | 說明 |
|------|------------|------|
| `pel-tw-cas.json` | Sheet 5 | 有法定容許濃度之 CAS 清單 |
| `tier1-mapping.json` | Sheet 4 + Sheet 3 | H-code / GHS → 終點 → Band |
| `excluded-h-codes.json` | — | 排除 H-code 清單 |
| `tier1-mapping.example.json` | — | 公開範例（結構與實際檔相同，資料可精簡） |

---

## 9. 測試案例與驗收標準

### 8.1 回歸測試案例

以下案例為 **驗收基準**（原始 Excel 不提供，以此為準）：

| 項次 | 名稱 | CAS | H statement | 預期結果 | 補充 |
|------|------|-----|-------------|----------|------|
| C001 | 冰醋酸 | 64-19-7 | H312;H332;H303;H314;H318 | 請參考：勞工作業場所容許暴露標準 | |
| C002 | 正庚烷 | 142-82-5 | H304;H316 | 請參考：勞工作業場所容許暴露標準 | |
| C003 | 碳酸氫鈉 | 144-55-8 | （空） | 缺少 H statement，無法進行 OEB 推估 | |
| C004 | 甲醇 | 67-56-1 | H319;H361;H372 | 請參考：勞工作業場所容許暴露標準 | |
| C005 | 甲苯 | 108-88-3 | H302;H304;H315;H319;H373 | 請參考：勞工作業場所容許暴露標準 | |
| C006 | 稀硫酸 50% | 7664-93-9 | H330;H303;H314;H318 | 請參考：勞工作業場所容許暴露標準 | |
| C007 | 液鹼 45% | 1310-73-2 | H312;H314;H318 | 請參考：勞工作業場所容許暴露標準 | |
| C008 | 日本 V2 白土 | 70131-50-9 | 無 | 不適用 OEB Tier I 分類模型 | 或查詢德國 GESTIS 資料庫 |
| C009 | 冰醋酸 ACETIC ACID | 64-19-7 | H312;H332;H303;H314;H318 | 請參考：勞工作業場所容許暴露標準 | |
| C0010 | 次亞磷酸 | 6303-21-5 | H314;H318 | E級：粒狀物 ≤ 0.01 mg/m³；氣狀物 ≤ 0.1 ppm | 或查詢德國 GESTIS 資料庫 |
| C0011 | 草酸二乙酯 Diethyl Oxalate | 95-92-1 | H302;H319 | C級：粒狀物 > 0.1 至 ≤ 1 mg/m³；氣狀物 > 1 至 ≤ 10 ppm | 或查詢德國 GESTIS 資料庫 |
| C0012 | 二甲苯 | 1330-20-7 | H303;H304;H315;H319;H373 | 請參考：勞工作業場所容許暴露標準 | |
| C0013 | 碳酸鈉（輕質） | 497-19-8 | H332;H303;H319 | C級：粒狀物 > 0.1 至 ≤ 1 mg/m³；氣狀物 > 1 至 ≤ 10 ppm | 或查詢德國 GESTIS 資料庫 |

### 8.2 驗收標準

- §9.1 全部案例與 app 輸出 **一致**
- 排除 H-code **不得** 參與最終 Band
- 多終點取最嚴苛 **與規則一致**
- 結果頁含 **方法限制**、**資料來源** 與 **GESTIS 連結**（適用時）
- PDF 報告可列印／存檔

---

## 10. 分階段實施

| 階段 | 範圍 | 交付 |
|------|------|------|
| **Phase 0** | 需求凍結、建立 JSON 設定檔、測試案例 | 本文件 v0.3 + `data/*.json` + `tests/tier1-cases.json` |
| **Phase 1 (MVP)** | 評估表單 + Tier I 引擎 + 結果頁 + PDF + GitHub Pages | 可取代 Excel 日常篩選 |
| **Phase 2** | 英德術語對照強化、平板 UX 優化 | 現場可用性提升 |
| **Phase 3+** | Tier II／III、批次、SDS 解析 | **不在 MVP 範圍**；若未來有需求再規劃 |

---

## 11. 法遵、安全與免責

- 工具輸出為 **風險管理決策輔助**，不構成法律或專業意見。
- PEL 與 GHS 資料應由 **合格人員** 核對 SDS 與官方來源。
- GitHub Pages 為公開站點：勿將含商業機密之完整映射表 push 至公開 repo。

### 10.1 仍待確認

- [ ] 是否需要正式 **中英免責文案**？
- [ ] 是否需 **主管機關或客戶 Logo／版本號** 置於 UI？

---

## 12. 專案目錄結構

```
OEB/
├── README.md
├── .gitignore                   # 忽略實際 tier1-mapping.json、pel-tw-cas.json 等
├── data/
│   ├── tier1-mapping.example.json
│   ├── pel-tw-cas.example.json
│   ├── excluded-h-codes.json
│   ├── tier1-mapping.json       # 實際檔（gitignore）
│   └── pel-tw-cas.json            # 實際檔（gitignore）
├── tests/
│   └── tier1-cases.json           # §9.1 案例
├── reference/                     # NIOSH PDF 等參考（可選）
└── app/                           # 前端原始碼（Phase 1）
```

---

## 13. 已確認決策一覽

<details>
<summary>點擊展開完整問答紀錄</summary>

### 產品與使用者

1. 主要使用者 → 現場人員也會用  
2. 使用情境 → 即時評估及報告  
3. 語言 → 需要英德對照  

### 平台與部署

4. 平台 → 皆可  
5. 部署 → 離線可使用  
6. 完全離線 → 離線可使用（核心功能）  

### 功能範圍

7. PEL 查詢 → 引導開啟 + 手動  
8. 第一版 → 只做 Tier I  
9. 登入／協作 → 不需要  
10. 匯出 → PDF 報告  

### 資料與維護

11. Excel 檔 → **不可以提供**  
12. 我國 PEL 表 → 只提供網站 URL  
13. 映射表更新 → 不更新，只提供網站 URL  

### 設計

14. 視覺 → 簡單流暢、大地色、成人閱讀  
15. 裝置 → 現場平板  

</details>

---

## 14. 修訂紀錄

| 日期 | 版本 | 變更 |
|------|------|------|
| 2026-05-16 | v0.1 | 初稿：依 Tier I 說明整理 |
| 2026-07-07 | v0.2 | 整合 §9 待確認回覆、User Story、計算規則與 13 筆測試案例；定案 GitHub Pages MVP |
| 2026-07-28 | v0.3 | 新增「設定檔匯入／匯出」章節、Schema v1 與手機/電腦共用設定流程 |
| 2026-07-29 | v0.4 | 落地 Vite+React MVP：Tier I 引擎、評估/方法/設定頁、PDF 列印、§9.1 測試全過 |
| 2026-07-30 | v0.4.1 | 補 GitHub Pages 啟用步驟；加入 AGENTS.md、oeb-domain rule、oeb-config-bundle skill |

---

## 15. 快速開始（MVP 已落地）

```bash
cd app
npm install
npm run dev      # 開發
npm test         # §9.1 回歸（目前 13/13）
npm run build    # 產出 dist（離線靜態站）
```

- 前端：`app/`（Vite + React + TS）
- 範例設定檔：`data/oeb-config.example.oeb.json`（可於「設定」頁匯入）
- 測試案例：`tests/tier1-cases.json`

> 內建資料以 §9.1 案例可運作為準；完整映射請之後用設定檔匯入覆蓋。

### 15.1 GitHub Pages 啟用步驟

本專案前端在 `app/`，**不要**用「Deploy from a branch → main／根目錄」——那樣只會看到 README。

1. 開 repo → **Settings** → **Pages**
2. **Build and deployment** → **Source** 選 **GitHub Actions**（不要選 Deploy from a branch）
3. 到 **Actions** 頁面，確認 workflow **Deploy GitHub Pages** 已跑過且為綠色  
   - 若還沒部署：選該 workflow → **Run workflow** → branch `main`
4. 完成後網址形如：`https://<你的帳號>.github.io/OEB/`
5. 之後每次 push `main`，Actions 會自動 `npm ci` → `npm test` → `npm run build` → 部署 `app/dist`

若部署失敗，常見原因：
- Pages Source 仍是 branch root
- 第一次需批准 `github-pages` environment（Settings → Environments）
- Actions 被關掉或 workflow 權限不足

## 16. 下一步

1. 擴充完整 `tier1-mapping` / PEL CAS，打包成 `.oeb.json` 匯入。  
2. 依 §15.1 啟用 GitHub Pages（Source = GitHub Actions）。  
3. （可選）離線字型自架、Service Worker。  
4. **補齊 §11.1**：免責文案與品牌元素（若需要）。
