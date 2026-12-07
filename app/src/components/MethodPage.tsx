import { GESTIS_URL, NIOSH_URL, PEL_TW_URL, DEFAULT_EXCLUDED_H_CODES } from '../data/defaults'
import type { AppLanguage } from '../i18n/messages'
import { t } from '../i18n/messages'

interface Props {
  lang: AppLanguage
}

export function MethodPage({ lang }: Props) {
  return (
    <section className="panel guide-page">
      <h2>{t(lang, 'method.title')}</h2>
      <p className="lede">{t(lang, 'method.lede')}</p>

      <h3>{t(lang, 'method.order')}</h3>
      <ol className="method-list">
        <li>{t(lang, 'method.order1')}</li>
        <li>{t(lang, 'method.order2')}</li>
        <li>{t(lang, 'method.order3')}</li>
        <li>{t(lang, 'method.order4')}</li>
      </ol>

      <h3>{t(lang, 'method.physicalForm')}</h3>
      <p>{t(lang, 'method.physicalFormBody')}</p>
      <ul className="method-list">
        <li>{t(lang, 'method.physicalFormParticulate')}</li>
        <li>{t(lang, 'method.physicalFormVapor')}</li>
      </ul>
      <p>{t(lang, 'method.physicalFormUnknown')}</p>

      <h3>{t(lang, 'method.limits')}</h3>
      <ul className="method-list">
        <li>{t(lang, 'method.limit1')}</li>
        <li>{t(lang, 'method.limit2')}</li>
        <li>{t(lang, 'method.limit3')}</li>
      </ul>

      <h3>{t(lang, 'method.exclude')}</h3>
      <p>{t(lang, 'method.excludeBody')}</p>
      <p>
        <code>{DEFAULT_EXCLUDED_H_CODES.join(', ')}</code>
      </p>

      <h3>{lang === 'en' ? 'References' : '資料來源'}</h3>
      <ul className="method-list">
        <li>
          <a href={PEL_TW_URL} target="_blank" rel="noreferrer">
            {t(lang, 'assess.pelLink')}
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

      <h3>{t(lang, 'method.data')}</h3>
      <p>{t(lang, 'method.configNote')}</p>

      <h3>{t(lang, 'method.disclaimer')}</h3>
      <p>{t(lang, 'method.disclaimerBody')}</p>
    </section>
  )
}
