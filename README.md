# OEB 職業暴露分級工具 — 需求與架構說明

> **用途**：本文件供專案溝通、需求對齊與開發實作之用。  
> **文件更新**：2026-12-07 · 對應 `main` 的 `0c9725d`  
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
| 使用情境 | **批次條列評估**、**即時計算** 與 **PDF 報告下載** |
| 介面語言 | **繁體中文／英文**，語言偏好保存在瀏覽器 |
| 使用裝置 | **現場平板／手機／桌面**（響應式） |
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

目前引擎保留 Excel 原有法定 PEL 優先順序，並納入使用者回報的 OEL 查核結果：

```
1. 若 CAS NO. 存在於「有容許濃度之 CAS 清單」（對應 Excel Sheet 5）
   → 結果：「請參考：勞工作業場所容許暴露標準」（可點擊開啟官網）

2. 若已查到其他適用 OEL
   → 顯示 OEL 參考結果，供使用者依所記錄的來源或限值查核。

3. 若未輸入 H statement
   → 結果：「缺少 H statement，無法進行 OEB 推估」

4. 若 H statement 為「無」
   → 結果：「不適用 OEB Tier I 分類模型」
   → 同時顯示：「或請查詢德國 GESTIS 資料庫」（可點擊開啟）

5. 若已輸入 H statement（且非「無」）
   → 依 H-code 對照「CodeGHS 映射表」（對應 Excel Sheet 4）
   → 套用「OEB Tier I 區分標準」（對應 Excel Sheet 3）
   → 多終點取最嚴苛 Band（E > D > C）
   → 列出未映射 H-code、排除項目及各終點分級
   → 依物理型態顯示區間。OEL 尚未查核時標示為暫定分級
```

**引擎虛擬碼**

```
輸入: { cas_rn, oel_check, physical_form, h_statements[] }

1. if cas_rn in pel_tw_cas_list:
     return PEL_TW_REFERENCE + link

2. if oel_check == "found":
     return OEL_REFERENCE

3. if h_statements is empty:
     return MISSING_H_STATEMENT

4. if h_statements == ["無"]:
     return NOT_APPLICABLE_TIER1 + gestis_link

5. codes = filter_excluded(h_statements)
   bands = map_to_valid_tier1_bands(codes)
   if bands empty → NO_BAND / NEED_GESTIS
   final_band = max_severity(bands)     // E > D > C
   return { final_band, range, breakdown[], excluded[], unmapped[], tier2_guidance }
```

---

## 4. 使用者流程（User Story）

### 4.1 輸入

| # | 欄位 | 必填 | 說明 |
|---|------|------|------|
| 1 | 項次 | 選填 | 留空時評估會自動遞增（1、2、3…） |
| 2 | 化學品名稱 | ✓ | 可填寫中文或英文名稱 |
| 3 | CAS NO. | ✓ | 用於台灣 PEL 清單比對 |
| 4 | OEL 與資料來源 | 選填 | 點 CAS 旁的 OEL 狀態，記錄查核結果、來源或限值，以及 SDS 版本或 GHS 來源 |
| 5 | 物理型態 | 選填 | 選擇粉塵／微粒或氣體／蒸氣。未指定時顯示兩種參考區間 |
| 6 | H statement | 視情境 | 多選，支援「無」及設定檔中的類別細項，例如 `H317 1B（皮膚）` |

### 4.2 操作步驟

化學品名稱與 CAS NO. 為必填，桌面表頭與手機欄位都以紅色星號標示。

1. 在電腦的批次表格或手機的逐筆卡片輸入化學品。可新增／刪除項目、貼上清單或載入測試案例。
2. 查核 OEL，選擇物理型態與 H statement。選「無」會標示為不適用 Tier I。
3. 按 **全部評估**，現有輸入會重新計算並取代上一輪結果。
4. 點化學品名稱展開細節，查看終點、未判定項目、資料來源和後續指引，或下載單筆／整批 PDF。

### 4.3 功能邊界（已確認）

| 項目 | 決議 |
|------|------|
| 範圍 | **Tier I 批次計算**與 **Tier II 使用說明及範例**。Tier II 評估可使用 NIOSH 官方 e-Tool |
| 登入／協作 | **不需要**（無帳號、無專案／廠區、無多人協作、無歷史雲端同步） |
| PEL 查詢 | CAS 在本機清單內 → 優先提示法定 PEL；並可開法規官網 |
| 匯出 | **PDF 直接下載**；設定檔 **`.oeb.json` 匯出** |
| 設定檔 | **匯入／匯出** + **畫面內 CRUD**（映射、排除碼、PEL CAS、版本） |
| 平台 | Web（GitHub Pages）；響應式桌面／平板／手機 |
| 離線 | **核心計算可離線**；外部連結需網路 |
| Know-how | 完整 H→Band 表 **不進公開 git／不塞進公開站 JS**；以本機設定檔管理 |

---

## 5. 應用程式結構

### 5.1 模組劃分

```
┌─────────────────────────────────────────────────────────────┐
│                        Presentation                         │
│  評估（批次）│ Tier I 說明 │ Tier II 說明 │ 設定（CRUD／檔案） │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────┐
│                     Application / Workflow                  │
│  PEL CAS 比對 │ Tier I 引擎 │ 排除規則 │ 最嚴苛合併 │ PDF 下載 │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────┐
│                          Domain Data                          │
│  公開精簡內建 │ localStorage │ 匯入 .oeb.json（完整規則）      │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────┐
│                    Integration (optional)                   │
│  法規官網深連結 │ GESTIS 深連結 │ 本機設定檔（不進公開 git）  │
└─────────────────────────────────────────────────────────────┘
```

### 5.2 主要畫面

| # | 畫面 | 功能 |
|---|------|------|
| 1 | **評估** | 批次表格／手機卡片，含 OEL 查核、物理型態、H 多選、結果與 PDF |
| 2 | **Tier I 使用說明** | 決策順序、限制、排除清單、資料來源、免責、設定檔說明 |
| 3 | **Tier II 使用說明及範例** | 九項健康終點、EDS／TDS 判讀與 Benzo(k)fluoranthene 案例 |
| 4 | **設定** | 設定檔 CRUD／匯入匯出／大字級 |

### 5.3 技術棧（已決議）

| 項目 | 選擇 |
|------|------|
| 前端 | **Vite + React + TypeScript**（`app/`） |
| 部署 | **GitHub Pages**（Actions 建置 `app/dist`） |
| 資料 | 公開 **精簡示範映射**；完整規則靠 **`.oeb.json` 匯入** 或 UI CRUD |
| PEL／GESTIS | 深連結；不作後端爬蟲 |
| PDF | 本機產生後 **直接下載**（`jspdf` + `html2canvas`） |

**設定檔策略**：公開 repo 只放範例與精簡預設；完整映射放 `data/private/` 或任意本機 `*.oeb.json`（已 `.gitignore`），**勿 commit 到公開 git**。

---

## 6. 設定檔與本機資料管理

### 6.1 設定資料分層

1. **內建預設（公開精簡）**：保證未匯入時仍可示範／跑 §9.1 相關案例。  
2. **localStorage**：匯入或於 UI 編輯後寫入本機瀏覽器。  
3. **`.oeb.json` 設定包**：完整組織規則（H→Band、排除碼、PEL CAS）最高優先。

### 6.2 設定檔格式（Schema v1）

副檔名建議 `.oeb.json`。`h_code` 為 **選單上完整標籤**（可含細項，例如 `H317 1B（皮膚）`）：

```json
{
  "schemaVersion": "1.0",
  "type": "oeb-config-bundle",
  "appVersionMin": "0.1.0",
  "exportedAt": "2026-08-01T00:00:00Z",
  "settings": {
    "language": "zh-TW",
    "unit": "both",
    "largeText": false
  },
  "policy": {
    "mappingVersion": "org-…",
    "excludedCodesVersion": "…",
    "pelTwCasVersion": "…"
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
    "pelTwCasList": ["50-00-0", "64-19-7"]
  }
}
```

公開範例：`data/oeb-config.example.oeb.json`  
完整本機檔建議放：`data/private/`（已 gitignore；預設檔名可為 `oeb-config.full.oeb.json`）

### 6.3 載入優先順序

1. 內建公開精簡預設  
2. localStorage 快取  
3. 手動匯入／UI 編輯結果（最高優先）  

匯入會驗證 NIOSH Table 2-1 的 H-code、GHS 類別與 C／D／E 分級。類別會改變分級時，H 選項必須註明類別。正規化後重複的 H 選項及非文字備註會回報錯誤，驗證失敗時保留現有設定。

### 6.4 設定頁功能（給使用者）

| 分頁 | 可做什麼 |
|------|----------|
| **H→Band 映射** | 新增／搜尋／編輯／刪除對照列。健康終點可從下拉選單挑選標準項目或輸入自訂文字 |
| **排除碼** | 新增／編輯／刪除自訂排除碼 |
| **PEL CAS** | CAS 清單新增／編輯／刪除 |
| **版本資訊** | 編輯 `mappingVersion` 等標籤 |
| **匯入／匯出** | 匯入 `.oeb.json`、匯出備份、恢復內建預設、大字級開關 |

### 6.5 建議使用流程

1. 公開站首次開啟：可用精簡示範。  
2. 正式使用：至 **設定 → 匯入／匯出**，匯入組織完整 `.oeb.json`（或於映射／排除分頁自行 CRUD）。  
3. 日常：於 **設定** 維護資料後，用 **匯出** 備份（檔名如 `oeb-config-YYYYMMDD-HHmm.oeb.json`）。  
4. 換裝置：帶走該檔重新匯入即可。  

### 6.6 為何不全放公開站

完整 H→Band 為組織 know-how。若寫進公開前端原始碼，會跟著 GitHub Pages 的 JS **公開**。因此：

- 公開 repo：**範例 + 精簡預設**  
- 完整表：**本機檔 + 匯入** 或 UI 建檔後本機匯出備份  

---

## 6A. 目前功能一覽

以下對應目前 `app/` 實作，方便現場與維運對齊：

### 評估

- 批次條列：多筆化學品一次評估；可新增列、刪列、貼上清單、載入測試案例  
- 項次選填、自動編號  
- H 多選：晶片式點選（已選以背景色區分）；支援設定檔中的等級細項  
- 台灣 PEL CAS 清單優先，其次採用使用者記錄的適用 OEL，再進入 Tier I。
- 使用物理型態選擇對應濃度區間。OEL 尚未查核時，分級標示為暫定。
- 結果列出未判定 H-code，展開可查看終點、排除項、OEL 與 GHS 資料來源。C／D 或無法分級時提供 Tier II 指引，E 級可結束分級。
- 單筆與整批 PDF 可直接下載，包含查核資訊、結果與後續指引。多頁報告會在文字行之間分頁，放得進單頁的表格列會保留完整。

### 說明與導覽

- 電腦版直接顯示 **評估**、**Tier I 使用說明**、**Tier II 使用說明及範例**與**設定**。手機版透過「☰ 選單」切換，選完自動收合。
- 評估頁與設定頁的「新手教學」位於語言切換旁。評估教學用虛構資料帶你完成四步，設定教學用獨立資料介紹五個分頁。退出後會回到正式表單或設定。
- Tier II 頁面說明九項健康終點、EDS／TDS、30 分門檻與 E 級例外，並列出案例的 TDS 45 分及整體 Band E。

### 設定與離線

- 設定 CRUD 見 §6.4  
- 核心計算可離線；字型若無網路則回退系統字型  

### 開發指令

見 §15。
---

## 7. 網路與外部依賴

| 功能 | 是否需網路 | 說明 |
|------|------------|------|
| Tier I 計算 | **否** | 映射表內建於 JSON |
| 我國 PEL（CAS 比對） | **否** | 內建 CAS 清單（Sheet 5 對應） |
| 開啟法規／GESTIS 連結 | **是** | 新分頁開啟官網 |
| 軟體更新 | **是**（若從 GitHub 拉版） | 亦可手動替換 JSON |

### 7.1 外部資料整合策略

| 來源 | 挑戰 | 採用策略 |
|------|------|----------|
| law.moj.gov.tw | 無公開 API | 內建 CAS 清單 + 官網深連結；**不提供定期 CSV 更新** |
| GESTIS | 網頁查詢 | 深連結 + 使用者手動查詢 |
| NIOSH 2019-132 Table 2-1 | H-code 類別可能影響分級 | 以報告作為 Tier I 驗證依據，從設定檔管理實際映射 |

---

## 8. 資料模型（草案）

### 8.1 單次評估 `Assessment`

| 欄位 | 類型 | 說明 |
|------|------|------|
| item_no | string | 項次（輸入可留空並自動編號） |
| substance_name | string | 化學品名稱中／英（必填） |
| cas_rn | string | CAS NO.（必填） |
| h_statements | string[] | H-code 選單值；空或 `["無"]` 有特殊結果 |
| physical_form | enum? | `particulate` / `vapor` |
| oel_check | enum? | `unchecked` / `none_found` / `found` |
| oel_source、ghs_source | string? | OEL 查核來源或限值、SDS 版本或 GHS 來源 |
| result_type | enum | `pel_reference` / `oel_reference` / `missing_h` / `not_applicable` / `band` / `no_band` |
| tier1_band | Band? | C、D 或 E |
| band_display | string? | 依物理型態顯示濃度區間 |
| endpoint_breakdown | EndpointResult[] | 各終點映射 |
| excluded_codes | { code, reason }[] | 排除的代碼及原因 |
| unmapped_codes | string[]? | 未能納入判定的代碼 |
| tier2_guidance、recommend_tier2 | string?、boolean? | 下一步指引及是否建議進入 Tier II |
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

### 9.1 回歸測試案例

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

### 9.2 驗收標準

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
| **Phase 2** | 批次評估、設定管理、繁中／英文與響應式介面 | 已實作 |
| **Phase 3+** | Tier II／III 計算、SDS 解析 | Tier II 已提供說明與範例，計算與解析留待未來規劃 |

---

## 11. 法遵、安全與免責

- 工具輸出為 **風險管理決策輔助**，不構成法律或專業意見。
- PEL 與 GHS 資料應由 **合格人員** 核對 SDS 與官方來源。
- GitHub Pages 為公開站點：勿將含商業機密之完整映射表 push 至公開 repo。

### 11.1 仍待確認

- [ ] 是否需要正式 **中英免責文案**？
- [ ] 是否需 **主管機關或客戶 Logo／版本號** 置於 UI？

---

## 12. 專案目錄結構

```
OEB/
├── README.md
├── .gitignore                   # 忽略實際 tier1-mapping.json、pel-tw-cas.json 等
├── data/
│   ├── oeb-config.example.oeb.json # 可匯入的完整格式範例
│   ├── tier1-mapping.example.json
│   ├── pel-tw-cas.example.json
│   ├── excluded-h-codes.json
│   └── private/                  # 組織本機設定（gitignore）
├── tests/
│   └── tier1-cases.json           # §9.1 案例
├── reference/                     # NIOSH PDF 等參考（可選）
└── app/                          # 前端原始碼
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
6. 完全離線 → 手機首次連線備妥後可離線重開，電腦可使用本機靜態伺服器（見 §15.2）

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
| 2026-08-01 | v0.5 | 批次評估、設定 CRUD、推疊排除碼、設定驅動映射／know-how 分離、PDF 直接下載、導覽與 GESTIS／PEL 文案 |
| 2026-12-04 | `c495d9d` | 更新 Tier I 查核、表單與手機導覽、Tier II 說明及範例、設定驗證與 CI/CD |
| 2026-12-07 | `0c9725d` | 新增評估與設定教學、共用健康終點下拉選單、物理型態說明、PDF 分頁修正與必填標記 |

---

## 15. 快速開始（MVP 已落地）

```bash
cd app
npm ci            # 依 lockfile 安裝（CI 使用 Node.js 22）
npm run dev      # 開發（通常 http://localhost:5173）
npm run lint     # 靜態檢查
npm test         # 回歸測試
npm run build    # 產出 dist（離線靜態站）
npm run preview  # 預覽正式建置
```

- 前端：`app/`（Vite + React + TS）
- 公開範例設定：`data/oeb-config.example.oeb.json`
- 完整本機設定建議：`data/private/`（**不進 git**）
- 測試案例：`tests/tier1-cases.json`

### 使用者第一天建議路徑

1. `npm run dev` 開啟應用。  
2. **設定 → 匯入／匯出** 匯入完整 `.oeb.json`（若有），或在映射／排除分頁自行建立。  
3. **評估** 填寫批次資料、查核 OEL 並選擇物理型態。按「全部評估」後可展開結果或下載 PDF。
4. 離開前 **匯出設定檔** 備份。  

> 未匯入完整設定時，公開站僅內建 **精簡示範映射**；正式組織規則請以設定檔或 UI 管理。

### 15.1 GitHub Pages 啟用步驟

本專案前端在 `app/`，**不要**用「Deploy from a branch → main／根目錄」——那樣只會看到 README。

1. 開 repo → **Settings** → **Pages**
2. **Build and deployment** → **Source** 選 **GitHub Actions**（不要選 Deploy from a branch）
3. 到 **Actions** 頁面，確認 workflow **Deploy GitHub Pages** 已跑過且為綠色  
   - 若還沒部署：選該 workflow → **Run workflow** → branch `main`
4. 完成後網址形如：`https://<你的帳號>.github.io/OEB/`
5. 對 `main` 的 pull request 和 push 都會依序執行 `npm ci`、`npm run lint`、`npm test` 和 `npm run build`。只有 `main` 的 push 或手動執行通過檢查後才上傳並部署 `app/dist`。

若部署失敗，常見原因：
- Pages Source 仍是 branch root
- 第一次需批准 `github-pages` environment（Settings → Environments）
- Actions 被關掉或 workflow 權限不足  

**注意**：公開 Pages 站 **不會** 自動帶上你的 `data/private` 完整設定；使用者需自行匯入，或你們另以安全管道分發 `.oeb.json`。

### 15.2 客戶怎麼使用

| 使用情境 | 怎麼開始 | 需要準備什麼 |
|---|---|---|
| **線上** | 用手機或電腦開啟交付的網址，匯入設定後即可開始評估。 | 網址及正式設定檔。 |
| **離線手機** | 第一次連線開啟 OEB 並加到主畫面。從圖示開啟，等畫面顯示「已可離線使用」並匯入正式設定。之後沒有網路時，也可點圖示重新開啟。 | 首次開啟時需要能連到正式網址，並備妥正式設定檔。 |
| **離線電腦** | 請交付人員先在電腦上安裝或設定離線版。之後依啟動說明開啟工具，匯入設定後即可使用。 | 電腦離線版、啟動說明及正式設定檔。 |

第一次打開工具時，到 **設定 → 匯入／匯出**，選取交付的 `.oeb.json` 檔。這個檔案包含組織使用的評估規則。換電腦、換瀏覽器，或從線上版改用離線版時，請再匯入一次。

#### 把線上版加到手機主畫面

- **iPhone**：用 Safari 開啟 OEB 網址，點「分享」→「加入主畫面」→「加入」。如果沒有直接看到分享按鈕，可先打開 Safari 的網頁選單。 [Apple 操作說明](https://support.apple.com/guide/iphone/bookmark-a-website-iph42ab2f3a7/27/ios/27)
- **Android**：用 Chrome 開啟 OEB 網址，點右上角「⋮」→「安裝並建立捷徑」（部分版本顯示「加到主畫面」）→「建立捷徑」→「新增」。 [Chrome 操作說明](https://support.google.com/chrome/answer/15085120?co=GENIE.Platform%3DAndroid&hl=zh-Hant)

加到主畫面後，先在線上用圖示開啟一次，等「已可離線使用」出現。若看不到正式設定，請在這個畫面再匯入一次。若手機清除網站資料，請重新連線準備離線使用並匯入設定。

離線也能做 Tier I 評估和下載 PDF。法規、GESTIS 和 NIOSH 的查詢網頁需要網路。如果會在斷網的地方作業，請先查好需要的資料。

**交付時怎麼確認能用**

請客戶用自己的裝置開啟工具、匯入設定、評估一筆資料，並下載 PDF。手機離線驗收時，開啟飛航模式並關閉 Wi-Fi，完全關閉 OEB 後從主畫面重開，確認仍能評估和下載 PDF。

**交付人員備註**

公司內網版請由資訊人員提供手機可開啟的 HTTPS 網址。電腦離線版可用以下任一方式啟動。啟動後，用瀏覽器開啟 `http://127.0.0.1:4173/`，後續沿用同一網址與連接埠，就能讀取先前匯入的設定。

**有專案原始碼，可用 npm 建置與啟動**

請先安裝 Node.js 22。首次有網路時執行 `npm ci` 安裝套件，再執行 `npm run build` 產生 `app/dist`。套件和建置檔備妥後，離線時只要在 `app` 目錄執行最後一行即可。

```bash
cd app
npm ci
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

**只有交付的建置檔，可用 Python 啟動**

Python 用來開啟已建好的網站。若你現在位於專案根目錄（與這份 README 同層），確認有 `app/dist/index.html`，再執行：

```bash
python -m http.server 4173 --bind 127.0.0.1 --directory app/dist
```

如果你收到的是已解壓縮的離線包，請在有 `index.html` 的資料夾內執行：

```bash
python -m http.server 4173 --bind 127.0.0.1
```

啟動後保持終端機開著，再用瀏覽器開啟 `http://127.0.0.1:4173/`。看到檔案清單時，請確認伺服器指向的是包含 `index.html` 的建置目錄。若 4173 已被其他程式使用，可把指令和網址的 4173 都改為 4174。第一次改用新連接埠時，請再匯入設定檔。

## 16. 下一步

1. （可選）自架網頁字型，讓不同裝置的離線排版更一致。
2. 依 §11.1 確認正式免責文案與品牌元素。
3. 組織內維運可建立完整 `.oeb.json` 的私下發行與更新流程。
