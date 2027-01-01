import { RotateCcw, BookOpen } from 'lucide-react';
import { GameState } from '../game/types';
import { StatBar } from './StatBar';

interface FinalScreenProps {
  state: GameState;
  onRetry: () => void;
  onOpenHistory: () => void;
}

export function FinalScreen({ state, onRetry, onOpenHistory }: FinalScreenProps) {
  const result = state.finalResult;
  const summary = state.learningSummary;

  if (!result || !summary) return null;

  return (
    <div className="space-y-6">
      {/* Championship Result Hero */}
      <section
        className={`rounded-xl border p-6 sm:p-8 space-y-5 ${
          result.gymSaved
            ? 'bg-[#1a1f1c] border-[#315c3f]'
            : 'bg-[#221717] border-[#612b2b]'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-white/10">
          <div className="space-y-1.5">
            <div className="text-xs font-medium text-[#b4b4c0]">
              Resultado final · Campeonato Regional (Semana 12)
            </div>
            <h1 className="font-display text-5xl font-bold text-[#f4f4f6] leading-none">
              {result.tier}
            </h1>
          </div>

          <div className="flex sm:flex-col items-baseline sm:items-end gap-2 sm:gap-0.5 font-mono-num">
            <span className="text-xs text-[#9c9ca8]">Puntuación total</span>
            <span className="text-4xl font-semibold text-[#f4f4f6] leading-none">
              {result.score}
            </span>
          </div>
        </div>

        <p className="text-base sm:text-lg leading-relaxed text-[#ececf2] max-w-3xl">
          {result.emotionalText}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-mono-num text-[#b4b4c0]">
          <span>
            Media ({state.fuerza} fue + {state.musculo} mús + {100 - state.grasa} magro +{' '}
            {state.moral} mor) / 4 = {result.baseScore}
          </span>
          <span>
            {result.randomFactor >= 0
              ? `+ Factor día ${result.randomFactor}`
              : `− Factor día ${Math.abs(result.randomFactor)}`}
          </span>
          <span className="text-[#8f8f9c]">· Podio: 60+ · Campeón: 70+</span>
        </div>
      </section>

      {/* Learning Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 rounded-xl bg-[#19191f] border border-[#2a2a33] p-5 sm:p-6 space-y-5">
          <div className="space-y-1">
            <div className="text-xs text-[#9c9ca8]">Lo que no veías durante el proceso</div>
            <h2 className="font-display text-3xl font-bold text-[#f4f4f6]">
              Resumen de aprendizaje
            </h2>
          </div>

          <div className="space-y-4">
            <StatBar
              label="Techo real de Dani (techo_real)"
              value={summary.techoReal}
              tone="red"
              hintText="límite natural"
            />
            <StatBar
              label="Fatiga real final"
              value={summary.finalFatiga}
              tone={summary.finalFatiga > 70 ? 'red' : summary.finalFatiga > 50 ? 'amber' : 'neutral'}
            />
            <StatBar
              label="Riesgo de lesión final"
              value={summary.finalRiesgo}
              tone={summary.finalRiesgo > 62 ? 'red' : 'muted'}
            />
            <div className="pt-3 border-t border-[#272730]">
              <StatBar
                label="Criterio de entrenador"
                value={summary.criterioScore}
                tone={summary.criterioScore >= 60 ? 'green' : 'amber'}
              />
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[#d4d4de] pt-2">
            {summary.signalReadingVerdict}
          </p>
        </section>

        <section className="lg:col-span-7 rounded-xl bg-[#19191f] border border-[#2a2a33] p-5 sm:p-6 space-y-5">
          <div className="space-y-1">
            <div className="text-xs text-[#9c9ca8]">Lectura retrospectiva</div>
            <h2 className="font-display text-3xl font-bold text-[#f4f4f6]">
              Momentos clave de tus 12 semanas
            </h2>
          </div>

          {summary.keyMoments.length === 0 ? (
            <p className="text-sm text-[#a8a8b5]">
              Llegaste a la semana 12 sin sobresaltos mayores. Revisa el historial para analizar
              tu progresión semanal.
            </p>
          ) : (
            <div className="space-y-3">
              {summary.keyMoments.map((m, i) => (
                <article
                  key={`${m.week}-${i}`}
                  className="rounded-lg bg-[#22222a] p-4 space-y-1.5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-sm font-semibold text-[#f4f4f6]">
                      {m.title}
                    </h3>
                    <span className="font-mono-num text-xs text-[#8f8f9c] shrink-0">
                      Semana {m.week}
                    </span>
                  </div>
                  <p className="text-sm text-[#b4b4c0] leading-relaxed">{m.detail}</p>
                  {m.quotedHint && (
                    <p className="text-xs italic text-[#9c9ca8] pt-0.5">
                      Señal en el informe: «{m.quotedHint}»
                    </p>
                  )}
                </article>
              ))}
            </div>
          )}

          {/* Retry section */}
          <div className="pt-4 border-t border-[#272730] space-y-4">
            <p className="text-sm text-[#f2c6c6] leading-relaxed">
              {summary.retryNote}
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={onRetry}
                className="flex-1 min-h-[48px] px-5 py-3 rounded-lg bg-[#c92a2a] hover:bg-[#e03131] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Reintentar con otro enfoque</span>
              </button>
              <button
                type="button"
                onClick={onOpenHistory}
                className="min-h-[48px] px-5 py-3 rounded-lg bg-[#24242d] hover:bg-[#31313e] border border-[#363644] text-[#f4f4f6] font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                <span>Revisar historial</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
