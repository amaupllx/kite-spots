// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: blue; icon-glyph: wind;

// KiteSpots – widget iPhone (app Scriptable)
// Affiche les meilleures sessions de kite des prochains jours dans ta zone, avec la même
// note que l'app (vent, rafales, direction, aile, pluie, niveau). Toucher une session ouvre
// l'app directement sur ce spot et ce jour.
//
// Paramètre du widget (appui long sur le widget → Modifier le widget → Parameter) :
//   yeu                          → zone Île d'Yeu
//   suisse:yvonand,cheyres       → zone Suisse, seulement ces spots (identifiants de l'app)
//   (vide)                       → zone et spots de CONFIG ci-dessous

const CONFIG = {
  region: 'suisse', // 'suisse' | 'yeu' | 'dakhla'
  spots: [], // identifiants de spots à suivre ; vide = tous les spots de la zone
  weight: 75, // kg
  board: 'twintip', // 'twintip' | 'surf' | 'foil'
  level: 'intermediaire', // 'debutant' | 'intermediaire' | 'avance'
  kites: [9, 12], // tailles d'ailes possédées (m²)
  days: 3, // horizon : aujourd'hui + 2 jours
  appUrl: 'https://amaupllx.github.io/kite-spots/',
}

// ---------------------------------------------------------------------------------------
// Note des heures : copie de src/lib/rating.ts (tous les critères actifs).

const BOARD_K = { twintip: 2.4, surf: 2.6, foil: 1.5 }
const MIN_WIND = { twintip: 11, surf: 12, foil: 7 }
const MAX_WIND = { debutant: 22, intermediaire: 30, avance: 40 }
const LEVEL_RANK = { debutant: 0, intermediaire: 1, avance: 2 }
const STORM_CODES = new Set([95, 96, 99])
const MIN_HOUR_SCORE = 2

function pickKite(h) {
  const we = Math.max(h.wind + 0.25 * Math.max(0, h.gust - h.wind), 1)
  const ideal = (CONFIG.weight * BOARD_K[CONFIG.board]) / we
  if (!CONFIG.kites.length) return { ideal, owned: null, fit: 'aucune' }
  const best = CONFIG.kites.reduce((a, b) => (Math.abs(Math.log(b / ideal)) < Math.abs(Math.log(a / ideal)) ? b : a))
  const r = best / ideal
  const fit = r >= 0.82 && r <= 1.2 ? 'ideal' : r > 1.2 && r <= 1.45 ? 'surtoile' : r < 0.82 && r >= 0.65 ? 'soustoile' : 'aucune'
  return { ideal, owned: fit === 'aucune' ? null : best, fit }
}

function angleToRange(deg, [from, to]) {
  const norm = (x) => ((x % 360) + 360) % 360
  if (norm(deg - from) <= norm(to - from)) return 0
  const diff = (a, b) => {
    const x = Math.abs(norm(a) - norm(b))
    return Math.min(x, 360 - x)
  }
  return Math.min(diff(deg, from), diff(deg, to))
}

function rateHour(spot, h) {
  const kite = pickKite(h)
  const dist = Math.min(...spot.directions.map((r) => angleToRange(h.dir, r)))
  const dirOk = dist === 0 ? 'bon' : dist <= 25 ? 'limite' : 'mauvais'
  const rideable =
    h.wind >= MIN_WIND[CONFIG.board] &&
    kite.fit !== 'aucune' &&
    dirOk !== 'mauvais' &&
    h.gust <= MAX_WIND[CONFIG.level] + 5 &&
    h.wind <= MAX_WIND[CONFIG.level] &&
    !STORM_CODES.has(h.code)
  let score = 0
  if (rideable) {
    score = 4
    if (kite.fit !== 'ideal') score -= 1.5
    const gf = h.gust / Math.max(h.wind, 1)
    score += gf <= 1.25 ? 1 : gf <= 1.4 ? 0.5 : gf > 1.8 ? -2 : gf > 1.6 ? -1 : 0
    if (dirOk === 'limite') score -= score * 0.35
    score += h.rainProb >= 70 ? -1 : h.rainProb >= 40 ? -0.5 : 0
    if (h.temp < 5) score -= 0.5
    if (LEVEL_RANK[spot.level] > LEVEL_RANK[CONFIG.level]) score -= 1
  }
  return { h, kite, rideable, score: Math.max(0, Math.min(5, score)) }
}

/** Meilleure suite d'heures navigables de la journée (même règle que l'app). */
function bestWindow(spot, hours) {
  const rated = hours.map((h) => rateHour(spot, h))
  const good = (r) => r.rideable && r.score >= MIN_HOUR_SCORE
  let best = null
  for (let i = 0; i < rated.length; ) {
    if (!good(rated[i])) {
      i++
      continue
    }
    let j = i
    let sum = 0
    while (j < rated.length && good(rated[j])) sum += rated[j++].score
    if (!best || sum > best.sum) best = { start: i, end: j, sum }
    i = j
  }
  if (!best) return null
  const win = rated.slice(best.start, best.end)
  const len = win.length
  const score = (best.sum / len) * (len >= 3 ? 1 : len === 2 ? 0.85 : 0.65)
  const counts = {}
  win.forEach((r) => r.kite.owned && (counts[r.kite.owned] = (counts[r.kite.owned] || 0) + 1))
  const kite = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0]
  const conf = win.filter((r) => r.h.conf)
  const confAvg = conf.length ? conf.reduce((a, r) => a + { high: 2, medium: 1, low: 0 }[r.h.conf], 0) / conf.length : null
  return {
    score: Math.round(score * 10) / 10,
    start: win[0].h.hour,
    end: win[len - 1].h.hour + 1,
    windMin: Math.min(...win.map((r) => r.h.wind)),
    windMax: Math.max(...win.map((r) => r.h.wind)),
    dir: win[Math.floor(len / 2)].h.dir,
    kite: kite ? Number(kite) : null,
    conf: confAvg === null ? null : confAvg >= 1.5 ? 'high' : confAvg >= 0.75 ? 'medium' : 'low',
  }
}

// ---------------------------------------------------------------------------------------
// Données

const fm = FileManager.local()
const cacheDir = fm.joinPath(fm.cacheDirectory(), 'kitespots')
if (!fm.fileExists(cacheDir)) fm.createDirectory(cacheDir, true)
const cachePath = (name) => fm.joinPath(cacheDir, name)

async function getJson(url, cacheName) {
  try {
    const req = new Request(url)
    req.timeoutInterval = 20
    const json = await req.loadJSON()
    if (req.response && req.response.statusCode >= 400) throw new Error(`HTTP ${req.response.statusCode}`)
    if (cacheName) fm.writeString(cachePath(cacheName), JSON.stringify(json))
    return json
  } catch (e) {
    if (cacheName && fm.fileExists(cachePath(cacheName))) return JSON.parse(fm.readString(cachePath(cacheName)))
    throw e
  }
}

function confidence(a, b) {
  const tol = Math.max(3, 0.2 * ((a.wind + b.wind) / 2))
  const dw = Math.abs(a.wind - b.wind)
  let dd = Math.abs(a.dir - b.dir) % 360
  if (dd > 180) dd = 360 - dd
  if (Math.max(a.wind, b.wind) < 8) dd = 0
  if (dw <= tol && dd <= 30) return 'high'
  if (dw <= 2 * tol && dd <= 60) return 'medium'
  return 'low'
}

function addMinutes(iso, min) {
  const [hh, mm] = iso.slice(11, 16).split(':').map(Number)
  const tot = hh * 60 + mm + min
  return `${iso.slice(0, 11)}${String(Math.floor(tot / 60)).padStart(2, '0')}:${String(tot % 60).padStart(2, '0')}`
}

async function loadSessions(regionId, spotIds) {
  const data = await getJson(`${CONFIG.appUrl}spots.json`, 'spots.json')
  const region = data.regions[regionId]
  if (!region) throw new Error(`Zone inconnue : ${regionId}`)
  const spots = spotIds.length ? region.spots.filter((s) => spotIds.includes(s.id)) : region.spots
  if (!spots.length) throw new Error('Aucun spot trouvé')

  const common =
    `latitude=${spots.map((s) => s.lat.toFixed(4)).join(',')}&longitude=${spots.map((s) => s.lon.toFixed(4)).join(',')}` +
    `&wind_speed_unit=kn&timezone=${encodeURIComponent(region.timezone)}&forecast_days=${CONFIG.days}`
  const vars = 'wind_speed_10m,wind_gusts_10m,wind_direction_10m'
  const asList = (j) => (Array.isArray(j) ? j : [j])
  const base = asList(
    await getJson(
      `https://api.open-meteo.com/v1/forecast?${common}&hourly=${vars},temperature_2m,precipitation_probability,weather_code&daily=sunrise,sunset`,
      `base-${regionId}-${spotIds.join('_')}.json`,
    ),
  )
  // Cascade de modèles fins → larges + second avis, comme dans l'app ; en cas d'échec,
  // on garde le choix automatique d'Open-Meteo.
  const models = [...new Set([...region.models.main, ...region.models.alt])].filter((m) => m !== 'best_match')
  let multi = null
  try {
    multi = asList(await getJson(`https://api.open-meteo.com/v1/forecast?${common}&hourly=${vars}&models=${models.join(',')}`))
  } catch (e) {
    multi = null
  }

  const nowLocal = new Date(Date.now() + base[0].utc_offset_seconds * 1000).toISOString().slice(0, 13)
  const sessions = []
  let windiest = null
  spots.forEach((spot, k) => {
    const b = base[k]
    const m = multi && multi[k] ? multi[k].hourly : null
    const pick = (model, i, auto) => {
      if (model === 'best_match') return auto
      const w = m && m[`wind_speed_10m_${model}`] ? m[`wind_speed_10m_${model}`][i] : null
      if (w === null || w === undefined) return null
      const g = m[`wind_gusts_10m_${model}`] ? m[`wind_gusts_10m_${model}`][i] : null
      const d = m[`wind_direction_10m_${model}`] ? m[`wind_direction_10m_${model}`][i] : null
      return { model, wind: w, gust: Math.max(g ?? auto.gust, w), dir: d ?? auto.dir }
    }
    b.daily.time.forEach((date, dIdx) => {
      const hours = []
      b.hourly.time.forEach((t, i) => {
        if (!t.startsWith(date)) return
        const mid = addMinutes(t, 30)
        if (mid < b.daily.sunrise[dIdx] || mid > b.daily.sunset[dIdx]) return
        if (t.slice(0, 13) < nowLocal) return // heures passées
        const auto = { model: 'best_match', wind: b.hourly.wind_speed_10m[i], gust: b.hourly.wind_gusts_10m[i], dir: b.hourly.wind_direction_10m[i] }
        let main = null
        for (const mod of region.models.main) if (!main) main = pick(mod, i, auto)
        main = main || auto
        let alt = null
        for (const mod of region.models.alt) if (!alt && mod !== main.model) alt = pick(mod, i, auto)
        hours.push({
          hour: Number(t.slice(11, 13)),
          wind: main.wind,
          gust: main.gust,
          dir: main.dir,
          temp: b.hourly.temperature_2m[i],
          rainProb: b.hourly.precipitation_probability[i] ?? 0,
          code: b.hourly.weather_code[i],
          conf: alt ? confidence(main, alt) : null,
        })
        if (!windiest || main.wind > windiest.wind) windiest = { wind: main.wind, spot, date, dIdx }
      })
      const w = bestWindow(spot, hours)
      if (w) sessions.push({ ...w, spot, date, dIdx })
    })
  })
  sessions.sort((a, b) => b.score - a.score || a.dIdx - b.dIdx)
  return { region, sessions, windiest }
}

// ---------------------------------------------------------------------------------------
// Affichage

const DIRS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO']
const dirLabel = (d) => DIRS[Math.round((((d % 360) + 360) % 360) / 22.5) % 16]
const ARROWS = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖']
const arrow = (d) => ARROWS[Math.round((((d + 180) % 360) + 360) % 360 / 45) % 8] // sens où souffle le vent

function dayLabel(s) {
  if (s.dIdx === 0) return "Auj."
  if (s.dIdx === 1) return 'Demain'
  const f = new DateFormatter()
  f.locale = 'fr_FR'
  f.dateFormat = 'EEE d'
  return f.string(new Date(`${s.date}T12:00:00`))
}

const scoreColor = (x) => new Color(x >= 4 ? '#0e9f6e' : x >= 3 ? '#38b26b' : x >= 2 ? '#d18f00' : '#f98a4b')
const CONF_COLOR = { high: '#34d399', medium: '#fbbf24', low: '#f87171' }
const WHITE = Color.white()
const SOFT = new Color('#ffffff', 0.72)

const linkFor = (regionId, s) => `${CONFIG.appUrl}?region=${regionId}&spot=${encodeURIComponent(s.spot.id)}&date=${s.date}`
const windText = (s) => `${Math.round(s.windMin)}${Math.round(s.windMax) !== Math.round(s.windMin) ? `–${Math.round(s.windMax)}` : ''} nds ${arrow(s.dir)} ${dirLabel(s.dir)}`

function text(stack, str, size, opts = {}) {
  const t = stack.addText(str)
  t.font = opts.bold ? Font.boldSystemFont(size) : Font.systemFont(size)
  t.textColor = opts.color || WHITE
  t.lineLimit = opts.lines || 1
  if (opts.min) t.minimumScaleFactor = opts.min
  return t
}

function badge(stack, score, size) {
  const b = stack.addStack()
  b.backgroundColor = scoreColor(score)
  b.cornerRadius = size / 2.4
  b.setPadding(size / 6, size / 3, size / 6, size / 3)
  b.centerAlignContent()
  text(b, score.toFixed(1), size, { bold: true })
}

function background(w) {
  const g = new LinearGradient()
  g.colors = [new Color('#0b4f8a'), new Color('#0b7fd6')]
  g.locations = [0, 1]
  w.backgroundGradient = g
}

function header(w, region, compact) {
  const h = w.addStack()
  h.centerAlignContent()
  text(h, compact ? `🪁 ${region.flag}` : `🪁 KiteSpots · ${region.flag} ${region.name}`, compact ? 12 : 13, { bold: true, min: 0.7 })
  h.addSpacer()
  const f = new DateFormatter()
  f.dateFormat = 'HH:mm'
  text(h, f.string(new Date()), 10, { color: SOFT })
}

function sessionRow(w, regionId, s) {
  const row = w.addStack()
  row.url = linkFor(regionId, s)
  row.centerAlignContent()
  badge(row, s.score, 13)
  row.addSpacer(8)
  const col = row.addStack()
  col.layoutVertically()
  text(col, `${dayLabel(s)} · ${s.spot.name}`, 13, { bold: true, min: 0.75 })
  const l2 = col.addStack()
  l2.centerAlignContent()
  text(l2, `${s.start}h–${s.end}h · ${windText(s)}${s.kite ? ` · ${s.kite} m²` : ''}`, 11, { color: SOFT, min: 0.7 })
  if (s.conf) {
    l2.addSpacer(4)
    text(l2, '●', 9, { color: new Color(CONF_COLOR[s.conf]) })
  }
  row.addSpacer()
}

function emptyState(w, data) {
  w.addSpacer()
  text(w, 'Pas de session navigable', 14, { bold: true })
  text(w, `d'ici ${CONFIG.days} jours`, 12, { color: SOFT })
  if (data.windiest) {
    w.addSpacer(4)
    text(w, `Vent max : ${Math.round(data.windiest.wind)} nds à ${data.windiest.spot.name}`, 11, { color: SOFT, lines: 2, min: 0.7 })
  }
  w.addSpacer()
}

function build(family, regionId, data, error) {
  const w = new ListWidget()
  w.url = `${CONFIG.appUrl}?region=${regionId}`
  w.refreshAfterDate = new Date(Date.now() + 60 * 60 * 1000)
  const best = data && data.sessions[0]

  // Écran verrouillé
  if (family === 'accessoryInline') {
    text(w, best ? `🪁 ${dayLabel(best)} ${best.start}h ${best.spot.name} ${Math.round(best.windMax)} nds` : '🪁 Pas de session', 12)
    return w
  }
  if (family === 'accessoryCircular') {
    w.addAccessoryWidgetBackground = true
    text(w, '🪁', 12).centerAlignText()
    text(w, best ? best.score.toFixed(1) : '–', 16, { bold: true }).centerAlignText()
    return w
  }
  if (family === 'accessoryRectangular') {
    if (best) {
      w.url = linkFor(regionId, best)
      text(w, `🪁 ${dayLabel(best)} ${best.start}h–${best.end}h`, 13, { bold: true })
      text(w, best.spot.name, 12, { min: 0.7 })
      text(w, `${windText(best)} · ${best.score.toFixed(1)}`, 11, { min: 0.7 })
    } else text(w, '🪁 Pas de session navigable', 12, { lines: 2 })
    return w
  }

  background(w)
  w.setPadding(12, 14, 12, 14)

  if (error) {
    text(w, '🪁 KiteSpots', 13, { bold: true })
    w.addSpacer()
    text(w, 'Prévisions indisponibles', 13, { bold: true })
    text(w, String(error.message || error), 10, { color: SOFT, lines: 3 })
    w.addSpacer()
    return w
  }

  if (family === 'small') {
    header(w, data.region, true)
    if (!best) return (emptyState(w, data), w)
    w.url = linkFor(regionId, best)
    w.addSpacer()
    badge(w, best.score, 20)
    w.addSpacer(6)
    text(w, best.spot.name, 14, { bold: true, lines: 2, min: 0.7 })
    text(w, `${dayLabel(best)} ${best.start}h–${best.end}h`, 12, { color: SOFT })
    text(w, windText(best), 12, { color: SOFT, min: 0.7 })
    w.addSpacer()
    return w
  }

  header(w, data.region, false)
  const rows = family === 'large' ? 6 : 3
  if (!best) return (emptyState(w, data), w)
  w.addSpacer(family === 'large' ? 10 : 6)
  data.sessions.slice(0, rows).forEach((s, i) => {
    if (i) w.addSpacer(family === 'large' ? 10 : 6)
    sessionRow(w, regionId, s)
  })
  w.addSpacer()
  if (family === 'large') text(w, `Meilleures sessions sur ${CONFIG.days} jours · ● accord des modèles`, 9, { color: SOFT })
  return w
}

// ---------------------------------------------------------------------------------------

const param = (args.widgetParameter || '').trim()
const [paramRegion, paramSpots] = param.split(':')
const regionId = paramRegion || CONFIG.region
const spotIds = paramSpots ? paramSpots.split(',').map((s) => s.trim()).filter(Boolean) : CONFIG.spots
const family = config.widgetFamily || 'medium'

let data = null
let error = null
try {
  data = await loadSessions(regionId, spotIds)
} catch (e) {
  error = e
}
const widget = build(family, regionId, data, error)

if (config.runsInWidget) Script.setWidget(widget)
else await widget.presentMedium()
Script.complete()
