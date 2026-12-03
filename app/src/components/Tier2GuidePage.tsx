import type { AppLanguage } from '../i18n/messages'
import { t } from '../i18n/messages'

interface Props {
  lang: AppLanguage
}

/** Placeholder layout for Tier II guide — copy to be filled later. */
export function Tier2GuidePage({ lang }: Props) {
  return (
    <section className="panel guide-page">
      <h2>{t(lang, 'tier2.title')}</h2>
      <p className="lede">{t(lang, 'tier2.lede')}</p>

      <article className="guide-block">
        <h3>{t(lang, 'tier2.what')}</h3>
        <p className="guide-placeholder">{t(lang, 'tier2.whatBody')}</p>
      </article>

      <article className="guide-block">
        <h3>{t(lang, 'tier2.steps')}</h3>
        <ol className="method-list guide-placeholder-list">
          <li>{t(lang, 'tier2.step1')}</li>
          <li>{t(lang, 'tier2.step2')}</li>
          <li>{t(lang, 'tier2.step3')}</li>
        </ol>
      </article>

      <article className="guide-block">
        <h3>{t(lang, 'tier2.examples')}</h3>
        <p className="guide-placeholder">{t(lang, 'tier2.examplesBody')}</p>
      </article>

      <article className="guide-block">
        <h3>{t(lang, 'tier2.notes')}</h3>
        <ul className="method-list guide-placeholder-list">
          <li>{t(lang, 'tier2.note1')}</li>
          <li>{t(lang, 'tier2.note2')}</li>
        </ul>
      </article>
    </section>
  )
}
