import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceClientWeek,
  calculateGymEconomy,
  createInitialGymState,
  getLeagueForReputation,
  negotiateClientObjective,
} from './phase2';
import {
  chooseSpecialization,
  computeNextAct,
  dismissActTransition,
  getDietCostForGym,
  getWorldRankingWithPlayer,
  isFuerzaAltaUnlocked,
  purchaseUpgrade,
  resolveEthicalDilemma,
  respecSpecialization,
  selectInternationalCompetition,
  unlockSpecNode,
} from './phase3';
import { ETHICAL_DILEMMAS, GYM_UPGRADES, LEAGUES, WORLD_RANKING_SEED } from './data';

test('Phase 3 Mundial league supports 6 active clients', () => {
  const mundial = LEAGUES.find((l) => l.id === 'mundial');
  assert.equal(mundial?.maxClients, 6);
  assert.equal(getLeagueForReputation(950).maxClients, 6);
});

test('Act progression unlocks Acts 2-5 at correct milestones', () => {
  const gym = createInitialGymState({ rng: () => 0.4 });
  assert.equal(computeNextAct(gym, 'Podio'), 2);
  assert.equal(computeNextAct({ ...gym, currentAct: 2, reputacionEntrenador: 400 }), 3);
  assert.equal(computeNextAct({ ...gym, currentAct: 3, reputacionEntrenador: 700 }), 4);
  assert.equal(computeNextAct({ ...gym, currentAct: 4, reputacionEntrenador: 900 }), 5);

  const withTransition = { ...gym, pendingActTransition: 2 as const };
  assert.equal(dismissActTransition(withTransition).pendingActTransition, null);
});

test('Gym upgrades purchase correctly and apply gameplay effects', () => {
  let gym = createInitialGymState({ rng: () => 0.4 });
  gym.dinero = 3000;

  // Before sala_pesas_ampliada, Dani (techo_real 65 > 60) cannot use fuerza_alta
  assert.equal(isFuerzaAltaUnlocked(gym, gym.clientesActivos[0]), false);
  gym = purchaseUpgrade(gym, 'sala_pesas_ampliada');
  assert.equal(gym.dinero, 3000 - GYM_UPGRADES.sala_pesas_ampliada.cost);
  assert.equal(isFuerzaAltaUnlocked(gym, gym.clientesActivos[0]), true);

  // Cocina del gimnasio reduces Alta proteína by 10 pesos
  assert.equal(getDietCostForGym(gym, 'alta_proteina', 40), 40);
  gym = purchaseUpgrade(gym, 'cocina_gimnasio');
  assert.equal(getDietCostForGym(gym, 'alta_proteina', 40), 30);

  // Despacho del entrenador gives +5 moral when lowering objective
  const baseClient = { ...gym.clientesActivos[0], objetivoActual: 'competir_regional' as const };
  const withoutDesk = negotiateClientObjective(baseClient, 'salud', gym);
  gym = purchaseUpgrade(gym, 'despacho_entrenador');
  const withDesk = negotiateClientObjective(baseClient, 'salud', gym);
  assert.equal(withDesk.result.moralDelta, withoutDesk.result.moralDelta + 5);

  // Zona de recuperación reduces fatigue gain by 20%
  const baseGym = { ...createInitialGymState({ rng: () => 0.5 }), dinero: 1000 };
  const upgradedGym = { ...baseGym, ownedUpgrades: ['zona_recuperacion' as const] };
  const afterBase = advanceClientWeek(
    baseGym,
    baseGym.clientesActivos[0].id,
    { training: 'volumen', diet: 'equilibrada', rest: 'normal' },
    () => 0.5
  );
  const afterUp = advanceClientWeek(
    upgradedGym,
    upgradedGym.clientesActivos[0].id,
    { training: 'volumen', diet: 'equilibrada', rest: 'normal' },
    () => 0.5
  );
  assert.ok(afterUp.clientesActivos[0].fatigaReal < afterBase.clientesActivos[0].fatigaReal);
});

test('Specialization branch unlocks at Act 3, spends XP sequentially, and allows 1 free respec per Act', () => {
  let gym = createInitialGymState({ rng: () => 0.4 });
  assert.equal(chooseSpecialization(gym, 'cientifico').specialization, null);

  gym = { ...gym, currentAct: 3, coachXp: 100 };
  gym = chooseSpecialization(gym, 'cientifico');
  assert.equal(gym.specialization, 'cientifico');

  // Cannot unlock tier 2 before tier 1
  assert.equal(unlockSpecNode(gym, 'cie_2').specNodesUnlocked.length, 0);
  gym = unlockSpecNode(gym, 'cie_1');
  assert.deepEqual(gym.specNodesUnlocked, ['cie_1']);
  assert.equal(gym.coachXp, 70);

  // Respec once in Act 3 succeeds, second attempt blocked
  gym = respecSpecialization(gym);
  assert.equal(gym.specialization, null);
  assert.equal(gym.respecUsedInAct, 3);
  gym = chooseSpecialization(gym, 'motivacional');
  assert.equal(gym.specialization, 'motivacional');
  assert.equal(respecSpecialization(gym).specialization, 'motivacional');
});

test('Ethical dilemmas resolve flags, money, reputation, and report notes', () => {
  let gym = createInitialGymState({ rng: () => 0.4 });
  gym = {
    ...gym,
    currentAct: 3,
    reputacionEntrenador: 450,
    pendingEthicalDilemma: ETHICAL_DILEMMAS[0],
  };
  const next = resolveEthicalDilemma(gym, 'est_aceptar');
  assert.equal(next.dinero, gym.dinero + 200);
  assert.equal(next.reputacionEntrenador, 420);
  assert.ok(next.ethicalFlags.includes('atajo_quimico'));
  assert.ok(next.pendingEthicalReportNote && next.pendingEthicalReportNote.length > 10);
});

test('International competitions deduct cost and grant Marketing bonus', () => {
  let gym = createInitialGymState({ rng: () => 0.4 });
  gym = {
    ...gym,
    currentAct: 4,
    dinero: 500,
    ownedUpgrades: ['marketing_gimnasio'],
    pendingInternationalComp: true,
    internationalCompClientId: gym.clientesActivos[0].id,
  };
  const moralBefore = gym.clientesActivos[0].moral;
  const media = selectInternationalCompetition(gym, 'mediatica');
  assert.equal(media.selectedInternationalComp, 'mediatica');
  assert.equal(media.clientesActivos[0].moral, moralBefore + 10);

  const viaje = selectInternationalCompetition(gym, 'viaje');
  assert.equal(viaje.dinero, 350);
  assert.equal(viaje.selectedInternationalComp, 'viaje');
});

test('World ranking contains 20 fictional coaches and ranks player accurately', () => {
  assert.equal(WORLD_RANKING_SEED.length, 20);
  assert.equal(WORLD_RANKING_SEED[0].isChampion, true);
  const gym = { ...createInitialGymState({ rng: () => 0.3 }), reputacionEntrenador: 950 };
  const ranked = getWorldRankingWithPlayer(gym);
  assert.equal(ranked.playerRank, 2);
});

test('Legend mode starts with all upgrades, +10% income, and 3 legendary clients', () => {
  const legendGym = createInitialGymState({ isLegendMode: true, rng: () => 0.4 });
  assert.equal(legendGym.isLegendMode, true);
  assert.equal(legendGym.ownedUpgrades.length, 6);
  assert.equal(legendGym.clientesActivos.length, 3);
  assert.ok(legendGym.clientesActivos.every((c) => c.isLegendary));
  const econ = calculateGymEconomy(legendGym);
  assert.ok(econ.legendBonusIncome > 0);
});

test('Advancing 24 weeks in Act 5 triggers Season Summary', () => {
  let gym = {
    ...createInitialGymState({ rng: () => 0.5 }),
    reputacionEntrenador: 920,
    seasonWeek: 24,
    seasonRepStart: 900,
    dinero: 1000,
  };
  gym.currentAct = 5;
  gym.highestActReached = 5;
  gym = advanceClientWeek(
    gym,
    gym.clientesActivos[0].id,
    { training: 'fuerza_baja', diet: 'equilibrada', rest: 'normal' },
    () => 0.5
  );
  assert.ok(gym.pendingSeasonSummary !== null);
  assert.equal(gym.seasonNumber, 2);
  assert.equal(gym.seasonWeek, 1);
});
