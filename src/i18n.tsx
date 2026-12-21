import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

export type Lang = 'fr' | 'en'

const fr = {
  'app.tagline': 'Où rider cette semaine ?',
  'tab.spots': 'Spots',
  'tab.profile': 'Profil',

  'day.today': "Aujourd'hui",
  'day.tomorrow': 'Demain',
  'day.week': 'Semaine',
  'day.range': 'Période',
  'range.from': 'Du',
  'range.to': 'au',

  'filters.radius': 'Rayon',
  'filters.unlimited': 'illimité',
  'filters.maxTravel': 'Trajet max',
  'filters.favOnly': 'Favoris uniquement',
  'filters.showAll': 'Afficher les spots non praticables',
  'filters.kites': 'ailes',
  'filters.none': 'aucune',

  'notice.noAddress': 'Configure ton adresse de départ dans le {link} pour calculer les temps de trajet.',
  'notice.profileLink': 'profil',
  'nav.label': 'Navigation',
  'notice.base': 'Trajets calculés depuis {base} : ton adresse est loin de cette zone.',
  'error.weather': 'Impossible de charger la météo : {msg}',
  'error.routing': 'Routage indisponible ({msg}) — temps de trajet estimés.',
  'loading': 'Chargement des prévisions…',

  'count.day': '{n} spot(s) praticable(s) sur {total} à portée · {date}',
  'count.range': '{n} meilleures sessions de 3 h · {spots} spot(s) sur {total} · {from} → {to}',
  'empty.day': 'Aucun spot praticable ce jour-là dans ta zone.',
  'empty.range': 'Aucune session de 3 h praticable sur cette période dans ta zone.',
  'empty.hint': 'Essaie un autre jour, élargis le trajet max ou coche « Afficher les spots non praticables ».',
  'empty.hintRange': 'Élargis la période ou le trajet max.',
  'more': 'Afficher plus de sessions',
  'footer.static':
    "Version en ligne : température des lacs suisses estimée (moyenne saisonnière) et pas d'étoiles Windguru. Lance l'app en local pour les avoir.",
  'footer':
    'Météo : Open-Meteo ({models}) · Eau : {water} · Trajets : OSRM · Cartes : © OpenStreetMap. Les notes sont indicatives : vérifie toujours les conditions et la réglementation locale sur place.',

  'summary.nodata': 'Pas de données',
  'summary.nowind': 'Pas assez de vent (max {max} nds)',
  'summary.notrideable': 'Conditions non praticables',
  'summary.ok': '{start}h–{end}h · {wind} nds {dir}',
  'unit.kn': 'nds',

  'travel.road': 'Trajet en voiture (OSRM)',
  'travel.estimated': "Estimation à vol d'oiseau (routage indisponible)",
  'fact.air': 'Air',
  'fact.water': 'Eau',
  'fact.rainMax': 'Pluie max',
  'fact.daylight': 'Jour',
  'fact.level': 'Niveau spot',
  'fact.kite': 'Aile conseillée',
  'fact.kiteNone': 'aucune adaptée',
  'fact.kiteIdeal': 'Taille théorique ≈ {size} m²',
  'water.alplakes': 'Alplakes (Eawag)',
  'water.marine': 'Open-Meteo Marine (modèle océanique)',
  'water.today': "valeur d'aujourd'hui (simulation non dispo pour ce jour)",
  'water.estimate': 'Estimation – moyenne saisonnière',
  'link.route': 'Itinéraire ↗',

  'table.hour': 'Heure',
  'table.wind': 'Vent',
  'table.gust': 'Rafales',
  'table.dir': 'Dir.',
  'table.kite': 'Aile',
  'table.air': 'Air',
  'table.rain': 'Pluie',
  'table.score': 'Note',
  'table.none': 'Pas de prévisions horaires.',
  'table.conf': 'Fiab.',
  'conf.high': 'Fiabilité haute : les deux modèles sont d’accord',
  'conf.medium': 'Fiabilité moyenne : écart modéré entre les modèles',
  'conf.low': 'Fiabilité faible : les modèles divergent',
  'conf.none': 'Pas de second modèle à cette échéance (fiabilité réduite)',
  'conf.detail': '{main} ({res}) : {wind} nds {dir} · {alt} ({altRes}) : {altWind} nds {altDir}',
  'conf.only': 'Modèle : {main} ({res})',
  'conf.legend': 'Fiab. : accord entre le modèle principal ({main}, du plus fin au plus large selon l’échéance) et un second avis ({alt}). Vert : écart ≤ 3 nds (ou 20 %) et ≤ 30° · orange : jusqu’au double · rouge : au-delà · « – » : un seul modèle.',
  'conf.chip.high': 'Modèles d’accord',
  'conf.chip.medium': 'Modèles partagés',
  'conf.chip.low': 'Modèles en désaccord',
  'conf.chip.none': 'Un seul modèle',
  'conf.chip.tip': 'Accord des modèles sur {range} : {high} h haute · {medium} h moyenne · {low} h faible · {none} h sans second avis. Modèle principal : {model}.',
  'legend.prefix': 'Vent en nœuds · aile choisie parmi les tiennes ·',
  'legend.ideal': 'idéale',
  'legend.over': 'surtoilé',
  'legend.under': 'sous-toilé',
  'legend.suffix': '· lignes surlignées = meilleure fenêtre',

  'warn.dir': 'Direction {dir} défavorable',
  'warn.tooStrong': 'Trop fort pour ton niveau',
  'warn.storm': "Risque d'orage",
  'warn.veryGusty': 'Très rafaleux',
  'warn.gusty': 'Rafaleux',
  'warn.hardSpot': 'Spot exigeant pour ton niveau',

  'fav.add': 'Ajouter aux favoris',
  'fav.remove': 'Retirer des favoris',
  'map.start': 'Départ',
  'map.show': '🗺 Carte',
  'map.hide': '🗺 Masquer',
  'filters.title': 'Filtres',
  'map.notRideable': 'non praticable',
  'stars': 'Note {score} sur 5',
  'wind.from': 'Vent de {dir}',

  'level.debutant': 'Débutant',
  'level.intermediaire': 'Intermédiaire',
  'level.avance': 'Avancé',
  'board.twintip': 'Twintip',
  'board.surf': 'Surf / directionnelle',
  'board.foil': 'Foil',

  'profile.title': 'Mon profil',
  'profile.region': 'Zone de navigation',
  'profile.regionSpots': '{n} spots',
  'profile.regionHint': 'Change de zone pour voir ses spots et ses prévisions ; ton profil, tes ailes et tes favoris sont conservés. Hors de la zone de ton adresse, les trajets partent de {base}.',
  'profile.name': 'Prénom',
  'profile.optional': 'optionnel',
  'profile.weight': 'Poids (kg)',
  'profile.level': 'Niveau',
  'profile.board': 'Planche',
  'profile.maxTravel': 'Temps de trajet max',
  'profile.address': 'Adresse de départ',
  'profile.addressPh': 'Rue, NPA, localité…',
  'profile.search': 'Rechercher',
  'profile.searching': 'Recherche…',
  'profile.noResult': 'Aucune adresse trouvée.',
  'profile.kites': 'Mes ailes',
  'profile.kitesHint': 'Seules ces tailles sont proposées dans les recommandations.',
  'profile.kitePh': 'Autre taille, ex. 10.5',
  'profile.add': 'Ajouter',
  'profile.needKite': 'Ajoute au moins une aile.',
  'profile.favorites': 'Spots favoris',
  'profile.done': 'Voir les spots →',
  'filters.mode': 'Trajet',
  'mode.car': '🚗 Voiture',
  'mode.transit': '🚆 Transports publics',
  'filters.carBased': 'Le filtre « trajet max » se base sur le temps en voiture.',
  'transit.title': 'Transports publics',
  'transit.target': 'Arrivée visée entre {from} et {to} (session à {start}h)',
  'transit.loading': 'Recherche des correspondances…',
  'transit.none': "Aucune correspondance n'arrive dans ce créneau.",
  'transit.fallback': 'Alternative la plus proche :',
  'transit.noSession': "Pas de session ce jour-là : pas de recherche d'horaire.",
  'transit.noHome': 'Renseigne ton adresse dans le profil pour chercher les horaires.',
  'transit.error': 'Horaires indisponibles ({msg}).',
  'transit.transfers': '{n} correspondance(s)',
  'transit.direct': 'direct',
  'transit.walk': 'Marche',
  'transit.early': "{min} min d'avance",
  'transit.source': 'Horaires : transport.opendata.ch',
  'wg.stars': 'Étoiles Windguru : {avg} / 3 en moyenne sur {range} (seuils du spot {limits} nds, vent {model})',
  'wg.col': 'WG',
  'wg.colTip': 'Étoiles avec les seuils Windguru du spot ({limits} nds) appliqués au vent du modèle de chaque heure',
  'scoring.title': 'Critères pris en compte dans la note',
  'scoring.short': 'notation {n}/{total}',
  'scoring.always': 'Le vent minimum et le risque d\'orage restent toujours pris en compte.',
  'scoring.showImpact': 'Afficher l\'impact des critères dans les prévisions horaires',
  'crit.kite': '🪁 Taille d\'aile',
  'crit.kite.hint': 'Aile idéale : 0 · surtoilé/sous-toilé : −1.5 · aucune aile adaptée : non navigable',
  'crit.wind': '💨 Vent trop fort',
  'crit.wind.hint': 'Vent ou rafales au-delà de ton niveau : non navigable',
  'crit.gust': '〰️ Rafales',
  'crit.gust.hint': 'Vent régulier : +1 / +0.5 · rafaleux : −1 · très rafaleux : −2',
  'crit.dir': '🧭 Direction',
  'crit.dir.hint': 'Direction limite : −35 % · défavorable : non navigable',
  'crit.rain': '🌧 Pluie',
  'crit.rain.hint': 'Pluie probable ≥ 40 % : −0.5 · ≥ 70 % : −1',
  'crit.temp': '🥶 Froid',
  'crit.temp.hint': 'Air sous 5 °C : −0.5',
  'crit.level': '🎯 Niveau du spot',
  'crit.level.hint': 'Spot plus exigeant que ton niveau : −1',
  'legend.impact': 'Impact sur la note : base 4 points, puis + / − par critère (✕ = rend l\'heure non navigable). Note plafonnée entre 0 et 5.',
}

export type Key = keyof typeof fr

const en: Record<Key, string> = {
  'app.tagline': 'Where to ride this week?',
  'tab.spots': 'Spots',
  'tab.profile': 'Profile',

  'day.today': 'Today',
  'day.tomorrow': 'Tomorrow',
  'day.week': 'Week',
  'day.range': 'Date range',
  'range.from': 'From',
  'range.to': 'to',

  'filters.radius': 'Radius',
  'filters.unlimited': 'unlimited',
  'filters.maxTravel': 'Max drive',
  'filters.favOnly': 'Favourites only',
  'filters.showAll': 'Show non-rideable spots',
  'filters.kites': 'kites',
  'filters.none': 'none',

  'notice.noAddress': 'Set your home address in your {link} to compute travel times.',
  'notice.profileLink': 'profile',
  'nav.label': 'Navigation',
  'notice.base': 'Travel times from {base}: your address is far from this area.',
  'error.weather': 'Could not load the forecast: {msg}',
  'error.routing': 'Routing unavailable ({msg}) — travel times are estimates.',
  'loading': 'Loading forecasts…',

  'count.day': '{n} rideable spot(s) out of {total} in range · {date}',
  'count.range': '{n} best 3-hour sessions · {spots} spot(s) out of {total} · {from} → {to}',
  'empty.day': 'No rideable spot in your area that day.',
  'empty.range': 'No rideable 3-hour session in your area over this period.',
  'empty.hint': 'Try another day, increase the max drive or tick "Show non-rideable spots".',
  'empty.hintRange': 'Widen the period or increase the max drive.',
  'more': 'Show more sessions',
  'footer.static':
    'Online version: estimated Swiss lake temperature (seasonal average) and no Windguru stars. Run the app locally to get them.',
  'footer':
    'Weather: Open-Meteo ({models}) · Water: {water} · Routing: OSRM · Maps: © OpenStreetMap. Ratings are indicative: always check conditions and local regulations on site.',

  'summary.nodata': 'No data',
  'summary.nowind': 'Not enough wind (max {max} kn)',
  'summary.notrideable': 'Not rideable',
  'summary.ok': '{start}:00–{end}:00 · {wind} kn {dir}',
  'unit.kn': 'kn',

  'travel.road': 'Driving time (OSRM)',
  'travel.estimated': 'Straight-line estimate (routing unavailable)',
  'fact.air': 'Air',
  'fact.water': 'Water',
  'fact.rainMax': 'Max rain',
  'fact.daylight': 'Daylight',
  'fact.level': 'Spot level',
  'fact.kite': 'Suggested kite',
  'fact.kiteNone': 'none suitable',
  'fact.kiteIdeal': 'Theoretical size ≈ {size} m²',
  'water.alplakes': 'Alplakes (Eawag)',
  'water.marine': 'Open-Meteo Marine (ocean model)',
  'water.today': "today's value (no simulation for that day)",
  'water.estimate': 'Estimate – seasonal average',
  'link.route': 'Directions ↗',

  'table.hour': 'Time',
  'table.wind': 'Wind',
  'table.gust': 'Gusts',
  'table.dir': 'Dir.',
  'table.kite': 'Kite',
  'table.air': 'Air',
  'table.rain': 'Rain',
  'table.score': 'Score',
  'table.none': 'No hourly forecast.',
  'table.conf': 'Conf.',
  'conf.high': 'High confidence: both models agree',
  'conf.medium': 'Medium confidence: moderate spread between models',
  'conf.low': 'Low confidence: models disagree',
  'conf.none': 'No second model at this lead time (reduced confidence)',
  'conf.detail': '{main} ({res}): {wind} kn {dir} · {alt} ({altRes}): {altWind} kn {altDir}',
  'conf.only': 'Model: {main} ({res})',
  'conf.legend': 'Conf.: agreement between the main model ({main}, finest to coarsest with lead time) and a second opinion ({alt}). Green: spread ≤ 3 kn (or 20%) and ≤ 30° · orange: up to twice that · red: beyond · “–”: single model.',
  'conf.chip.high': 'Models agree',
  'conf.chip.medium': 'Models partly agree',
  'conf.chip.low': 'Models disagree',
  'conf.chip.none': 'Single model',
  'conf.chip.tip': 'Model agreement over {range}: {high} h high · {medium} h medium · {low} h low · {none} h without second opinion. Main model: {model}.',
  'legend.prefix': 'Wind in knots · kite picked from your quiver ·',
  'legend.ideal': 'ideal',
  'legend.over': 'overpowered',
  'legend.under': 'underpowered',
  'legend.suffix': '· highlighted rows = best window',

  'warn.dir': 'Unfavourable {dir} direction',
  'warn.tooStrong': 'Too strong for your level',
  'warn.storm': 'Thunderstorm risk',
  'warn.veryGusty': 'Very gusty',
  'warn.gusty': 'Gusty',
  'warn.hardSpot': 'Demanding spot for your level',

  'fav.add': 'Add to favourites',
  'fav.remove': 'Remove from favourites',
  'map.start': 'Home',
  'map.show': '🗺 Map',
  'map.hide': '🗺 Hide',
  'filters.title': 'Filters',
  'map.notRideable': 'not rideable',
  'stars': 'Rated {score} out of 5',
  'wind.from': 'Wind from {dir}',

  'level.debutant': 'Beginner',
  'level.intermediaire': 'Intermediate',
  'level.avance': 'Advanced',
  'board.twintip': 'Twin-tip',
  'board.surf': 'Surfboard / directional',
  'board.foil': 'Foil',

  'profile.title': 'My profile',
  'profile.region': 'Riding area',
  'profile.regionSpots': '{n} spots',
  'profile.regionHint': 'Switch area to see its spots and forecasts; your profile, kites and favourites are kept. Outside your home area, travel times start from {base}.',
  'profile.name': 'First name',
  'profile.optional': 'optional',
  'profile.weight': 'Weight (kg)',
  'profile.level': 'Level',
  'profile.board': 'Board',
  'profile.maxTravel': 'Max driving time',
  'profile.address': 'Home address',
  'profile.addressPh': 'Street, postcode, town…',
  'profile.search': 'Search',
  'profile.searching': 'Searching…',
  'profile.noResult': 'No address found.',
  'profile.kites': 'My kites',
  'profile.kitesHint': 'Only these sizes are used in recommendations.',
  'profile.kitePh': 'Other size, e.g. 10.5',
  'profile.add': 'Add',
  'profile.needKite': 'Add at least one kite.',
  'profile.favorites': 'Favourite spots',
  'profile.done': 'See spots →',
  'filters.mode': 'Travel',
  'mode.car': '🚗 Car',
  'mode.transit': '🚆 Public transport',
  'filters.carBased': 'The max-drive filter is based on driving time.',
  'transit.title': 'Public transport',
  'transit.target': 'Target arrival between {from} and {to} (session at {start}:00)',
  'transit.loading': 'Looking up connections…',
  'transit.none': 'No connection arrives in that time slot.',
  'transit.fallback': 'Closest alternative:',
  'transit.noSession': 'No session that day: no timetable lookup.',
  'transit.noHome': 'Set your address in your profile to look up timetables.',
  'transit.error': 'Timetable unavailable ({msg}).',
  'transit.transfers': '{n} transfer(s)',
  'transit.direct': 'direct',
  'transit.walk': 'Walk',
  'transit.early': '{min} min early',
  'transit.source': 'Timetables: transport.opendata.ch',
  'wg.stars': 'Windguru stars: {avg} / 3 on average over {range} (spot thresholds {limits} kn, wind {model})',
  'wg.col': 'WG',
  'wg.colTip': 'Stars using the spot’s Windguru thresholds ({limits} kn) applied to each hour’s model wind',
  'scoring.title': 'Criteria used in the score',
  'scoring.short': 'scoring {n}/{total}',
  'scoring.always': 'Minimum wind and thunderstorm risk are always taken into account.',
  'scoring.showImpact': 'Show each criterion\'s impact in the hourly forecast',
  'crit.kite': '🪁 Kite size',
  'crit.kite.hint': 'Ideal kite: 0 · over/underpowered: −1.5 · no suitable kite: not rideable',
  'crit.wind': '💨 Too much wind',
  'crit.wind.hint': 'Wind or gusts beyond your level: not rideable',
  'crit.gust': '〰️ Gusts',
  'crit.gust.hint': 'Steady wind: +1 / +0.5 · gusty: −1 · very gusty: −2',
  'crit.dir': '🧭 Direction',
  'crit.dir.hint': 'Borderline direction: −35 % · unfavourable: not rideable',
  'crit.rain': '🌧 Rain',
  'crit.rain.hint': 'Rain chance ≥ 40 %: −0.5 · ≥ 70 %: −1',
  'crit.temp': '🥶 Cold',
  'crit.temp.hint': 'Air below 5 °C: −0.5',
  'crit.level': '🎯 Spot level',
  'crit.level.hint': 'Spot harder than your level: −1',
  'legend.impact': 'Score impact: 4 base points, then + / − per criterion (✕ = makes the hour not rideable). Score capped between 0 and 5.',
}

const DICTS: Record<Lang, Record<Key, string>> = { fr, en }

// Points cardinaux : seuls ceux contenant « O » (ouest) changent en anglais.
const DIR_EN: Record<string, string> = { SSO: 'SSW', SO: 'SW', OSO: 'WSW', O: 'W', ONO: 'WNW', NO: 'NW', NNO: 'NNW' }

interface I18n {
  lang: Lang
  setLang: (l: Lang) => void
  locale: string
  t: (key: Key, params?: Record<string, string | number>) => string
  dir: (label: string) => string
}

const Ctx = createContext<I18n | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem('kite.lang')
      if (saved === 'fr' || saved === 'en') return saved
    } catch {
      /* stockage indisponible */
    }
    return navigator.language.startsWith('fr') ? 'fr' : 'en'
  })

  useEffect(() => {
    document.documentElement.lang = lang
    try {
      localStorage.setItem('kite.lang', lang)
    } catch {
      /* stockage indisponible */
    }
  }, [lang])

  const value = useMemo<I18n>(() => {
    const dict = DICTS[lang]
    return {
      lang,
      setLang,
      locale: lang === 'fr' ? 'fr-CH' : 'en-GB',
      t: (key, params) => {
        let s = dict[key]
        if (params) for (const [k, v] of Object.entries(params)) s = s.replaceAll(`{${k}}`, String(v))
        // Pluriels simples « spot(s) » selon {n}.
        const n = params && typeof params.n === 'number' ? params.n : null
        return s.replace(/\(s\)/g, n === null || n > 1 ? 's' : '')
      },
      dir: (label) => (lang === 'en' ? (DIR_EN[label] ?? label) : label),
    }
  }, [lang])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useI18n() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useI18n hors de I18nProvider')
  return v
}
