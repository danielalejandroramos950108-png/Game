import { ArrowRight } from 'lucide-react';
import { SeasonSummary } from '../game/types';

interface SeasonSummaryModalProps {
  summary: SeasonSummary;
  onContinue: () => void;
}

export function SeasonSummaryModal({ summary, onContinue }: SeasonSummaryModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="season-summary-title"
      className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-lg rounded-xl bg-[#19191f] border border-[#3c3c48] p-6 sm:p-7 space-y-6">
        <div className="space-y-1">
          <div className="text-xs font-medium text-[#ff8787]">Temporada Mundial cerrada</div>
          <h2
            id="season-summary-title"
            className="font-display text-4xl font-bold text-[#f4f4f6] leading-none"
          >
            Resumen de Temporada {summary.seasonNumber}
          </h2>
          <p className="text-sm text-[#9c9ca8]">
            24 semanas completadas en la élite mundial. Comienza la temporada{' '}
            {summary.seasonNumber + 1}.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-lg bg-[#22222b] p-4 space-y-0.5">
            <div className="text-xs text-[#9c9ca8]">Clientes entrenados</div>
            <div className="font-mono-num text-2xl font-semibold text-[#f4f4f6]">
              {summary.clientsCoached}
            </div>
          </div>
          <div className="rounded-lg bg-[#22222b] p-4 space-y-0.5">
            <div className="text-xs text-[#9c9ca8]">Campeonatos</div>
            <div className="font-mono-num text-2xl font-semibold text-[#69db7c]">
              {summary.championships}
            </div>
          </div>
          <div className="rounded-lg bg-[#22222b] p-4 space-y-0.5">
            <div className="text-xs text-[#9c9ca8]">Reputación ganada</div>
            <div className="font-mono-num text-2xl font-semibold text-[#f4f4f6]">
              +{summary.reputationGained}
            </div>
          </div>
          <div className="rounded-lg bg-[#22222b] p-4 space-y-0.5">
            <div className="text-xs text-[#9c9ca8]">Ranking Mundial</div>
            <div className="font-mono-num text-2xl font-semibold text-[#ffd43b]">
              #{summary.worldRank}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="w-full min-h-[48px] px-5 py-3 rounded-lg bg-[#c92a2a] hover:bg-[#e03131] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>Empezar Temporada {summary.seasonNumber + 1}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
