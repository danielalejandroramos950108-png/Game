import test from 'node:test';
import assert from 'node:assert/strict';
import {
  acceptCandidate,
  advanceClientWeek,
  calculateGymEconomy,
  createInitialGymState,
  generateCandidateClients,
  getLeagueForReputation,
  negotiateClientObjective,
  rejectCandidate,
} from './phase2';

test('initial gym starts with Dani active, 2 candidates, Local league, and 4 named rivals', () => {
  const gym = createInitialGymState({ rng: () => 0.3 });
  assert.equal(gym.clientesActivos.length, 1);
  assert.equal(gym.clientesActivos[0].nombre, 'Dani');
  assert.equal(gym.clientesActivos[0].techoReal, 65);
  assert.equal(gym.clientesDisponibles.length, 2);
  assert.equal(gym.rivales.length, 4);
  assert.equal(getLeagueForReputation(gym.reputacionEntrenador).id, 'local');
});

test('candidate generation assigns 2-3 hidden traits, archetype ceiling 30-95, and vague hint', () => {
  const cands = generateCandidateClients('regional', 5, () => 0.5);
  for (const c of cands) {
    assert.ok(c.rasgosOcultos.length >= 2 && c.rasgosOcultos.length <= 3);
    assert.ok(c.techoReal >= 30 && c.techoReal <= 95);
    assert.ok(['prometedor', 'promedio', 'limitado'].includes(c.techoHint));
  }
});

test('accepting and rejecting candidates respect max active client cap by league', () => {
  let gym = createInitialGymState({ rng: () => 0.2 });
  const firstId = gym.clientesDisponibles[0].id;
  const secondId = gym.clientesDisponibles[1].id;

  gym = acceptCandidate(gym, firstId);
  assert.equal(gym.clientesActivos.length, 2);
  assert.equal(gym.clientesDisponibles.length, 1);

  gym = rejectCandidate(gym, secondId);
  assert.equal(gym.clientesDisponibles.length, 0);

  // Fill up to max 3 in Local league
  gym = {
    ...gym,
    clientesDisponibles: generateCandidateClients('local', 2, () => 0.6),
  };
  gym = acceptCandidate(gym, gym.clientesDisponibles[0].id);
  assert.equal(gym.clientesActivos.length, 3);
  // 4th should be blocked in Local league
  const overflowId = gym.clientesDisponibles[0].id;
  gym = acceptCandidate(gym, overflowId);
  assert.equal(gym.clientesActivos.length, 3);
});

test('multi-client economy computes fees, base 30 + 10/extra expense, and Nacional +100 sponsor', () => {
  let gym = createInitialGymState({ rng: () => 0.4 });
  const econ1 = calculateGymEconomy(gym);
  // Dani (competir_regional = 50), 1 active -> base expense 30
  assert.equal(econ1.totalFees, 50);
  assert.equal(econ1.sponsorIncome, 0);
  assert.equal(econ1.totalExpenses, 30);
  assert.equal(econ1.netWeekly, 20);

  // Unlock Nacional league (400 rep) -> +100 sponsor!
  gym.reputacionEntrenador = 450;
  const econNac = calculateGymEconomy(gym);
  assert.equal(econNac.sponsorIncome, 100);
  assert.equal(econNac.totalIncome, 150);
  assert.equal(getLeagueForReputation(gym.reputacionEntrenador).maxClients, 4);
});

test('zero money penalizes ALL active clients (-5 moral & forced Ahorro next week)', () => {
  let gym = createInitialGymState({ rng: () => 0.1 });
  gym = acceptCandidate(gym, gym.clientesDisponibles[0].id);
  gym.dinero = 0;
  const secondMoralBefore = gym.clientesActivos[1].moral;

  gym = advanceClientWeek(
    gym,
    gym.clientesActivos[0].id,
    { training: 'fuerza_baja', diet: 'equilibrada', rest: 'normal' },
    () => 0.5
  );

  assert.equal(gym.clientesActivos[1].moral, secondMoralBefore - 5);
  assert.equal(gym.clientesActivos[1].forcedAhorroNextWeek, true);
});

test('archetype-specific negotiation differentiates insulted vs relieved clients', () => {
  const gym = createInitialGymState({ rng: () => 0.3 });
  const base = gym.clientesActivos[0];

  const influencer = {
    ...base,
    arquetipo: 'influencer_confiado' as const,
    objetivoActual: 'competir_regional' as const,
    moral: 70,
  };
  const infRes = negotiateClientObjective(influencer, 'estetica');
  assert.equal(infRes.result.tone, 'insultado');
  assert.ok(infRes.result.moralDelta < 0);

  const office = {
    ...base,
    arquetipo: 'oficinista_quemado' as const,
    objetivoActual: 'competir_regional' as const,
    moral: 50,
  };
  const offRes = negotiateClientObjective(office, 'salud');
  assert.equal(offRes.result.tone, 'aliviado');
  assert.ok(offRes.result.moralDelta > 0);
});

test('advancing client 12 weeks awards reputation, updates rivals, and records rival message', () => {
  let gym = createInitialGymState({ rng: () => 0.5 });
  const daniId = gym.clientesActivos[0].id;
  for (let w = 1; w <= 12; w++) {
    gym = advanceClientWeek(
      gym,
      daniId,
      { training: w % 3 === 0 ? 'descanso' : 'fuerza_baja', diet: 'equilibrada', rest: 'normal' },
      () => 0.5
    );
  }
  const dani = gym.clientesActivos.find((c) => c.id === daniId)!;
  assert.equal(dani.finished, true);
  assert.ok(gym.reputacionEntrenador >= 10);
  assert.ok(gym.mensajesRivales.length >= 1);
  assert.ok(dani.historialSemanal[0].reporteTexto.length > 40);
  assert.ok(dani.learningSummary?.revealedTraits?.length === 2);
});
