import { ArrowLeft, Crown } from 'lucide-react';
import { LEGEND_CLIENTS } from '../game/data';
import { GymState } from '../game/types';

interface LegendRecordScreenProps {
  gym: GymState;
  onStartLegend: () => void;
  onBack: () => void;
}

export function LegendRecordScreen({
  gym,
  onStartLegend,
  onBack,
}: LegendRecordScreenProps) {
  const rec = gym.legendRecord;

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-[#272730] space-y-1">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-[#a8a8b5] hover:text-[#f4f4f6] mb-1 cursor-pointer min-h-[36px]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Volver al gimnasio</span>
        </button>
        <div className="flex items-center gap-2 text-xs font-medium text-[#ffd43b]">
          <Crown className="w-4 h-4" aria-hidden="true" />
          <span>
            {gym.isLegendMode
              ? 'Modo Leyenda activo (+10% ingresos)'
              : gym.legendModeUnlocked
              ? 'Modo Leyenda desbloqueado'
              : 'Bloqueado hasta ganar el Mundial'}
          </span>
        </div>
        <h1 className="font-display text-4xl font-bold text-[#f4f4f6] leading-none">
          Récord de Leyenda
        </h1>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl bg-[#19191f] border border-[#2a2a33] p-5 space-y-1">
          <div className="text-xs text-[#9c9ca8]">Campeonatos ganados</div>
          <div className="font-mono-num text-3xl font-semibold text-[#f4f4f6]">
            {rec.totalChampionships}
          </div>
        </div>
        <div className="rounded-xl bg-[#19191f] border border-[#2a2a33] p-5 space-y-1">
          <div className="text-xs text-[#9c9ca8]">Reputación histórica</div>
          <div className="font-mono-num text-3xl font-semibold text-[#f4f4f6]">
            {rec.totalReputationEarned}
          </div>
        </div>
        <div className="rounded-xl bg-[#19191f] border border-[#2a2a33] p-5 space-y-1">
          <div className="text-xs text-[#9c9ca8]">Carreras en Mundial</div>
          <div className="font-mono-num text-3xl font-semibold text-[#f4f4f6]">
            {rec.runsCompleted}
          </div>
        </div>
      </section>

      <section className="rounded-xl bg-[#19191f] border border-[#2a2a33] p-5 sm:p-6 space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#f4f4f6]">
          Mejores clientes históricos
        </h2>
        {rec.bestClients.length === 0 ? (
          <p className="text-sm text-[#9c9ca8]">
            Completa ciclos de 12 semanas para registrar aquí tus mejores puntuaciones.
          </p>
        ) : (
          <div className="divide-y divide-[#272730]">
            {rec.bestClients.map((c, i) => (
              <div key={`${c.name}_${i}`} className="py-3 flex items-center justify-between">
                <div>
                  <span className="font-mono-num text-sm text-[#8f8f9c] mr-3">#{i + 1}</span>
                  <span className="text-sm font-semibold text-[#f4f4f6]">{c.name}</span>
                  <span className="text-xs text-[#9c9ca8] ml-2">({c.tier})</span>
                </div>
                <span className="font-mono-num text-base font-semibold text-[#ffd43b]">
                  {c.score} pts
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl bg-[#19191f] border border-[#2a2a33] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#f4f4f6]">
              Clientes legendarios
            </h2>
            <p className="text-xs text-[#9c9ca8]">
              Al iniciar Modo Leyenda dispones de todas las mejoras del gimnasio y +10% de ingresos
              permanentes.
            </p>
          </div>
          {gym.legendModeUnlocked && !gym.isLegendMode && (
            <button
              type="button"
              onClick={onStartLegend}
              className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#c92a2a] hover:bg-[#e03131] text-white text-sm font-semibold cursor-pointer shrink-0"
            >
              Iniciar Modo Leyenda
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {LEGEND_CLIENTS.map((lc) => (
            <article
              key={lc.id}
              className="rounded-lg bg-[#22222b] border border-[#30303b] p-4 space-y-2"
            >
              <div className="text-xs font-medium text-[#ffd43b]">{lc.alias}</div>
              <div className="text-base font-semibold text-[#f4f4f6]">
                {lc.nombre}, {lc.edad}
              </div>
              <p className="text-xs text-[#b4b4c0] leading-relaxed">{lc.historia}</p>
              <blockquote className="text-xs text-[#e4e4ec] italic pt-2 border-t border-[#2f2f3b]">
                {lc.dialogue}
              </blockquote>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
