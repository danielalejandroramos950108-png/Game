import {
  ARCHETYPES,
  ETHICAL_DILEMMAS,
  GYM_UPGRADE_LIST,
  GYM_UPGRADES,
  INTERNATIONAL_COMPS,
  LEGEND_CLIENTS,
  OBJECTIVES,
  SPECIALIZATION_BRANCHES,
  WORLD_RANKING_SEED,
} from './data';
import { clamp } from './engine';
import {
  ActId,
  ChampionshipTier,
  ClientProfile,
  GlobalCareerMeta,
  GymState,
  GymUpgradeId,
  HallOfFameEntry,
  InternationalCompType,
  LegendRecord,
  SpecializationBranch,
  WorldCoachEntry,
} from './types';

export const COACH_XP_BY_TIER: Record<ChampionshipTier, number> = {
  Campeón: 50,
  Podio: 30,
  'Top 8': 15,
  Eliminado: 5,
};

export const SEASON_TOTAL_WEEKS = 24;

export function createEmptyLegendRecord(): LegendRecord {
  return {
    bestClients: [],
    totalChampionships: 0,
    totalReputationEarned: 0,
    runsCompleted: 0,
  };
}

export function createDefaultGlobalMeta(): GlobalCareerMeta {
  return {
    hallOfFame: [],
    legendModeUnlocked: false,
    legendRecord: createEmptyLegendRecord(),
  };
}

export function createInitialPhase3Fields(activeSlot: 1 | 2 | 3 = 1, meta?: GlobalCareerMeta) {
  const safeMeta = meta ?? createDefaultGlobalMeta();
  return {
    currentAct: 1 as ActId,
    highestActReached: 1 as ActId,
    pendingActTransition: null,
    ownedUpgrades: [] as GymUpgradeId[],
    coachXp: 0,
    specialization: null as SpecializationBranch | null,
    specNodesUnlocked: [] as string[],
    respecUsedInAct: null as ActId | null,
    worldRanking: WORLD_RANKING_SEED.map((w) => ({ ...w })),
    hallOfFame: [...safeMeta.hallOfFame],
    pendingEthicalDilemma: null,
    ethicalFlags: [] as string[],
    ethicalDilemmasSeen: [] as string[],
    weeksSinceEthicalDilemma: 0,
    pendingEthicalReportNote: null,
    pendingInternationalComp: false,
    selectedInternationalComp: null as InternationalCompType | null,
    internationalCompClientId: null as string | null,
    legendModeUnlocked: safeMeta.legendModeUnlocked,
    isLegendMode: false,
    legendRecord: {
      bestClients: [...safeMeta.legendRecord.bestClients],
      totalChampionships: safeMeta.legendRecord.totalChampionships,
      totalReputationEarned: safeMeta.legendRecord.totalReputationEarned,
      runsCompleted: safeMeta.legendRecord.runsCompleted,
    },
    championshipsWon: 0,
    bestClientSoFar: null as { name: string; score: number; tier: ChampionshipTier } | null,
    seasonNumber: 1,
    seasonWeek: 1,
    seasonClientsCount: 0,
    seasonChampionships: 0,
    seasonRepStart: 0,
    pendingSeasonSummary: null,
    activeSlot,
    hallOfFameRecorded: false,
    worldTitleWon: false,
  };
}

export function hasUpgrade(gym: Pick<GymState, 'ownedUpgrades'>, id: GymUpgradeId): boolean {
  return Array.isArray(gym.ownedUpgrades) && gym.ownedUpgrades.includes(id);
}

export function hasSpecNode(gym: Pick<GymState, 'specNodesUnlocked'>, nodeId: string): boolean {
  return Array.isArray(gym.specNodesUnlocked) && gym.specNodesUnlocked.includes(nodeId);
}

export function getDietCostForGym(gym: Pick<GymState, 'ownedUpgrades'>, dietId: string, baseCost: number): number {
  if (dietId === 'alta_proteina' && hasUpgrade(gym, 'cocina_gimnasio')) {
    return Math.max(0, baseCost - 10);
  }
  return baseCost;
}

export function isFuerzaAltaUnlocked(
  gym: Pick<GymState, 'ownedUpgrades'>,
  client: Pick<ClientProfile, 'techoReal'>
): boolean {
  if (client.techoReal <= 60) return true;
  return hasUpgrade(gym, 'sala_pesas_ampliada');
}

export function purchaseUpgrade(gym: GymState, upgradeId: GymUpgradeId): GymState {
  if (hasUpgrade(gym, upgradeId)) return gym;
  const cfg = GYM_UPGRADES[upgradeId];
  if (!cfg || gym.dinero < cfg.cost) return gym;
  return {
    ...gym,
    dinero: gym.dinero - cfg.cost,
    ownedUpgrades: [...gym.ownedUpgrades, upgradeId],
  };
}

export function chooseSpecialization(
  gym: GymState,
  branch: SpecializationBranch
): GymState {
  if (gym.currentAct < 3) return gym;
  if (gym.specialization === branch) return gym;
  // First pick is free; changing later uses the 1 free respec per Act
  if (gym.specialization !== null) {
    if (gym.respecUsedInAct === gym.currentAct) return gym;
    return {
      ...gym,
      specialization: branch,
      specNodesUnlocked: [],
      respecUsedInAct: gym.currentAct,
    };
  }
  return {
    ...gym,
    specialization: branch,
    specNodesUnlocked: [],
  };
}

export function respecSpecialization(gym: GymState): GymState {
  if (gym.specialization === null) return gym;
  if (gym.respecUsedInAct === gym.currentAct) return gym;
  return {
    ...gym,
    specialization: null,
    specNodesUnlocked: [],
    respecUsedInAct: gym.currentAct,
  };
}

export function unlockSpecNode(gym: GymState, nodeId: string): GymState {
  if (!gym.specialization) return gym;
  if (hasSpecNode(gym, nodeId)) return gym;
  const branchCfg = SPECIALIZATION_BRANCHES[gym.specialization];
  const node = branchCfg.nodes.find((n) => n.id === nodeId);
  if (!node) return gym;

  // Enforce sequential tier unlock
  if (node.tier > 1) {
    const prevNode = branchCfg.nodes.find((n) => n.tier === node.tier - 1);
    if (prevNode && !hasSpecNode(gym, prevNode.id)) return gym;
  }

  if (gym.coachXp < node.xpCost) return gym;
  return {
    ...gym,
    coachXp: gym.coachXp - node.xpCost,
    specNodesUnlocked: [...gym.specNodesUnlocked, node.id],
  };
}

export function computeNextAct(
  gym: Pick<GymState, 'currentAct' | 'reputacionEntrenador' | 'clientesActivos'>,
  lastFinishedTier?: ChampionshipTier
): ActId {
  let act = gym.currentAct;
  const rep = gym.reputacionEntrenador;
  const hasPodioOrBetter =
    lastFinishedTier === 'Podio' ||
    lastFinishedTier === 'Campeón' ||
    gym.clientesActivos.some(
      (c) => c.finalResult?.tier === 'Podio' || c.finalResult?.tier === 'Campeón'
    );

  // Act 1 -> Act 2: reach Podio or better with at least 1 client in Local league
  if (act === 1 && hasPodioOrBetter && gym.clientesActivos.length >= 1) {
    act = 2;
  }
  // Act 3: Nacional league (400 rep)
  if (act < 3 && rep >= 400) {
    act = 3;
  }
  // Act 4: Continental league (700 rep)
  if (act < 4 && rep >= 700) {
    act = 4;
  }
  // Act 5: Mundial league (900 rep)
  if (act < 5 && rep >= 900) {
    act = 5;
  }
  return act;
}

export function dismissActTransition(gym: GymState): GymState {
  return {
    ...gym,
    pendingActTransition: null,
  };
}

export function selectEthicalDilemma(
  gym: Pick<GymState, 'currentAct' | 'weeksSinceEthicalDilemma' | 'ethicalDilemmasSeen' | 'pendingEthicalDilemma'>,
  rng: () => number
) {
  if (gym.currentAct < 3 || gym.pendingEthicalDilemma) return null;
  if (gym.weeksSinceEthicalDilemma < 2) return null;
  const unseen = ETHICAL_DILEMMAS.filter((d) => !gym.ethicalDilemmasSeen.includes(d.id));
  const pool = unseen.length > 0 ? unseen : ETHICAL_DILEMMAS;
  return pool[Math.floor(rng() * pool.length)];
}

export function resolveEthicalDilemma(gym: GymState, optionId: string): GymState {
  const dilemma = gym.pendingEthicalDilemma;
  if (!dilemma) return gym;
  const option = dilemma.options.find((o) => o.id === optionId);
  if (!option) return gym;

  const fx = option.effects;
  const nextDinero = Math.max(0, gym.dinero + (fx.dinero ?? 0));
  const nextRep = clamp(gym.reputacionEntrenador + (fx.reputacion ?? 0), 0, 1000);
  const nextClients = gym.clientesActivos.map((c) => {
    if (c.finished) return c;
    return {
      ...c,
      moral: fx.moralAll ? clamp(c.moral + fx.moralAll) : c.moral,
      criterioScore: fx.criterio ? clamp(c.criterioScore + fx.criterio) : c.criterioScore,
    };
  });

  const nextAct = computeNextAct({ ...gym, reputacionEntrenador: nextRep });
  const triggeredTransition = nextAct > gym.highestActReached ? nextAct : gym.pendingActTransition;

  return {
    ...gym,
    dinero: nextDinero,
    reputacionEntrenador: nextRep,
    clientesActivos: nextClients,
    pendingEthicalDilemma: null,
    ethicalFlags: Array.from(new Set([...gym.ethicalFlags, option.flag])),
    ethicalDilemmasSeen: Array.from(new Set([...gym.ethicalDilemmasSeen, dilemma.id])),
    weeksSinceEthicalDilemma: 0,
    pendingEthicalReportNote: option.reportNote,
    currentAct: nextAct,
    highestActReached: Math.max(gym.highestActReached, nextAct) as ActId,
    pendingActTransition: triggeredTransition,
  };
}

export function selectInternationalCompetition(
  gym: GymState,
  compType: InternationalCompType
): GymState {
  const cfg = INTERNATIONAL_COMPS[compType];
  if (!cfg) return gym;
  if (cfg.entryCost > 0 && gym.dinero < cfg.entryCost) return gym;
  const nextDinero = gym.dinero - cfg.entryCost;

  // Apply Marketing bonus immediately if mediatica
  const targetId = gym.internationalCompClientId ?? gym.selectedClientId;
  const nextClients =
    compType === 'mediatica' && hasUpgrade(gym, 'marketing_gimnasio')
      ? gym.clientesActivos.map((c) =>
          c.id === targetId ? { ...c, moral: clamp(c.moral + 10) } : c
        )
      : gym.clientesActivos;

  return {
    ...gym,
    dinero: nextDinero,
    clientesActivos: nextClients,
    pendingInternationalComp: false,
    selectedInternationalComp: compType,
  };
}

export function dismissInternationalComp(gym: GymState): GymState {
  return {
    ...gym,
    pendingInternationalComp: false,
    selectedInternationalComp: null,
    internationalCompClientId: null,
  };
}

export function getWorldRankingWithPlayer(gym: Pick<GymState, 'worldRanking' | 'reputacionEntrenador' | 'isLegendMode'>): {
  entries: (WorldCoachEntry & { isPlayer?: boolean })[];
  playerRank: number;
} {
  const playerEntry: WorldCoachEntry & { isPlayer?: boolean } = {
    id: 'player_coach',
    name: gym.isLegendMode
      ? 'Tú · Leyenda del Viejo'
      : 'Tú · El Gimnasio del Viejo',
    country: 'Tu gimnasio',
    styleLabel: 'Entrenador',
    reputation: gym.reputacionEntrenador,
    isPlayer: true,
  };
  const combined = [
    ...gym.worldRanking.map((e) => ({ ...e, isPlayer: false })),
    playerEntry,
  ].sort((a, b) => b.reputation - a.reputation);

  const playerRank = combined.findIndex((e) => e.isPlayer) + 1;
  return { entries: combined, playerRank };
}

export function buildHallOfFameEntry(gym: GymState): HallOfFameEntry {
  const best = gym.bestClientSoFar ?? {
    name: gym.clientesActivos[0]?.nombre ?? 'Dani',
    score: gym.clientesActivos[0]?.finalResult?.score ?? 65,
    tier: gym.clientesActivos[0]?.finalResult?.tier ?? 'Podio',
  };
  return {
    id: `hof_${Date.now()}`,
    coachLabel: gym.isLegendMode
      ? 'Leyenda · El Gimnasio del Viejo'
      : 'Entrenador · El Gimnasio del Viejo',
    dateLabel: new Date().toLocaleDateString('es-ES'),
    actReached: gym.currentAct,
    reputation: gym.reputacionEntrenador,
    championships: gym.championshipsWon,
    bestClientName: best.name,
    bestClientScore: best.score,
    isLegend: gym.isLegendMode,
  };
}

export function createLegendClientProfiles(): ClientProfile[] {
  return LEGEND_CLIENTS.map((tpl) => {
    const arch = ARCHETYPES[tpl.arquetipo];
    return {
      id: `legend_${tpl.id}`,
      nombre: tpl.nombre,
      edad: tpl.edad,
      historia: tpl.historia,
      arquetipo: tpl.arquetipo,
      rasgosOcultos: [...tpl.rasgosOcultos],
      objetivoDeclarado: tpl.objetivoDeclarado,
      objetivoActual: tpl.objetivoDeclarado,
      techoReal: tpl.techoReal,
      techoHint: 'prometedor',
      personalidad: `${tpl.alias} · ${arch.personalityLabel}`,
      isDani: false,
      musculo: arch.initialStats.musculo + 6,
      grasa: Math.max(18, arch.initialStats.grasa - 4),
      fuerza: arch.initialStats.fuerza + 6,
      moral: 72,
      semana: 1,
      fatigaReal: 14,
      riesgoLesion: 10,
      lesionActiva: false,
      criterioScore: 55,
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
      isLegendary: true,
      legendId: tpl.id,
      legendDialogue: tpl.dialogue,
    };
  });
}

export function dismissSeasonSummary(gym: GymState): GymState {
  return {
    ...gym,
    pendingSeasonSummary: null,
  };
}

export function getWeeklyFeeForClient(client: ClientProfile): number {
  return OBJECTIVES[client.objetivoDeclarado].weeklyFee;
}

export function getAllUpgradeIds(): GymUpgradeId[] {
  return GYM_UPGRADE_LIST.map((u) => u.id);
}
