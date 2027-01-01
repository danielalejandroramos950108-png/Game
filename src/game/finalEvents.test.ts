import test from 'node:test';
import assert from 'node:assert/strict';
import { FINAL_EVENTS } from './data';
import {
  calculateRawEventScore,
  continuePreparingClient,
  dismissFinalEventScene,
  getCycleEfficiency,
  getFinalEventOutcome,
  isNonCompObjective,
  runFinalEvent,
} from './finalEvents';
import { advanceClientWeek, createInitialGymState } from './phase2';

test('all 5 non-competitive objectives map to exact Spanish final event names', () => {
  assert.equal(FINAL_EVENTS.salud.name, 'Revisión médica');
  assert.equal(FINAL_EVENTS.estetica.name, 'Sesión de fotos');
  assert.equal(FINAL_EVENTS.rehabilitacion.name, 'Test funcional');
  assert.equal(FINAL_EVENTS.autoestima.name, 'Momento personal');
  assert.equal(FINAL_EVENTS.rendimiento.name, 'Prueba de marca');

  assert.equal(isNonCompObjective('salud'), true);
  assert.equal(isNonCompObjective('competir_regional'), false);
});

test('event result formulas compute exact weighted scores across all 5 objectives', () => {
  const stats = {
    musculo: 80,
    grasa: 20, // 100 - grasa = 80
    fuerza: 70,
    moral: 90,
    riesgoLesion: 10, // 100 - riesgo = 90
  };
  // salud: 80*0.5 + 70*0.3 + 90*0.2 = 40 + 21 + 18 = 79
  assert.equal(calculateRawEventScore(stats, 'salud'), 79);
  // estetica: 80*0.4 + 80*0.4 + 90*0.2 = 32 + 32 + 18 = 82
  assert.equal(calculateRawEventScore(stats, 'estetica'), 82);
  // rehabilitacion: 70*0.5 + 90*0.3 + 90*0.2 = 35 + 27 + 18 = 80
  assert.equal(calculateRawEventScore(stats, 'rehabilitacion'), 80);
  // autoestima: 90*0.5 + 80*0.25 + 80*0.25 = 45 + 20 + 20 = 85
  assert.equal(calculateRawEventScore(stats, 'autoestima'), 85);
  // rendimiento: 70*0.5 + 80*0.3 + 90*0.2 = 35 + 24 + 18 = 77
  assert.equal(calculateRawEventScore(stats, 'rendimiento'), 77);
});

test('outcome thresholds and cycle efficiency match specification', () => {
  assert.equal(getFinalEventOutcome(85), 'cumplido');
  assert.equal(getFinalEventOutcome(95), 'cumplido');
  assert.equal(getFinalEventOutcome(70), 'parcial');
  assert.equal(getFinalEventOutcome(84), 'parcial');
  assert.equal(getFinalEventOutcome(69), 'no_cumplido');

  assert.equal(getCycleEfficiency(6, 6, 12, false), 'eficiente');
  assert.equal(getCycleEfficiency(8, 6, 12, false), 'eficiente');
  assert.equal(getCycleEfficiency(9, 6, 12, false), 'normal');
  assert.equal(getCycleEfficiency(11, 6, 12, false), 'lento');
  assert.equal(getCycleEfficiency(12, 6, 12, true), 'forzado');
});

test('player-triggered efficient final event grants +10% reputation bonus and full narrative scene', () => {
  let gym = createInitialGymState({ rng: () => 0.4 });
  const c = gym.clientesActivos[0];
  gym = {
    ...gym,
    clientesActivos: [
      {
        ...c,
        objetivoActual: 'salud',
        objetivoDeclarado: 'salud',
        musculo: 80,
        grasa: 10, // 100 - 10 = 90
        fuerza: 80,
        moral: 90,
        semana: 7, // inside [6, 8] efficient window!
        minSemanas: 6,
        semanaLimiteActual: 12,
        listoParaEvento: true,
        listoParaEventoSemanas: 1,
      },
    ],
  };

  // salud: 90*0.5 + 80*0.3 + 90*0.2 = 45 + 24 + 18 = 87 -> cumplido
  const after = runFinalEvent(gym, c.id, false);
  const done = after.clientesActivos[0];
  assert.equal(done.finished, true);
  assert.equal(done.eventoFinalResult?.outcome, 'cumplido');
  assert.equal(done.eventoFinalResult?.score, 87);
  assert.equal(done.eventoFinalResult?.efficiency, 'eficiente');
  assert.equal(done.eventoFinalResult?.efficiencyBonusApplied, true);
  // 30 * 1.1 = 33 rep, 30 XP
  assert.equal(after.reputacionEntrenador, 33);
  assert.equal(after.coachXp, 30);
  assert.ok(done.pendingFinalEventScene !== null);
  assert.ok(done.pendingFinalEventScene!.introText.includes('Dani'));

  const dismissed = dismissFinalEventScene(after, c.id);
  assert.equal(dismissed.clientesActivos[0].pendingFinalEventScene, null);
  assert.equal(dismissed.clientesActivos[0].learningSummary?.eventName, 'Revisión médica');
  assert.equal(dismissed.clientesActivos[0].learningSummary?.cycleEfficiency, 'eficiente');
});

test('Seguir preparando caps bonus at +15 and auto-forces event at limit with -20% penalty', () => {
  let gym = createInitialGymState({ rng: () => 0.4 });
  const c = gym.clientesActivos[0];
  gym = {
    ...gym,
    clientesActivos: [
      {
        ...c,
        objetivoActual: 'rendimiento',
        objetivoDeclarado: 'rendimiento',
        fuerza: 80,
        musculo: 80,
        moral: 80,
        semana: 8,
        minSemanas: 8,
        semanaLimiteActual: 12,
        listoParaEvento: true,
        listoParaEventoSemanas: 1,
        extraPrepBonus: 0,
      },
    ],
  };

  gym = continuePreparingClient(gym, c.id); // w9, +5
  assert.equal(gym.clientesActivos[0].extraPrepBonus, 5);
  gym = continuePreparingClient(gym, c.id); // w10, +10
  assert.equal(gym.clientesActivos[0].extraPrepBonus, 10);
  gym = continuePreparingClient(gym, c.id); // w11, +15
  assert.equal(gym.clientesActivos[0].extraPrepBonus, 15);
  gym = continuePreparingClient(gym, c.id); // w12 -> FORCED!
  const done = gym.clientesActivos[0];
  assert.equal(done.finished, true);
  assert.equal(done.eventoFinalResult?.forced, true);
  assert.equal(done.eventoFinalResult?.efficiency, 'forzado');
  // raw 80 * 0.8 = 64 -> no_cumplido
  assert.equal(done.eventoFinalResult?.rawScore, 80);
  assert.equal(done.eventoFinalResult?.score, 64);
  assert.equal(done.eventoFinalResult?.outcome, 'no_cumplido');
  assert.equal(
    done.learningSummary?.forcedPenaltyNote,
    'Evento forzado por tiempo: -20% al resultado.'
  );
});

test('advancing non-competitive client via advanceClientWeek flips listoParaEvento and forces at week 12', () => {
  let gym = createInitialGymState({ rng: () => 0.4 });
  const c = gym.clientesActivos[0];
  gym = {
    ...gym,
    dinero: 1000,
    clientesActivos: [
      {
        ...c,
        objetivoActual: 'estetica',
        objetivoDeclarado: 'estetica',
        musculo: 80,
        grasa: 20,
        moral: 80,
        semana: 11,
        minSemanas: 8,
        semanaLimiteActual: 12,
      },
    ],
  };

  // Week 11 -> 12 sets listoParaEvento = true
  gym = advanceClientWeek(
    gym,
    c.id,
    { training: 'fuerza_baja', diet: 'equilibrada', rest: 'normal' },
    () => 0.5
  );
  assert.equal(gym.clientesActivos[0].listoParaEvento, true);
  assert.equal(gym.clientesActivos[0].finished, false);

  // Advancing week 12 without running event forces the final event with -20% penalty
  gym = advanceClientWeek(
    gym,
    c.id,
    { training: 'fuerza_baja', diet: 'equilibrada', rest: 'normal' },
    () => 0.5
  );
  assert.equal(gym.clientesActivos[0].finished, true);
  assert.equal(gym.clientesActivos[0].eventoFinalResult?.forced, true);
  assert.equal(gym.clientesActivos[0].eventoFinalResult?.eventName, 'Sesión de fotos');
});
