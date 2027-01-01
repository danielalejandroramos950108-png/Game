import { useState } from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight } from 'lucide-react';
import { DIET_LIST, DIET_OPTIONS, REST_LIST, REST_OPTIONS, TRAINING_LIST, TRAINING_OPTIONS } from '../game/data';
import { calculateGymEconomy } from '../game/phase2';
import { getDietCostForGym, isFuerzaAltaUnlocked } from '../game/phase3';
import {
  ClientProfile,
  DietOption,
  GymState,
  RestOption,
  TrainingOption,
  WeeklyDecisions,
} from '../game/types';

interface PlanWeekScreenProps {
  gym: GymState;
  client: ClientProfile;
  onConfirmWeek: (decisions: WeeklyDecisions) => void;
  onBack: () => void;
}

export function PlanWeekScreen({
  gym,
  client,
  onConfirmWeek,
  onBack,
}: PlanWeekScreenProps) {
  const econ = calculateGymEconomy(gym);
  const zeroMoney = gym.dinero === 0 || client.forcedAhorroNextWeek;
  const negativeMoney = gym.dinero < 0;
  const maxBudget = Math.max(0, gym.dinero + Math.max(0, econ.totalIncome) - econ.totalExpenses);

  const [training, setTraining] = useState<TrainingOption>(
    client.lesionActiva || negativeMoney ? 'descanso' : 'fuerza_baja'
  );
  const [diet, setDiet] = useState<DietOption>(
    zeroMoney || negativeMoney
      ? 'ahorro'
      : maxBudget >= 20
      ? 'equilibrada'
      : 'ahorro'
  );
  const [rest, setRest] = useState<RestOption>('normal');

  const effectiveTraining: TrainingOption =
    client.lesionActiva || negativeMoney ? 'descanso' : training;
  const effectiveDiet: DietOption = zeroMoney || negativeMoney ? 'ahorro' : diet;
  const effectiveRest: RestOption = negativeMoney ? 'normal' : rest;

  const currentDecisions: WeeklyDecisions = {
    training: effectiveTraining,
    diet: effectiveDiet,
    rest: effectiveRest,
  };
  const fuerzaAltaAllowed = isFuerzaAltaUnlocked(gym, client);
  const calcCost = (d: WeeklyDecisions, forcedRestFlag: boolean) =>
    (forcedRestFlag ? 0 : TRAINING_OPTIONS[d.training].cost) +
    getDietCostForGym(gym, d.diet, DIET_OPTIONS[d.diet].cost) +
    REST_OPTIONS[d.rest].cost;

  const totalCost = calcCost(currentDecisions, client.lesionActiva || negativeMoney);
  const projectedBalance = gym.dinero + econ.totalIncome - econ.totalExpenses - totalCost;
  const planBlocked = negativeMoney || projectedBalance < 0;

  const costWith = (partial: Partial<WeeklyDecisions>) =>
    calcCost(
      { ...currentDecisions, ...partial },
      client.lesionActiva || negativeMoney
    );

  const handleForcedRestSubmit = () => {
    onConfirmWeek({ training: 'descanso', diet: 'ahorro', rest: 'normal' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#272730]">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm text-[#a8a8b5] hover:text-[#f4f4f6] transition-colors mb-1 cursor-pointer min-h-[36px]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Volver al gimnasio</span>
          </button>
          <h1 className="font-display text-4xl font-bold text-[#f4f4f6] leading-none">
            Planificar semana {client.semana} · {client.nombre}
          </h1>
          <p className="text-sm text-[#9c9ca8]">
            Elige entrenamiento, comida y descanso para {client.nombre}. El balance incluye
            cuotas y gastos compartidos del gimnasio.
          </p>
        </div>

        <div className="flex flex-col sm:items-end gap-0.5 shrink-0">
          <span className="text-xs text-[#9c9ca8]">Caja del gimnasio</span>
          <span className="font-mono-num text-2xl font-semibold text-[#f4f4f6]">
            {gym.dinero} pesos
          </span>
          <span
            className={`text-xs font-mono-num ${
              econ.netWeekly >= 0 ? 'text-[#69db7c]' : 'text-[#ff8787]'
            }`}
          >
            Balance base: {econ.netWeekly >= 0 ? `+${econ.netWeekly}` : econ.netWeekly} pesos/sem
          </span>
        </div>
      </div>

      {client.lesionActiva && (
        <div
          role="alert"
          className="rounded-xl bg-[#2b1515] border border-[#7c2626] p-4 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-[#ff6b6b] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-sm text-[#f2c6c6] leading-relaxed">
            Por la lesión previa de {client.nombre}, el entrenamiento queda bloqueado en{' '}
            <strong className="text-white">Descanso</strong>.
          </p>
        </div>
      )}

      {zeroMoney && (
        <div
          role="alert"
          className="rounded-xl bg-[#2b1f15] border border-[#7c5326] p-4 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-[#f59f00] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-sm text-[#ffe8cc] leading-relaxed">
            Por falta de caja, esta semana la dieta queda forzada a{' '}
            <strong className="text-white">Ahorro</strong> y bajará la moral.
          </p>
        </div>
      )}

      {/* Three decision sections */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <fieldset className="space-y-3">
          <legend className="font-display text-2xl font-bold text-[#f4f4f6] mb-1">
            01. Entrenamiento
          </legend>
          <div className="space-y-2.5">
            {TRAINING_LIST.map((opt) => {
              const selected = effectiveTraining === opt.id;
              const lockedByInjury = (client.lesionActiva || negativeMoney) && opt.id !== 'descanso';
              const lockedByUpgrade = opt.id === 'fuerza_alta' && !fuerzaAltaAllowed;
              const cantAfford =
                !selected &&
                gym.dinero + econ.totalIncome - econ.totalExpenses - costWith({ training: opt.id }) < 0;
              const disabled = lockedByInjury || lockedByUpgrade || cantAfford;

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={disabled}
                  aria-pressed={selected}
                  onClick={() => setTraining(opt.id)}
                  className={`w-full text-left rounded-xl p-4 border transition-colors min-h-[44px] cursor-pointer ${
                    selected
                      ? 'bg-[#2a1717] border-[#e03131] text-[#f4f4f6]'
                      : disabled
                      ? 'bg-[#15151a] border-[#222229] text-[#5e5e6b] cursor-not-allowed'
                      : 'bg-[#19191f] border-[#2a2a33] hover:border-[#434352] text-[#f4f4f6]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold">{opt.label}</span>
                    <span
                      className={`font-mono-num text-xs font-medium shrink-0 ${
                        selected ? 'text-[#ff8787]' : 'text-[#9c9ca8]'
                      }`}
                    >
                      {opt.cost === 0 ? 'Gratis' : `-${opt.cost} pesos`}
                    </span>
                  </div>
                  <p className="text-xs text-[#b4b4c0] mt-1 leading-relaxed">{opt.shortDesc}</p>
                  <p className="text-xs text-[#868696] mt-1.5 leading-snug">
                    {lockedByInjury
                      ? 'No disponible: lesión o falta de caja.'
                      : lockedByUpgrade
                      ? 'Requiere mejora «Sala de pesas ampliada».'
                      : cantAfford
                      ? 'No alcanza la caja disponible.'
                      : opt.expectedNote}
                  </p>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="font-display text-2xl font-bold text-[#f4f4f6] mb-1">
            02. Dieta
          </legend>
          <div className="space-y-2.5">
            {DIET_LIST.map((opt) => {
              const selected = effectiveDiet === opt.id;
              const lockedByZero = (zeroMoney || negativeMoney) && opt.id !== 'ahorro';
              const cantAfford =
                !selected &&
                gym.dinero + econ.totalIncome - econ.totalExpenses - costWith({ diet: opt.id }) < 0;
              const disabled = lockedByZero || cantAfford;

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={disabled}
                  aria-pressed={selected}
                  onClick={() => setDiet(opt.id)}
                  className={`w-full text-left rounded-xl p-4 border transition-colors min-h-[44px] cursor-pointer ${
                    selected
                      ? 'bg-[#2a1717] border-[#e03131] text-[#f4f4f6]'
                      : disabled
                      ? 'bg-[#15151a] border-[#222229] text-[#5e5e6b] cursor-not-allowed'
                      : 'bg-[#19191f] border-[#2a2a33] hover:border-[#434352] text-[#f4f4f6]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold">{opt.label}</span>
                    <span
                      className={`font-mono-num text-xs font-medium shrink-0 ${
                        selected ? 'text-[#ff8787]' : 'text-[#9c9ca8]'
                      }`}
                    >
                      {getDietCostForGym(gym, opt.id, opt.cost) === 0
                        ? 'Gratis'
                        : `-${getDietCostForGym(gym, opt.id, opt.cost)} pesos`}
                    </span>
                  </div>
                  <p className="text-xs text-[#b4b4c0] mt-1 leading-relaxed">{opt.shortDesc}</p>
                  <p className="text-xs text-[#868696] mt-1.5 leading-snug">
                    {lockedByZero
                      ? 'Sin dinero: solo puedes elegir Ahorro.'
                      : cantAfford
                      ? 'No alcanza la caja disponible.'
                      : opt.expectedNote}
                  </p>
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="space-y-3">
          <legend className="font-display text-2xl font-bold text-[#f4f4f6] mb-1">
            03. Descanso
          </legend>
          <div className="space-y-2.5">
            {REST_LIST.map((opt) => {
              const selected = effectiveRest === opt.id;
              const lockedByZero = negativeMoney && opt.id !== 'normal';
              const cantAfford =
                !selected &&
                gym.dinero + econ.totalIncome - econ.totalExpenses - costWith({ rest: opt.id }) < 0;
              const disabled = lockedByZero || cantAfford;

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={disabled}
                  aria-pressed={selected}
                  onClick={() => setRest(opt.id)}
                  className={`w-full text-left rounded-xl p-4 border transition-colors min-h-[44px] cursor-pointer ${
                    selected
                      ? 'bg-[#2a1717] border-[#e03131] text-[#f4f4f6]'
                      : disabled
                      ? 'bg-[#15151a] border-[#222229] text-[#5e5e6b] cursor-not-allowed'
                      : 'bg-[#19191f] border-[#2a2a33] hover:border-[#434352] text-[#f4f4f6]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold">{opt.label}</span>
                    <span
                      className={`font-mono-num text-xs font-medium shrink-0 ${
                        selected ? 'text-[#ff8787]' : 'text-[#9c9ca8]'
                      }`}
                    >
                      {opt.cost === 0 ? 'Gratis' : `-${opt.cost} pesos`}
                    </span>
                  </div>
                  <p className="text-xs text-[#b4b4c0] mt-1 leading-relaxed">{opt.shortDesc}</p>
                  <p className="text-xs text-[#868696] mt-1.5 leading-snug">
                    {cantAfford ? 'No alcanza la caja disponible.' : opt.expectedNote}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Summary panel */}
          <div className="rounded-xl bg-[#19191f] border border-[#2a2a33] p-5 mt-5 space-y-4">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#a8a8b5]">
                <span>Ingresos (cuotas{econ.sponsorIncome > 0 ? ' + patroc.' : ''})</span>
                <span className="font-mono-num text-[#69db7c] font-medium">
                  +{negativeMoney ? 0 : econ.totalIncome} pesos
                </span>
              </div>
              <div className="flex justify-between text-[#a8a8b5]">
                <span>Gastos compartidos</span>
                <span className="font-mono-num text-[#ff8787] font-medium">
                  −{econ.totalExpenses} pesos
                </span>
              </div>
              <div className="flex justify-between text-[#a8a8b5]">
                <span>Plan de {client.nombre}</span>
                <span className="font-mono-num text-[#f4f4f6] font-medium">
                  −{totalCost} pesos
                </span>
              </div>
              <div className="flex justify-between text-[#a8a8b5] pt-2 border-t border-[#272730]">
                <span>Caja estimada al cerrar</span>
                <span
                  className={`font-mono-num font-semibold ${
                    projectedBalance <= 40 ? 'text-[#ff8787]' : 'text-[#f4f4f6]'
                  }`}
                >
                  {Math.max(0, projectedBalance)} pesos
                </span>
              </div>
            </div>

            {planBlocked ? (
              <button
                type="button"
                onClick={handleForcedRestSubmit}
                className="w-full min-h-[48px] px-5 py-3 rounded-lg bg-[#343440] hover:bg-[#424252] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Semana de descanso sin ingresos</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onConfirmWeek(currentDecisions)}
                className="w-full min-h-[48px] px-5 py-3 rounded-lg bg-[#c92a2a] hover:bg-[#e03131] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Confirmar y avanzar semana</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </fieldset>
      </div>
    </div>
  );
}
