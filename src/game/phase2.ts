import {
  ARCHETYPE_LIST,
  ARCHETYPES,
  CANDIDATE_NAMES,
  DIET_OPTIONS,
  HIDDEN_TRAIT_LIST,
  HIDDEN_TRAIT_META,
  INITIAL_RIVALS,
  LEAGUES,
  NARRATIVE_EVENTS,
  OBJECTIVE_LIST,
  OBJECTIVES,
  REST_OPTIONS,
  TRAINING_OPTIONS,
} from './data';
import {
  CHAMPION_THRESHOLD,
  clamp,
  DANI_REAL_CEILING,
  estimateProjection,
  getObjectiveOrderIndex,
  PODIO_THRESHOLD,
  TOP8_THRESHOLD,
  TOTAL_WEEKS,
} from './engine';
import {
  CandidateClient,
  ChampionshipResult,
  ChampionshipTier,
  ClientArchetype,
  ClientProfile,
  GymEconomySummary,
  GymState,
  HiddenTrait,
  KeyMoment,
  LeagueConfig,
  LeagueId,
  NegotiationResult,
  ObjectiveId,
  TechoHint,
  TrainingOption,
  WeeklyDecisions,
  WeeklyRecord,
} from './types';

export const BASE_GYM_EXPENSE = 30;
export const EXTRA_CLIENT_EXPENSE = 10;

export const REPUTATION_BY_TIER: Record<ChampionshipTier, number> = {
  Campeón: 100,
  Podio: 60,
  'Top 8': 30,
  Eliminado: 10,
};

const LEAGUE_ORDER: LeagueId[] = [
  'local',
  'regional',
  'nacional',
  'continental',
  'mundial',
];

export function getLeagueIndex(id: LeagueId): number {
  return LEAGUE_ORDER.indexOf(id);
}

export function getLeagueForReputation(rep: number): LeagueConfig {
  const clamped = clamp(rep, 0, 1000);
  for (let i = LEAGUES.length - 1; i >= 0; i -= 1) {
    if (clamped >= LEAGUES[i].minRep) {
      return LEAGUES[i];
    }
  }
  return LEAGUES[0];
}

export function getNextLeague(rep: number): LeagueConfig | null {
  const current = getLeagueForReputation(rep);
  const idx = LEAGUES.findIndex((l) => l.id === current.id);
  if (idx < 0 || idx >= LEAGUES.length - 1) return null;
  return LEAGUES[idx + 1];
}

export function getTechoHint(techoReal: number): TechoHint {
  if (techoReal >= 72) return 'prometedor';
  if (techoReal >= 52) return 'promedio';
  return 'limitado';
}

export function getTechoHintLabel(hint: TechoHint): string {
  if (hint === 'prometedor') return 'Prometedor';
  if (hint === 'promedio') return 'Promedio';
  return 'Limitado';
}

export function calculateGymEconomy(gym: Pick<GymState, 'clientesActivos' | 'reputacionEntrenador'>): GymEconomySummary {
  const league = getLeagueForReputation(gym.reputacionEntrenador);
  const activeCount = gym.clientesActivos.filter((c) => !c.finished).length;
  const totalFees = gym.clientesActivos
    .filter((c) => !c.finished)
    .reduce((sum, c) => sum + OBJECTIVES[c.objetivoDeclarado].weeklyFee, 0);
  const sponsorIncome = league.sponsorWeekly;
  const totalIncome = totalFees + sponsorIncome;
  const baseExpense = BASE_GYM_EXPENSE;
  const extraClientExpense = Math.max(0, activeCount - 1) * EXTRA_CLIENT_EXPENSE;
  const totalExpenses = baseExpense + extraClientExpense;
  return {
    totalFees,
    sponsorIncome,
    totalIncome,
    baseExpense,
    extraClientExpense,
    totalExpenses,
    netWeekly: totalIncome - totalExpenses,
  };
}

let idCounter = 1;
function makeId(prefix: string): string {
  idCounter += 1;
  return `${prefix}_${Date.now()}_${idCounter}`;
}

export function createDaniClient(): ClientProfile {
  return {
    id: 'client_dani',
    nombre: 'Dani',
    edad: 22,
    historia:
      'El único cliente fiel que dejó el viejo antes de fallecer. Tiene sobrepeso, mucha voluntad y una familia que cuenta con que el gimnasio siga abierto.',
    arquetipo: 'adolescente_ansioso',
    rasgosOcultos: ['mucha_voluntad', 'se_desmoraliza_con_derrotas'],
    objetivoDeclarado: 'competir_regional',
    objetivoActual: 'competir_regional',
    techoReal: DANI_REAL_CEILING,
    techoHint: getTechoHint(DANI_REAL_CEILING),
    personalidad: 'Voluntarioso pero inseguro',
    isDani: true,
    musculo: 34,
    grasa: 48,
    fuerza: 32,
    moral: 62,
    semana: 1,
    fatigaReal: 18,
    riesgoLesion: 12,
    lesionActiva: false,
    criterioScore: 50,
    historialSemanal: [],
    eventosVistos: [],
    consecutiveHighFatigue: 0,
    consecutiveOverCeiling: 0,
    consecutiveUnderCeiling: 0,
    consecutiveLowProjection: 0,
    ignoredFatigueWarnings: 0,
    heededFatigueWarnings: 0,
    fatigueWarningLastWeek: false,
    currentProjection: null,
    pendingEvent: null,
    pendingEventFollowUp: null,
    lastNegotiation: null,
    keyMoments: [],
    finished: false,
    finalResult: null,
    learningSummary: null,
    forcedAhorroNextWeek: false,
  };
}

export function generateCandidateClients(
  leagueId: LeagueId,
  count = 2,
  rng: () => number = Math.random
): CandidateClient[] {
  const leagueIdx = getLeagueIndex(leagueId);
  const unlockedArchetypes = ARCHETYPE_LIST.filter(
    (a) => getLeagueIndex(a.unlockLeague) <= leagueIdx
  );
  const availableObjectives = OBJECTIVE_LIST.filter((o) => {
    if (o.id === 'competir_nacional') return leagueIdx >= 2;
    if (o.id === 'competir_regional') return leagueIdx >= 0;
    return true;
  });

  const usedNames = new Set<string>();
  const results: CandidateClient[] = [];

  for (let i = 0; i < count; i += 1) {
    const arch =
      unlockedArchetypes[Math.floor(rng() * unlockedArchetypes.length)] ??
      ARCHETYPES.veterano_terco;

    let name = CANDIDATE_NAMES[Math.floor(rng() * CANDIDATE_NAMES.length)];
    let guard = 0;
    while (usedNames.has(name) && guard < 10) {
      name = CANDIDATE_NAMES[Math.floor(rng() * CANDIDATE_NAMES.length)];
      guard += 1;
    }
    usedNames.add(name);

    const edad =
      arch.baseAgeMin + Math.floor(rng() * (arch.baseAgeMax - arch.baseAgeMin + 1));
    const ceilingRaw =
      arch.ceilingMin + Math.floor(rng() * (arch.ceilingMax - arch.ceilingMin + 1));
    const techoReal = clamp(ceilingRaw, 30, 95);

    // Pick 2 or 3 distinct hidden traits
    const traitCount = rng() < 0.5 ? 2 : 3;
    const pool = [...HIDDEN_TRAIT_LIST];
    const rasgosOcultos: HiddenTrait[] = [];
    for (let t = 0; t < traitCount && pool.length > 0; t += 1) {
      const idx = Math.floor(rng() * pool.length);
      rasgosOcultos.push(pool.splice(idx, 1)[0]);
    }

    // Weight declared objective sensibly by archetype
    let objId: ObjectiveId = availableObjectives[Math.floor(rng() * availableObjectives.length)].id;
    if (arch.id === 'oficinista_quemado') {
      objId = rng() < 0.65 ? 'salud' : 'estetica';
    } else if (arch.id === 'ex_atleta_lesionado') {
      objId = rng() < 0.6 ? 'rehabilitacion' : 'competir_local';
    } else if (arch.id === 'influencer_confiado') {
      objId = rng() < 0.6 ? 'estetica' : 'competir_regional';
    } else if (arch.id === 'adolescente_ansioso') {
      objId = rng() < 0.5 ? 'autoestima' : 'competir_local';
    } else if (arch.id === 'geneticamente_dotado_vago') {
      objId = rng() < 0.5 ? 'rendimiento' : 'competir_regional';
    }

    const historia =
      arch.storyTemplates[Math.floor(rng() * arch.storyTemplates.length)];

    results.push({
      id: makeId('cand'),
      nombre: name,
      edad,
      historia,
      arquetipo: arch.id,
      rasgosOcultos,
      objetivoDeclarado: objId,
      techoReal,
      techoHint: getTechoHint(techoReal),
      personalidad: arch.personalityLabel,
      weeklyFee: OBJECTIVES[objId].weeklyFee,
    });
  }

  return results;
}

export function createInitialGymState(options?: {
  introSeen?: boolean;
  learnedCeilingNote?: boolean;
  rng?: () => number;
}): GymState {
  const dani = createDaniClient();
  const candidates = generateCandidateClients('local', 2, options?.rng ?? Math.random);
  return {
    dinero: 300,
    semanaGimnasio: 1,
    reputacionEntrenador: 0,
    clientesActivos: [dani],
    selectedClientId: dani.id,
    clientesDisponibles: candidates,
    rivales: INITIAL_RIVALS.map((r) => ({ ...r })),
    mensajesRivales: [],
    totalClientesGraduados: 0,
    introSeen: options?.introSeen ?? false,
    learnedCeilingNote: options?.learnedCeilingNote ?? false,
    lastEconomyNote: null,
  };
}

export function acceptCandidate(gym: GymState, candidateId: string): GymState {
  const league = getLeagueForReputation(gym.reputacionEntrenador);
  const activeCount = gym.clientesActivos.filter((c) => !c.finished).length;
  if (activeCount >= league.maxClients) return gym;

  const cand = gym.clientesDisponibles.find((c) => c.id === candidateId);
  if (!cand) return gym;

  const arch = ARCHETYPES[cand.arquetipo];
  const newClient: ClientProfile = {
    id: makeId('client'),
    nombre: cand.nombre,
    edad: cand.edad,
    historia: cand.historia,
    arquetipo: cand.arquetipo,
    rasgosOcultos: cand.rasgosOcultos,
    objetivoDeclarado: cand.objetivoDeclarado,
    objetivoActual: cand.objetivoDeclarado,
    techoReal: cand.techoReal,
    techoHint: cand.techoHint,
    personalidad: cand.personalidad,
    isDani: false,
    musculo: arch.initialStats.musculo,
    grasa: arch.initialStats.grasa,
    fuerza: arch.initialStats.fuerza,
    moral: arch.initialStats.moral,
    semana: 1,
    fatigaReal: arch.initialStats.fatiga,
    riesgoLesion: 12,
    lesionActiva: false,
    criterioScore: 50,
    historialSemanal: [],
    eventosVistos: [],
    consecutiveHighFatigue: 0,
    consecutiveOverCeiling: 0,
    consecutiveUnderCeiling: 0,
    consecutiveLowProjection: 0,
    ignoredFatigueWarnings: 0,
    heededFatigueWarnings: 0,
    fatigueWarningLastWeek: false,
    currentProjection: null,
    pendingEvent: null,
    pendingEventFollowUp: null,
    lastNegotiation: null,
    keyMoments: [],
    finished: false,
    finalResult: null,
    learningSummary: null,
    forcedAhorroNextWeek: false,
  };

  return {
    ...gym,
    clientesActivos: [...gym.clientesActivos, newClient],
    clientesDisponibles: gym.clientesDisponibles.filter((c) => c.id !== candidateId),
    selectedClientId: newClient.id,
  };
}

export function rejectCandidate(gym: GymState, candidateId: string): GymState {
  return {
    ...gym,
    clientesDisponibles: gym.clientesDisponibles.filter((c) => c.id !== candidateId),
  };
}

export function removeFinishedClient(gym: GymState, clientId: string): GymState {
  const remaining = gym.clientesActivos.filter((c) => c.id !== clientId);
  if (remaining.length === 0) {
    // Always keep at least one fresh Dani retry if roster empties
    const freshDani = createDaniClient();
    return {
      ...gym,
      clientesActivos: [freshDani],
      selectedClientId: freshDani.id,
      learnedCeilingNote: true,
    };
  }
  return {
    ...gym,
    clientesActivos: remaining,
    selectedClientId:
      gym.selectedClientId === clientId ? remaining[0].id : gym.selectedClientId,
  };
}

export function getClientAmbientSpeech(client: ClientProfile): string {
  if (client.lesionActiva) {
    return '«Perdona, míster... noté una molestia fuerte. Esta semana toca bajar revoluciones y cuidarse.»';
  }
  if (client.isDani) {
    if (client.fatigaReal > 68) {
      return '«Bueno... me cuesta un poco arrancar por las mañanas, pero seguro que es cosa de dormir mejor.»';
    }
    if (client.moral < 40) {
      return '«No sé si valgo para esto, entrenador. Siento que te estoy haciendo perder el tiempo.»';
    }
    if (client.moral >= 70) {
      return '«Esta semana me encuentro con ganas. Voy con todo por el gimnasio del viejo.»';
    }
    return '«Aquí estoy, listo para lo que toque. ¿Cómo ves el objetivo que tenemos ahora?»';
  }
  const arch = ARCHETYPES[client.arquetipo];
  const idx = (client.semana + Math.floor(client.moral / 25)) % arch.ambientLines.length;
  return arch.ambientLines[idx];
}

export function negotiateClientObjective(
  client: ClientProfile,
  nextObjective: ObjectiveId
): { client: ClientProfile; result: NegotiationResult } {
  const prevObj = client.objetivoActual;
  const prevIdx = getObjectiveOrderIndex(prevObj);
  const nextIdx = getObjectiveOrderIndex(nextObjective);
  const diff = nextIdx - prevIdx;
  const nextCfg = OBJECTIVES[nextObjective];
  const arch = ARCHETYPES[client.arquetipo];

  if (diff === 0) {
    const result: NegotiationResult = {
      accepted: true,
      previousObjective: prevObj,
      newObjective: nextObjective,
      daniReply: `«Seguimos con «${nextCfg.label}», entonces.»`,
      moralDelta: 0,
      criterioDelta: 0,
      tone: 'neutral',
    };
    return { client: { ...client, lastNegotiation: result }, result };
  }

  let moralDelta = 0;
  let criterioDelta = 0;
  let reply = '';
  let tone: NegotiationResult['tone'] = 'neutral';
  let momentType: KeyMoment['type'] = 'objective_push';

  if (diff > 0) {
    if (client.arquetipo === 'geneticamente_dotado_vago') {
      moralDelta = 1;
      tone = 'entusiasta';
      reply = arch.raiseAcceptLine;
    } else if (client.moral >= 60 && diff === 1) {
      moralDelta = 6;
      tone = 'entusiasta';
      reply = arch.raiseAcceptLine;
    } else if (client.moral < 50 || diff >= 2) {
      moralDelta = diff >= 2 ? -10 : -6;
      tone = 'resistencia';
      reply = arch.raiseResistLine;
    } else {
      moralDelta = 2;
      tone = 'entusiasta';
      reply = arch.raiseAcceptLine;
    }
    criterioDelta = nextCfg.targetValue > client.techoReal ? -5 : 5;
    momentType = 'objective_push';
  } else {
    // Lowering objective — archetype sensitive!
    const wasOverCeiling = OBJECTIVES[prevObj].targetValue > client.techoReal;
    if (client.arquetipo === 'influencer_confiado' || client.arquetipo === 'veterano_terco') {
      moralDelta = -8;
      tone = 'insultado';
      reply = arch.lowerInsultedLine;
      criterioDelta = wasOverCeiling ? 4 : -4;
    } else if (
      client.arquetipo === 'oficinista_quemado' ||
      client.arquetipo === 'adolescente_ansioso' ||
      client.arquetipo === 'ex_atleta_lesionado'
    ) {
      moralDelta = 7;
      tone = 'aliviado';
      reply = arch.lowerRelievedLine;
      criterioDelta = wasOverCeiling ? 8 : 3;
    } else if (wasOverCeiling) {
      moralDelta = 5;
      tone = 'aliviado';
      reply = arch.lowerRelievedLine;
      criterioDelta = 6;
    } else {
      moralDelta = -4;
      tone = 'insultado';
      reply = arch.lowerInsultedLine;
      criterioDelta = -3;
    }
    momentType = 'objective_lower';
  }

  const result: NegotiationResult = {
    accepted: true,
    previousObjective: prevObj,
    newObjective: nextObjective,
    daniReply: reply,
    moralDelta,
    criterioDelta,
    tone,
  };

  return {
    client: {
      ...client,
      objetivoActual: nextObjective,
      moral: clamp(client.moral + moralDelta),
      criterioScore: clamp(client.criterioScore + criterioDelta),
      consecutiveOverCeiling:
        nextCfg.targetValue > client.techoReal ? client.consecutiveOverCeiling : 0,
      consecutiveUnderCeiling:
        client.techoReal - nextCfg.targetValue >= 20 ? client.consecutiveUnderCeiling : 0,
      lastNegotiation: result,
      keyMoments: [
        ...client.keyMoments,
        {
          week: client.semana,
          type: momentType,
          title:
            diff > 0
              ? `Subiste el objetivo a ${nextCfg.label} (sem. ${client.semana})`
              : `Bajaste el objetivo a ${nextCfg.label} (sem. ${client.semana})`,
          detail:
            nextCfg.targetValue > client.techoReal
              ? 'Exigencia por encima de su límite natural.'
              : 'Objetivo ajustado a su margen real.',
        },
      ],
    },
    result,
  };
}

function generateClientReport(params: {
  client: ClientProfile;
  decisions: WeeklyDecisions;
  effectiveTraining: TrainingOption;
  forcedRest: boolean;
  forcedNoMoneyRest: boolean;
  zeroMoneyPenalty: boolean;
  lowProjectionHint: boolean;
  deltas: { musculo: number; grasa: number; fuerza: number; moral: number };
  fatigaReal: number;
  riesgoLesion: number;
  injuryTriggered: boolean;
  overCeilingPenalty: boolean;
  stagnationPenalty: boolean;
  followUpNote: string | null;
  economyLine: string;
}): { lines: string[]; hintTags: string[] } {
  const {
    client,
    decisions,
    effectiveTraining,
    forcedRest,
    forcedNoMoneyRest,
    zeroMoneyPenalty,
    lowProjectionHint,
    deltas,
    fatigaReal,
    riesgoLesion,
    injuryTriggered,
    overCeilingPenalty,
    stagnationPenalty,
    followUpNote,
    economyLine,
  } = params;

  const lines: string[] = [];
  const hintTags: string[] = [];
  const arch = ARCHETYPES[client.arquetipo];
  const objVal = OBJECTIVES[client.objetivoActual].targetValue;

  if (economyLine) lines.push(economyLine);
  if (zeroMoneyPenalty || forcedNoMoneyRest) {
    lines.push('No queda dinero. Todos tuvieron que pasar a dieta de Ahorro y bajó la moral.');
    hintTags.push('sin dinero');
  }
  if (followUpNote) lines.push(followUpNote);

  if (injuryTriggered) {
    lines.push(
      `Pasó lo que se veía venir: ${client.nombre} sintió un pinchazo fuerte y la próxima semana toca descanso obligatorio.`
    );
    hintTags.push('lesión');
  } else if (forcedRest) {
    lines.push(
      `Esta semana tocó descanso forzado para ${client.nombre}: solo movilidad suave y recuperación.`
    );
  } else if (effectiveTraining === 'descanso') {
    lines.push('La semana de descarga le sentó bien al cuerpo y bajó la tensión acumulada.');
  } else if (deltas.fuerza >= 5 && deltas.musculo >= 3) {
    lines.push(
      `${client.nombre} subió fuerza y tono porque la carga encajó con su recuperación.`
    );
  } else {
    lines.push('Semana de oficio: sumó lo que pudo según la gasolina y el descanso.');
  }

  // Archetype hint (never naming the archetype enum directly)
  lines.push(arch.reportHintLine);

  // Subtle hidden trait hint (pick one relevant trait)
  if (client.rasgosOcultos.length > 0) {
    const trait =
      client.rasgosOcultos[(client.semana - 1) % client.rasgosOcultos.length];
    lines.push(HIDDEN_TRAIT_META[trait].reportHint);
  }

  if (decisions.diet === 'ahorro' && !zeroMoneyPenalty) {
    lines.push('La dieta de ahorro frenó el progreso y le faltó chispa en las series largas.');
  } else if (decisions.diet === 'comida_basura') {
    lines.push('La comida rápida alegró el ánimo, pero dejó digestiones pesadas y más grasa.');
  }

  if (lowProjectionHint) {
    lines.push('No está listo para el regional. Quizá sea momento de replantear el objetivo.');
    hintTags.push('replantear objetivo');
  }

  if (overCeilingPenalty) {
    lines.push(
      'Siente este objetivo más grande que su cuerpo actual. Empujar por encima de lo que puede dar le está quemando.'
    );
    hintTags.push('exceso de objetivo');
  } else if (objVal > client.techoReal && !forcedRest) {
    lines.push('Lo noto forzado intentando seguir un plan tan ambicioso para su nivel actual.');
  }

  if (stagnationPenalty) {
    lines.push('Se le ve sin chispa: lleva semanas muy por debajo de lo que puede dar y se estanca.');
  }

  if (!injuryTriggered && fatigaReal > 70) {
    lines.push(
      'Se le ha notado más cansado de lo normal y bosteza entre series. La recuperación no da abasto.'
    );
    hintTags.push('fatiga alta');
  } else if (!injuryTriggered && riesgoLesion > 62) {
    lines.push('Se frotó la articulación al acabar. Si no aflojamos, puede romperse de verdad.');
    hintTags.push('riesgo de molestia');
  }

  // Guarantee 4 to 6 clean lines while keeping critical hints
  let finalLines = lines;
  if (finalLines.length > 6) {
    const pinned = finalLines.filter(
      (l) =>
        l.includes('No queda dinero') ||
        l.includes('no está listo') ||
        l.includes('pinchazo fuerte') ||
        l.includes(arch.reportHintLine)
    );
    const rest = finalLines.filter((l) => !pinned.includes(l));
    finalLines = [...pinned, ...rest].slice(0, 6);
  }
  while (finalLines.length < 4) {
    finalLines.push('Para la semana que viene toca leer cómo ha reaccionado hoy.');
  }

  return { lines: finalLines, hintTags };
}

export function advanceClientWeek(
  gym: GymState,
  clientId: string,
  decisions: WeeklyDecisions,
  rng: () => number = Math.random
): GymState {
  const clientIdx = gym.clientesActivos.findIndex((c) => c.id === clientId);
  if (clientIdx === -1) return gym;
  const client = gym.clientesActivos[clientIdx];
  if (client.finished) return gym;

  const econ = calculateGymEconomy(gym);
  const forcedAhorro = gym.dinero <= 0 || client.forcedAhorroNextWeek;
  const requestedTraining: TrainingOption = client.lesionActiva ? 'descanso' : decisions.training;
  const requestedDiet = forcedAhorro ? 'ahorro' : decisions.diet;
  const requestedRest = gym.dinero < 0 ? 'normal' : decisions.rest;

  const planCost =
    TRAINING_OPTIONS[requestedTraining].cost +
    DIET_OPTIONS[requestedDiet].cost +
    REST_OPTIONS[requestedRest].cost;

  const forcedNoMoneyRest = gym.dinero < 0 || planCost > gym.dinero + Math.max(0, econ.totalIncome);
  const forcedRest = client.lesionActiva || forcedNoMoneyRest;

  const effectiveTraining: TrainingOption = forcedRest ? 'descanso' : requestedTraining;
  const effectiveDiet = forcedNoMoneyRest || forcedAhorro ? 'ahorro' : requestedDiet;
  const effectiveRest = forcedNoMoneyRest ? 'normal' : requestedRest;

  const tCfg = TRAINING_OPTIONS[effectiveTraining];
  const dCfg = DIET_OPTIONS[effectiveDiet];
  const rCfg = REST_OPTIONS[effectiveRest];
  const objCfg = OBJECTIVES[client.objetivoActual];

  const incomeReceived = forcedNoMoneyRest ? 0 : econ.totalFees + econ.sponsorIncome;
  const expensesPaid = forcedNoMoneyRest ? BASE_GYM_EXPENSE : econ.totalExpenses;
  const totalPlanCost = tCfg.cost + dCfg.cost + rCfg.cost;
  const nextDinero = Math.max(0, gym.dinero + incomeReceived - expensesPaid - totalPlanCost);
  const zeroMoneyPenalty = forcedNoMoneyRest || gym.dinero === 0 || nextDinero === 0;

  let musculoDelta = tCfg.musculo + dCfg.musculoMod + rCfg.musculoBonus;
  let fuerzaDelta = tCfg.fuerza + dCfg.fuerzaMod + rCfg.fuerzaBonus;
  let grasaDelta = tCfg.grasa + dCfg.grasaMod;
  let moralDelta = (forcedNoMoneyRest ? 0 : tCfg.moral) + dCfg.moral + rCfg.moral;
  let fatigaDelta = tCfg.fatiga + dCfg.fatiga + rCfg.fatiga;
  let riesgoDelta = tCfg.riesgo + dCfg.riesgo + rCfg.riesgo;

  // Apply Hidden Trait modifiers!
  const traits = new Set(client.rasgosOcultos);
  if (traits.has('responde_bien_al_volumen') && effectiveTraining === 'volumen') {
    musculoDelta += 2;
    fatigaDelta -= 3;
  }
  if (traits.has('se_sobreentrena_facil') && (effectiveTraining === 'volumen' || effectiveTraining === 'fuerza_alta')) {
    fatigaDelta += 7;
    riesgoDelta += 6;
  }
  if (traits.has('necesita_proteina_extra') && effectiveDiet !== 'alta_proteina') {
    musculoDelta -= 2;
    fatigaDelta += 4;
  }
  if (traits.has('metabolismo_lento')) {
    grasaDelta += 2;
  }
  if (traits.has('talento_natural_definicion') && effectiveTraining === 'definicion') {
    grasaDelta -= 3;
  }
  if (traits.has('lesion_cronica_rodilla') && (effectiveTraining === 'volumen' || effectiveTraining === 'fuerza_alta')) {
    riesgoDelta += 10;
  }
  if (traits.has('poca_disciplina')) {
    fuerzaDelta -= 1;
    musculoDelta -= 1;
  }
  if (traits.has('mucha_voluntad')) {
    moralDelta += 1;
    if (client.fatigaReal > 50) fuerzaDelta += 1;
  }
  if (traits.has('se_motiva_con_presion') && objCfg.targetValue >= 68) {
    moralDelta += 3;
    fuerzaDelta += 1;
  }
  if (traits.has('se_desmoraliza_con_derrotas') && moralDelta < 0) {
    moralDelta -= 2;
  }

  // Archetype nuances
  if (client.arquetipo === 'geneticamente_dotado_vago' && objCfg.targetValue < 60) {
    musculoDelta = Math.max(0, musculoDelta - 1);
    fuerzaDelta = Math.max(0, fuerzaDelta - 1);
  }
  if (client.arquetipo === 'oficinista_quemado') {
    fatigaDelta += 3;
  }

  if (zeroMoneyPenalty) {
    moralDelta -= 5;
  }

  // Over/under ceiling rules
  let consecutiveOverCeiling = client.consecutiveOverCeiling;
  let consecutiveUnderCeiling = client.consecutiveUnderCeiling;
  let overCeilingPenalty = false;
  let stagnationPenalty = false;
  let criterioDelta = 0;

  if (objCfg.targetValue > client.techoReal) {
    consecutiveOverCeiling += 1;
    consecutiveUnderCeiling = 0;
    if (consecutiveOverCeiling >= 3) {
      overCeilingPenalty = true;
      fatigaDelta += 10;
      moralDelta -= 8;
      criterioDelta -= 5;
    }
  } else if (client.techoReal - objCfg.targetValue >= 20) {
    consecutiveUnderCeiling += 1;
    consecutiveOverCeiling = 0;
    if (consecutiveUnderCeiling >= 4) {
      stagnationPenalty = true;
      if (musculoDelta > 0) musculoDelta = Math.floor(musculoDelta / 2);
      if (fuerzaDelta > 0) fuerzaDelta = Math.floor(fuerzaDelta / 2);
      moralDelta -= 5;
      criterioDelta -= 4;
    }
  } else {
    consecutiveOverCeiling = 0;
    consecutiveUnderCeiling = 0;
    criterioDelta += 4;
  }

  const nextFatiga = clamp(client.fatigaReal + fatigaDelta);
  let nextRiesgo = clamp(client.riesgoLesion + riesgoDelta);

  let consecutiveHighFatigue = client.consecutiveHighFatigue;
  let injuryTriggered = false;
  let nextLesionActiva = false;
  if (nextFatiga > 70 && !forcedRest) {
    consecutiveHighFatigue += 1;
  } else {
    consecutiveHighFatigue = 0;
  }

  if (consecutiveHighFatigue >= 2 && !forcedRest) {
    injuryTriggered = true;
    nextLesionActiva = true;
    fuerzaDelta -= 10;
    moralDelta -= 15;
    nextRiesgo = clamp(nextRiesgo + 15);
    criterioDelta -= 10;
    consecutiveHighFatigue = 0;
  }

  const nextMusculo = clamp(client.musculo + musculoDelta);
  const nextGrasa = clamp(client.grasa + grasaDelta);
  const nextFuerza = clamp(client.fuerza + fuerzaDelta);
  const nextMoral = clamp(client.moral + moralDelta);

  const actualDeltas = {
    musculo: nextMusculo - client.musculo,
    grasa: nextGrasa - client.grasa,
    fuerza: nextFuerza - client.fuerza,
    moral: nextMoral - client.moral,
    dinero: nextDinero - gym.dinero,
  };

  const nextWeek = client.semana >= TOTAL_WEEKS ? TOTAL_WEEKS : client.semana + 1;
  const nextProjection = estimateProjection({
    semana: nextWeek,
    fuerza: nextFuerza,
    musculo: nextMusculo,
    grasa: nextGrasa,
    moral: nextMoral,
    fatigaReal: nextFatiga,
    techoReal: client.techoReal,
    objetivoActual: client.objetivoActual,
  });

  const isLowProj = nextProjection === 'Eliminado' || nextProjection === 'Top 8';
  const nextConsecutiveLowProj = isLowProj ? client.consecutiveLowProjection + 1 : 0;
  const lowProjectionHint =
    client.objetivoActual === 'competir_regional' && nextConsecutiveLowProj >= 2;

  const economyLine = forcedNoMoneyRest
    ? 'Sin caja suficiente: semana de descanso sin ingresos.'
    : `Balance semanal del gimnasio: +${incomeReceived} ingresos (cuotas${
        econ.sponsorIncome > 0 ? ` + patrocinador ${econ.sponsorIncome}` : ''
      }) − ${expensesPaid} gastos.`;

  const report = generateClientReport({
    client,
    decisions: {
      training: effectiveTraining,
      diet: effectiveDiet,
      rest: effectiveRest,
    },
    effectiveTraining,
    forcedRest,
    forcedNoMoneyRest,
    zeroMoneyPenalty,
    lowProjectionHint,
    deltas: actualDeltas,
    fatigaReal: nextFatiga,
    riesgoLesion: nextRiesgo,
    injuryTriggered,
    overCeilingPenalty,
    stagnationPenalty,
    followUpNote: client.pendingEventFollowUp,
    economyLine,
  });

  const record: WeeklyRecord = {
    semana: client.semana,
    decisiones: {
      training: effectiveTraining,
      diet: effectiveDiet,
      rest: effectiveRest,
    },
    forcedRest,
    forcedNoMoneyRest,
    objetivo: client.objetivoActual,
    deltas: actualDeltas,
    reporteLines: report.lines,
    reporteTexto: report.lines.join(' '),
    hintTags: report.hintTags,
    projection: nextProjection,
    injuryTriggered,
    overCeilingPenalty,
    stagnationPenalty,
    zeroMoneyPenalty,
    hiddenSnapshot: {
      fatigaReal: nextFatiga,
      riesgoLesion: nextRiesgo,
      techoReal: client.techoReal,
    },
  };

  let pendingEvent = client.pendingEvent;
  if (
    client.isDani &&
    (client.semana === 3 || client.semana === 6 || client.semana === 9) &&
    !client.eventosVistos.includes(NARRATIVE_EVENTS[client.semana].id)
  ) {
    pendingEvent = NARRATIVE_EVENTS[client.semana];
  }

  let updatedClient: ClientProfile = {
    ...client,
    musculo: nextMusculo,
    grasa: nextGrasa,
    fuerza: nextFuerza,
    moral: nextMoral,
    semana: nextWeek,
    fatigaReal: nextFatiga,
    riesgoLesion: nextRiesgo,
    lesionActiva: nextLesionActiva,
    criterioScore: clamp(client.criterioScore + criterioDelta),
    historialSemanal: [...client.historialSemanal, record],
    consecutiveHighFatigue,
    consecutiveOverCeiling,
    consecutiveUnderCeiling,
    consecutiveLowProjection: nextConsecutiveLowProj,
    fatigueWarningLastWeek: nextFatiga > 55,
    currentProjection: nextProjection,
    pendingEvent,
    pendingEventFollowUp: null,
    forcedAhorroNextWeek: false,
  };

  let nextRep = gym.reputacionEntrenador;
  let nextRivales = gym.rivales.map((r) => ({
    ...r,
    reputation: clamp(r.reputation + (rng() < 0.45 ? 8 : 3), 0, 1000),
  }));
  let nextMensajes = gym.mensajesRivales;
  let nextGraduados = gym.totalClientesGraduados;

  if (client.semana >= TOTAL_WEEKS) {
    const randomFactor = Math.floor(rng() * 7) - 3;
    const baseScore = Math.round(
      (updatedClient.fuerza +
        updatedClient.musculo +
        (100 - updatedClient.grasa) +
        updatedClient.moral) /
        4
    );
    const score = clamp(baseScore + randomFactor, 0, 100);

    let tier: ChampionshipTier = 'Eliminado';
    let headline = 'Eliminado';
    let emotionalText = `${updatedClient.nombre} no pasó el corte, pero el aprendizaje queda para el próximo cliente.`;
    let gymSaved = false;

    if (score >= CHAMPION_THRESHOLD) {
      tier = 'Campeón';
      headline = 'Campeón';
      emotionalText = `${updatedClient.nombre} levanta el trofeo y el nombre de El Gimnasio del Viejo resuena en toda la liga.`;
      gymSaved = true;
    } else if (score >= PODIO_THRESHOLD) {
      tier = 'Podio';
      headline = 'Podio';
      emotionalText = `Gran podio de ${updatedClient.nombre}. El gimnasio gana respeto y nuevos vecinos se acercan a preguntar.`;
      gymSaved = true;
    } else if (score >= TOP8_THRESHOLD) {
      tier = 'Top 8';
      headline = 'Top 8';
      emotionalText = `${updatedClient.nombre} peleó hasta el final y cerró un digno Top 8.`;
    }

    const reputationEarned = REPUTATION_BY_TIER[tier];
    nextRep = clamp(gym.reputacionEntrenador + reputationEarned, 0, 1000);
    nextGraduados += 1;

    const finalResult: ChampionshipResult = {
      score,
      baseScore,
      randomFactor,
      tier,
      headline,
      emotionalText,
      gymSaved,
      reputationEarned,
    };

    updatedClient = {
      ...updatedClient,
      finished: true,
      finalResult,
      pendingEvent: null,
      learningSummary: {
        techoReal: updatedClient.techoReal,
        finalFatiga: updatedClient.fatigaReal,
        finalRiesgo: updatedClient.riesgoLesion,
        criterioScore: updatedClient.criterioScore,
        signalReadingGood: updatedClient.criterioScore >= 58,
        signalReadingVerdict:
          updatedClient.criterioScore >= 58
            ? `Supiste leer a ${updatedClient.nombre} (${ARCHETYPES[updatedClient.arquetipo].label}) y respetaste sus límites.`
            : `Varias señales de ${updatedClient.nombre} quedaron sin atender durante las 12 semanas.`,
        keyMoments: updatedClient.keyMoments.slice(-5),
        retryNote: `${updatedClient.nombre} tenía techo_real de ${updatedClient.techoReal}. Sumaste +${reputationEarned} de reputación.`,
        revealedTraits: updatedClient.rasgosOcultos,
      },
    };

    // Named rival sends a contextual message after competition!
    const rivalIdx = Math.floor(rng() * nextRivales.length);
    const rival = nextRivales[rivalIdx];
    const msgText =
      tier === 'Campeón' || tier === 'Podio' ? rival.quoteWin : rival.quoteLoss;
    nextRivales = nextRivales.map((r, i) =>
      i === rivalIdx ? { ...r, lastMessage: msgText } : r
    );
    nextMensajes = [
      {
        id: makeId('msg'),
        rivalName: rival.name,
        styleLabel: rival.styleLabel,
        clientName: updatedClient.nombre,
        tier,
        text: msgText,
      },
      ...gym.mensajesRivales,
    ].slice(0, 12);
  }

  // Apply roster update; if dinero hit 0, ALL active clients suffer moral -5 and forced Ahorro next week
  const nextClients = gym.clientesActivos.map((c, idx) => {
    if (idx === clientIdx) return updatedClient;
    if (zeroMoneyPenalty && !c.finished) {
      return {
        ...c,
        moral: clamp(c.moral - 5),
        forcedAhorroNextWeek: true,
      };
    }
    return c;
  });

  // Generate 1-2 fresh candidate clients each week (cap available list at 6)
  const newLeague = getLeagueForReputation(nextRep);
  const newCount = rng() < 0.5 ? 1 : 2;
  const incomingCandidates = generateCandidateClients(newLeague.id, newCount, rng);
  const mergedCandidates = [...incomingCandidates, ...gym.clientesDisponibles].slice(0, 6);

  return {
    ...gym,
    dinero: nextDinero,
    semanaGimnasio: gym.semanaGimnasio + 1,
    reputacionEntrenador: nextRep,
    clientesActivos: nextClients,
    clientesDisponibles: mergedCandidates,
    rivales: nextRivales,
    mensajesRivales: nextMensajes,
    totalClientesGraduados: nextGraduados,
    learnedCeilingNote: gym.learnedCeilingNote || updatedClient.finished,
    lastEconomyNote: economyLine,
  };
}

export function resolveClientEvent(
  gym: GymState,
  clientId: string,
  optionId: string,
  rng: () => number = Math.random
): GymState {
  const client = gym.clientesActivos.find((c) => c.id === clientId);
  const ev = client?.pendingEvent;
  if (!client || !ev) return gym;
  const chosen = ev.options.find((o) => o.id === optionId);
  if (!chosen) return gym;

  const fx = chosen.effects;
  let moral = client.moral + (fx.moral ?? 0);
  let grasa = client.grasa + (fx.grasa ?? 0);
  let musculo = client.musculo + (fx.musculo ?? 0);
  let fuerza = client.fuerza + (fx.fuerza ?? 0);
  let dinero = Math.max(0, gym.dinero + (fx.dinero ?? 0));
  let fatigaReal = client.fatigaReal + (fx.fatigaReal ?? 0);
  let riesgoLesion = client.riesgoLesion + (fx.riesgoLesion ?? 0);
  let criterioScore = client.criterioScore + (fx.criterio ?? 0);
  let objetivoActual = fx.changeObjective ?? client.objetivoActual;
  let followUp = chosen.reportFollowUp;

  if (chosen.sideEffect && rng() < chosen.sideEffect.chance) {
    moral += chosen.sideEffect.moral ?? 0;
    fatigaReal += chosen.sideEffect.fatigaReal ?? 0;
    riesgoLesion += chosen.sideEffect.riesgoLesion ?? 0;
    fuerza += chosen.sideEffect.fuerza ?? 0;
    followUp = `${followUp} ${chosen.sideEffect.reportNote}`;
  }

  const historialSemanal = client.historialSemanal.map((rec, idx) =>
    idx === client.historialSemanal.length - 1
      ? {
          ...rec,
          eventoOcurrido: {
            eventId: ev.id,
            title: ev.title,
            choiceLabel: chosen.label,
          },
        }
      : rec
  );

  const updatedClient: ClientProfile = {
    ...client,
    musculo: clamp(musculo),
    grasa: clamp(grasa),
    fuerza: clamp(fuerza),
    moral: clamp(moral),
    fatigaReal: clamp(fatigaReal),
    riesgoLesion: clamp(riesgoLesion),
    criterioScore: clamp(criterioScore),
    objetivoActual,
    historialSemanal,
    eventosVistos: [...client.eventosVistos, ev.id],
    pendingEvent: null,
    pendingEventFollowUp: followUp,
    keyMoments: [
      ...client.keyMoments,
      {
        week: ev.week,
        type: 'event',
        title: `Decisión en la semana ${ev.week}: ${ev.title}`,
        detail: `${chosen.keyMomentText} (Elegiste: «${chosen.label}».)`,
      },
    ],
  };

  return {
    ...gym,
    dinero,
    clientesActivos: gym.clientesActivos.map((c) => (c.id === clientId ? updatedClient : c)),
  };
}
