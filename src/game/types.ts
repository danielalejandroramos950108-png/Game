export type TrainingOption =
  | 'fuerza_baja'
  | 'fuerza_alta'
  | 'volumen'
  | 'definicion'
  | 'descanso';

export type DietOption =
  | 'alta_proteina'
  | 'equilibrada'
  | 'ahorro'
  | 'comida_basura';

export type RestOption = 'normal' | 'extra';

export type ObjectiveId =
  | 'salud'
  | 'estetica'
  | 'rehabilitacion'
  | 'autoestima'
  | 'rendimiento'
  | 'competir_local'
  | 'competir_regional'
  | 'competir_nacional';

export type ClientArchetype =
  | 'veterano_terco'
  | 'adolescente_ansioso'
  | 'influencer_confiado'
  | 'oficinista_quemado'
  | 'geneticamente_dotado_vago'
  | 'ex_atleta_lesionado';

export type HiddenTrait =
  | 'responde_bien_al_volumen'
  | 'se_sobreentrena_facil'
  | 'necesita_proteina_extra'
  | 'metabolismo_lento'
  | 'se_desmoraliza_con_derrotas'
  | 'se_motiva_con_presion'
  | 'lesion_cronica_rodilla'
  | 'talento_natural_definicion'
  | 'poca_disciplina'
  | 'mucha_voluntad';

export type LeagueId =
  | 'local'
  | 'regional'
  | 'nacional'
  | 'continental'
  | 'mundial';

export type RivalStyle =
  | 'cientifico'
  | 'motivacional'
  | 'agresivo'
  | 'mediatico';

export type TechoHint = 'prometedor' | 'promedio' | 'limitado';

export type ChampionshipTier = 'Campeón' | 'Podio' | 'Top 8' | 'Eliminado';

export type LabPersonality = 'inseguro' | 'equilibrado' | 'ambicioso';

export type ActiveTab =
  | 'gimnasio'
  | 'disponibles'
  | 'ranking'
  | 'mejorar'
  | 'especializacion'
  | 'leyenda'
  | 'planificar'
  | 'hablar'
  | 'historial'
  | 'laboratorio';

export interface WeeklyDecisions {
  training: TrainingOption;
  diet: DietOption;
  rest: RestOption;
}

export interface StatDeltas {
  musculo: number;
  grasa: number;
  fuerza: number;
  moral: number;
  dinero: number;
}

export interface TrainingConfig {
  id: TrainingOption;
  label: string;
  cost: number;
  shortDesc: string;
  expectedNote: string;
  musculo: number;
  grasa: number;
  fuerza: number;
  moral: number;
  fatiga: number;
  riesgo: number;
}

export interface DietConfig {
  id: DietOption;
  label: string;
  cost: number;
  shortDesc: string;
  expectedNote: string;
  musculoMod: number;
  grasaMod: number;
  fuerzaMod: number;
  moral: number;
  fatiga: number;
  riesgo: number;
}

export interface RestConfig {
  id: RestOption;
  label: string;
  cost: number;
  shortDesc: string;
  expectedNote: string;
  musculoBonus: number;
  fuerzaBonus: number;
  moral: number;
  fatiga: number;
  riesgo: number;
}

export interface ObjectiveConfig {
  id: ObjectiveId;
  label: string;
  shortLabel: string;
  targetValue: number;
  weeklyFee: number;
  description: string;
  pressureNote: string;
  isCompetition: boolean;
}

export interface ArchetypeConfig {
  id: ClientArchetype;
  label: string;
  personalityLabel: string;
  unlockLeague: LeagueId;
  ceilingMin: number;
  ceilingMax: number;
  baseAgeMin: number;
  baseAgeMax: number;
  ambientLines: string[];
  raiseAcceptLine: string;
  raiseResistLine: string;
  lowerInsultedLine: string;
  lowerRelievedLine: string;
  reportHintLine: string;
  storyTemplates: string[];
  initialStats: {
    musculo: number;
    grasa: number;
    fuerza: number;
    moral: number;
    fatiga: number;
  };
}

export interface LeagueConfig {
  id: LeagueId;
  label: string;
  minRep: number;
  maxRep: number;
  maxClients: number;
  sponsorWeekly: number;
  unlockSummary: string;
}

export interface RivalCoach {
  id: string;
  name: string;
  style: RivalStyle;
  styleLabel: string;
  reputation: number;
  quoteWin: string;
  quoteLoss: string;
  lastMessage: string | null;
}

export interface RivalMessage {
  id: string;
  rivalName: string;
  styleLabel: string;
  clientName: string;
  tier: ChampionshipTier;
  text: string;
}

export interface EventOption {
  id: string;
  label: string;
  summary: string;
  effects: {
    musculo?: number;
    grasa?: number;
    fuerza?: number;
    moral?: number;
    dinero?: number;
    fatigaReal?: number;
    riesgoLesion?: number;
    criterio?: number;
    changeObjective?: ObjectiveId;
  };
  reportFollowUp: string;
  keyMomentText: string;
  sideEffect?: {
    chance: number;
    moral?: number;
    fatigaReal?: number;
    riesgoLesion?: number;
    fuerza?: number;
    reportNote: string;
  };
}

export interface NarrativeEvent {
  id: string;
  week: 3 | 6 | 9;
  title: string;
  prompt: string;
  daniQuote: string;
  options: [EventOption, EventOption];
}

export interface KeyMoment {
  week: number;
  type:
    | 'warning_ignored'
    | 'warning_heeded'
    | 'injury'
    | 'objective_push'
    | 'objective_lower'
    | 'event'
    | 'stagnation';
  title: string;
  detail: string;
  quotedHint?: string;
}

export interface WeeklyRecord {
  semana: number;
  decisiones: WeeklyDecisions;
  forcedRest: boolean;
  forcedNoMoneyRest?: boolean;
  objetivo: ObjectiveId;
  deltas: StatDeltas;
  reporteLines: string[];
  reporteTexto: string;
  hintTags: string[];
  projection?: ChampionshipTier | null;
  eventoOcurrido?: {
    eventId: string;
    title: string;
    choiceLabel: string;
  };
  injuryTriggered?: boolean;
  overCeilingPenalty?: boolean;
  stagnationPenalty?: boolean;
  zeroMoneyPenalty?: boolean;
  hiddenSnapshot: {
    fatigaReal: number;
    riesgoLesion: number;
    techoReal: number;
  };
}

export interface ChampionshipResult {
  score: number;
  baseScore: number;
  randomFactor: number;
  tier: ChampionshipTier;
  headline: string;
  emotionalText: string;
  gymSaved: boolean;
  reputationEarned?: number;
}

export interface LearningSummary {
  techoReal: number;
  finalFatiga: number;
  finalRiesgo: number;
  criterioScore: number;
  signalReadingVerdict: string;
  signalReadingGood: boolean;
  keyMoments: KeyMoment[];
  retryNote: string;
  revealedTraits?: HiddenTrait[];
  eventName?: string;
  eventScore?: number;
  eventOutcome?: FinalEventOutcome;
  cycleEfficiency?: CycleEfficiency;
  forcedPenaltyNote?: string;
  signalsNote?: string[];
}

export interface NegotiationResult {
  accepted: boolean;
  previousObjective: ObjectiveId;
  newObjective: ObjectiveId;
  daniReply: string;
  moralDelta: number;
  criterioDelta: number;
  tone: 'entusiasta' | 'resistencia' | 'insultado' | 'aliviado' | 'neutral';
}

export interface GameState {
  musculo: number;
  grasa: number;
  fuerza: number;
  moral: number;
  dinero: number;
  semana: number;
  fatigaReal: number;
  riesgoLesion: number;
  techoReal: number;
  objetivoActual: ObjectiveId;
  historialSemanal: WeeklyRecord[];
  eventosVistos: string[];
  lesionActiva: boolean;
  criterioScore: number;
  consecutiveHighFatigue: number;
  consecutiveOverCeiling: number;
  consecutiveUnderCeiling: number;
  consecutiveLowProjection: number;
  ignoredFatigueWarnings: number;
  heededFatigueWarnings: number;
  fatigueWarningLastWeek: boolean;
  currentProjection: ChampionshipTier | null;
  pendingEvent: NarrativeEvent | null;
  pendingEventFollowUp: string | null;
  negotiatedThisWeek: boolean;
  lastNegotiation: NegotiationResult | null;
  keyMoments: KeyMoment[];
  introSeen: boolean;
  finished: boolean;
  finalResult: ChampionshipResult | null;
  learningSummary: LearningSummary | null;
  runsCompleted: number;
  learnedCeilingNote: boolean;
}

export interface ClientProfile {
  id: string;
  nombre: string;
  edad: number;
  historia: string;
  arquetipo: ClientArchetype;
  rasgosOcultos: HiddenTrait[];
  objetivoDeclarado: ObjectiveId;
  objetivoActual: ObjectiveId;
  techoReal: number;
  techoHint: TechoHint;
  personalidad: string;
  isDani: boolean;
  // Visible stats
  musculo: number;
  grasa: number;
  fuerza: number;
  moral: number;
  semana: number;
  // Hidden stats
  fatigaReal: number;
  riesgoLesion: number;
  lesionActiva: boolean;
  criterioScore: number;
  // Progression
  historialSemanal: WeeklyRecord[];
  eventosVistos: string[];
  consecutiveHighFatigue: number;
  consecutiveOverCeiling: number;
  consecutiveUnderCeiling: number;
  consecutiveLowProjection: number;
  ignoredFatigueWarnings: number;
  heededFatigueWarnings: number;
  fatigueWarningLastWeek: boolean;
  currentProjection: ChampionshipTier | null;
  pendingEvent: NarrativeEvent | null;
  pendingEventFollowUp: string | null;
  lastNegotiation: NegotiationResult | null;
  keyMoments: KeyMoment[];
  finished: boolean;
  finalResult: ChampionshipResult | null;
  learningSummary: LearningSummary | null;
  forcedAhorroNextWeek: boolean;
  isLegendary?: boolean;
  legendId?: LegendClientId;
  legendDialogue?: string;
  // Dynamic cycle & non-competitive final events
  readiness?: number;
  minSemanas?: number;
  semanaLimiteActual?: number;
  listoParaEvento?: boolean;
  listoParaEventoSemanas?: number;
  extraPrepBonus?: number;
  eventoFinalResult?: FinalEventResult | null;
  pendingFinalEventScene?: FinalEventResult | null;
}

export type NonCompObjectiveId =
  | 'salud'
  | 'estetica'
  | 'rehabilitacion'
  | 'autoestima'
  | 'rendimiento';

export type FinalEventOutcome = 'cumplido' | 'parcial' | 'no_cumplido';

export type CycleEfficiency = 'eficiente' | 'normal' | 'lento' | 'forzado';

export interface FinalEventDefinition {
  eventId: string;
  objectiveId: NonCompObjectiveId;
  name: string;
  article: 'el' | 'la';
  readinessThreshold: number;
  minSemanas: number;
  semanaLimite: number;
  narrativeIntro: string;
  narrativeResult: Record<FinalEventOutcome, string>;
}

export interface FinalEventResult {
  eventId: string;
  eventName: string;
  objectiveId: NonCompObjectiveId;
  rawScore: number;
  score: number;
  outcome: FinalEventOutcome;
  forced: boolean;
  efficiency: CycleEfficiency;
  efficiencyBonusApplied: boolean;
  reputationEarned: number;
  xpEarned: number;
  introText: string;
  resultText: string;
  clientName: string;
}

export interface CandidateClient {
  id: string;
  nombre: string;
  edad: number;
  historia: string;
  arquetipo: ClientArchetype;
  rasgosOcultos: HiddenTrait[];
  objetivoDeclarado: ObjectiveId;
  techoReal: number;
  techoHint: TechoHint;
  personalidad: string;
  weeklyFee: number;
  isLegendary?: boolean;
  legendId?: LegendClientId;
  legendDialogue?: string;
}

export interface GymEconomySummary {
  totalFees: number;
  sponsorIncome: number;
  legendBonusIncome: number;
  totalIncome: number;
  baseExpense: number;
  extraClientExpense: number;
  totalExpenses: number;
  netWeekly: number;
}

export type ActId = 1 | 2 | 3 | 4 | 5;

export interface ActConfig {
  id: ActId;
  title: string;
  leagueId: LeagueId;
  maxClients: number;
  placeholderLabel: string;
  placeholderBg: string;
  story: string;
  newArchetypes: string;
  newLeague: string;
  newRival: string;
  newMechanic: string;
}

export type GymUpgradeId =
  | 'sala_pesas_ampliada'
  | 'zona_recuperacion'
  | 'cocina_gimnasio'
  | 'despacho_entrenador'
  | 'sala_fisioterapia'
  | 'marketing_gimnasio';

export interface GymUpgradeConfig {
  id: GymUpgradeId;
  name: string;
  cost: number;
  effectLabel: string;
  description: string;
}

export type SpecializationBranch = 'cientifico' | 'motivacional' | 'agresivo';

export interface SpecializationNode {
  id: string;
  branch: SpecializationBranch;
  tier: number;
  name: string;
  xpCost: number;
  description: string;
}

export interface SpecializationBranchConfig {
  id: SpecializationBranch;
  name: string;
  summary: string;
  corePassive: string;
  drawback?: string;
  nodes: SpecializationNode[];
}

export interface WorldCoachEntry {
  id: string;
  name: string;
  country: string;
  styleLabel: string;
  reputation: number;
  isChampion?: boolean;
  bio?: string;
  scoreToBeat?: number;
}

export interface HallOfFameEntry {
  id: string;
  coachLabel: string;
  dateLabel: string;
  actReached: ActId;
  reputation: number;
  championships: number;
  bestClientName: string;
  bestClientScore: number;
  isLegend: boolean;
}

export type InternationalCompType = 'viaje' | 'mediatica' | 'alto_riesgo';

export interface InternationalCompConfig {
  id: InternationalCompType;
  name: string;
  entryCost: number;
  summary: string;
  riskNote: string;
  rewardNote: string;
}

export interface EthicalDilemmaOption {
  id: string;
  label: string;
  summary: string;
  flag: string;
  effects: {
    dinero?: number;
    reputacion?: number;
    moralAll?: number;
    criterio?: number;
  };
  reportNote: string;
}

export interface EthicalDilemma {
  id: string;
  title: string;
  prompt: string;
  options: EthicalDilemmaOption[];
}

export type LegendClientId = 'heredero' | 'promesa' | 'regreso';

export interface LegendClientTemplate {
  id: LegendClientId;
  alias: string;
  nombre: string;
  edad: number;
  arquetipo: ClientArchetype;
  objetivoDeclarado: ObjectiveId;
  techoReal: number;
  historia: string;
  dialogue: string;
  rasgosOcultos: HiddenTrait[];
}

export interface LegendRecord {
  bestClients: { name: string; score: number; tier: ChampionshipTier }[];
  totalChampionships: number;
  totalReputationEarned: number;
  runsCompleted: number;
}

export interface SeasonSummary {
  seasonNumber: number;
  clientsCoached: number;
  championships: number;
  reputationGained: number;
  upgradesOwned: number;
  worldRank: number;
}

export interface SaveSlotMeta {
  slot: 1 | 2 | 3;
  exists: boolean;
  label: string;
  act: ActId;
  leagueLabel: string;
  reputation: number;
  dinero: number;
  semanaGimnasio: number;
  activeClients: number;
  isLegendMode: boolean;
  updatedAt: string;
}

export interface GlobalCareerMeta {
  hallOfFame: HallOfFameEntry[];
  legendModeUnlocked: boolean;
  legendRecord: LegendRecord;
}

export interface GymState {
  dinero: number;
  semanaGimnasio: number;
  reputacionEntrenador: number;
  clientesActivos: ClientProfile[];
  selectedClientId: string;
  clientesDisponibles: CandidateClient[];
  rivales: RivalCoach[];
  mensajesRivales: RivalMessage[];
  totalClientesGraduados: number;
  introSeen: boolean;
  learnedCeilingNote: boolean;
  lastEconomyNote: string | null;
  // Phase 3 career progression
  currentAct: ActId;
  highestActReached: ActId;
  pendingActTransition: ActId | null;
  ownedUpgrades: GymUpgradeId[];
  coachXp: number;
  specialization: SpecializationBranch | null;
  specNodesUnlocked: string[];
  respecUsedInAct: ActId | null;
  worldRanking: WorldCoachEntry[];
  hallOfFame: HallOfFameEntry[];
  pendingEthicalDilemma: EthicalDilemma | null;
  ethicalFlags: string[];
  ethicalDilemmasSeen: string[];
  weeksSinceEthicalDilemma: number;
  pendingEthicalReportNote: string | null;
  pendingInternationalComp: boolean;
  selectedInternationalComp: InternationalCompType | null;
  internationalCompClientId: string | null;
  legendModeUnlocked: boolean;
  isLegendMode: boolean;
  legendRecord: LegendRecord;
  championshipsWon: number;
  bestClientSoFar: { name: string; score: number; tier: ChampionshipTier } | null;
  seasonNumber: number;
  seasonWeek: number;
  seasonClientsCount: number;
  seasonChampionships: number;
  seasonRepStart: number;
  pendingSeasonSummary: SeasonSummary | null;
  activeSlot: 1 | 2 | 3;
  hallOfFameRecorded: boolean;
  worldTitleWon: boolean;
}

export interface LabLogEntry {
  week: number;
  decisiones: WeeklyDecisions;
  rulesTriggered: string[];
  note: string;
  musculo: number;
  grasa: number;
  fuerza: number;
  moral: number;
  fatigaReal: number;
  riesgoLesion: number;
}

export interface LabState {
  clientName: string;
  techoReal: number;
  personality: LabPersonality;
  initialFatigue: number;
  objetivo: ObjectiveId;
  week: number;
  musculo: number;
  grasa: number;
  fuerza: number;
  moral: number;
  fatigaReal: number;
  riesgoLesion: number;
  lesionActiva: boolean;
  consecutiveHighFatigue: number;
  consecutiveOverCeiling: number;
  consecutiveUnderCeiling: number;
  logs: LabLogEntry[];
}
