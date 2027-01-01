import {
  Activity,
  ArrowRight,
  Camera,
  Dumbbell,
  HeartHandshake,
  Stethoscope,
} from 'lucide-react';
import { EFFICIENCY_LABELS, EVENT_REWARDS } from '../game/finalEvents';
import { FinalEventResult, NonCompObjectiveId } from '../game/types';

interface FinalEventSceneModalProps {
  eventResult: FinalEventResult;
  onContinue: () => void;
}

const EVENT_ICONS: Record<NonCompObjectiveId, typeof Stethoscope> = {
  salud: Stethoscope,
  estetica: Camera,
  rehabilitacion: Activity,
  autoestima: HeartHandshake,
  rendimiento: Dumbbell,
};

const EVENT_SURFACE: Record<NonCompObjectiveId, string> = {
  salud: 'bg-[#172420] border-[#2d5748] text-[#69db7c]',
  estetica: 'bg-[#261b26] border-[#543754] text-[#eebefa]',
  rehabilitacion: 'bg-[#1c222b] border-[#35465c] text-[#74c0fc]',
  autoestima: 'bg-[#2b2217] border-[#6e5028] text-[#ffd43b]',
  rendimiento: 'bg-[#2a1717] border-[#7c2626] text-[#ff8787]',
};

export function FinalEventSceneModal({
  eventResult,
  onContinue,
}: FinalEventSceneModalProps) {
  const Icon = EVENT_ICONS[eventResult.objectiveId];
  const surfaceClass = EVENT_SURFACE[eventResult.objectiveId];
  const rewardMeta = EVENT_REWARDS[eventResult.outcome];

  const outcomeColor =
    eventResult.outcome === 'cumplido'
      ? 'text-[#69db7c]'
      : eventResult.outcome === 'parcial'
      ? 'text-[#ffd43b]'
      : 'text-[#ff6b6b]';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="final-event-title"
      className="fixed inset-0 z-50 bg-[#0c0c0f]/97 flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
    >
      <div className="w-full max-w-2xl rounded-xl bg-[#19191f] border border-[#3a3a48] p-6 sm:p-8 space-y-6 my-auto">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div
            className={`w-16 h-16 rounded-xl border flex items-center justify-center shrink-0 ${surfaceClass}`}
            aria-hidden="true"
          >
            <Icon className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <div className="text-xs font-medium text-[#9c9ca8]">
              Cierre de etapa · {eventResult.clientName}
              {eventResult.forced ? ' · Evento forzado por tiempo' : ''}
            </div>
            <h2
              id="final-event-title"
              className="font-display text-4xl sm:text-5xl font-bold text-[#f4f4f6] leading-none"
            >
              {eventResult.eventName}
            </h2>
          </div>
        </div>

        {/* Intro narrative scene */}
        <blockquote className="rounded-lg bg-[#22222b] border border-[#2f2f3b] p-5 text-base leading-relaxed text-[#e8e8f0] italic">
          {eventResult.introText}
        </blockquote>

        {/* Result divider + score */}
        <div className="space-y-4 pt-2 border-t border-[#272730]">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div className="space-y-0.5">
              <div className="text-xs text-[#9c9ca8]">Resultado</div>
              <div className={`font-display text-3xl font-bold ${outcomeColor}`}>
                {rewardMeta.label}
              </div>
            </div>

            <div className="font-mono-num text-right">
              <div className="text-xs text-[#9c9ca8]">Puntuación</div>
              <div className="text-3xl font-semibold text-[#f4f4f6]">
                {eventResult.score}
                <span className="text-sm text-[#8f8f9c]">/100</span>
              </div>
              {eventResult.forced && (
                <div className="text-[11px] text-[#ff8787]">
                  Penalización por tiempo: −20%
                </div>
              )}
            </div>
          </div>

          <p className="text-base leading-relaxed text-[#f0f0f5]">
            {eventResult.resultText}
          </p>

          <div className="rounded-lg bg-[#202028] p-4 grid grid-cols-3 gap-3 text-xs">
            <div>
              <div className="text-[#8f8f9c]">Eficiencia</div>
              <div className="font-semibold text-[#f4f4f6] mt-0.5">
                {EFFICIENCY_LABELS[eventResult.efficiency]}
              </div>
            </div>
            <div>
              <div className="text-[#8f8f9c]">Reputación</div>
              <div className="font-mono-num font-semibold text-[#69db7c] mt-0.5">
                +{eventResult.reputationEarned}
                {eventResult.efficiencyBonusApplied ? ' (+10%)' : ''}
              </div>
            </div>
            <div>
              <div className="text-[#8f8f9c]">XP Entrenador</div>
              <div className="font-mono-num font-semibold text-[#f4f4f6] mt-0.5">
                +{eventResult.xpEarned} XP
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="w-full min-h-[48px] px-5 py-3 rounded-lg bg-[#c92a2a] hover:bg-[#e03131] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <span>Continuar al resumen de aprendizaje</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
