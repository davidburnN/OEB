# OEB 職業暴露分級工具 — 需求與架構說明（草案）

> **用途**：本文件供專案溝通、需求釐清與開發對齊之用。請在段落末的「待確認」項目直接回覆或標註決議。  
> **版本**：v0.1 · 2026-05-16  
> **參考**：NIOSH *Occupational Exposure Banding Process for Chemical Risk Management*（[CDC/NIOSH 2019-132](https://www.cdc.gov/niosh/docs/2019-132/default.html)）

---

## 1. 專案背景與目標

### 1.1 現況

- 本計畫已依 NIOSH OEB 方法論，以 **估算濃度現值** 作為全面性暴露評估與風險管理起點。
- **OEB Tier I**：以 GHS 危害分類／H-statements 為主的 **定性篩選**，適用於 **缺乏 OEL（職業暴露限值）** 的化學物質；建議由企業職安衛主管操作。
- 已完成 **Excel + 巨集** 版 Tier I 工具（原始實作基準）。
- 目標：將 Excel 邏輯轉為 **可維護、可稽核、易推廣** 的應用程式。

### 1.2 產品目標

| 目標 | 說明 |
|------|------|
| 流程標準化 | 引導使用者依「法定 PEL → 國際 PEL → Tier I」順序決策 |
| 降低誤用 | 自動排除不適用 H-code、物理／環境危害 |
| 最嚴苛終點 | 多終點時取最保守 OEB（與 NIOSH Table 2-1 一致） |
| 可擴充 | 預留 Tier II / III、批次物質、報告匯出 |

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

### 2.2 資料來源（方法論允許）

- 我國容許暴露標準：[勞工作業場所容許暴露標準](https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=N0060004)
- 國際 PEL 參考：如 [GESTIS](https://ilv.ifa.dguv.de/)
- GHS：ECHA Annex VI、REACH、GESTIS、符合 GHS 語彙之 SDS

### 2.3 不適用 Tier I 的 H-code（與您提供清單一致）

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

**規則**：多終點時採 **最保守（最嚴格／濃度限值最低）** 之 OEB。  
**範例**：H341（遺傳毒性 Cat.2 → D）+ H360（生殖毒性 Cat.1A → E）→ **最終 E 級**。

### 2.5 OEB Band 與濃度區間（NIOSH 慣例，供 UI 顯示）

| Band | 典型空氣濃度區間（ppm，示意） |
|------|------------------------------|
| A | > 500 至 5000 |
| B | > 50 至 500 |
| C | > 5 至 50 |
| D | > 0.5 至 5 |
| E | ≤ 0.5（常見表述含 ≤ 0.1 ppm 等，需與 Excel 版逐字對齊） |

> **待確認**：最終顯示文字、單位（ppm / mg/m³）、是否需依物質分子量換算，是否與現有 Excel 完全一致。

### 2.6 Tier I 限制（應在 UI 明示）

- 可能 **高估** 危害；**無法分配 A/B 級**（方法論限制）
- 無 GHS 分類或 H-statement 時 **無法 Tier I** → 建議 Tier II / III
- 僅為風險管理 **起點**，非終局評估

---

## 3. 應用程式結構（建議）

### 3.1 模組劃分

```
┌─────────────────────────────────────────────────────────────┐
│                        Presentation                          │
│  首頁 │ 新評估精靈 │ 物質庫 │ 歷史紀錄 │ 說明/方法論 │ 設定   │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────┐
│                     Application / Workflow                     │
│  PEL 查詢協調 │ Tier I 引擎 │ 排除規則 │ 最嚴苛終點合併 │ 報告   │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────┐
│                          Domain Data                           │
│  Table 2-1 映射表 │ 排除 H-code │ Band 定義 │ 終點中繼資料      │
└────────────────────────────┬────────────────────────────────┘
                             │
┌────────────────────────────▼────────────────────────────────┐
│                    Integration (optional)                      │
│  我國法規 │ GESTIS │ ECHA │ 本機快取 / 離線包                    │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 主要畫面（MVP 建議）

| # | 畫面 | 功能 |
|---|------|------|
| 1 | **評估精靈** | 步驟式：物質識別 → PEL 查詢結果 →（若需要）GHS 輸入 → 結果 |
| 2 | **GHS 輸入** | 勾選危害類別和／或輸入 H-code；即時顯示各終點映射與被排除項 |
| 3 | **結果頁** | 最終 Band、依終點拆解表、不適用原因、參考連結、匯出 |
| 4 | **方法說明** | Tier I 限制、排除清單、資料來源、免責聲明 |
| 5 | **（可選）物質庫** | 儲存常評估物質與歷次結果 |

### 3.3 Tier I 計算引擎（核心邏輯，需與 Excel 對照驗證）

```
輸入: List<HCode | GhsCategory>
  1. filter_excluded(codes)           // 物理/環境/排除清單
  2. map_to_endpoints(codes)        // → List<{endpoint, band}>
  3. if empty → NO_BAND / NEED_TIER2
  4. final_band = max_severity(bands)  // E > D > C > B > A
輸出: { final_band, breakdown[], excluded[], warnings[] }
```

> **待確認**：請提供 Excel 檔或匯出之映射表，作為 **單一真實來源（SSOT）** 回歸測試基準。

### 3.4 建議技術棧（待決議）

| 方案 | 優點 | 考量 |
|------|------|------|
| **Web（React / Vue）+ API** | 易部署、易更新映射表、手機可用 | 需決定是否必須離線 |
| **PWA** | 可快取、接近離線 | 首次仍需網路（若要做線上查詢） |
| **Electron 桌面** | 企業內網、完全離線可行 | 發佈與更新成本較高 |
| **純靜態網頁 + JSON 映射** | 最簡、無後端 | PEL 即時查詢需另做外掛或手動 |

**建議 MVP**：Web 單頁應用 + **內建完整 Table 2-1 JSON**（離線可算 Tier I）+ PEL 查詢為 **可選線上增強**。

---

## 4. 網路與外部依賴

### 4.1 功能與連線需求

| 功能 | 是否需網路 | 說明 |
|------|------------|------|
| Tier I 計算（GHS → Band） | **否** | 映射表可內建於 app |
| 我國法定 PEL 查詢 | **建議可選** | 法規站無官方穩定 API；見 4.2 |
| GESTIS / ECHA 查詢 | **建議可選** | 多為網頁或需爬蟲／第三方 API |
| 軟體更新 / 映射表版本 | **是**（若雲端更新） | 可用版本號 + 手動匯入 JSON |
| 使用者帳號 / 雲端同步 | **是** | 僅在多使用者或稽核需求時 |

### 4.2 外部資料整合風險

| 來源 | 挑戰 | 可行策略 |
|------|------|----------|
| [law.moj.gov.tw](https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=N0060004) | 無公開 REST API、HTML 結構可能變動 | **手動確認 + 本機維護 PEL 表**；或定期 ETL 更新（需法遵審核） |
| [GESTIS](https://ilv.ifa.dguv.de/) | 以德語／英語為主；查詢介面為網頁 | 深連結開啟 + 使用者回填；或授權資料快照 |
| ECHA / REACH | 資料量大 | 僅在 Tier II+ 或 CAS 查 GHS 時考慮 |

### 4.3 建議連線模式

1. **離線優先（Offline-first）**  
   - Tier I 100% 本地運算  
   - PEL：使用者勾選「已查無／已有」並填寫來源備註  

2. **線上增強（Online-enhanced）**  
   - 一鍵開啟法規／GESTIS 查詢頁（新分頁）  
   - 未來：若取得合法資料集，再做 CAS 自動比對  

3. **企業內網部署**  
   - 無外網時僅使用內建映射與內部 PEL 表  

> **待確認**：是否必須「自動」查出我國 PEL，還是可接受 **引導式手動確認**（與 Excel 使用方式可能一致）？

---

## 5. 資料模型（草案）

### 5.1 單次評估 `Assessment`

| 欄位 | 類型 | 說明 |
|------|------|------|
| id | uuid | |
| substance_name | string | 化學品名稱 |
| cas_rn | string? | CAS 號（可選） |
| pel_tw_status | enum | `found` / `not_found` / `skipped` |
| pel_tw_value | string? | 法定 PEL 與單位 |
| pel_intl_status | enum | 同上 |
| pel_intl_source | string? | 如 GESTIS |
| ghs_inputs | HCode[] / Category[] | |
| tier1_result | Band? | A–E 或 null |
| endpoint_breakdown | EndpointResult[] | 各終點映射 |
| excluded_codes | string[] | 排除原因 |
| final_rationale | text | 自動產生說明 |
| created_at | datetime | |
| created_by | string? | 若有多使用者 |

### 5.2 映射表 `Tier1Mapping`（需自 Excel 匯出）

| 欄位 | 說明 |
|------|------|
| h_code | 如 H372 |
| ghs_category | 如 STOT RE Cat.1 |
| health_endpoint | 9 大終點之一 |
| assigned_band | A–E |
| notes | 不適用、特殊規則 |

---

## 6. 與現有 Excel 的對齊

### 6.1 需要您提供的素材

- [ ] Excel 檔（含巨集）或 **無巨集** 的計算表匯出  
- [ ] Table 2-1 完整映射（若 Excel 有增修 NIOSH 原文）  
- [ ] 範例案例 3–5 筆（輸入 H-code → 預期 Band）用於自動測試  
- [ ] UI 上需顯示的中英術語偏好（職安衛現場用語）

### 6.2 驗收標準（建議）

- 所有 Excel 範例案例與 app 輸出 **Band 一致**  
- 排除 H-code **不得** 參與最終 Band  
- 多終點取最嚴苛 **與文件範例一致**  
- 結果頁含 **方法限制** 與 **資料來源** 聲明  

---

## 7. 分階段實施建議

| 階段 | 範圍 | 交付 |
|------|------|------|
| **Phase 0** | 需求凍結、Excel 對照表、測試案例 | 本文件定稿 + `tier1-mapping.json` |
| **Phase 1 (MVP)** | Tier I 精靈 + 離線計算 + 結果匯出（PDF/CSV） | 可取代 Excel 日常篩選 |
| **Phase 2** | 我國 PEL 本機表 + CAS 搜尋；GESTIS 深連結 | 減少手動查法規時間 |
| **Phase 3** | Tier II / III、批次、SDS 輔助解析 | 進階使用者 |
| **Phase 4** | 多使用者、稽核 log、企業 SSO | 若組織需要 |

---

## 8. 法遵、安全與免責

- 工具輸出為 **風險管理決策輔助**，不構成法律或專業意見。  
- PEL 與 GHS 資料應由 **合格人員** 核對 SDS 與官方來源。  
- 若儲存化學品清單，需考慮 **個資／商業機密** 與存放位置（本機 vs 雲端）。  

> **待確認**：是否需要正式免責文案（中英）？是否需主管機關或客戶 Logo／版本號？

---

## 9. 待確認事項（請直接在本節回覆）

### 9.1 產品與使用者

1. **主要使用者**：僅職安衛主管，或現場人員也會用？  
2. **使用情境**：單一物質即時評估 / 批次清單 / 報告給長官或客戶？  
3. **語言**：介面僅繁中、或需英德（對照 GESTIS）？  

### 9.2 平台與部署

4. **平台**：Web、Windows 桌面、手機 App，或皆可？  
5. **部署**：公開網站、企業內網、或單機離線？  
6. **是否必須完全離線** 才能使用核心功能？  

### 9.3 功能範圍

7. **PEL 查詢**：自動比對 vs 引導開啟法規網頁 + 手動勾選？  
8. **第一版是否只做 Tier I**，還是要預留 Tier II 入口（可先灰顯）？  
9. **是否需要** 登入、專案／廠區、多人協作、歷史紀錄？  
10. **匯出**：PDF 報告、Excel、Word，或列印友善頁即可？  

### 9.4 資料與維護

11. 是否可提供 **Excel 檔** 作為邏輯基準？  
12. 我國 PEL 表是否由您方 **定期提供更新檔**（CSV），而非程式爬法規站？  
13. 映射表更新頻率：跟 NIOSH 原文 / 僅跟 Excel 版？  

### 9.5 設計與品牌

14. 是否有 CI（Logo、色票）或參考網站？  
15. 無障礙或字級需求（現場平板）？  

---

## 10. 建議的專案目錄結構（開發用，可調整）

```
OEB/
├── README.md                    # 本文件（需求與架構）
├── data/
│   ├── tier1-mapping.json       # Table 2-1 映射（自 Excel 匯出）
│   ├── excluded-h-codes.json
│   └── pel-tw.snapshot.csv      # （可選）我國 PEL 快照
├── tests/
│   └── tier1-cases.json         # 回歸測試案例
├── reference/                   # （可選）Excel 原版、NIOSH PDF
└── app/                         # 實際前端/後端原始碼（技術棧定案後建立）
```

---

## 11. 修訂紀錄

| 日期 | 版本 | 變更 |
|------|------|------|
| 2026-05-16 | v0.1 | 初稿：依您提供之 Tier I 說明整理 |

---

## 12. 下一步

1. 您回覆 **§9 待確認事項**（可逐條簡答）。  
2. 提供 **Excel 工具** 與 **2–3 個實際評估案例**。  
3. 定案 MVP 後，自 `tier1-mapping.json` + 測試案例開始實作，確保與 Excel **位元級一致** 的業務結果。  

如有補充（Tier II 構想、組織內 OEL 資料庫、與 ERP/化學品管理系統整合），請直接 append 於本文件 §9 之後。
