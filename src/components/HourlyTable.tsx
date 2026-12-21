import type { DayRating, HourForecast, Impact } from '../types'
import { starsFor, type WgLimits } from '../services/windguru'
import { useI18n } from '../i18n'
import { dirLabel } from '../lib/geo'
import { scoreClass, windClass } from '../lib/classes'
import { WindArrow } from './ui'
import { MODEL_INFO, modelLabel } from '../services/weather'
import type { Region } from '../data/regions'

export function HourlyTable({ rating, region, wgLimits, showImpact = false }: { rating: DayRating; region: Region; wgLimits?: WgLimits | null; showImpact?: boolean }) {
  const { t, dir } = useI18n()
  if (rating.hours.length === 0) return <p className="muted">{t('table.none')}</p>
  return (
    <>
    <div className="table-wrap">
      <table className="hourly">
        <thead>
          <tr>
            <th>{t('table.hour')}</th>
            <th className="t-score">{t('table.score')}</th>
            <th>{t('table.wind')}</th>
            <th>{t('table.gust')}</th>
            <th>{t('table.dir')}</th>
            <th>{t('table.conf')}</th>
            <th>{t('table.kite')}</th>
            <th>{t('table.air')}</th>
            <th>{t('table.rain')}</th>
            {wgLimits && <th title={t('wg.colTip', { limits: wgLimits.join(' / ') })}>{t('wg.col')}</th>}
          </tr>
        </thead>
        <tbody>
          {rating.hours.map((r) => {
            const inWin = rating.window && r.hour.hour >= rating.window.start && r.hour.hour < rating.window.end
            const imp = (c: keyof typeof r.impacts) => (showImpact ? <ImpactTag value={r.impacts[c]} /> : null)
            const title = r.warnings.map((w) => t(`warn.${w}`, { dir: dir(dirLabel(r.hour.dir)) })).join(' · ')
            return (
              <tr key={r.hour.time} className={inWin ? 'in-window' : ''} title={title}>
                <td className="t-hour">{r.hour.hour}h</td>
                <td className="t-score">
                  <span className={`score-dot ${scoreClass(r.score)}`}>{r.rideable ? r.score.toFixed(1) : '✕'}</span>
                  {showImpact && typeof r.impacts.level === 'number' && r.impacts.level !== 0 && (
                    <span title={t('crit.level')}><ImpactTag value={r.impacts.level} /></span>
                  )}
                </td>
                <td><span className={`wpill ${windClass(r.hour.wind)}`}>{Math.round(r.hour.wind)}</span>{imp('wind')}</td>
                <td><span className={`wpill ${windClass(r.hour.gust)}`}>{Math.round(r.hour.gust)}</span>{imp('gust')}</td>
                <td className={`dir-${r.dirOk}`}><WindArrow dir={r.hour.dir} />{imp('dir')}</td>
                <ConfCell h={r.hour} />
                <td>
                  {r.rideable && r.kite.owned ? (
                    <span className={`kite-tag fit-${r.kite.fit}`}>{r.kite.owned} m²</span>
                  ) : (
                    <span className="muted small" title={t('fact.kiteIdeal', { size: r.kite.ideal.toFixed(1) })}>—</span>
                  )}
                  {imp('kite')}
                </td>
                <td>{Math.round(r.hour.temp)}°{imp('temp')}</td>
                <td className={r.hour.rainProb >= 50 ? 'rain-high' : ''}>
                  {r.hour.rainProb}%{r.hour.rain > 0.1 ? <span className="muted small"> {r.hour.rain.toFixed(1)}mm</span> : null}
                  {imp('rain')}
                </td>
                {wgLimits && <WgCell stars={starsFor(r.hour.wind, wgLimits)} />}
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
      <p className="legend small muted">
        {t('legend.prefix')} <span className="fit-ideal kite-tag">{t('legend.ideal')}</span>{' '}
        <span className="fit-surtoile kite-tag">{t('legend.over')}</span>{' '}
        <span className="fit-soustoile kite-tag">{t('legend.under')}</span> {t('legend.suffix')}
      </p>
      <p className="legend small muted">{t('conf.legend', { main: region.models.main.map(modelLabel).join(' → '), alt: region.models.alt.map(modelLabel).join(' → ') })}</p>
      {showImpact && <p className="legend small muted">{t('legend.impact')}</p>}
    </>
  )
}

function ConfCell({ h }: { h: HourForecast }) {
  const { t, dir } = useI18n()
  const m = MODEL_INFO[h.model]
  const detail = h.alt
    ? t('conf.detail', {
        main: m.name, res: m.res, wind: Math.round(h.wind), dir: dir(dirLabel(h.dir)),
        alt: MODEL_INFO[h.alt.model].name, altRes: MODEL_INFO[h.alt.model].res,
        altWind: Math.round(h.alt.wind), altDir: dir(dirLabel(h.alt.dir)),
      })
    : t('conf.only', { main: m.name, res: m.res })
  const title = `${t(`conf.${h.confidence ?? 'none'}`)}\n${detail}`
  return (
    <td className="conf-cell" title={title}>
      {h.confidence ? <span className={`conf-dot conf-${h.confidence}`} /> : <span className="muted">–</span>}
      {m.res && <span className="muted small"> {m.res}</span>}
    </td>
  )
}

function WgCell({ stars }: { stars: number }) {
  return (
    <td className="wg-cell" title={`${stars} / 3`}>
      <span className="wg-on">{'★'.repeat(stars)}</span>
      <span className="wg-off">{'★'.repeat(3 - stars)}</span>
    </td>
  )
}

function ImpactTag({ value }: { value: Impact | undefined }) {
  if (value === undefined) return null
  if (value === 'block') return <span className="impact block">✕</span>
  const v = Math.round(value * 10) / 10
  const cls = v > 0 ? 'pos' : v < 0 ? 'neg' : 'zero'
  return <span className={`impact ${cls}`}>{v > 0 ? `+${v}` : v < 0 ? `−${-v}` : '0'}</span>
}
