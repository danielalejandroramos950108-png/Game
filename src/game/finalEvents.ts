import { ARCHETYPES, FINAL_EVENTS } from './data';
import { clamp, TOTAL_WEEKS } from './engine';
import { buildHallOfFameEntry, computeNextAct } from './phase3';
import {
  ActId,
  ClientProfile,
  CycleEfficiency,
  FinalEventOutcome,
  FinalEventResult,
  GymState,
  NonCompObjectiveId,
  ObjectiveId,
} from './types';

export const READINESS_THRESHOLD = 70;
export const MAX_EXTRA_PREP_BONUS = 15;

export const EVENT_REWARDS: Record<
  FinalEventOutcome,
  { reputation: number; xp: number; label: string }
> = {
  cumplido: { reputation: 30, xp: 30, label: 'Cumplido' },
  parcial: { reputation: 15, xp: 15, label: 'Parcial' },
  no_cumplido: { reputation: 5, xp: 5, label: 'No cumplido' },
};

export const EFFICIENCY_LABELS: Record<CycleEfficiency, string> = {
  eficiente: 'Eficiente',
  normal: 'Normal',
  lento: 'Lento',
  forzado: 'Forzado',
};

export function isNonCompObjective(obj: ObjectiveId): obj is NonCompObjectiveId {
  return (
    obj === 'salud' ||
    obj === 'estetica' ||
    obj === 'rehabilitacion' ||
    obj === 'autoestima' ||
    obj === 'rendimiento'
  );
}

export function getMinSemanasForObjective(obj: ObjectiveId): number {
  if (isNonCompObjective(obj)) return FINAL_EVENTS[obj].minSemanas;
  return 10;
}

export function getSemanaLimiteForObjective(obj: ObjectiveId): number {
  if (isNonCompObjective(obj)) return FINAL_EVENTS[obj].semanaLimite;
  return TOTAL_WEEKS;
}

function interpolateName(template: string, clientName: string): string {
  return template.replace(/\{nombre\}/g, clientName);
}

export function calculateRawEventScore(
  client: Pick<ClientProfile, 'musculo' | 'grasa' | 'fuerza' | 'moral' | 'riesgoLesion'>,
  objectiveId: NonCompObjectiveId
): number {
  const { musculo, grasa, fuerza, moral, riesgoLesion } = client;
  let score = 0;
  switch (objectiveId) {
    case 'salud':
      score = (100 - grasa) * 0.5 + fuerza * 0.3 + moral * 0.2;
      break;
    case 'estetica':
      score = musculo * 0.4 + (100 - grasa) * 0.4 + moral * 0.2;
      break;
    case 'rehabilitacion':
      score = fuerza * 0.5 + (100 - riesgoLesion) * 0.3 + moral * 0.2;
      break;
    case 'autoestima':
      score = moral * 0.5 + musculo * 0.25 + (100 - grasa) * 0.25;
      break;
    case 'rendimiento':
      score = fuerza * 0.5 + musculo * 0.3 + moral * 0.2;
      break;
  }
  return clamp(Math.round(score), 0, 100);
}

export function calculateClientReadiness(client: ClientProfile): number {
  if (!isNonCompObjective(client.objetivoActual)) {
    const base = Math.round(
      (client.fuerza + client.musculo + (100 - client.grasa) + client.moral) / 4
    );
    return clamp(base + (client.extraPrepBonus ?? 0), 0, 100);
  }
  const eventScore = calculateRawEventScore(client, client.objetivoActual);
  const prepBonus = Math.min(MAX_EXTRA_PREP_BONUS, client.extraPrepBonus ?? 0);
  return clamp(eventScore + prepBonus, 0, 100);
}

export function getFinalEventOutcome(score: number): FinalEventOutcome {
  if (score >= 85) return 'cumplido';
  if (score >= 70) return 'parcial';
  return 'no_cumplido';
}

export function getCycleEfficiency(
  week: number,
  minSemanas: number,
  semanaLimite: number,
  forced: boolean
): CycleEfficiency {
  if (forced) return 'forzado';
  if (week >= minSemanas && week <= minSemanas + 2) return 'eficiente';
  if (week <= semanaLimite - 2) return 'normal';
  return 'lento';
}

function buildSignalsNote(client: ClientProfile, forced: boolean): string[] {
  const notes: string[] = [];
  if (client.ignoredFatigueWarnings > 0) {
    notes.push(
      `Ignoraste ${client.ignoredFatigueWarnings} aviso(s) de fatiga antes del cierre.`
    );
  } else if (client.heededFatigueWarnings > 0) {
    notes.push(
      `Supiste frenar a tiempo cuando aparecieron avisos de cansancio (${client.heededFatigueWarnings} vez/veces).`
    );
  }
  if (client.criterioScore >= 60) {
    notes.push(
      `Ajustaste el plan al perfil de ${client.nombre} (${ARCHETYPES[client.arquetipo].label}).`
    );
  } else {
    notes.push(
      `El plan no terminó de encajar con las necesidades ocultas de ${client.nombre}.`
    );
  }
  if (forced) {
    notes.push('Se agotó el tiempo límite antes de ejecutar el evento.');
  }
  return notes.slice(0, 2);
}

export function runFinalEvent(
  gym: GymState,
  clientId: string,
  forced = false
): GymState {
  const clientIdx = gym.clientesActivos.findIndex((c) => c.id === clientId);
  if (clientIdx === -1) return gym;
  const client = gym.clientesActivos[clientIdx];
  if (client.finished || !isNonCompObjective(client.objetivoActual)) return gym;

  const objId = client.objetivoActual;
  const def = FINAL_EVENTS[objId];
  const minSemanas = client.minSemanas ?? def.minSemanas;
  const semanaLimite = client.semanaLimiteActual ?? def.semanaLimite;
  const rawScore = calculateRawEventScore(client, objId);
  const penalizedScore = forced ? clamp(Math.round(rawScore * 0.8), 0, 100) : rawScore;
  const outcome = getFinalEventOutcome(penalizedScore);
  const efficiency = getCycleEfficiency(client.semana, minSemanas, semanaLimite, forced);
  const efficiencyBonusApplied = !forced && efficiency === 'eficiente';

  const baseRewards = EVENT_REWARDS[outcome];
  const reputationEarned = efficiencyBonusApplied
    ? Math.round(baseRewards.reputation * 1.1)
    : baseRewards.reputation;
  const xpEarned = baseRewards.xp;

  const introText = interpolateName(def.narrativeIntro, client.nombre);
  const resultText = interpolateName(def.narrativeResult[outcome], client.nombre);

  const eventResult: FinalEventResult = {
    eventId: def.eventId,
    eventName: def.name,
    objectiveId: objId,
    rawScore,
    score: penalizedScore,
    outcome,
    forced,
    efficiency,
    efficiencyBonusApplied,
    reputationEarned,
    xpEarned,
    introText,
    resultText,
    clientName: client.nombre,
  };

  const forcedNote = forced ? 'Evento forzado por tiempo: -20% al resultado.' : undefined;
  const signalsNote = buildSignalsNote(client, forced);

  // Append forced event line to last report if present
  const historialSemanal = forced
    ? client.historialSemanal.map((rec, idx) => {
        if (idx !== client.historialSemanal.length - 1) return rec;
        const forcedLine = `Se acabó el tiempo. Hacemos ${def.article} ${def.name} con lo que tiene.`;
        const nextLines = [...rec.reporteLines, forcedLine];
        return {
          ...rec,
          reporteLines: nextLines,
          reporteTexto: nextLines.join(' '),
        };
      })
    : client.historialSemanal;

  const updatedClient: ClientProfile = {
    ...client,
    finished: true,
    listoParaEvento: false,
    historialSemanal,
    eventoFinalResult: eventResult,
    pendingFinalEventScene: eventResult,
    pendingEvent: null,
    finalResult: {
      score: penalizedScore,
      baseScore: rawScore,
      randomFactor: penalizedScore - rawScore,
      tier:
        outcome === 'cumplido'
          ? 'Podio'
          : outcome === 'parcial'
          ? 'Top 8'
          : 'Eliminado',
      headline: def.name,
      emotionalText: resultText,
      gymSaved: outcome === 'cumplido',
      reputationEarned,
    },
    learningSummary: {
      techoReal: client.techoReal,
      finalFatiga: client.fatigaReal,
      finalRiesgo: client.riesgoLesion,
      criterioScore: client.criterioScore,
      signalReadingGood: client.criterioScore >= 58,
      signalReadingVerdict:
        outcome === 'cumplido'
          ? `${def.name}: objetivo cumplido (${penalizedScore}/100). Supiste leer a ${client.nombre}.`
          : outcome === 'parcial'
          ? `${def.name}: resultado parcial (${penalizedScore}/100). Buen progreso, pero había margen de mejora.`
          : `${def.name}: no cumplido (${penalizedScore}/100). Revisa las señales y el ritmo de trabajo.`,
      keyMoments: client.keyMoments.slice(-5),
      retryNote: `${def.name} cerrado en semana ${client.semana} (${EFFICIENCY_LABELS[efficiency]}). +${reputationEarned} rep.${
        efficiencyBonusApplied ? ' (incl. +10% eficiencia)' : ''
      } · +${xpEarned} XP.`,
      revealedTraits: client.rasgosOcultos,
      eventName: def.name,
      eventScore: penalizedScore,
      eventOutcome: outcome,
      cycleEfficiency: efficiency,
      forcedPenaltyNote: forcedNote,
      signalsNote,
    },
  };

  const nextRep = clamp(gym.reputacionEntrenador + reputationEarned, 0, 1000);
  const nextCoachXp = gym.coachXp + xpEarned;
  const nextGraduados = gym.totalClientesGraduados + 1;
  const nextSeasonClients = gym.seasonClientsCount + 1;
  const nextClients = gym.clientesActivos.map((c, idx) =>
    idx === clientIdx ? updatedClient : c
  );

  const nextBestClient =
    !gym.bestClientSoFar || penalizedScore > gym.bestClientSoFar.score
      ? {
          name: updatedClient.nombre,
          score: penalizedScore,
          tier: updatedClient.finalResult!.tier,
        }
      : gym.bestClientSoFar;

  const nextLegendRecord = {
    ...gym.legendRecord,
    totalReputationEarned: gym.legendRecord.totalReputationEarned + reputationEarned,
    bestClients: [
      ...gym.legendRecord.bestClients,
      {
        name: updatedClient.nombre,
        score: penalizedScore,
        tier: updatedClient.finalResult!.tier,
      },
    ]
      .sort((a, b) => b.score - a.score)
      .slice(0, 5),
  };

  const nextAct = computeNextAct({
    currentAct: gym.currentAct,
    reputacionEntrenador: nextRep,
    clientesActivos: nextClients,
  });
  const triggeredTransition =
    nextAct > gym.highestActReached ? nextAct : gym.pendingActTransition;
  const nextHighestAct = Math.max(gym.highestActReached, nextAct) as ActId;

  let nextHallOfFame = gym.hallOfFame;
  let nextHofRecorded = gym.hallOfFameRecorded;
  if (nextAct === 5 && !nextHofRecorded) {
    nextHallOfFame = [
      buildHallOfFameEntry({
        ...gym,
        currentAct: nextAct,
        reputacionEntrenador: nextRep,
        bestClientSoFar: nextBestClient,
      }),
      ...nextHallOfFame,
    ].slice(0, 20);
    nextHofRecorded = true;
    nextLegendRecord.runsCompleted += 1;
  }

  return {
    ...gym,
    reputacionEntrenador: nextRep,
    coachXp: nextCoachXp,
    totalClientesGraduados: nextGraduados,
    seasonClientsCount: nextSeasonClients,
    clientesActivos: nextClients,
    bestClientSoFar: nextBestClient,
    legendRecord: nextLegendRecord,
    currentAct: nextAct,
    highestActReached: nextHighestAct,
    pendingActTransition: triggeredTransition,
    hallOfFame: nextHallOfFame,
    hallOfFameRecorded: nextHofRecorded,
    learnedCeilingNote: true,
  };
}

export function continuePreparingClient(gym: GymState, clientId: string): GymState {
  const clientIdx = gym.clientesActivos.findIndex((c) => c.id === clientId);
  if (clientIdx === -1) return gym;
  const client = gym.clientesActivos[clientIdx];
  if (client.finished || !isNonCompObjective(client.objetivoActual)) return gym;

  const limit = client.semanaLimiteActual ?? getSemanaLimiteForObjective(client.objetivoActual);
  const currentBonus = client.extraPrepBonus ?? 0;
  const nextBonus = Math.min(MAX_EXTRA_PREP_BONUS, currentBonus + 5);
  const stagnated = currentBonus >= MAX_EXTRA_PREP_BONUS;
  const nextWaiting = (client.listoParaEventoSemanas ?? 0) + 1;
  const nextWeek = Math.min(limit, client.semana + 1);

  const nextClient: ClientProfile = {
    ...client,
    semana: nextWeek,
    extraPrepBonus: nextBonus,
    listoParaEventoSemanas: nextWaiting,
    readiness: clamp(
      calculateRawEventScore(client, client.objetivoActual) + nextBonus,
      0,
      100
    ),
    moral: stagnated ? clamp(client.moral - 2) : client.moral,
    listoParaEvento: true,
  };

  const nextGym: GymState = {
    ...gym,
    semanaGimnasio: gym.semanaGimnasio + 1,
    clientesActivos: gym.clientesActivos.map((c, idx) =>
      idx === clientIdx ? nextClient : c
    ),
  };

  // If reaching limit week while postponing, auto-force event with -20% penalty!
  if (nextWeek >= limit) {
    return runFinalEvent(nextGym, clientId, true);
  }
  return nextGym;
}

export function dismissFinalEventScene(gym: GymState, clientId: string): GymState {
  return {
    ...gym,
    clientesActivos: gym.clientesActivos.map((c) =>
      c.id === clientId ? { ...c, pendingFinalEventScene: null } : c
    ),
  };
}
