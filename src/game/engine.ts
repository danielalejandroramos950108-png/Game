import {
  DIET_OPTIONS,
  LAB_PERSONALITIES,
  NARRATIVE_EVENTS,
  OBJECTIVES,
  REST_OPTIONS,
  TRAINING_OPTIONS,
} from './data';
import {
  ChampionshipResult,
  ChampionshipTier,
  GameState,
  KeyMoment,
  LabState,
  LearningSummary,
  NegotiationResult,
  ObjectiveId,
  TrainingOption,
  WeeklyDecisions,
  WeeklyRecord,
} from './types';

export const TOTAL_WEEKS = 12;
export const DANI_REAL_CEILING = 65;
export const WEEKLY_INCOME = 40;
export const PODIO_THRESHOLD = 60;
export const CHAMPION_THRESHOLD = 70;
export const TOP8_THRESHOLD = 48;

export function clamp(val: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(val)));
}

export function createInitialState(options?: {
  runsCompleted?: number;
  learnedCeilingNote?: boolean;
  introSeen?: boolean;
}): GameState {
  return {
    musculo: 34,
    grasa: 48,
    fuerza: 32,
    moral: 62,
    dinero: 300,
    semana: 1,
    fatigaReal: 18,
    riesgoLesion: 12,
    techoReal: DANI_REAL_CEILING,
    objetivoActual: 'competir_regional',
    historialSemanal: [],
    eventosVistos: [],
    lesionActiva: false,
    criterioScore: 50,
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
    negotiatedThisWeek: false,
    lastNegotiation: null,
    keyMoments: [],
    introSeen: options?.introSeen ?? false,
    finished: false,
    finalResult: null,
    learningSummary: null,
    runsCompleted: options?.runsCompleted ?? 0,
    learnedCeilingNote: options?.learnedCeilingNote ?? false,
  };
}

export function getWeeklyCost(decisions: WeeklyDecisions, forcedRest: boolean): number {
  const effectiveTraining: TrainingOption = forcedRest ? 'descanso' : decisions.training;
  return (
    TRAINING_OPTIONS[effectiveTraining].cost +
    DIET_OPTIONS[decisions.diet].cost +
    REST_OPTIONS[decisions.rest].cost
  );
}

/**
 * Rough, intentionally approximate championship projection based on current stats and techo_real.
 * Shown from week 6 onward to warn coaches 2-3 weeks before defeat.
 */
export function estimateProjection(state: {
  semana: number;
  fuerza: number;
  musculo: number;
  grasa: number;
  moral: number;
  fatigaReal: number;
  techoReal: number;
  objetivoActual: ObjectiveId;
}): ChampionshipTier | null {
  if (state.semana < 6) return null;

  const baseNow = (state.fuerza + state.musculo + (100 - state.grasa) + state.moral) / 4;
  const weeksLeft = Math.max(0, TOTAL_WEEKS - state.semana + 1);
  // Rough pace assumption dampened by fatigue and ceiling mismatch
  const ceilingGap = Math.max(0, OBJECTIVES[state.objetivoActual].targetValue - state.techoReal);
  const fatigueDrag = state.fatigaReal > 65 ? -1.4 : state.fatigaReal > 50 ? -0.5 : 0.6;
  const trendPerWeek = 1.6 + fatigueDrag - ceilingGap * 0.06;
  const estimated = baseNow + trendPerWeek * weeksLeft;

  if (estimated >= CHAMPION_THRESHOLD) return 'Campeón';
  if (estimated >= PODIO_THRESHOLD) return 'Podio';
  if (estimated >= TOP8_THRESHOLD) return 'Top 8';
  return 'Eliminado';
}

export function getObjectiveOrderIndex(id: ObjectiveId): number {
  const order: ObjectiveId[] = [
    'salud',
    'rehabilitacion',
    'autoestima',
    'estetica',
    'rendimiento',
    'competir_local',
    'competir_regional',
    'competir_nacional',
  ];
  return order.indexOf(id);
}

/**
 * Generates a 4-6 line explanatory weekly report sounding like a neighborhood coach.
 * NEVER reveals numeric values of fatigaReal, riesgoLesion, or techoReal.
 */
function generateWeeklyReport(params: {
  decisions: WeeklyDecisions;
  effectiveTraining: TrainingOption;
  forcedRest: boolean;
  forcedNoMoneyRest: boolean;
  incomeReceived: number;
  zeroMoneyPenalty: boolean;
  lowProjectionHint: boolean;
  deltas: { musculo: number; grasa: number; fuerza: number; moral: number };
  fatigaReal: number;
  riesgoLesion: number;
  techoReal: number;
  objetivo: ObjectiveId;
  injuryTriggered: boolean;
  overCeilingPenalty: boolean;
  stagnationPenalty: boolean;
  followUpNote: string | null;
}): { lines: string[]; hintTags: string[] } {
  const {
    decisions,
    effectiveTraining,
    forcedRest,
    forcedNoMoneyRest,
    incomeReceived,
    zeroMoneyPenalty,
    lowProjectionHint,
    deltas,
    fatigaReal,
    riesgoLesion,
    techoReal,
    objetivo,
    injuryTriggered,
    overCeilingPenalty,
    stagnationPenalty,
    followUpNote,
  } = params;

  const lines: string[] = [];
  const hintTags: string[] = [];
  const objVal = OBJECTIVES[objetivo].targetValue;

  // Priority economy lines
  if (incomeReceived > 0) {
    lines.push(`Dani pagó su cuota: +${incomeReceived} pesos.`);
  }

  if (zeroMoneyPenalty || forcedNoMoneyRest) {
    lines.push('No queda dinero. Dani tuvo que comer lo que había en casa. Su moral bajó.');
    hintTags.push('sin dinero');
  }

  // Event follow-up if present
  if (followUpNote) {
    lines.push(followUpNote);
  }

  if (forcedNoMoneyRest) {
    lines.push(
      'Por falta de caja se bloqueó el plan fuerte y tocó una semana de descanso sin cuota.'
    );
    hintTags.push('descanso sin caja');
  } else if (forcedRest) {
    lines.push(
      'Esta semana no quedó otra que parar: Dani hizo solo movilidad suave y paseos para cuidar la molestia.'
    );
    hintTags.push('descanso forzado');
  } else if (effectiveTraining === 'descanso') {
    lines.push(
      'La semana de descarga le sentó de lujo al cuerpo; soltó las piernas y volvió a respirar sin presión.'
    );
  } else if (injuryTriggered) {
    lines.push(
      'Pasó lo que se veía venir: a mitad de semana sintió un pinchazo fuerte y tuvo que soltar la barra. La próxima toca reposo obligatorio.'
    );
    hintTags.push('lesión');
  } else if (deltas.fuerza >= 5 && deltas.musculo >= 3) {
    lines.push(
      'Dani subió fuerza y tono porque la carga fue adecuada y supo asimilar el trabajo. Se le notó con ganas.'
    );
  } else if (effectiveTraining === 'definicion' && deltas.grasa <= -4) {
    lines.push(
      'El trabajo de definición le hizo bajar grasa con claridad, aunque ese ritmo pasa factura si se estira demasiado.'
    );
  } else if (effectiveTraining === 'volumen' && deltas.musculo >= 4) {
    lines.push(
      'Respondió bien al volumen y se le ve más lleno de hombros y espalda, gracias a que tuvo gasolina suficiente.'
    );
  } else {
    lines.push(
      'Fue una semana de oficio: sumó lo que pudo con lo que tenía, sin grandes alardes pero sacando el entreno.'
    );
  }

  // Diet explanation
  if (decisions.diet === 'alta_proteina') {
    lines.push(
      'La comida alta en proteína ayudó a reparar tejidos y le permitió recuperar mejor entre sesiones.'
    );
  } else if (decisions.diet === 'ahorro' && !zeroMoneyPenalty && !forcedNoMoneyRest) {
    lines.push(
      'La dieta de ahorro frenó el progreso: le faltó proteína y se quedó sin energía en las series largas.'
    );
    hintTags.push('falta de energía');
  } else if (decisions.diet === 'comida_basura') {
    lines.push(
      'Comer por ahí le alegró el día, pero las digestiones pesadas le dejaron lento y sumaron grasa innecesaria.'
    );
    hintTags.push('dieta pesada');
  } else if (decisions.diet === 'equilibrada') {
    lines.push(
      'Con la dieta equilibrada mantuvo una base decente sin vaciar la caja del gimnasio.'
    );
  }

  // Rest explanation
  if (decisions.rest === 'extra') {
    lines.push(
      'Dormir más y bajar el ritmo fuera de la sala se notó en la mirada: llegó más fresco a cada sesión.'
    );
  } else if (effectiveTraining === 'volumen' || effectiveTraining === 'fuerza_alta') {
    lines.push(
      'Con el descanso justo de siempre, una carga así cuesta más de digerir y deja el cuerpo algo cargado.'
    );
  }

  // Projection warning hint (2 consecutive weeks at Eliminado / Top 8)
  if (lowProjectionHint) {
    lines.push('Dani no está listo para el regional. Quizá sea momento de replantear el objetivo.');
    hintTags.push('replantear objetivo');
  }

  // Indirect hints at hidden stats (fatiga_real, riesgo_lesion, techo_real)
  if (overCeilingPenalty) {
    lines.push(
      'Se quejó del volumen y me soltó que siente este objetivo más grande que su cuerpo actual. Empujar por encima de lo que puede dar le está quemando.'
    );
    hintTags.push('exceso de objetivo');
  } else if (objVal > techoReal && !forcedRest) {
    lines.push(
      'Lo noto un poco forzado intentando seguir un plan tan ambicioso. Quizá estemos pidiendo más de lo que hoy le sale natural.'
    );
    hintTags.push('techo cercano');
  }

  if (stagnationPenalty) {
    lines.push(
      'Se le ve aburrido y sin chispa: lleva semanas haciendo menos de lo que puede y se ha estancado por falta de reto.'
    );
    hintTags.push('estancamiento');
  }

  if (!injuryTriggered && fatigaReal > 70) {
    lines.push(
      'Se le ha notado más cansado de lo normal y bosteza entre series. Puede que la carga sea demasiada para su recuperación.'
    );
    hintTags.push('fatiga alta');
  } else if (!injuryTriggered && fatigaReal > 50) {
    lines.push(
      'Hoy me dijo con rodeos que se sentía lento y que "creo que dormí mal". Conviene vigilar cómo llega.'
    );
    hintTags.push('fatiga media');
  }

  if (!injuryTriggered && riesgoLesion > 62) {
    lines.push(
      'Al terminar se frotó el hombro y la zona lumbar sin querer que le mirara. Si no aflojamos, algo puede avisar de verdad.'
    );
    hintTags.push('riesgo de molestia');
  }

  // Guarantee 4 to 6 clean lines while preserving mandatory hints
  const fillerLines = [
    'Su moral sigue siendo la brújula: cuando cree en lo que hace, rinde distinto en la tarima.',
    'Para la semana que viene toca leer cómo ha reaccionado hoy antes de volver a subir kilos.',
    'En el barrio todos preguntan por él; él sonríe, aunque todavía se guarda lo que le pesa.',
  ];
  let idx = 0;
  while (lines.length < 4 && idx < fillerLines.length) {
    lines.push(fillerLines[idx]);
    idx += 1;
  }

  // Keep up to 6 lines without dropping mandatory economy/projection hints
  let finalLines = lines;
  if (finalLines.length > 6) {
    const pinned = finalLines.filter(
      (l) =>
        l.includes('cuota:') ||
        l.includes('No queda dinero') ||
        l.includes('no está listo para el regional') ||
        l.includes('pinchazo fuerte') ||
        l.includes('Se quejó del volumen')
    );
    const rest = finalLines.filter((l) => !pinned.includes(l));
    finalLines = [...pinned, ...rest].slice(0, 6);
  }
  return { lines: finalLines, hintTags };
}

export function advanceWeek(
  state: GameState,
  decisions: WeeklyDecisions,
  rng: () => number = Math.random
): GameState {
  if (state.finished) return state;

  const requestedTraining: TrainingOption = state.lesionActiva ? 'descanso' : decisions.training;
  const requestedDiet = state.dinero === 0 ? 'ahorro' : decisions.diet;
  const requestedRest = state.dinero === 0 ? 'normal' : decisions.rest;
  const requestedCost =
    TRAINING_OPTIONS[requestedTraining].cost +
    DIET_OPTIONS[requestedDiet].cost +
    REST_OPTIONS[requestedRest].cost;

  // If dinero is negative or plan would push dinero negative -> forced rest week with NO income
  const forcedNoMoneyRest = state.dinero < 0 || requestedCost > state.dinero;
  const forcedRest = state.lesionActiva || forcedNoMoneyRest;

  const effectiveTraining: TrainingOption = forcedRest ? 'descanso' : requestedTraining;
  const effectiveDiet = forcedNoMoneyRest || state.dinero === 0 ? 'ahorro' : requestedDiet;
  const effectiveRest = forcedNoMoneyRest ? 'normal' : requestedRest;

  const tCfg = TRAINING_OPTIONS[effectiveTraining];
  const dCfg = DIET_OPTIONS[effectiveDiet];
  const rCfg = REST_OPTIONS[effectiveRest];
  const objCfg = OBJECTIVES[state.objetivoActual];

  const incomeReceived = forcedNoMoneyRest ? 0 : WEEKLY_INCOME;
  const totalCost = tCfg.cost + dCfg.cost + rCfg.cost;
  const nextDinero = Math.max(0, state.dinero + incomeReceived - totalCost);

  // Trigger zero-money penalty if entering at 0 OR dropping to 0 during this week
  const zeroMoneyPenalty = forcedNoMoneyRest || state.dinero === 0 || nextDinero === 0;

  // Track whether coach heeded or ignored previous week's fatigue warning
  let ignoredFatigueWarnings = state.ignoredFatigueWarnings;
  let heededFatigueWarnings = state.heededFatigueWarnings;
  let criterioDelta = 0;

  if (state.fatigueWarningLastWeek && !forcedRest) {
    if (effectiveTraining === 'descanso' || effectiveTraining === 'fuerza_baja' || decisions.rest === 'extra') {
      heededFatigueWarnings += 1;
      criterioDelta += 6;
    } else if (effectiveTraining === 'fuerza_alta' || effectiveTraining === 'volumen') {
      ignoredFatigueWarnings += 1;
      criterioDelta -= 7;
    }
  }

  // Raw training + diet + rest gains
  let musculoDelta = tCfg.musculo + dCfg.musculoMod + rCfg.musculoBonus;
  let fuerzaDelta = tCfg.fuerza + dCfg.fuerzaMod + rCfg.fuerzaBonus;
  let grasaDelta = tCfg.grasa + dCfg.grasaMod;
  let moralDelta = (forcedNoMoneyRest ? 0 : tCfg.moral) + dCfg.moral + rCfg.moral;
  let fatigaDelta = tCfg.fatiga + dCfg.fatiga + rCfg.fatiga;
  let riesgoDelta = tCfg.riesgo + dCfg.riesgo + rCfg.riesgo;

  // Coherence with real training principles:
  // 1) Zero-money penalty: moral -5
  if (zeroMoneyPenalty) {
    moralDelta -= 5;
  }
  // 2) Volume without enough protein hurts gains & raises fatigue
  if (effectiveTraining === 'volumen' && effectiveDiet === 'ahorro') {
    musculoDelta -= 3;
    fatigaDelta += 5;
  }
  // 3) Caloric surplus/junk during definition blunts fat loss
  if (effectiveTraining === 'definicion' && effectiveDiet === 'comida_basura') {
    grasaDelta += 3;
  }
  // 4) Heavy sessions with high accumulated fatigue yield diminishing returns & more injury risk
  if (state.fatigaReal > 55 && (effectiveTraining === 'fuerza_alta' || effectiveTraining === 'volumen')) {
    fuerzaDelta -= 2;
    musculoDelta -= 1;
    riesgoDelta += 8;
  }
  // 5) Low moral dampens training output
  if (state.moral < 40 && effectiveTraining !== 'descanso') {
    fuerzaDelta -= 1;
    musculoDelta -= 1;
  }

  // 5) Over-ceiling rule: objetivo_actual > techo_real for 3 consecutive weeks
  let consecutiveOverCeiling = state.consecutiveOverCeiling;
  let consecutiveUnderCeiling = state.consecutiveUnderCeiling;
  let overCeilingPenalty = false;
  let stagnationPenalty = false;

  if (objCfg.targetValue > state.techoReal) {
    consecutiveOverCeiling += 1;
    consecutiveUnderCeiling = 0;
    if (consecutiveOverCeiling >= 3) {
      overCeilingPenalty = true;
      fatigaDelta += 10;
      moralDelta -= 8;
      criterioDelta -= 5;
    } else if (state.objetivoActual === 'competir_local') {
      // Slightly over ceiling is tolerable short term, mild feedback
      criterioDelta += 1;
    }
  } else if (state.techoReal - objCfg.targetValue >= 20) {
    // 6) Far below ceiling for 4 consecutive weeks -> stagnation (gains halved, moral -5)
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
    // Sweet spot near ceiling!
    consecutiveOverCeiling = 0;
    consecutiveUnderCeiling = 0;
    criterioDelta += 4;
  }

  // Apply fatiga & riesgo before checking injury threshold
  let nextFatiga = clamp(state.fatigaReal + fatigaDelta);
  let nextRiesgo = clamp(state.riesgoLesion + riesgoDelta);

  // Forced rest clears active injury after completing the week
  let nextLesionActiva = false;
  let injuryTriggered = false;
  let consecutiveHighFatigue = state.consecutiveHighFatigue;

  if (nextFatiga > 70 && !forcedRest) {
    consecutiveHighFatigue += 1;
  } else {
    consecutiveHighFatigue = 0;
  }

  // Injury rule: fatiga_real > 70 for 2 consecutive weeks -> fuerza -10, moral -15, lesion_activa = true
  if (consecutiveHighFatigue >= 2 && !forcedRest) {
    injuryTriggered = true;
    nextLesionActiva = true;
    fuerzaDelta -= 10;
    moralDelta -= 15;
    nextRiesgo = clamp(nextRiesgo + 15);
    criterioDelta -= 10;
    consecutiveHighFatigue = 0;
  }

  // Apply visible stats clamped 0..100
  const nextMusculo = clamp(state.musculo + musculoDelta);
  const nextGrasa = clamp(state.grasa + grasaDelta);
  const nextFuerza = clamp(state.fuerza + fuerzaDelta);
  const nextMoral = clamp(state.moral + moralDelta);

  const actualDeltas = {
    musculo: nextMusculo - state.musculo,
    grasa: nextGrasa - state.grasa,
    fuerza: nextFuerza - state.fuerza,
    moral: nextMoral - state.moral,
    dinero: nextDinero - state.dinero,
  };

  const nextWeekNumber = state.semana >= TOTAL_WEEKS ? TOTAL_WEEKS : state.semana + 1;
  const nextProjection = estimateProjection({
    semana: nextWeekNumber,
    fuerza: nextFuerza,
    musculo: nextMusculo,
    grasa: nextGrasa,
    moral: nextMoral,
    fatigaReal: nextFatiga,
    techoReal: state.techoReal,
    objetivoActual: state.objetivoActual,
  });

  const isLowProj = nextProjection === 'Eliminado' || nextProjection === 'Top 8';
  const nextConsecutiveLowProjection = isLowProj ? state.consecutiveLowProjection + 1 : 0;
  const lowProjectionHint =
    state.objetivoActual === 'competir_regional' && nextConsecutiveLowProjection >= 2;

  // Generate explanatory report (4-6 lines, no hidden stat numbers)
  const report = generateWeeklyReport({
    decisions: {
      training: effectiveTraining,
      diet: effectiveDiet,
      rest: effectiveRest,
    },
    effectiveTraining,
    forcedRest,
    forcedNoMoneyRest,
    incomeReceived,
    zeroMoneyPenalty,
    lowProjectionHint,
    deltas: actualDeltas,
    fatigaReal: nextFatiga,
    riesgoLesion: nextRiesgo,
    techoReal: state.techoReal,
    objetivo: state.objetivoActual,
    injuryTriggered,
    overCeilingPenalty,
    stagnationPenalty,
    followUpNote: state.pendingEventFollowUp,
  });

  const record: WeeklyRecord = {
    semana: state.semana,
    decisiones: {
      training: effectiveTraining,
      diet: effectiveDiet,
      rest: effectiveRest,
    },
    forcedRest,
    forcedNoMoneyRest,
    objetivo: state.objetivoActual,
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
      techoReal: state.techoReal,
    },
  };

  // Record key moments for final learning summary
  const nextKeyMoments: KeyMoment[] = [...state.keyMoments];
  if (injuryTriggered) {
    nextKeyMoments.push({
      week: state.semana,
      type: 'injury',
      title: `Lesión en la semana ${state.semana}`,
      detail: 'La fatiga superó el límite dos semanas seguidas y Dani cayó lesionado.',
      quotedHint:
        report.lines.find((l) => l.includes('pinchazo') || l.includes('reposo') || l.includes('cansado')) ??
        report.lines[0],
    });
  } else if (overCeilingPenalty) {
    nextKeyMoments.push({
      week: state.semana,
      type: 'warning_ignored',
      title: `Exceso de objetivo en la semana ${state.semana}`,
      detail: `Mantuviste «${objCfg.label}» tres semanas seguidas por encima de su límite natural.`,
      quotedHint: report.lines.find((l) => l.includes('volumen') || l.includes('objetivo')) ?? report.lines[0],
    });
  } else if (stagnationPenalty) {
    nextKeyMoments.push({
      week: state.semana,
      type: 'stagnation',
      title: `Estancamiento en la semana ${state.semana}`,
      detail: `El objetivo «${objCfg.label}» quedó muy por debajo de su nivel durante 4 semanas.`,
      quotedHint: report.lines.find((l) => l.includes('estancado') || l.includes('aburrido')),
    });
  } else if (state.fatigueWarningLastWeek && !forcedRest) {
    if (effectiveTraining === 'descanso' || decisions.rest === 'extra') {
      nextKeyMoments.push({
        week: state.semana,
        type: 'warning_heeded',
        title: `Buena lectura en la semana ${state.semana}`,
        detail: 'Detectaste el cansancio de la semana anterior y bajaste el ritmo a tiempo.',
      });
    } else if (nextFatiga > 70) {
      nextKeyMoments.push({
        week: state.semana,
        type: 'warning_ignored',
        title: `Señal ignorada en la semana ${state.semana}`,
        detail: 'Pese al aviso de cansancio, seguiste apretando la carga.',
        quotedHint: report.lines.find((l) => l.includes('cansado') || l.includes('lento')),
      });
    }
  }

  // Trigger narrative event at end of week 3, 6, 9 (if not yet seen)
  let pendingEvent = state.pendingEvent;
  if (
    (state.semana === 3 || state.semana === 6 || state.semana === 9) &&
    !state.eventosVistos.includes(NARRATIVE_EVENTS[state.semana].id)
  ) {
    pendingEvent = NARRATIVE_EVENTS[state.semana];
  }

  const nextCriterio = clamp(state.criterioScore + criterioDelta);
  const completedWeek12 = state.semana >= TOTAL_WEEKS;

  let nextState: GameState = {
    ...state,
    musculo: nextMusculo,
    grasa: nextGrasa,
    fuerza: nextFuerza,
    moral: nextMoral,
    dinero: nextDinero,
    semana: completedWeek12 ? TOTAL_WEEKS : state.semana + 1,
    fatigaReal: nextFatiga,
    riesgoLesion: nextRiesgo,
    historialSemanal: [...state.historialSemanal, record],
    lesionActiva: nextLesionActiva,
    criterioScore: nextCriterio,
    consecutiveHighFatigue,
    consecutiveOverCeiling,
    consecutiveUnderCeiling,
    consecutiveLowProjection: nextConsecutiveLowProjection,
    ignoredFatigueWarnings,
    heededFatigueWarnings,
    fatigueWarningLastWeek: nextFatiga > 55,
    currentProjection: nextProjection,
    pendingEvent,
    pendingEventFollowUp: null,
    negotiatedThisWeek: false,
    keyMoments: nextKeyMoments,
  };

  if (completedWeek12) {
    const finalResult = calculateChampionship(nextState, rng);
    const learningSummary = buildLearningSummary(nextState);
    nextState = {
      ...nextState,
      finished: true,
      finalResult,
      learningSummary,
      runsCompleted: state.runsCompleted + 1,
      learnedCeilingNote: true,
      pendingEvent: null,
    };
  }

  return nextState;
}

export function resolveNarrativeEvent(
  state: GameState,
  optionId: string,
  rng: () => number = Math.random
): GameState {
  const ev = state.pendingEvent;
  if (!ev) return state;

  const chosen = ev.options.find((o) => o.id === optionId);
  if (!chosen) return state;

  const fx = chosen.effects;
  let moral = state.moral + (fx.moral ?? 0);
  let grasa = state.grasa + (fx.grasa ?? 0);
  let musculo = state.musculo + (fx.musculo ?? 0);
  let fuerza = state.fuerza + (fx.fuerza ?? 0);
  let dinero = Math.max(0, state.dinero + (fx.dinero ?? 0));
  let fatigaReal = state.fatigaReal + (fx.fatigaReal ?? 0);
  let riesgoLesion = state.riesgoLesion + (fx.riesgoLesion ?? 0);
  let criterioScore = state.criterioScore + (fx.criterio ?? 0);
  let objetivoActual = fx.changeObjective ?? state.objetivoActual;
  let followUp = chosen.reportFollowUp;

  if (chosen.sideEffect && rng() < chosen.sideEffect.chance) {
    moral += chosen.sideEffect.moral ?? 0;
    fatigaReal += chosen.sideEffect.fatigaReal ?? 0;
    riesgoLesion += chosen.sideEffect.riesgoLesion ?? 0;
    fuerza += chosen.sideEffect.fuerza ?? 0;
    followUp = `${followUp} ${chosen.sideEffect.reportNote}`;
  }

  // Attach event choice to the latest history record (the week that triggered it)
  const historialSemanal = state.historialSemanal.map((rec, idx) =>
    idx === state.historialSemanal.length - 1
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

  return {
    ...state,
    musculo: clamp(musculo),
    grasa: clamp(grasa),
    fuerza: clamp(fuerza),
    moral: clamp(moral),
    dinero,
    fatigaReal: clamp(fatigaReal),
    riesgoLesion: clamp(riesgoLesion),
    criterioScore: clamp(criterioScore),
    objetivoActual,
    historialSemanal,
    eventosVistos: [...state.eventosVistos, ev.id],
    pendingEvent: null,
    pendingEventFollowUp: followUp,
    keyMoments: [
      ...state.keyMoments,
      {
        week: ev.week,
        type: 'event',
        title: `Decisión en la semana ${ev.week}: ${ev.title}`,
        detail: `${chosen.keyMomentText} (Elegiste: «${chosen.label}».)`,
      },
    ],
  };
}

export function getDaniAmbientSpeech(state: GameState): string {
  if (state.lesionActiva) {
    return '«Perdona, míster... sabía que estaba cargado pero no quería quejarme. ¿Esta semana descansamos y vemos cómo va?»';
  }
  if (state.fatigaReal > 68) {
    return '«Bueno... me cuesta un poco arrancar por las mañanas, pero seguro que es cosa de dormir mejor. Tú dime qué hacemos.»';
  }
  if (state.moral < 40) {
    return '«No sé si valgo para esto, entrenador. A veces entro por la puerta y siento que te estoy haciendo perder el tiempo.»';
  }
  if (state.moral >= 70) {
    return '«Esta semana me encuentro con ganas. Si me marcas el camino, voy con todo por el gimnasio del viejo.»';
  }
  return '«Aquí estoy, listo para lo que toque. ¿Cómo ves el objetivo que tenemos ahora?»';
}

export function negotiateObjective(
  state: GameState,
  nextObjective: ObjectiveId
): { state: GameState; result: NegotiationResult } {
  const prevObj = state.objetivoActual;
  const prevIdx = getObjectiveOrderIndex(prevObj);
  const nextIdx = getObjectiveOrderIndex(nextObjective);
  const diff = nextIdx - prevIdx;
  const nextCfg = OBJECTIVES[nextObjective];

  if (diff === 0) {
    const result: NegotiationResult = {
      accepted: true,
      previousObjective: prevObj,
      newObjective: nextObjective,
      daniReply: `«Seguimos con «${nextCfg.label}», entonces. Vale, me centro en eso.»`,
      moralDelta: 0,
      criterioDelta: 0,
      tone: 'neutral',
    };
    return { state: { ...state, lastNegotiation: result }, result };
  }

  let moralDelta = 0;
  let criterioDelta = 0;
  let daniReply = '';
  let tone: NegotiationResult['tone'] = 'neutral';
  let momentType: KeyMoment['type'] = 'objective_push';

  if (diff > 0) {
    // Raising objective
    if (state.moral >= 60 && diff === 1) {
      moralDelta = 6;
      tone = 'entusiasta';
      daniReply = `«Vale, entrenador. Si tú lo ves claro, voy con todo hacia «${nextCfg.label}».»`;
    } else if (state.moral < 50 || diff >= 2) {
      moralDelta = diff >= 2 ? -10 : -6;
      tone = 'resistencia';
      daniReply = `«No sé... ¿tú crees que puedo con «${nextCfg.label}»? No quiero hacer el ridículo delante de todos.»`;
    } else {
      moralDelta = 2;
      tone = 'entusiasta';
      daniReply = `«Me da un poco de vértigo, pero confío en ti. Vamos a por «${nextCfg.label}».»`;
    }

    if (nextCfg.targetValue > state.techoReal) {
      criterioDelta = -5;
    } else {
      criterioDelta = 5;
    }
    momentType = 'objective_push';
  } else {
    // Lowering objective
    const wasOverCeiling = OBJECTIVES[prevObj].targetValue > state.techoReal;
    const distanceBelowCeiling = state.techoReal - nextCfg.targetValue;

    if (wasOverCeiling && distanceBelowCeiling <= 18) {
      // Lowering from above ceiling to near/slightly below ceiling -> relieved!
      moralDelta = 7;
      criterioDelta = 8;
      tone = 'aliviado';
      daniReply = `«¿En serio? Vale... eso me quita un peso de encima. Así siento que sí puedo cumplir con «${nextCfg.label}».»`;
    } else if (distanceBelowCeiling >= 25 || (state.moral >= 65 && diff <= -2)) {
      // Lowering way too far below ceiling -> feels underestimated / insulted
      moralDelta = -8;
      criterioDelta = -4;
      tone = 'insultado';
      daniReply = `«¿Entonces no me ves capaz? Bueno... supongo que tienes razón. Me conformaré con «${nextCfg.label}».»`;
    } else {
      moralDelta = 2;
      criterioDelta = 2;
      tone = 'aliviado';
      daniReply = `«Si crees que es mejor ir paso a paso con «${nextCfg.label}», me parece bien. Gracias por mirarlo.»`;
    }
    momentType = 'objective_lower';
  }

  const result: NegotiationResult = {
    accepted: true,
    previousObjective: prevObj,
    newObjective: nextObjective,
    daniReply,
    moralDelta,
    criterioDelta,
    tone,
  };

  const nextKeyMoments = [
    ...state.keyMoments,
    {
      week: state.semana,
      type: momentType,
      title:
        diff > 0
          ? `Subiste el objetivo a ${nextCfg.label} (sem. ${state.semana})`
          : `Bajaste el objetivo a ${nextCfg.label} (sem. ${state.semana})`,
      detail:
        nextCfg.targetValue > state.techoReal
          ? `Este objetivo exige por encima del límite natural de Dani.`
          : `Este objetivo se ajusta mejor a su margen real de crecimiento.`,
    },
  ];

  const nextState: GameState = {
    ...state,
    objetivoActual: nextObjective,
    moral: clamp(state.moral + moralDelta),
    criterioScore: clamp(state.criterioScore + criterioDelta),
    consecutiveOverCeiling:
      nextCfg.targetValue > state.techoReal ? state.consecutiveOverCeiling : 0,
    consecutiveUnderCeiling:
      state.techoReal - nextCfg.targetValue >= 20 ? state.consecutiveUnderCeiling : 0,
    negotiatedThisWeek: true,
    lastNegotiation: result,
    keyMoments: nextKeyMoments,
  };

  return { state: nextState, result };
}

export function calculateChampionship(
  state: GameState,
  rng: () => number = Math.random
): ChampionshipResult {
  const randomFactor = Math.floor(rng() * 7) - 3; // -3 to +3 inclusive on 0-100 scale
  const baseScore = Math.round(
    (state.fuerza + state.musculo + (100 - state.grasa) + state.moral) / 4
  );
  const score = clamp(baseScore + randomFactor, 0, 100);

  let tier: ChampionshipTier;
  let headline: string;
  let emotionalText: string;
  let gymSaved: boolean;

  if (score >= CHAMPION_THRESHOLD) {
    tier = 'Campeón';
    headline = 'Campeón regional';
    emotionalText =
      'Dani levanta el trofeo y te mira desde el escenario con los ojos vidriosos. El gimnasio del viejo sigue vivo.';
    gymSaved = true;
  } else if (score >= PODIO_THRESHOLD) {
    tier = 'Podio';
    headline = 'Podio regional';
    emotionalText =
      'Segundo puesto. No es el oro, pero el gimnasio tiene futuro y los vecinos llenan la entrada. Dani te abraza.';
    gymSaved = true;
  } else if (score >= TOP8_THRESHOLD) {
    tier = 'Top 8';
    headline = 'Top 8 del campeonato';
    emotionalText =
      'No fue suficiente para pagar las deudas. El gimnasio cierra sus puertas, pero Dani te da las gracias por haberle enseñado a cuidarse.';
    gymSaved = false;
  } else {
    tier = 'Eliminado';
    headline = 'Eliminado en previas';
    emotionalText =
      'Dani no pasó el corte. El gimnasio cierra. El viejo estaría orgulloso de que lo intentaras; al menos, ahora entiendes por qué.';
    gymSaved = false;
  }

  return {
    score,
    baseScore,
    randomFactor,
    tier,
    headline,
    emotionalText,
    gymSaved,
  };
}

export function buildLearningSummary(state: GameState): LearningSummary {
  const hadInjury = state.historialSemanal.some((w) => w.injuryTriggered);
  let signalReadingGood = false;
  let signalReadingVerdict = '';

  if (hadInjury) {
    signalReadingGood = false;
    signalReadingVerdict =
      state.ignoredFatigueWarnings > 0
        ? `Ignoraste avisos de cansancio antes de la lesión (${state.ignoredFatigueWarnings} desatendidos). Cuando el informe habla de rodeos o sueño corto, el cuerpo ya está al límite.`
        : 'La lesión llegó por acumular demasiado desgaste entre carga, objetivo y decisiones arriesgadas. Cuando el informe habla de rodeos o sueño corto, el cuerpo ya está al límite.';
  } else if (state.heededFatigueWarnings > 0 && state.ignoredFatigueWarnings === 0) {
    signalReadingGood = true;
    signalReadingVerdict = `Supiste leer a Dani: detectaste su fatiga y ajustaste ${state.heededFatigueWarnings} ${state.heededFatigueWarnings === 1 ? 'vez' : 'veces'} a tiempo. Así se cuida a un atleta real.`;
  } else if (state.criterioScore >= 62) {
    signalReadingGood = true;
    signalReadingVerdict =
      'Mantuviste un criterio coherente entre carga, recuperación y objetivos sin quemar a Dani por el camino.';
  } else {
    signalReadingGood = false;
    signalReadingVerdict =
      'En varios tramos pesó más la prisa por el campeonato que las señales que Dani dejaba caer en los informes.';
  }

  // Pick 3 to 5 key moments, prioritizing injuries, warnings, objective shifts, and events
  const selected = state.keyMoments.slice(-5);
  if (selected.length < 3) {
    const firstOver = state.historialSemanal.find((w) => w.hintTags.includes('techo cercano'));
    if (firstOver) {
      selected.unshift({
        week: firstOver.semana,
        type: 'warning_ignored',
        title: `Pista de límite en la semana ${firstOver.semana}`,
        detail: `Dani tenía techo_real de ${state.techoReal} y estabas pidiendo «${OBJECTIVES[firstOver.objetivo].label}».`,
        quotedHint: firstOver.reporteLines.find((l) => l.includes('forzado') || l.includes('natural')),
      });
    }
    const peakWeek = state.historialSemanal.reduce(
      (best, cur) => (cur.hiddenSnapshot.fatigaReal > best.hiddenSnapshot.fatigaReal ? cur : best),
      state.historialSemanal[0]
    );
    if (peakWeek && !selected.some((m) => m.week === peakWeek.semana)) {
      selected.push({
        week: peakWeek.semana,
        type: 'warning_ignored',
        title: `Pico de desgaste en la semana ${peakWeek.semana}`,
        detail: `Fue el punto donde más se cargó su cuerpo durante la preparación.`,
        quotedHint: peakWeek.reporteLines[0],
      });
    }
  }

  return {
    techoReal: state.techoReal,
    finalFatiga: state.fatigaReal,
    finalRiesgo: state.riesgoLesion,
    criterioScore: state.criterioScore,
    signalReadingVerdict,
    signalReadingGood,
    keyMoments: selected.slice(0, 5),
    retryNote: `Dani tiene techo_real de ${state.techoReal}. Prueba a no superarlo o a bajarlo a tiempo.`,
  };
}

export function resetRunKeepingLearning(state: GameState): GameState {
  return createInitialState({
    runsCompleted: state.runsCompleted,
    learnedCeilingNote: true,
    introSeen: true,
  });
}

// ============================================================
// Laboratory Sandbox (isolated from main run)
// ============================================================

export function createInitialLabState(): LabState {
  return {
    clientName: 'Sujeto de prueba',
    techoReal: 65,
    personality: 'inseguro',
    initialFatigue: 20,
    objetivo: 'rendimiento',
    week: 1,
    musculo: 35,
    grasa: 40,
    fuerza: 35,
    moral: 65,
    fatigaReal: 20,
    riesgoLesion: 15,
    lesionActiva: false,
    consecutiveHighFatigue: 0,
    consecutiveOverCeiling: 0,
    consecutiveUnderCeiling: 0,
    logs: [],
  };
}

export function simulateLabWeek(lab: LabState, decisions: WeeklyDecisions): LabState {
  const personalityCfg =
    LAB_PERSONALITIES.find((p) => p.id === lab.personality) ?? LAB_PERSONALITIES[0];
  const forcedRest = lab.lesionActiva;
  const effectiveTraining: TrainingOption = forcedRest ? 'descanso' : decisions.training;
  const tCfg = TRAINING_OPTIONS[effectiveTraining];
  const dCfg = DIET_OPTIONS[decisions.diet];
  const rCfg = REST_OPTIONS[decisions.rest];
  const objCfg = OBJECTIVES[lab.objetivo];

  const rulesTriggered: string[] = [];

  let musculoDelta = tCfg.musculo + dCfg.musculoMod + rCfg.musculoBonus;
  let fuerzaDelta = tCfg.fuerza + dCfg.fuerzaMod + rCfg.fuerzaBonus;
  let grasaDelta = tCfg.grasa + dCfg.grasaMod;
  let moralDelta = Math.round((tCfg.moral + dCfg.moral + rCfg.moral) * personalityCfg.moralSensitivity);
  let fatigaDelta = Math.round((tCfg.fatiga + dCfg.fatiga + rCfg.fatiga) * personalityCfg.fatiguePenalty);
  let riesgoDelta = tCfg.riesgo + dCfg.riesgo + rCfg.riesgo;

  if (forcedRest) {
    rulesTriggered.push('Descanso forzado por lesión activa');
  }
  if (effectiveTraining === 'volumen' && decisions.diet === 'ahorro') {
    musculoDelta -= 3;
    fatigaDelta += 5;
    rulesTriggered.push('Volumen + dieta ahorro: -3 músculo, +5 fatiga');
  }
  if (lab.fatigaReal > 55 && (effectiveTraining === 'fuerza_alta' || effectiveTraining === 'volumen')) {
    fuerzaDelta -= 2;
    musculoDelta -= 1;
    riesgoDelta += 8;
    rulesTriggered.push('Entrenar fuerte con fatiga > 55: menor ganancia, +8 riesgo');
  }

  let consecutiveOverCeiling = lab.consecutiveOverCeiling;
  let consecutiveUnderCeiling = lab.consecutiveUnderCeiling;
  if (objCfg.targetValue > lab.techoReal) {
    consecutiveOverCeiling += 1;
    consecutiveUnderCeiling = 0;
    rulesTriggered.push(`Objetivo (${objCfg.targetValue}) > techo_real (${lab.techoReal}) [${consecutiveOverCeiling}/3]`);
    if (consecutiveOverCeiling >= 3) {
      fatigaDelta += 10;
      moralDelta -= 8;
      rulesTriggered.push('Penalización por superar techo 3 semanas: +10 fatiga, -8 moral');
    }
  } else if (lab.techoReal - objCfg.targetValue >= 20) {
    consecutiveUnderCeiling += 1;
    consecutiveOverCeiling = 0;
    rulesTriggered.push(`Objetivo muy bajo [${consecutiveUnderCeiling}/4]`);
    if (consecutiveUnderCeiling >= 4) {
      if (musculoDelta > 0) musculoDelta = Math.floor(musculoDelta / 2);
      if (fuerzaDelta > 0) fuerzaDelta = Math.floor(fuerzaDelta / 2);
      moralDelta -= 5;
      rulesTriggered.push('Estancamiento (4 semanas): ganancias a la mitad, -5 moral');
    }
  } else {
    consecutiveOverCeiling = 0;
    consecutiveUnderCeiling = 0;
    rulesTriggered.push('Objetivo en rango óptimo cerca de techo_real');
  }

  const nextFatiga = clamp(lab.fatigaReal + fatigaDelta);
  let nextRiesgo = clamp(lab.riesgoLesion + riesgoDelta);

  let consecutiveHighFatigue = lab.consecutiveHighFatigue;
  let nextLesionActiva = false;
  if (nextFatiga > 70 && !forcedRest) {
    consecutiveHighFatigue += 1;
    rulesTriggered.push(`fatiga_real > 70 [${consecutiveHighFatigue}/2 para lesión]`);
  } else {
    consecutiveHighFatigue = 0;
  }

  if (consecutiveHighFatigue >= 2 && !forcedRest) {
    fuerzaDelta -= 10;
    moralDelta -= 15;
    nextRiesgo = clamp(nextRiesgo + 15);
    nextLesionActiva = true;
    consecutiveHighFatigue = 0;
    rulesTriggered.push('LESIÓN ACTIVADA: -10 fuerza, -15 moral, próxima semana descanso forzado');
  }

  const nextMusculo = clamp(lab.musculo + musculoDelta);
  const nextGrasa = clamp(lab.grasa + grasaDelta);
  const nextFuerza = clamp(lab.fuerza + fuerzaDelta);
  const nextMoral = clamp(lab.moral + moralDelta);

  const note = `${tCfg.label} · ${dCfg.label} · ${rCfg.label}`;

  return {
    ...lab,
    week: lab.week + 1,
    musculo: nextMusculo,
    grasa: nextGrasa,
    fuerza: nextFuerza,
    moral: nextMoral,
    fatigaReal: nextFatiga,
    riesgoLesion: nextRiesgo,
    lesionActiva: nextLesionActiva,
    consecutiveHighFatigue,
    consecutiveOverCeiling,
    consecutiveUnderCeiling,
    logs: [
      {
        week: lab.week,
        decisiones: {
          training: effectiveTraining,
          diet: decisions.diet,
          rest: decisions.rest,
        },
        rulesTriggered,
        note,
        musculo: nextMusculo,
        grasa: nextGrasa,
        fuerza: nextFuerza,
        moral: nextMoral,
        fatigaReal: nextFatiga,
        riesgoLesion: nextRiesgo,
      },
      ...lab.logs,
    ].slice(0, 20),
  };
}
