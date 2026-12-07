export type AppLanguage = 'zh-TW' | 'en'

export type MessageKey =
  | 'brandSub'
  | 'nav.assess'
  | 'nav.menu'
  | 'nav.method'
  | 'nav.tier2'
  | 'nav.settings'
  | 'lang.zh'
  | 'lang.en'
  | 'lang.label'
  | 'assess.title'
  | 'assess.lede'
  | 'assess.itemNo'
  | 'assess.itemNoOptional'
  | 'assess.auto'
  | 'assess.name'
  | 'assess.namePh'
  | 'assess.cas'
  | 'assess.hMulti'
  | 'assess.hPick'
  | 'assess.hNone'
  | 'assess.run'
  | 'assess.addRow'
  | 'assess.paste'
  | 'assess.pasteClose'
  | 'assess.loadSamples'
  | 'assess.clear'
  | 'assess.pasteHelp'
  | 'assess.applyPaste'
  | 'assess.pasteEmpty'
  | 'assess.pasteBad'
  | 'assess.needOne'
  | 'assess.needNameCas'
  | 'assess.results'
  | 'assess.resultsLede'
  | 'assess.colItem'
  | 'assess.colName'
  | 'assess.colCas'
  | 'assess.colResult'
  | 'assess.colBand'
  | 'assess.pdfOne'
  | 'assess.pdfAll'
  | 'assess.pdfBusy'
  | 'assess.pdfFail'
  | 'assess.pdfNote'
  | 'assess.hPrefix'
  | 'assess.endpoint'
  | 'assess.excluded'
  | 'assess.needGestis'
  | 'assess.pelLink'
  | 'method.title'
  | 'method.lede'
  | 'method.order'
  | 'method.order1'
  | 'method.order2'
  | 'method.order3'
  | 'method.order4'
  | 'method.physicalForm'
  | 'method.physicalFormBody'
  | 'method.physicalFormParticulate'
  | 'method.physicalFormVapor'
  | 'method.physicalFormUnknown'
  | 'method.limits'
  | 'method.limit1'
  | 'method.limit2'
  | 'method.limit3'
  | 'method.exclude'
  | 'method.excludeBody'
  | 'method.data'
  | 'method.configNote'
  | 'method.disclaimer'
  | 'method.disclaimerBody'
  | 'tier2.title'
  | 'tier2.lede'
  | 'tier2.what'
  | 'tier2.whatBody'
  | 'tier2.steps'
  | 'tier2.step1'
  | 'tier2.step2'
  | 'tier2.step3'
  | 'tier2.examples'
  | 'tier2.examplesBody'
  | 'tier2.carcinogenicity'
  | 'tier2.genotoxicity'
  | 'tier2.skin'
  | 'tier2.eye'
  | 'tier2.exampleResult'
  | 'tier2.technicalReport'
  | 'tier2.notes'
  | 'tier2.note1'
  | 'tier2.note2'
  | 'settings.title'
  | 'settings.lede'
  | 'settings.source'
  | 'settings.builtin'
  | 'settings.local'
  | 'settings.mappingCount'
  | 'settings.excludeCount'
  | 'settings.pelCount'
  | 'settings.sparse'
  | 'settings.tab.mapping'
  | 'settings.tab.excluded'
  | 'settings.tab.pel'
  | 'settings.tab.meta'
  | 'settings.tab.files'
  | 'settings.import'
  | 'settings.export'
  | 'settings.restore'
  | 'settings.largeOn'
  | 'settings.largeOff'
  | 'settings.exported'
  | 'settings.importOk'
  | 'settings.importCancel'
  | 'settings.importFail'
  | 'settings.importJsonFail'
  | 'settings.restored'
  | 'settings.largeOnOk'
  | 'settings.largeOffOk'
  | 'settings.loadOrder'
  | 'settings.addMapping'
  | 'settings.editMapping'
  | 'settings.hOption'
  | 'settings.hOptionPh'
  | 'settings.ghs'
  | 'settings.ghsPh'
  | 'settings.healthEndpoint'
  | 'settings.healthEndpointPh'
  | 'settings.chooseEndpoint'
  | 'settings.customEndpoint'
  | 'settings.notes'
  | 'settings.cancelEdit'
  | 'settings.searchMapping'
  | 'settings.searchPh'
  | 'settings.colH'
  | 'settings.colEndpoint'
  | 'settings.noData'
  | 'settings.value'
  | 'settings.schemaReadonly'
  | 'settings.saveVersions'
  | 'settings.lastImport'
  | 'settings.versionUpdated'
  | 'settings.mappingFieldsRequired'
  | 'settings.invalidTier1Mapping'
  | 'settings.hDup'
  | 'settings.mappingAdded'
  | 'settings.mappingUpdated'
  | 'settings.mappingDeleted'
  | 'settings.confirmImport'
  | 'settings.confirmImportCur'
  | 'settings.confirmImportNew'
  | 'settings.confirmImportRows'
  | 'settings.confirmRestore'
  | 'settings.confirmDeleteMapping'
  | 'settings.confirmDeleteItem'
  | 'settings.enterValue'
  | 'settings.alreadyExists'
  | 'settings.itemAdded'
  | 'settings.itemUpdated'
  | 'settings.itemDeleted'
  | 'settings.excludedTitle'
  | 'settings.excludedHint'
  | 'settings.excludedLabel'
  | 'settings.excludedPh'
  | 'settings.pelTitle'
  | 'settings.pelHint'
  | 'settings.pelLabel'
  | 'settings.pelPh'
  | 'settings.addWithTitle'
  | 'settings.editN'
  | 'engine.pel'
  | 'engine.missingH'
  | 'engine.notApplicable'
  | 'engine.finalBand'
  | 'engine.noBandUnmapped'
  | 'engine.noBandEmpty'
  | 'engine.excludeSeriesPhys'
  | 'engine.excludeSeriesEnv'
  | 'engine.excludeList'
  | 'assess.form'
  | 'assess.tutorial'
  | 'assess.practiceSubstance'
  | 'assess.sources'
  | 'assess.oelCheck'
  | 'assess.oel.unchecked'
  | 'assess.oel.none_found'
  | 'assess.oel.found'
  | 'assess.oelSource'
  | 'assess.ghsSource'
  | 'assess.oelPending'
  | 'engine.oelFound'
  | 'assess.unmapped'
  | 'assess.nioshTier2'
  | 'engine.tier2Required'
  | 'engine.tier2Optional'
  | 'assess.formUnknown'
  | 'assess.particulate'
  | 'assess.vapor'
  | 'band.A'
  | 'band.B'
  | 'band.C'
  | 'band.D'
  | 'band.E'
  | 'done'
  | 'cancel'
  | 'edit'
  | 'delete'
  | 'save'
  | 'add'
  | 'clear'

const zh: Record<MessageKey, string> = {
  brandSub: '職業暴露分級工具',
  'nav.assess': '評估',
  'nav.menu': '選單',
  'nav.method': 'Tier I 使用說明',
  'nav.tier2': 'Tier II 使用說明及範例',
  'nav.settings': '設定',
  'lang.zh': '中文',
  'lang.en': 'English',
  'lang.label': '語言',
  'assess.title': '批次評估',
  'assess.lede':
    '條列輸入多筆化學品，一次全部計算。紅色星號（*）代表必填，請填寫化學品名稱與 CAS NO.。項次可留空，評估時自動編號。H statement 選項依目前設定檔列出，含 GHS 類別細項。沒有危害聲明時選「無」。',
  'assess.itemNo': '項次（選填）',
  'assess.itemNoOptional': '項次',
  'assess.auto': '自動',
  'assess.name': '化學品名稱',
  'assess.namePh': '名稱',
  'assess.cas': 'CAS NO.',
  'assess.hMulti': 'H statement（多選）',
  'assess.hPick': '點選 H statement…',
  'assess.hNone': '無',
  'assess.run': '全部評估',
  'assess.addRow': '新增一列',
  'assess.paste': '貼上清單',
  'assess.pasteClose': '關閉貼上',
  'assess.loadSamples': '載入測試案例',
  'assess.clear': '清空',
  'assess.pasteHelp':
    '每行一筆：項次［Tab 或 |］名稱［Tab 或 |］CAS［Tab 或 |］H statements（可貼 H314;H318）',
  'assess.applyPaste': '套用貼上內容',
  'assess.pasteEmpty': '貼上內容是空的',
  'assess.pasteBad': '格式不符：{line}…（至少需要：項次、名稱、CAS）',
  'assess.needOne': '請至少填寫一筆化學品',
  'assess.needNameCas': '必填欄位不完整（名稱、CAS）',
  'assess.results': '批次結果',
  'assess.resultsLede': '點列可展開終點拆解；可一次下載全部 PDF 報告。',
  'assess.colItem': '項次',
  'assess.colName': '化學品',
  'assess.colCas': 'CAS',
  'assess.colResult': '結果',
  'assess.colBand': 'Band',
  'assess.pdfOne': '下載單筆 PDF',
  'assess.pdfAll': '下載全部 PDF',
  'assess.pdfBusy': '產生中…',
  'assess.pdfFail': 'PDF 下載失敗，請再試一次',
  'assess.pdfNote': '會直接觸發瀏覽器下載 PDF（不開新視窗）。繁中離線可用。',
  'assess.hPrefix': 'H：',
  'assess.endpoint': '終點拆解',
  'assess.excluded': '已排除項目',
  'assess.needGestis': '或請查詢德國 GESTIS 資料庫',
  'assess.pelLink': '請參考：勞工作業場所容許暴露標準',
  'method.title': 'Tier I 使用說明',
  'method.lede':
    '本工具依 NIOSH OEB Tier I 精神，以 GHS H-statement 進行定性篩選；適用於缺乏 OEL 的化學物質。',
  'method.order': '決策順序',
  'method.order1': 'CAS 在我國法定 PEL 清單 → 引導參考勞工作業場所容許暴露標準',
  'method.order2': '未輸入 H statement → 無法推估',
  'method.order3': 'H statement 為「無」→ 不適用 Tier I',
  'method.order4': '其餘 → 排除低關聯危害後，取最嚴苛 Band（E > D > C）',
  'method.physicalForm': '如何選擇物理型態',
  'method.physicalFormBody': '依物質在實際作業中進入空氣的型態選擇。可參考 SDS，並確認操作條件下會產生粉塵、微粒、氣體或蒸氣。物理型態決定顯示的濃度區間與單位，Band 仍由 H statement 判定。',
  'method.physicalFormParticulate': '粉塵／微粒以 mg/m³ 表示。例如作業會產生粉塵時，C 級對應 > 0.1 至 ≤ 1 mg/m³。',
  'method.physicalFormVapor': '氣體／蒸氣以 ppm 表示。例如液體揮發造成蒸氣暴露時，C 級對應 > 1 至 ≤ 10 ppm。',
  'method.physicalFormUnknown': '型態尚未確認時可選「未指定」。結果與 PDF 會並列兩種參考區間，使用前請依作業情境確認適用區間。',
  'method.limits': 'Tier I 限制',
  'method.limit1': '可能高估危害；無法分配 A／B 級',
  'method.limit2': '無可用 GHS／H-statement 時無法完成 Tier I',
  'method.limit3': '僅為風險管理起點，非終局定量評估',
  'method.exclude': '排除 H-code',
  'method.excludeBody': '物理危害 H200 系列、環境危害 H400 系列，以及：',
  'method.data': '對照資料',
  'method.configNote':
    '公開站僅內建精簡示範映射。組織完整 H→Band 規則（含等級細項）請以設定檔 .oeb.json 匯入；請勿將完整對照表提交至公開 git。',
  'method.disclaimer': '免責聲明',
  'method.disclaimerBody':
    '工具輸出為風險管理決策輔助，不構成法律或專業意見。PEL 與 GHS 資料應由合格人員核對 SDS 與官方來源。',
  'tier2.title': 'Tier II 使用說明及範例',
  'tier2.lede': 'Tier II 適用於缺乏權威職業暴露限值（OEL）的物質。Tier I 結果為 C、D 級或資料不足時，可接續 Tier II。',
  'tier2.what': '什麼是 Tier II',
  'tier2.whatBody': 'Tier II 使用權威資料庫的定性與定量毒理證據，逐一評估九項健康終點：致癌性、生殖與發育毒性、重複暴露特定標的器官毒性、基因毒性、呼吸道致敏、皮膚致敏、急性毒性、皮膚腐蝕／刺激及眼睛損傷／刺激。整體分級可為 A 至 E。',
  'tier2.steps': '使用步驟',
  'tier2.step1': '確認物質名稱、CAS 和暴露型態，並查核既有 OEL。依 NIOSH Table B-2 所列來源蒐集各終點的資料，保留來源、暴露途徑、效應和單位。',
  'tier2.step2': '依 Table B-4 判定各有足夠證據的終點級距，依 Table B-1 為各終點記錄終點判定分數（EDS）。沒有適用資料的終點記為 0 分，保留為未分級。',
  'tier2.step3': '加總 EDS 得到總判定分數（TDS）。TDS 達 30 分時，採最嚴格的終點分級。任一終點為 E 時，可直接判整體 E 級，不受 30 分門檻限制。其餘未達門檻者須補資料或進一步評估。',
  'tier2.examples': '範例',
  'tier2.examplesBody': 'NIOSH 附錄 D 的範例為 Benzo(k)fluoranthene（CAS 207-08-9）。致癌性採定量證據，基因毒性依陽性結果判為 E 級。四項有資料的終點如下。',
  'tier2.carcinogenicity': '致癌性',
  'tier2.genotoxicity': '基因毒性',
  'tier2.skin': '皮膚腐蝕／刺激',
  'tier2.eye': '眼睛損傷／刺激',
  'tier2.exampleResult': '其餘五項終點無可用資料，EDS 為 0。TDS 為 30 + 5 + 5 + 5 = 45 分，整體由基因毒性決定為 Band E。以粉塵／微粒型態評估時，對應濃度區間為 ≤ 0.01 mg/m³。',
  'tier2.technicalReport': 'NIOSH 技術報告 2019-132（附錄 B）',
  'tier2.notes': '注意事項',
  'tier2.note1': 'TDS 衡量資料充分性。資料不足時，應保留未分級狀態，避免將缺漏視為低危害。',
  'tier2.note2': 'OEB 是空氣中暴露濃度的分級區間。已有適用 OEL 時應以該限值為準，並搭配現場暴露評估。',
  'settings.title': '設定',
  'settings.lede':
    '可在此切換語言、維護對照資料，或匯入／匯出 .oeb.json。完整 know-how 建議只放本機，勿推上公開 repo。',
  'settings.source': '來源',
  'settings.builtin': '內建預設（公開精簡）',
  'settings.local': '本機／已匯入',
  'settings.mappingCount': '映射',
  'settings.excludeCount': '排除',
  'settings.pelCount': 'PEL',
  'settings.sparse':
    '目前映射較精簡。可在「H→Band 映射」手動新增，或於「匯入／匯出」載入完整設定檔。',
  'settings.tab.mapping': 'H→Band 映射',
  'settings.tab.excluded': '排除碼',
  'settings.tab.pel': 'PEL CAS',
  'settings.tab.meta': '版本資訊',
  'settings.tab.files': '匯入／匯出',
  'settings.import': '匯入設定檔',
  'settings.export': '匯出設定檔',
  'settings.restore': '恢復預設',
  'settings.largeOn': '開啟大字級',
  'settings.largeOff': '關閉大字級',
  'settings.exported': '已匯出目前設定檔',
  'settings.importOk': '設定檔已匯入並套用',
  'settings.importCancel': '已取消匯入，維持原設定',
  'settings.importFail': '匯入失敗',
  'settings.importJsonFail': '匯入失敗：JSON 格式錯誤',
  'settings.restored': '已恢復內建預設',
  'settings.largeOnOk': '已開啟大字級',
  'settings.largeOffOk': '已關閉大字級',
  'settings.loadOrder':
    '載入順序：內建預設 → localStorage → 匯入／UI 編輯（最高優先）。匯出可備份本機 CRUD 結果。',
  'settings.addMapping': '新增映射',
  'settings.editMapping': '編輯映射 #{n}',
  'settings.hOption': 'H 選項（可含細項）',
  'settings.hOptionPh': '例如 H317 1B（皮膚）',
  'settings.ghs': 'GHS 分類',
  'settings.ghsPh': '例如 Skin Sens. 1B',
  'settings.healthEndpoint': '健康終點',
  'settings.healthEndpointPh': '例如 皮膚致敏',
  'settings.chooseEndpoint': '選擇健康終點',
  'settings.customEndpoint': '自訂健康終點',
  'settings.notes': '備註（選填）',
  'settings.cancelEdit': '取消編輯',
  'settings.searchMapping': '搜尋映射',
  'settings.searchPh': 'H-code / GHS / 終點 / Band',
  'settings.colH': 'H 選項',
  'settings.colEndpoint': '終點',
  'settings.noData': '尚無資料',
  'settings.value': '值',
  'settings.schemaReadonly': 'schemaVersion（唯讀）',
  'settings.saveVersions': '儲存版本資訊',
  'settings.lastImport': '最後匯入／套用：{time}',
  'settings.versionUpdated': '已更新版本資訊',
  'settings.mappingFieldsRequired': '請填寫 H 選項、GHS、健康終點',
  'settings.invalidTier1Mapping': 'H-code、GHS 類別與分級須符合 NIOSH Table 2-1。GHS 欄請包含類別；類別會改變分級時，H 選項也須註明類別（例如 H360 1B）。',
  'settings.hDup': 'H 選項「{code}」已存在（第 {n} 筆）',
  'settings.mappingAdded': '已新增映射',
  'settings.mappingUpdated': '已更新映射',
  'settings.mappingDeleted': '已刪除映射',
  'settings.confirmImport': '確定要以匯入檔覆蓋目前設定？',
  'settings.confirmImportCur': '目前 mappingVersion：{v}',
  'settings.confirmImportNew': '匯入 mappingVersion：{v}',
  'settings.confirmImportRows': '目前映射筆數：{from} → {to}',
  'settings.confirmRestore': '確定恢復內建預設？將清除本機覆蓋設定。',
  'settings.confirmDeleteMapping': '刪除映射「{code}」？',
  'settings.confirmDeleteItem': '刪除「{value}」？',
  'settings.enterValue': '請輸入{label}',
  'settings.alreadyExists': '「{value}」已存在',
  'settings.itemAdded': '已新增{label}',
  'settings.itemUpdated': '已更新{label}',
  'settings.itemDeleted': '已刪除',
  'settings.excludedTitle': '排除 H-code',
  'settings.excludedHint': '整類 H200／H400 由引擎自動排除；此處維護個別排除碼。',
  'settings.excludedLabel': '排除碼',
  'settings.excludedPh': '例如 H303',
  'settings.pelTitle': 'PEL CAS 清單',
  'settings.pelHint': '清單內 CAS 評估時優先顯示「請參考：勞工作業場所容許暴露標準」。',
  'settings.pelLabel': 'CAS',
  'settings.pelPh': '例如 50-00-0',
  'settings.addWithTitle': '新增{title}',
  'settings.editN': '編輯 #{n}',
  'engine.pel': '請參考：勞工作業場所容許暴露標準',
  'engine.missingH': '缺少 H statement，無法進行 OEB 推估',
  'engine.notApplicable': '不適用 OEB Tier I 分類模型',
  'engine.finalBand': 'Tier I 最終分級：{band} 級',
  'engine.noBandUnmapped':
    '無法對應有效健康危害 H-code（未映射：{codes}）。請確認已匯入完整設定檔，或查詢 GESTIS。',
  'engine.noBandEmpty': '輸入之 H-code 皆被排除或無法映射，無法分配 OEB Band。建議查詢 GESTIS。',
  'engine.excludeSeriesPhys': '物理危害（H200 系列）',
  'engine.excludeSeriesEnv': '環境危害（H400 系列）',
  'engine.excludeList': '與職業暴露關聯性低（排除清單）',
  'assess.form': '物理型態',
  'assess.tutorial': '新手教學',
  'assess.practiceSubstance': '練習用化學品',
  'assess.sources': 'OEL 查核與資料來源',
  'assess.oelCheck': 'OEL 查核',
  'assess.oel.unchecked': 'OEL 尚未查核',
  'assess.oel.none_found': '已查核，無適用 OEL',
  'assess.oel.found': '有適用 OEL',
  'assess.oelSource': 'OEL 查核來源或限值',
  'assess.ghsSource': 'SDS 版本或 GHS 來源',
  'assess.oelPending': '暫定分級，請先確認是否有適用 OEL。',
  'engine.oelFound': '已有適用 OEL，請採用查核到的限值。',
  'assess.unmapped': '以下 H-code 未納入判定：{codes}',
  'assess.nioshTier2': 'NIOSH Tier II 評估指引',
  'engine.tier2Required': '如已確認沒有適用 OEL，請接續 Tier II 評估。',
  'engine.tier2Optional': '已達 Tier I 最嚴格的 E 級，可在此結束分級。',
  'assess.formUnknown': '未指定',
  'assess.particulate': '粉塵／微粒',
  'assess.vapor': '氣體／蒸氣',
  'band.A': 'A級：Tier I 通常無法分配（方法論限制）',
  'band.B': 'B級：Tier I 通常無法分配（方法論限制）',
  'band.C': 'C級：粒狀物 > 0.1 至 ≤ 1 mg/m³；氣狀物 > 1 至 ≤ 10 ppm',
  'band.D': 'D級：粒狀物 > 0.01 至 ≤ 0.1 mg/m³；氣狀物 > 0.1 至 ≤ 1 ppm',
  'band.E': 'E級：粒狀物 ≤ 0.01 mg/m³；氣狀物 ≤ 0.1 ppm',
  done: '完成',
  cancel: '取消',
  edit: '編輯',
  delete: '刪除',
  save: '儲存變更',
  add: '新增',
  clear: '清除',
}

const en: Record<MessageKey, string> = {
  brandSub: 'Occupational Exposure Banding',
  'nav.assess': 'Assess',
  'nav.menu': 'Menu',
  'nav.method': 'Tier I Guide',
  'nav.tier2': 'Tier II Guide & Examples',
  'nav.settings': 'Settings',
  'lang.zh': '中文',
  'lang.en': 'English',
  'lang.label': 'Language',
  'assess.title': 'Batch assessment',
  'assess.lede':
    'Enter one or more chemicals and assess them together. A red asterisk (*) marks a required field. Enter the chemical name and CAS number. Item numbers are generated when left blank. H statement options come from the active configuration and include category variants. Choose “None” if there is no hazard statement.',
  'assess.itemNo': 'Item no. (optional)',
  'assess.itemNoOptional': 'Item no.',
  'assess.auto': 'Auto',
  'assess.name': 'Chemical name',
  'assess.namePh': 'Name',
  'assess.cas': 'CAS NO.',
  'assess.hMulti': 'H statements (multi-select)',
  'assess.hPick': 'Select H statements…',
  'assess.hNone': 'None',
  'assess.run': 'Evaluate all',
  'assess.addRow': 'Add row',
  'assess.paste': 'Paste list',
  'assess.pasteClose': 'Close paste',
  'assess.loadSamples': 'Load test cases',
  'assess.clear': 'Clear',
  'assess.pasteHelp':
    'One row per line: item [Tab or |] name [Tab or |] CAS [Tab or |] H statements (e.g. H314;H318)',
  'assess.applyPaste': 'Apply paste',
  'assess.pasteEmpty': 'Paste content is empty',
  'assess.pasteBad': 'Bad format: {line}… (need at least: item, name, CAS)',
  'assess.needOne': 'Please fill at least one chemical row',
  'assess.needNameCas': 'Required fields incomplete (name, CAS)',
  'assess.results': 'Batch results',
  'assess.resultsLede': 'Click a row to expand endpoint details; download PDF for all or one.',
  'assess.colItem': 'Item',
  'assess.colName': 'Chemical',
  'assess.colCas': 'CAS',
  'assess.colResult': 'Result',
  'assess.colBand': 'Band',
  'assess.pdfOne': 'Download PDF (one)',
  'assess.pdfAll': 'Download PDF (all)',
  'assess.pdfBusy': 'Generating…',
  'assess.pdfFail': 'PDF download failed. Please try again.',
  'assess.pdfNote': 'Triggers a direct download (no print window). Works offline with system fonts.',
  'assess.hPrefix': 'H: ',
  'assess.endpoint': 'Endpoint breakdown',
  'assess.excluded': 'Excluded codes',
  'assess.needGestis': 'Or consult the German GESTIS database',
  'assess.pelLink': 'Please refer to: Standards of Permissible Exposure Limits (TW)',
  'method.title': 'Tier I guide',
  'method.lede':
    'This tool follows NIOSH OEB Tier I qualitative screening using GHS H-statements, for substances without an OEL.',
  'method.order': 'Decision order',
  'method.order1': 'CAS on Taiwan PEL list → refer to Permissible Exposure Limits standard',
  'method.order2': 'No H statement → cannot estimate',
  'method.order3': 'H statement is “None” → Tier I not applicable',
  'method.order4': 'Otherwise → exclude low-relevance hazards, then take the most severe band (E > D > C)',
  'method.physicalForm': 'Choosing the physical form',
  'method.physicalFormBody': 'Choose the form in which the substance enters the air during the task. Review the SDS and actual operating conditions. The physical form determines the displayed concentration range and units. The H statements determine the band.',
  'method.physicalFormParticulate': 'Dust and particulates use mg/m³. For example, band C for a dust-generating task is > 0.1 to ≤ 1 mg/m³.',
  'method.physicalFormVapor': 'Gases and vapors use ppm. For example, band C for vapor from an evaporating liquid is > 1 to ≤ 10 ppm.',
  'method.physicalFormUnknown': 'Choose “Unspecified” if the form is still uncertain. The result and PDF show both reference ranges. Confirm which applies to the task before using the result.',
  'method.limits': 'Tier I limitations',
  'method.limit1': 'May overestimate hazard; cannot assign bands A/B',
  'method.limit2': 'Cannot complete Tier I without usable GHS/H-statements',
  'method.limit3': 'A risk-management starting point, not a final quantitative assessment',
  'method.exclude': 'Excluded H-codes',
  'method.excludeBody': 'Physical H200 series, environmental H400 series, and:',
  'method.data': 'Mapping data',
  'method.configNote':
    'The public site only ships a minimal demo mapping. Import a full organizational .oeb.json for complete H→band rules (including category variants). Do not publish full proprietary tables to public git.',
  'method.disclaimer': 'Disclaimer',
  'method.disclaimerBody':
    'Output is decision support only, not legal or professional advice. Qualified personnel should verify PEL and GHS data against SDS and official sources.',
  'tier2.title': 'Tier II guide & examples',
  'tier2.lede': 'Tier II applies to substances without an authoritative occupational exposure limit (OEL). Continue to Tier II when Tier I gives band C or D or lacks sufficient information.',
  'tier2.what': 'What is Tier II',
  'tier2.whatBody': 'Tier II uses qualitative and quantitative toxicology evidence from authoritative sources. It evaluates nine endpoints: carcinogenicity, reproductive and developmental toxicity, specific target organ toxicity from repeated exposure, genotoxicity, respiratory sensitization, skin sensitization, acute toxicity, skin corrosion or irritation, and eye damage or irritation. The overall band can range from A to E.',
  'tier2.steps': 'How to use',
  'tier2.step1': 'Confirm the substance name, CAS number, and physical form, and check for an existing OEL. Gather evidence for each endpoint from the sources in NIOSH Table B-2, recording the source, exposure route, effect, and units.',
  'tier2.step2': 'Use Table B-4 to assign bands where evidence supports a decision. Record each endpoint determinant score (EDS) using Table B-1. Endpoints without applicable data receive zero points and remain unbanded.',
  'tier2.step3': 'Sum the EDS values to obtain the total determinant score (TDS). At 30 points or more, use the most stringent endpoint band. Any endpoint band E establishes an overall band E regardless of TDS. Otherwise, a score below 30 calls for more evidence or further assessment.',
  'tier2.examples': 'Examples',
  'tier2.examplesBody': 'NIOSH Appendix D evaluates benzo(k)fluoranthene (CAS 207-08-9). The carcinogenicity decision uses quantitative evidence. A positive genotoxicity result drives band E. Four endpoints had usable data.',
  'tier2.carcinogenicity': 'Carcinogenicity',
  'tier2.genotoxicity': 'Genotoxicity',
  'tier2.skin': 'Skin corrosion or irritation',
  'tier2.eye': 'Eye damage or irritation',
  'tier2.exampleResult': 'The other five endpoints had no usable data and each scored zero. The TDS is 30 + 5 + 5 + 5 = 45. Genotoxicity determines the overall band E, corresponding to ≤ 0.01 mg/m³ for dust or particulates.',
  'tier2.technicalReport': 'NIOSH Technical Report 2019-132 (Appendix B)',
  'tier2.notes': 'Notes',
  'tier2.note1': 'TDS measures data sufficiency. Leave insufficiently documented endpoints unbanded and treat their hazards as unresolved.',
  'tier2.note2': 'An OEB describes an airborne exposure range. Follow any applicable OEL and use the result alongside a workplace exposure assessment.',
  'settings.title': 'Settings',
  'settings.lede':
    'Switch language, maintain mapping data, or import/export .oeb.json. Keep full know-how local — do not push proprietary bundles to a public repo.',
  'settings.source': 'Source',
  'settings.builtin': 'Built-in (public demo)',
  'settings.local': 'Local / imported',
  'settings.mappingCount': 'Mapping',
  'settings.excludeCount': 'Excluded',
  'settings.pelCount': 'PEL',
  'settings.sparse':
    'Mapping is still sparse. Add rows under “H→Band mapping” or import a full config under Import/Export.',
  'settings.tab.mapping': 'H→Band mapping',
  'settings.tab.excluded': 'Excluded codes',
  'settings.tab.pel': 'PEL CAS',
  'settings.tab.meta': 'Versions',
  'settings.tab.files': 'Import / Export',
  'settings.import': 'Import config',
  'settings.export': 'Export config',
  'settings.restore': 'Restore defaults',
  'settings.largeOn': 'Large text on',
  'settings.largeOff': 'Large text off',
  'settings.exported': 'Config exported',
  'settings.importOk': 'Config imported and applied',
  'settings.importCancel': 'Import cancelled; previous config kept',
  'settings.importFail': 'Import failed',
  'settings.importJsonFail': 'Import failed: invalid JSON',
  'settings.restored': 'Built-in defaults restored',
  'settings.largeOnOk': 'Large text enabled',
  'settings.largeOffOk': 'Large text disabled',
  'settings.loadOrder':
    'Load order: built-in defaults → localStorage → import / UI edits (highest priority). Export backs up local CRUD changes.',
  'settings.addMapping': 'Add mapping',
  'settings.editMapping': 'Edit mapping #{n}',
  'settings.hOption': 'H option (variants OK)',
  'settings.hOptionPh': 'e.g. H317 1B (skin)',
  'settings.ghs': 'GHS category',
  'settings.ghsPh': 'e.g. Skin Sens. 1B',
  'settings.healthEndpoint': 'Health endpoint',
  'settings.healthEndpointPh': 'e.g. skin sensitization',
  'settings.chooseEndpoint': 'Select a health endpoint',
  'settings.customEndpoint': 'Custom health endpoint',
  'settings.notes': 'Notes (optional)',
  'settings.cancelEdit': 'Cancel edit',
  'settings.searchMapping': 'Search mapping',
  'settings.searchPh': 'H-code / GHS / endpoint / Band',
  'settings.colH': 'H option',
  'settings.colEndpoint': 'Endpoint',
  'settings.noData': 'No data',
  'settings.value': 'Value',
  'settings.schemaReadonly': 'schemaVersion (read-only)',
  'settings.saveVersions': 'Save version info',
  'settings.lastImport': 'Last import / apply: {time}',
  'settings.versionUpdated': 'Version info updated',
  'settings.mappingFieldsRequired': 'Fill H option, GHS, and health endpoint',
  'settings.invalidTier1Mapping': 'H-code, GHS category, and band must match NIOSH Table 2-1. Include the category in the GHS field and in the H option when it affects the band (e.g. H360 1B).',
  'settings.hDup': 'H option “{code}” already exists (row {n})',
  'settings.mappingAdded': 'Mapping added',
  'settings.mappingUpdated': 'Mapping updated',
  'settings.mappingDeleted': 'Mapping deleted',
  'settings.confirmImport': 'Overwrite current settings with the imported file?',
  'settings.confirmImportCur': 'Current mappingVersion: {v}',
  'settings.confirmImportNew': 'Import mappingVersion: {v}',
  'settings.confirmImportRows': 'Mapping rows: {from} → {to}',
  'settings.confirmRestore': 'Restore built-in defaults? This clears local overrides.',
  'settings.confirmDeleteMapping': 'Delete mapping “{code}”?',
  'settings.confirmDeleteItem': 'Delete “{value}”?',
  'settings.enterValue': 'Enter {label}',
  'settings.alreadyExists': '“{value}” already exists',
  'settings.itemAdded': 'Added {label}',
  'settings.itemUpdated': 'Updated {label}',
  'settings.itemDeleted': 'Deleted',
  'settings.excludedTitle': 'Excluded H-codes',
  'settings.excludedHint':
    'H200/H400 series are auto-excluded by the engine; maintain individual codes here.',
  'settings.excludedLabel': 'excluded code',
  'settings.excludedPh': 'e.g. H303',
  'settings.pelTitle': 'PEL CAS list',
  'settings.pelHint': 'CAS on this list show the TW PEL reference first.',
  'settings.pelLabel': 'CAS',
  'settings.pelPh': 'e.g. 50-00-0',
  'settings.addWithTitle': 'Add {title}',
  'settings.editN': 'Edit #{n}',
  'engine.pel': 'Please refer to: Standards of Permissible Exposure Limits (Taiwan)',
  'engine.missingH': 'Missing H statement; cannot estimate OEB',
  'engine.notApplicable': 'Not applicable to OEB Tier I classification model',
  'engine.finalBand': 'Tier I final band: {band}',
  'engine.noBandUnmapped':
    'No mappable health H-codes (unmapped: {codes}). Import a full config or consult GESTIS.',
  'engine.noBandEmpty':
    'All H-codes were excluded or unmapped; cannot assign an OEB band. Consult GESTIS.',
  'engine.excludeSeriesPhys': 'Physical hazards (H200 series)',
  'engine.excludeSeriesEnv': 'Environmental hazards (H400 series)',
  'engine.excludeList': 'Low occupational relevance (exclusion list)',
  'assess.form': 'Physical form',
  'assess.tutorial': 'Getting started',
  'assess.practiceSubstance': 'Practice substance',
  'assess.sources': 'OEL check and sources',
  'assess.oelCheck': 'OEL check',
  'assess.oel.unchecked': 'OEL not checked',
  'assess.oel.none_found': 'Checked: no applicable OEL',
  'assess.oel.found': 'Applicable OEL found',
  'assess.oelSource': 'OEL source or limit',
  'assess.ghsSource': 'SDS version or GHS source',
  'assess.oelPending': 'Provisional band. Check whether an applicable OEL exists.',
  'engine.oelFound': 'An applicable OEL exists. Refer to the identified limit.',
  'assess.unmapped': 'H-codes not evaluated: {codes}',
  'assess.nioshTier2': 'NIOSH Tier II guidance',
  'engine.tier2Required': 'Continue to Tier II if no applicable OEL is available.',
  'engine.tier2Optional': 'Band E is the most stringent Tier I band. Banding may stop here.',
  'assess.formUnknown': 'Unspecified',
  'assess.particulate': 'Dust / particulate',
  'assess.vapor': 'Gas / vapor',
  'band.A': 'Band A: Tier I typically cannot assign (method limit)',
  'band.B': 'Band B: Tier I typically cannot assign (method limit)',
  'band.C': 'Band C: particulate > 0.1 to ≤ 1 mg/m³; vapor > 1 to ≤ 10 ppm',
  'band.D': 'Band D: particulate > 0.01 to ≤ 0.1 mg/m³; vapor > 0.1 to ≤ 1 ppm',
  'band.E': 'Band E: particulate ≤ 0.01 mg/m³; vapor ≤ 0.1 ppm',
  done: 'Done',
  cancel: 'Cancel',
  edit: 'Edit',
  delete: 'Delete',
  save: 'Save',
  add: 'Add',
  clear: 'Clear',
}

const catalogs: Record<AppLanguage, Record<MessageKey, string>> = {
  'zh-TW': zh,
  en,
}

export function t(
  lang: AppLanguage,
  key: MessageKey,
  vars?: Record<string, string>,
): string {
  let s = catalogs[lang]?.[key] ?? catalogs['zh-TW'][key] ?? key
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      s = s.replaceAll(`{${k}}`, v)
    }
  }
  return s
}

export function isAppLanguage(v: unknown): v is AppLanguage {
  return v === 'zh-TW' || v === 'en'
}
