import { GESTIS_URL, NIOSH_URL, PEL_TW_URL, DEFAULT_EXCLUDED_H_CODES } from '../data/defaults'

export function MethodPage() {
  return (
    <section className="panel guide-page">
      <h2>Tier I 使用說明</h2>
      <p className="lede">
        本工具依 NIOSH OEB Tier I 精神，以 GHS H-statement 進行定性篩選；適用於缺乏 OEL 的化學物質。
      </p>

      <h3>決策順序</h3>
      <ol className="method-list">
        <li>CAS 在我國法定 PEL 清單 → 引導參考勞工作業場所容許暴露標準</li>
        <li>未輸入 H statement → 無法推估</li>
        <li>H statement 為「無」→ 不適用 Tier I</li>
        <li>其餘 → 排除低關聯危害後，取最嚴苛 Band（E &gt; D &gt; C）</li>
      </ol>

      <h3>Tier I 限制</h3>
      <ul className="method-list">
        <li>可能高估危害；無法分配 A／B 級</li>
        <li>無可用 GHS／H-statement 時無法完成 Tier I</li>
        <li>僅為風險管理起點，非終局定量評估</li>
      </ul>

      <h3>排除 H-code</h3>
      <p>物理危害 H200 系列、環境危害 H400 系列，以及：</p>
      <p>
        <code>{DEFAULT_EXCLUDED_H_CODES.join(', ')}</code>
      </p>

      <h3>資料來源</h3>
      <ul className="method-list">
        <li>
          <a href={PEL_TW_URL} target="_blank" rel="noreferrer">
            勞工作業場所容許暴露標準
          </a>
        </li>
        <li>
          <a href={GESTIS_URL} target="_blank" rel="noreferrer">
            GESTIS
          </a>
        </li>
        <li>
          <a href={NIOSH_URL} target="_blank" rel="noreferrer">
            NIOSH 2019-132
          </a>
        </li>
      </ul>

      <h3>對照資料</h3>
      <p>
        公開站僅內建精簡示範映射。組織完整 H→Band 規則（含等級細項）請以設定檔
        <code>.oeb.json</code> 匯入；請勿將完整對照表提交至公開 git。
      </p>

      <h3>免責聲明</h3>
      <p>
        工具輸出為風險管理決策輔助，不構成法律或專業意見。PEL 與 GHS
        資料應由合格人員核對 SDS 與官方來源。
      </p>
    </section>
  )
}
