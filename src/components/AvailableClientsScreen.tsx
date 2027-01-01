import { ArrowLeft, Check, RefreshCw, X } from 'lucide-react';
import { ARCHETYPES, OBJECTIVES } from '../game/data';
import { getLeagueForReputation, getTechoHintLabel } from '../game/phase2';
import { GymState } from '../game/types';

interface AvailableClientsScreenProps {
  gym: GymState;
  onAccept: (candidateId: string) => void;
  onReject: (candidateId: string) => void;
  onRefreshCandidates: () => void;
  onBack: () => void;
}

export function AvailableClientsScreen({
  gym,
  onAccept,
  onReject,
  onRefreshCandidates,
  onBack,
}: AvailableClientsScreenProps) {
  const league = getLeagueForReputation(gym.reputacionEntrenador);
  const activeCount = gym.clientesActivos.filter((c) => !c.finished).length;
  const rosterFull = activeCount >= league.maxClients;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#272730]">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm text-[#a8a8b5] hover:text-[#f4f4f6] mb-1 cursor-pointer min-h-[36px]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Volver al gimnasio</span>
          </button>
          <h1 className="font-display text-4xl font-bold text-[#f4f4f6] leading-none">
            Clientes disponibles
          </h1>
          <p className="text-sm text-[#9c9ca8]">
            Cada semana aparecen candidatos nuevos. Evalúa su historia, objetivo y cuota antes
            de ocupar una plaza.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="font-mono-num text-xs text-[#b4b4c0]">
            Plazas ocupadas: {activeCount}/{league.maxClients}
          </span>
          <button
            type="button"
            onClick={onRefreshCandidates}
            className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#24242d] hover:bg-[#31313e] border border-[#343442] text-xs font-medium text-[#f4f4f6] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Buscar nuevos</span>
          </button>
        </div>
      </div>

      {rosterFull && (
        <div className="rounded-xl bg-[#2b1f15] border border-[#7c5326] p-4 text-sm text-[#ffe8cc]">
          Tu gimnasio está lleno ({activeCount}/{league.maxClients} plazas en liga{' '}
          <strong>{league.label}</strong>). Sube de liga o cierra el ciclo de un cliente para
          aceptar a otro.
        </div>
      )}

      {gym.clientesDisponibles.length === 0 ? (
        <section className="rounded-xl bg-[#19191f] border border-[#2a2a33] p-8 text-center space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#f4f4f6]">
            No hay candidatos esperando ahora mismo
          </h2>
          <p className="text-sm text-[#a8a8b5]">
            Avanza una semana con algún cliente activo o pulsa «Buscar nuevos» para que llegue
            gente al barrio.
          </p>
          <button
            type="button"
            onClick={onRefreshCandidates}
            className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#c92a2a] hover:bg-[#e03131] text-white text-sm font-semibold cursor-pointer"
          >
            Buscar candidatos
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {gym.clientesDisponibles.map((cand) => {
            const arch = ARCHETYPES[cand.arquetipo];
            const obj = OBJECTIVES[cand.objetivoDeclarado];
            const hintLabel = getTechoHintLabel(cand.techoHint);
            return (
              <article
                key={cand.id}
                className="rounded-xl bg-[#19191f] border border-[#2a2a33] p-5 sm:p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3">
                  <div className="flex items-baseline justify-between gap-3">
                    <div>
                      <h2 className="font-display text-3xl font-bold text-[#f4f4f6] leading-tight">
                        {cand.nombre}, {cand.edad} años
                      </h2>
                      <div className="text-xs text-[#a8a8b5] mt-0.5">
                        {arch.label} · {arch.personalityLabel}
                      </div>
                    </div>
                    <div className="font-mono-num text-sm font-semibold text-[#69db7c] shrink-0">
                      +{cand.weeklyFee} pesos/sem
                    </div>
                  </div>

                  <p className="text-sm text-[#c8c8d4] leading-relaxed">{cand.historia}</p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs pt-2 border-t border-[#26262f] text-[#b4b4c0]">
                    <span>
                      Objetivo declarado: <strong className="text-[#f4f4f6]">{obj.label}</strong>
                    </span>
                    <span>
                      Potencial percibido:{' '}
                      <strong
                        className={
                          cand.techoHint === 'prometedor'
                            ? 'text-[#69db7c]'
                            : cand.techoHint === 'promedio'
                            ? 'text-[#ffd43b]'
                            : 'text-[#ff8787]'
                        }
                      >
                        {hintLabel}
                      </strong>
                    </span>
                  </div>
                </div>

                <div className="flex gap-2.5">
                  <button
                    type="button"
                    disabled={rosterFull}
                    onClick={() => onAccept(cand.id)}
                    className="flex-1 min-h-[44px] px-4 py-2.5 rounded-lg bg-[#c92a2a] hover:bg-[#e03131] disabled:bg-[#34343f] disabled:text-[#7c7c8a] text-white text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Aceptar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onReject(cand.id)}
                    className="min-h-[44px] px-4 py-2.5 rounded-lg bg-[#24242d] hover:bg-[#323240] border border-[#363646] text-sm font-medium text-[#e4e4ec] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                    <span>Rechazar</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
