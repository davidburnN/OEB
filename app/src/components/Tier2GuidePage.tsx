import type { AppLanguage } from '../i18n/messages'
import { t } from '../i18n/messages'
import { NIOSH_TIER2_URL } from '../data/defaults'

interface Props {
  lang: AppLanguage
}

const exampleEndpoints = [
  { label: 'tier2.carcinogenicity', band: 'D', score: 30 },
  { label: 'tier2.genotoxicity', band: 'E', score: 5 },
  { label: 'tier2.skin', band: 'C', score: 5 },
  { label: 'tier2.eye', band: 'C', score: 5 },
] as const

export function Tier2GuidePage({ lang }: Props) {
  return (
    <section className="panel guide-page">
      <h2>{t(lang, 'tier2.title')}</h2>
      <p className="lede">{t(lang, 'tier2.lede')}</p>

      <article className="guide-block">
        <h3>{t(lang, 'tier2.what')}</h3>
        <p>{t(lang, 'tier2.whatBody')}</p>
      </article>

      <article className="guide-block">
        <h3>{t(lang, 'tier2.steps')}</h3>
        <ol className="method-list">
          <li>{t(lang, 'tier2.step1')}</li>
          <li>{t(lang, 'tier2.step2')}</li>
          <li>{t(lang, 'tier2.step3')}</li>
        </ol>
      </article>

      <article className="guide-block">
        <h3>{t(lang, 'tier2.examples')}</h3>
        <p>{t(lang, 'tier2.examplesBody')}</p>
        <div className="table-scroll">
          <table className="data" aria-label="Benzo(k)fluoranthene (CAS 207-08-9)">
            <thead>
              <tr>
                <th scope="col">{t(lang, 'assess.endpoint')}</th>
                <th scope="col">Band</th>
                <th scope="col">EDS</th>
              </tr>
            </thead>
            <tbody>
              {exampleEndpoints.map(({ label, band, score }) => (
                <tr key={label}>
                  <th scope="row">{t(lang, label)}</th>
                  <td>{band}</td>
                  <td>{score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>{t(lang, 'tier2.exampleResult')}</p>
      </article>

      <article className="guide-block">
        <h3>{t(lang, 'tier2.notes')}</h3>
        <ul className="method-list">
          <li>{t(lang, 'tier2.note1')}</li>
          <li>{t(lang, 'tier2.note2')}</li>
        </ul>
        <ul className="method-list">
          <li>
            <a href="https://www.cdc.gov/niosh/docs/2019-132/pdfs/2019-132.pdf#page=122">
              {t(lang, 'tier2.technicalReport')}
            </a>
          </li>
          <li>
            <a href={NIOSH_TIER2_URL}>NIOSH Tier II e-Tool</a>
          </li>
        </ul>
      </article>
    </section>
  )
}
