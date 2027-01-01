import test from 'node:test';
import assert from 'node:assert/strict';
import {
  advanceWeek,
  calculateChampionship,
  createInitialLabState,
  createInitialState,
  DANI_REAL_CEILING,
  estimateProjection,
  getWeeklyCost,
  negotiateObjective,
  resetRunKeepingLearning,
  resolveNarrativeEvent,
  simulateLabWeek,
  WEEKLY_INCOME,
} from './engine';

test('initial state matches prompt specification', () => {
  const s = createInitialState();
  assert.equal(s.dinero, 300);
  assert.equal(s.semana, 1);
  assert.equal(s.techoReal, DANI_REAL_CEILING);
  assert.equal(s.objetivoActual, 'competir_regional');
  assert.equal(s.lesionActiva, false);
  assert.equal(s.historialSemanal.length, 0);
  assert.equal(s.currentProjection, null);
});

test('cost calibration: balanced plan costs 35-45 pesos leaving small margin with +40 income', () => {
  const balancedCost = getWeeklyCost(
    { training: 'fuerza_alta', diet: 'equilibrada', rest: 'normal' },
    false
  );
  assert.ok(balancedCost >= 35 && balancedCost <= 45, `Expected 35-45, got ${balancedCost}`);
  assert.ok(balancedCost <= WEEKLY_INCOME, 'Balanced plan fits within +40 weekly fee');

  const expensiveCost = getWeeklyCost(
    { training: 'volumen', diet: 'alta_proteina', rest: 'extra' },
    false
  );
  assert.ok(expensiveCost > WEEKLY_INCOME, 'Peak plan forces budget trade-offs');
});

test('weekly advance adds +40 pesos income and records cuota line in report', () => {
  const base = createInitialState();
  const goodPlan = advanceWeek(base, {
    training: 'volumen',
    diet: 'alta_proteina',
    rest: 'extra',
  });
  const badPlan = advanceWeek(base, {
    training: 'volumen',
    diet: 'ahorro',
    rest: 'normal',
  });

  assert.ok(goodPlan.musculo > badPlan.musculo, 'High protein + rest beats ahorro for volume');
  assert.ok(goodPlan.fatigaReal < badPlan.fatigaReal, 'Extra rest + protein keeps fatigue lower');
  // 300 + 40 income - (15 + 40 + 25) = 260
  assert.equal(goodPlan.dinero, 300 + WEEKLY_INCOME - (15 + 40 + 25));
  // 300 + 40 income - (15 + 0 + 0) = 325
  assert.equal(badPlan.dinero, 300 + WEEKLY_INCOME - (15 + 0 + 0));
  assert.ok(goodPlan.historialSemanal[0].reporteTexto.includes('Dani pagó su cuota: +40 pesos.'));
});

test('zero money forces Ahorro diet, -5 moral, and exact report message', () => {
  let s = createInitialState();
  s.dinero = 0;
  const moralBefore = s.moral;

  const after = advanceWeek(s, {
    training: 'fuerza_baja',
    diet: 'alta_proteina', // must be overridden to ahorro
    rest: 'extra', // must be overridden to normal
  });

  const rec = after.historialSemanal[0];
  assert.equal(rec.decisiones.diet, 'ahorro');
  assert.equal(rec.decisiones.rest, 'normal');
  assert.equal(rec.zeroMoneyPenalty, true);
  assert.ok(
    rec.reporteTexto.includes('No queda dinero. Dani tuvo que comer lo que había en casa. Su moral bajó.')
  );
  assert.ok(after.moral < moralBefore - 4, 'Moral takes -5 penalty on zero money');
});

test('negative money or unaffordable plan blocks planning and forces rest with no income', () => {
  let s = createInitialState();
  s.dinero = 10;
  const after = advanceWeek(s, {
    training: 'fuerza_alta',
    diet: 'alta_proteina', // cost 55 > 10
    rest: 'normal',
  });
  const rec = after.historialSemanal[0];
  assert.equal(rec.forcedNoMoneyRest, true);
  assert.equal(rec.decisiones.training, 'descanso');
  assert.equal(rec.decisiones.diet, 'ahorro');
  assert.equal(after.dinero, 10, 'No +40 income during forced no-money rest week');
  assert.equal(rec.reporteTexto.includes('Dani pagó su cuota'), false);
});

test('weekly report has 4 to 6 lines and never leaks hidden numeric values', () => {
  const s = advanceWeek(createInitialState(), {
    training: 'fuerza_alta',
    diet: 'equilibrada',
    rest: 'normal',
  });
  const rec = s.historialSemanal[0];
  assert.ok(rec.reporteLines.length >= 4 && rec.reporteLines.length <= 6);
  const text = rec.reporteTexto;
  assert.equal(text.includes('fatiga_real'), false);
  assert.equal(text.includes('riesgo_lesion'), false);
  assert.equal(text.includes('techo_real'), false);
  assert.equal(text.includes(String(rec.hiddenSnapshot.techoReal)), false);
});

test('injury triggers after 2 consecutive weeks with fatiga_real > 70 and forces rest next week', () => {
  let s = createInitialState();
  s.fatigaReal = 68;
  s = advanceWeek(s, { training: 'volumen', diet: 'ahorro', rest: 'normal' });
  assert.ok(s.fatigaReal > 70);
  assert.equal(s.lesionActiva, false);
  assert.equal(s.consecutiveHighFatigue, 1);

  const fuerzaBefore = s.fuerza;
  const moralBefore = s.moral;

  s = advanceWeek(s, { training: 'fuerza_alta', diet: 'ahorro', rest: 'normal' });
  assert.equal(s.lesionActiva, true);
  assert.ok(s.fuerza < fuerzaBefore - 5, 'Injury applies heavy fuerza drop');
  assert.ok(s.moral < moralBefore - 10, 'Injury applies heavy moral drop');

  s = advanceWeek(s, { training: 'fuerza_alta', diet: 'equilibrada', rest: 'extra' });
  assert.equal(s.lesionActiva, false);
  assert.equal(s.historialSemanal[2].forcedRest, true);
  assert.equal(s.historialSemanal[2].decisiones.training, 'descanso');
});

test('over-ceiling objective triggers extra fatigue and moral drop on 3rd consecutive week', () => {
  let s = createInitialState();
  s.objetivoActual = 'competir_regional';
  s = advanceWeek(s, { training: 'fuerza_baja', diet: 'equilibrada', rest: 'extra' });
  s = advanceWeek(s, { training: 'fuerza_baja', diet: 'equilibrada', rest: 'extra' });
  s = advanceWeek(s, { training: 'fuerza_baja', diet: 'equilibrada', rest: 'extra' });

  const week3 = s.historialSemanal[2];
  assert.equal(week3.overCeilingPenalty, true);
  assert.ok(week3.reporteTexto.includes('objetivo') || week3.reporteTexto.includes('volumen'));
});

test('far-below-ceiling objective stagnates after 4 consecutive weeks', () => {
  let s = createInitialState();
  s.objetivoActual = 'salud';
  for (let i = 0; i < 4; i++) {
    s = advanceWeek(s, { training: 'fuerza_baja', diet: 'equilibrada', rest: 'normal' });
  }
  const week4 = s.historialSemanal[3];
  assert.equal(week4.stagnationPenalty, true);
  assert.ok(week4.reporteTexto.includes('estancado') || week4.reporteTexto.includes('aburrido'));
});

test('projection appears from week 6 onward and 2 low projections add objective hint in report', () => {
  let s = createInitialState();
  assert.equal(estimateProjection(s), null);

  // Drive a poor trajectory through week 7
  s.objetivoActual = 'competir_regional';
  s.fuerza = 25;
  s.musculo = 25;
  s.grasa = 60;
  s.moral = 30;
  s.semana = 6;
  const proj = estimateProjection(s);
  assert.ok(proj === 'Eliminado' || proj === 'Top 8');

  s = advanceWeek(s, { training: 'descanso', diet: 'ahorro', rest: 'normal' });
  assert.equal(s.consecutiveLowProjection, 1);
  s = advanceWeek(s, { training: 'descanso', diet: 'ahorro', rest: 'normal' });
  assert.equal(s.consecutiveLowProjection, 2);
  const lastRec = s.historialSemanal[s.historialSemanal.length - 1];
  assert.ok(
    lastRec.reporteTexto.includes(
      'Dani no está listo para el regional. Quizá sea momento de replantear el objetivo.'
    )
  );
});

test('narrative events trigger on weeks 3, 6, 9 and affect following report', () => {
  let s = createInitialState();
  for (let i = 0; i < 3; i++) {
    s = advanceWeek(s, { training: 'fuerza_baja', diet: 'equilibrada', rest: 'normal' });
  }
  assert.ok(s.pendingEvent !== null);
  assert.equal(s.pendingEvent?.week, 3);

  const moralBefore = s.moral;
  s = resolveNarrativeEvent(s, 'dejar_salir', () => 0.99);
  assert.equal(s.pendingEvent, null);
  assert.ok(s.moral > moralBefore);

  s = advanceWeek(s, { training: 'fuerza_baja', diet: 'equilibrada', rest: 'normal' });
  assert.ok(s.historialSemanal[3].reporteTexto.includes('amigos'));

  s = advanceWeek(s, { training: 'fuerza_baja', diet: 'equilibrada', rest: 'normal' });
  s = advanceWeek(s, { training: 'fuerza_baja', diet: 'equilibrada', rest: 'normal' });
  assert.equal(s.pendingEvent?.week, 6);
  s = resolveNarrativeEvent(s, 'rechazar_suplementos');

  s = advanceWeek(s, { training: 'fuerza_baja', diet: 'equilibrada', rest: 'normal' });
  s = advanceWeek(s, { training: 'fuerza_baja', diet: 'equilibrada', rest: 'normal' });
  s = advanceWeek(s, { training: 'fuerza_baja', diet: 'equilibrada', rest: 'normal' });
  assert.equal(s.pendingEvent?.week, 9);
});

test('objective negotiation adapts Dani response to moral and ceiling', () => {
  let s1 = createInitialState();
  s1.objetivoActual = 'estetica';
  s1.moral = 70;
  const res1 = negotiateObjective(s1, 'rendimiento');
  assert.equal(res1.result.tone, 'entusiasta');
  assert.ok(res1.result.moralDelta > 0);

  let s2 = createInitialState();
  s2.objetivoActual = 'salud';
  s2.moral = 38;
  const res2 = negotiateObjective(s2, 'competir_regional');
  assert.equal(res2.result.tone, 'resistencia');
  assert.ok(res2.result.moralDelta < 0);

  let s3 = createInitialState();
  s3.objetivoActual = 'competir_regional';
  const res3 = negotiateObjective(s3, 'rendimiento');
  assert.equal(res3.result.tone, 'aliviado');
  assert.ok(res3.result.moralDelta > 0);

  let s4 = createInitialState();
  s4.objetivoActual = 'competir_regional';
  s4.moral = 72;
  const res4 = negotiateObjective(s4, 'salud');
  assert.equal(res4.result.tone, 'insultado');
  assert.ok(res4.result.moralDelta < 0);
});

test('championship tiers calibrate Podio at 60+ and Campeón at 70+ on 0-100 scale', () => {
  // Average = (75 + 70 + 80 + 75) / 4 = 75 -> Campeón
  const champ = { ...createInitialState(), fuerza: 75, musculo: 70, grasa: 20, moral: 75 };
  const cRes = calculateChampionship(champ, () => 0.5);
  assert.equal(cRes.score, 75);
  assert.equal(cRes.tier, 'Campeón');

  // Average = (60 + 62 + 72 + 66) / 4 = 65 -> Podio (60-69)
  const podio = { ...createInitialState(), fuerza: 60, musculo: 62, grasa: 28, moral: 66 };
  const pRes = calculateChampionship(podio, () => 0.5);
  assert.equal(pRes.score, 65);
  assert.equal(pRes.tier, 'Podio');

  // Average = (48 + 50 + 62 + 52) / 4 = 53 -> Top 8 (48-59)
  const top8 = { ...createInitialState(), fuerza: 48, musculo: 50, grasa: 38, moral: 52 };
  const tRes = calculateChampionship(top8, () => 0.5);
  assert.equal(tRes.score, 53);
  assert.equal(tRes.tier, 'Top 8');

  // Average = (32 + 34 + 50 + 40) / 4 = 39 -> Eliminado (<48)
  const out = { ...createInitialState(), fuerza: 32, musculo: 34, grasa: 50, moral: 40 };
  const oRes = calculateChampionship(out, () => 0.5);
  assert.equal(oRes.score, 39);
  assert.equal(oRes.tier, 'Eliminado');
});

test('full 12-week run produces championship result, learning summary, and retry note', () => {
  let s = createInitialState();
  s = negotiateObjective(s, 'rendimiento').state;

  for (let w = 1; w <= 12; w++) {
    if (s.pendingEvent) {
      s = resolveNarrativeEvent(s, s.pendingEvent.options[0].id, () => 0.99);
    }
    const choice = s.lesionActiva
      ? 'descanso'
      : w % 3 === 0
      ? 'descanso'
      : w <= 6
      ? 'volumen'
      : 'definicion';
    s = advanceWeek(
      s,
      {
        training: choice,
        diet: s.dinero >= 40 ? 'alta_proteina' : s.dinero >= 20 ? 'equilibrada' : 'ahorro',
        rest: s.dinero >= 65 ? 'extra' : 'normal',
      },
      () => 0.5
    );
  }

  assert.equal(s.finished, true);
  assert.ok(s.finalResult !== null);
  assert.ok(s.learningSummary !== null);
  assert.equal(s.learningSummary?.techoReal, 65);
  assert.ok(s.learningSummary!.retryNote.includes('65'));

  const retry = resetRunKeepingLearning(s);
  assert.equal(retry.semana, 1);
  assert.equal(retry.dinero, 300);
  assert.equal(retry.finished, false);
  assert.equal(retry.learnedCeilingNote, true);
});

test('laboratory mode simulates hidden stats in isolation', () => {
  let lab = createInitialLabState();
  lab.objetivo = 'competir_regional';
  lab.techoReal = 50;
  lab = simulateLabWeek(lab, {
    training: 'volumen',
    diet: 'ahorro',
    rest: 'normal',
  });
  assert.equal(lab.week, 2);
  assert.ok(lab.logs[0].rulesTriggered.some((r) => r.includes('techo_real')));
  assert.ok(lab.logs[0].rulesTriggered.some((r) => r.includes('ahorro')));
});
