import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import {
  DIET_OPTIONS,
  HIDDEN_TRAIT_META,
  OBJECTIVES,
  REST_OPTIONS,
  TRAINING_OPTIONS,
} from '../game/data';
import { EFFICIENCY_LABELS, EVENT_REWARDS } from '../game/finalEvents';
import { ClientProfile } from '../game/types';

interface HistoryScreenProps {
  client: ClientProfile;
  onBack: () => void;
  onPlanWeek: () => void;
}

export function HistoryScreen({ client, onBack, onPlanWeek }: HistoryScreenProps) {
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  const records =
    sortOrder === 'desc'
      ? [...client.historialSemanal].reverse()
      : client.historialSemanal;

  const fmtDelta = (label: string, val: number) =>
    `${label} ${val > 0 ? `+${val}` : val}`;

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
            Historial · {client.nombre}
          </h1>
          <p className="text-sm text-[#9c9ca8]">
            Relee los informes semanales para detectar pistas de sus rasgos ocultos y su
            recuperación.
          </p>
        </div>

        {records.length > 1 && (
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#19191f] border border-[#2a2a33] self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setSortOrder('desc')}
              className={`min-h-[36px] px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                sortOrder === 'desc'
                  ? 'bg-[#2c2c38] text-[#f4f4f6]'
                  : 'text-[#9c9ca8] hover:text-[#e4e4ec]'
              }`}
            >
              Más recientes
            </button>
            <button
              type="button"
              onClick={() => setSortOrder('asc')}
              className={`min-h-[36px] px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                sortOrder === 'asc'
                  ? 'bg-[#2c2c38] text-[#f4f4f6]'
                  : 'text-[#9c9ca8] hover:text-[#e4e4ec]'
              }`}
            >
              Orden cronológico
            </button>
          </div>
        )}
      </div>

      {/* Reveal learning summary + hidden traits when client completes cycle */}
      {client.finished && client.learningSummary && (
        <section className="rounded-xl bg-[#1e1e26] border border-[#3a3a4a] p-5 sm:p-6 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="text-xs text-[#ff8787] font-medium">
              {client.learningSummary.eventName
                ? `Resumen revelado tras ${client.learningSummary.eventName}`
                : 'Resumen revelado tras completar las 12 semanas'}
            </div>
            {client.learningSummary.cycleEfficiency && (
              <span className="text-xs font-mono-num text-[#ffd43b]">
                Eficiencia: {EFFICIENCY_LABELS[client.learningSummary.cycleEfficiency]}
              </span>
            )}
          </div>

          {client.learningSummary.eventName &&
            client.learningSummary.eventOutcome !== undefined && (
              <div className="rounded-lg bg-[#252530] p-3.5 text-sm text-[#f4f4f6] flex flex-wrap items-baseline justify-between gap-2">
                <span>
                  Evento final: <strong>{client.learningSummary.eventName}</strong> ·{' '}
                  {EVENT_REWARDS[client.learningSummary.eventOutcome].label}
                </span>
                <span className="font-mono-num font-semibold">
                  {client.learningSummary.eventScore}/100
                </span>
              </div>
            )}

          {client.learningSummary.forcedPenaltyNote && (
            <p className="text-xs font-medium text-[#ff8787]">
              {client.learningSummary.forcedPenaltyNote}
            </p>
          )}

          <div className="text-sm text-[#e8e8f0] leading-relaxed">
            <strong>techo_real:</strong> {client.learningSummary.techoReal} ·{' '}
            <strong>Fatiga final:</strong> {client.learningSummary.finalFatiga} ·{' '}
            <strong>Riesgo final:</strong> {client.learningSummary.finalRiesgo} ·{' '}
            <strong>Criterio:</strong> {client.learningSummary.criterioScore}/100
          </div>
          {client.learningSummary.revealedTraits && (
            <div className="text-xs text-[#b4b4c0]">
              Rasgos ocultos que tenía:{' '}
              <span className="text-[#f4f4f6]">
                {client.learningSummary.revealedTraits
                  .map((t) => HIDDEN_TRAIT_META[t].label)
                  .join(' · ')}
              </span>
            </div>
          )}
          <p className="text-sm text-[#c8c8d4]">{client.learningSummary.signalReadingVerdict}</p>
          {client.learningSummary.signalsNote &&
            client.learningSummary.signalsNote.length > 0 && (
              <ul className="space-y-1 text-xs text-[#b4b4c0] list-disc list-inside">
                {client.learningSummary.signalsNote.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            )}
          <p className="text-xs text-[#8f8f9c]">{client.learningSummary.retryNote}</p>
        </section>
      )}

      {records.length === 0 ? (
        <section className="rounded-xl bg-[#19191f] border border-[#2a2a33] p-8 sm:p-10 text-center space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#f4f4f6]">
            Todavía no hay informes para {client.nombre}
          </h2>
          <p className="text-sm text-[#a8a8b5] max-w-md mx-auto leading-relaxed">
            Cuando completes la primera semana con {client.nombre}, aquí quedará guardado el
            registro completo.
          </p>
          {!client.finished && (
            <button
              type="button"
              onClick={onPlanWeek}
              className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#c92a2a] hover:bg-[#e03131] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Planificar semana 1
            </button>
          )}
        </section>
      ) : (
        <div className="space-y-4">
          {records.map((rec) => (
            <article
              key={rec.semana}
              className="rounded-xl bg-[#19191f] border border-[#2a2a33] p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-3 border-b border-[#26262f]">
                <div className="space-y-0.5">
                  <h2 className="font-display text-2xl font-bold text-[#f4f4f6]">
                    Semana {rec.semana}
                    {rec.injuryTriggered ? ' · Lesión' : ''}
                    {rec.forcedRest ? ' · Descanso forzado' : ''}
                  </h2>
                  <p className="text-xs text-[#9c9ca8]">
                    {TRAINING_OPTIONS[rec.decisiones.training].label} ·{' '}
                    {DIET_OPTIONS[rec.decisiones.diet].label} ·{' '}
                    {REST_OPTIONS[rec.decisiones.rest].label} · Objetivo:{' '}
                    {OBJECTIVES[rec.objetivo].label}
                    {rec.projection ? ` · Proyección: ${rec.projection}` : ''}
                  </p>
                </div>

                <div className="font-mono-num text-xs text-[#b4b4c0] flex flex-wrap gap-x-3 gap-y-1">
                  <span>{fmtDelta('Mús', rec.deltas.musculo)}</span>
                  <span>{fmtDelta('Gra', rec.deltas.grasa)}</span>
                  <span>{fmtDelta('Fue', rec.deltas.fuerza)}</span>
                  <span>{fmtDelta('Mor', rec.deltas.moral)}</span>
                  <span>{fmtDelta('Caja', rec.deltas.dinero)} p.</span>
                </div>
              </div>

              <div className="space-y-2 text-sm leading-relaxed text-[#d4d4de]">
                {rec.reporteLines.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>

              {rec.eventoOcurrido && (
                <div className="pt-3 border-t border-[#26262f] text-xs text-[#a8a8b5]">
                  Evento especial: {rec.eventoOcurrido.title} · Elegiste:{' '}
                  <span className="text-[#f4f4f6]">{rec.eventoOcurrido.choiceLabel}</span>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
