import type { AppLanguage } from '../i18n/messages'
import { t } from '../i18n/messages'

const copy = {
  'zh-TW': {
    back: '上一步',
    next: '下一步',
    finish: '完成教學',
    exit: '退出',
    steps: [
      ['認識範例', '這筆虛構資料已填好名稱與 CAS。正式評估時，請先核對 SDS 上的物質身分。'],
      ['查核 OEL', '點 CAS 旁的 OEL 狀態。這次練習請選「已查核，無適用 OEL」；正式評估若有適用限值，應優先參考。'],
      ['選擇型態與 H statement', '將物理型態選為「氣體／蒸氣」，再選 H332。物理型態決定濃度區間的單位，H statement 用於分級。'],
      ['評估並閱讀結果', '按「全部評估」，再點化學品名稱展開明細。練習會得到 C 級與 Tier II 指引，正式評估也可下載 PDF。'],
    ],
  },
  en: {
    back: 'Back',
    next: 'Next',
    finish: 'Finish tutorial',
    exit: 'Exit',
    steps: [
      ['Review the sample', 'The name and CAS are prefilled with fictional data. For a real assessment, verify the substance identity against the SDS.'],
      ['Check for an OEL', 'Open the OEL status beside CAS and choose “Checked: no applicable OEL” for this exercise. Use any applicable limit first in a real assessment.'],
      ['Choose the form and H statement', 'Choose “Gas / vapor” and select H332. Physical form determines the concentration units. The H statement is used to assign the band.'],
      ['Run the assessment', 'Select “Assess all”, then select the substance name to open the details. The exercise shows band C and Tier II guidance. You can download a PDF in a real assessment.'],
    ],
  },
}

const settingsSteps = {
  'zh-TW': [
    ['維護 H-code 映射', '這裡是練習設定，修改不會寫入正式設定。可試著新增 H315、GHS 類別 2、健康終點「皮膚腐蝕／刺激」、Band C，或搜尋並編輯既有映射。'],
    ['維護排除碼', '找到 H304，試著開啟編輯或在練習清單刪除它。正式使用時，引擎會略過排除清單中的 H-code。'],
    ['維護台灣 PEL CAS', '可在練習清單新增或編輯 CAS。正式評估命中此清單時，會先提示查閱台灣法定 PEL。'],
    ['查看版本資訊', '映射、排除碼與 PEL 清單各有版本，可用來辨識組織發行的設定。試著在練習中調整版本標籤。'],
    ['匯入與匯出', '回到正式設定頁後，可匯入組織的 .oeb.json，或匯出目前設定作備份。完成教學會丟棄本次練習變更。'],
  ],
  en: [
    ['Manage H-code mappings', 'Changes here are for practice and will not affect your settings. Try adding H315, GHS category 2, endpoint “Skin corrosion/irritation”, and band C, or find and edit an existing mapping.'],
    ['Manage excluded codes', 'Find H304 and try editing or removing it from the practice list. In an assessment the engine skips H-codes on the exclusion list.'],
    ['Manage Taiwan PEL CAS numbers', 'Try adding or editing a CAS number in the practice list. A match in a real assessment directs users to the Taiwan PEL first.'],
    ['Review version information', 'Mapping, exclusion, and PEL lists have separate versions so you can identify an organization’s configuration release. Try editing a practice version label.'],
    ['Import and export', 'In your regular settings, import your organization’s .oeb.json or export your current configuration as a backup. Finishing discards all practice changes.'],
  ],
}

interface Props {
  lang: AppLanguage
  kind?: 'assessment' | 'settings'
  step: number
  ready: boolean
  onBack: () => void
  onNext: () => void
  onExit: () => void
}

export function TutorialPanel({ lang, kind = 'assessment', step, ready, onBack, onNext, onExit }: Props) {
  const labels = copy[lang]
  const steps = kind === 'settings' ? settingsSteps[lang] : labels.steps
  const [title, instruction] = steps[step]
  const lastStep = step === steps.length - 1

  return (
    <aside className="assessment-tutorial" aria-label={t(lang, 'assess.tutorial')}>
      <div aria-live="polite">
        <strong>{step + 1} / {steps.length} · {title}</strong>
        <p>{instruction}</p>
      </div>
      <div className="assessment-tutorial-actions">
        <button type="button" className="btn btn-secondary" onClick={onExit}>{labels.exit}</button>
        {step > 0 && <button type="button" className="btn btn-secondary" onClick={onBack}>{labels.back}</button>}
        <button type="button" className="btn btn-primary" disabled={!ready} onClick={onNext}>
          {lastStep ? labels.finish : labels.next}
        </button>
      </div>
    </aside>
  )
}
