import type { Place, RegionId, Spot, WindModel } from '../types'
import { SPOTS } from './spots'

export interface Region {
  id: RegionId
  name: string
  nameEn: string
  flag: string
  /** Fuseau des heures affichées (heures de jour, fenêtres). */
  timezone: string
  spots: Spot[]
  /** Point de départ par défaut quand l'adresse du profil est loin de la zone (logement type). */
  base: Place
  /** Horaires transports publics (transport.opendata.ch) : Suisse uniquement. */
  transit: boolean
  /**
   * Cascade de vent, du plus fin au plus large : pour chaque heure, le premier modèle qui a une
   * valeur (chacun s'arrête à son échéance ou hors de son domaine). Le second avis est le premier
   * modèle de `alt` disponible et différent du principal.
   */
  models: { main: WindModel[]; alt: WindModel[] }
  meteoLink?: { label: string; labelEn: string; url: string; urlEn?: string }
}

// Coordonnées approximatives (zone de mise à l'eau) : vérifie toujours sur place les zones
// autorisées, les marées et la réglementation locale.
const YEU: Spot[] = [
  {
    id: 'yeu-ker-chalon', name: 'Ker Châlon', lake: 'Île d\'Yeu · côte nord-est', region: '85',
    lat: 46.7195, lon: -2.3290, directions: [[300, 120]], level: 'intermediaire',
    notes: 'Grande baie au sud-est de Port-Joinville, jusqu\'à la pointe de Gilberge. Spot de référence par vent de NO à E (side / side-on). Offshore par vent d\'ouest : à éviter. Kite interdit en juillet–août hors zone de la Grande Conche.',
    notesEn: 'Large bay south-east of Port-Joinville, up to Pointe de Gilberge. The go-to spot in NW to E wind (side / side-on). Offshore in westerly wind: avoid. Kiting banned in July–August outside the Grande Conche zone.',
    waterClimate: 'vendee', sea: true,
  },
  {
    id: 'yeu-grande-conche', name: 'Grande Conche', lake: 'Île d\'Yeu · côte est', region: '85',
    lat: 46.6985, lon: -2.2985, directions: [[300, 120]], level: 'intermediaire',
    notes: 'Longue plage entre le Fort Neuf et la pointe des Corbeaux, praticable à toutes les marées. Vent de NO side-shore, N à E bons. Seule zone autorisée au kite en juillet–août (entre le Fort Neuf et la pointe des Corbeaux).',
    notesEn: 'Long beach between Fort Neuf and Pointe des Corbeaux, rideable at all tides. NW wind side-shore, N to E good. The only zone where kiting is allowed in July–August (between Fort Neuf and Pointe des Corbeaux).',
    waterClimate: 'vendee', sea: true,
  },
  {
    id: 'yeu-vieilles', name: 'Plage des Vieilles', lake: 'Île d\'Yeu · côte sud', region: '85',
    lat: 46.6885, lon: -2.3175, directions: [[110, 260]], level: 'avance',
    notes: 'Anse de sable sur la côte sud, surtout un spot de surf : vagues, rochers et courants. Par vent de SE à SO. Utiliser le chenal balisé ; kite seulement hors juillet–août.',
    notesEn: 'Sandy cove on the south coast, mostly a surf spot: waves, rocks and currents. For SE to SW wind. Use the marked channel; kiting only outside July–August.',
    waterClimate: 'vendee', sea: true,
  },
]

const DAKHLA: Spot[] = [
  {
    id: 'dakhla-lagune', name: 'Lagune – PK25 (camps)', lake: 'Lagune de Dakhla', region: 'Dakhla',
    lat: 23.8770, lon: -15.7960, directions: [[330, 70]], level: 'debutant',
    notes: 'Spot principal devant les camps, au nord de la lagune. Alizé de NNE side / side-on, eau plate et peu profonde à marée basse. Idéal pour apprendre et progresser.',
    notesEn: 'Main spot in front of the camps, northern lagoon. NNE trade wind side / side-on, flat and shallow water at low tide. Great for learning and progressing.',
    waterClimate: 'dakhla', sea: true,
  },
  {
    id: 'dakhla-speed', name: 'Speed Spot', lake: 'Lagune de Dakhla', region: 'Dakhla',
    lat: 23.8350, lon: -15.8130, directions: [[340, 50]], level: 'avance',
    notes: 'Plan d\'eau ultra plat derrière un banc de sable, réservé au freestyle et à la vitesse. Fonctionne surtout à marée basse ; vent de N offshore, pas peu profond partout. Accès en downwind, bateau ou 4×4.',
    notesEn: 'Glassy flat water behind a sandbank, for freestyle and speed. Works mostly at low tide; northerly wind is offshore and it is not shallow everywhere. Reached by downwinder, boat or 4×4.',
    waterClimate: 'dakhla', sea: true,
  },
  {
    id: 'dakhla-dune-blanche', name: 'Dune Blanche', lake: 'Lagune de Dakhla', region: 'Dakhla',
    lat: 23.7700, lon: -15.8200, directions: [[330, 60]], level: 'intermediaire',
    notes: 'Immense dune blanche au milieu de la lagune, qui forme un lagon intérieur à marée haute. Plat et isolé, accès en bateau ou 4×4.',
    notesEn: 'Huge white dune in the middle of the lagoon, forming an inner lagoon at high tide. Flat and remote, reached by boat or 4×4.',
    waterClimate: 'dakhla', sea: true,
  },
  {
    id: 'dakhla-lassarga', name: 'Lassarga', lake: 'Pointe de la péninsule', region: 'Dakhla',
    lat: 23.6450, lon: -15.9700, directions: [[330, 60]], level: 'avance',
    notes: 'À la pointe sud de la péninsule, là où la lagune rejoint l\'Atlantique : la plus belle vague de Dakhla. Courants de marée forts.',
    notesEn: 'Southern tip of the peninsula where the lagoon meets the Atlantic: the best wave in Dakhla. Strong tidal currents.',
    waterClimate: 'dakhla', sea: true,
  },
  {
    id: 'dakhla-oum-labouir', name: 'Oum Labouir (Westpoint)', lake: 'Côte atlantique', region: 'Dakhla',
    lat: 23.7350, lon: -15.9800, directions: [[320, 40]], level: 'avance',
    notes: 'Côté océan, à ~5 km de la ville par la route. Point break de droite, vent de N–NE side-shore de la droite ; shorebreak quand ça rentre gros. Ne marche pas tous les jours.',
    notesEn: 'Ocean side, ~5 km from town by road. Right-hand point break, N–NE wind cross-shore from the right; shorebreak on bigger days. Does not work every day.',
    waterClimate: 'dakhla', sea: true,
  },
]

export const REGIONS: Record<RegionId, Region> = {
  suisse: {
    id: 'suisse', name: 'Suisse romande', nameEn: 'Western Switzerland', flag: '🇨🇭',
    timezone: 'Europe/Zurich', spots: SPOTS, transit: true,
    base: { label: 'Yverdon-les-Bains', lat: 46.7785, lon: 6.6410 },
    models: { main: ['icon_ch1', 'icon_ch2', 'ecmwf'], alt: ['arome', 'ecmwf'] },
    meteoLink: { label: 'MétéoSuisse', labelEn: 'MeteoSwiss', url: 'https://www.meteosuisse.admin.ch/', urlEn: 'https://www.meteoswiss.admin.ch/' },
  },
  yeu: {
    id: 'yeu', name: 'Île d\'Yeu', nameEn: 'Île d\'Yeu', flag: '🇫🇷',
    timezone: 'Europe/Paris', spots: YEU, transit: false,
    base: { label: 'Port-Joinville', lat: 46.7265, lon: -2.3480 },
    // AROME HD (1,3 km, ~48 h) → ICON-EU (7 km, 5 j) → ECMWF ; second avis ICON-D2 puis ECMWF.
    models: { main: ['arome', 'icon_eu', 'ecmwf'], alt: ['icon_d2', 'ecmwf'] },
    meteoLink: { label: 'Météo-France', labelEn: 'Météo-France', url: 'https://meteofrance.com/previsions-meteo-france/l-ile-d-yeu/85350' },
  },
  dakhla: {
    id: 'dakhla', name: 'Baie de Dakhla', nameEn: 'Dakhla Bay', flag: '🇲🇦',
    timezone: 'Africa/Casablanca', spots: DAKHLA, transit: false,
    base: { label: 'Dakhla (ville)', lat: 23.6985, lon: -15.9360 },
    // Pas de modèle haute résolution gratuit sur la zone : ECMWF 9 km, second avis GFS.
    // Les modèles sous-estiment souvent l'effet thermique de la lagune.
    models: { main: ['ecmwf'], alt: ['gfs'] },
  },
}

export const REGION_IDS = Object.keys(REGIONS) as RegionId[]
export const ALL_SPOTS: Spot[] = REGION_IDS.flatMap((r) => REGIONS[r].spots)
