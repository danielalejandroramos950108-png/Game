import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { LEAGUES } from '../game/data';
import { getLeagueForReputation, getNextLeague } from '../game/phase2';
import { getWorldRankingWithPlayer } from '../game/phase3';
import { GymState } from '../game/types';

interface RankingScreenProps {
  gym: GymState;
  onBack: () => void;
}

type RankingTab = 'ligas' | 'mundial' | 'fama';

export function RankingScreen({ gym, onBack }: RankingScreenProps) {
  const [subTab, setSubTab] = useState<RankingTab>('ligas');
  const currentLeague = getLeagueForReputation(gym.reputacionEntrenador);
  const nextLeague = getNextLeague(gym.reputacionEntrenador);

  const rangeSpan = Math.max(1, currentLeague.maxRep - currentLeague.minRep + 1);
  const progressPct = nextLeague
    ? Math.max(
        0,
        Math.min(100, ((gym.reputacionEntrenador - currentLeague.minRep) / rangeSpan) * 100)
      )
    : 100;

  const standings = [
    {
      id: 'player',
      name: 'Tú · El Gimnasio del Viejo',
      styleLabel: 'Entrenador',
      reputation: gym.reputacionEntrenador,
      isPlayer: true,
    },
    ...gym.rivales.map((r) => ({
      id: r.id,
      name: r.name,
      styleLabel: r.styleLabel,
      reputation: r.reputation,
      isPlayer: false,
    })),
  ].sort((a, b) => b.reputation - a.reputation);

  const playerRank = standings.findIndex((s) => s.isPlayer) + 1;
  const worldData = getWorldRankingWithPlayer(gym);
  const champion = gym.worldRanking.find((w) => w.isChampion) ?? gym.worldRanking[0];

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-[#272730] space-y-3">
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
            Ranking y ligas
          </h1>
          <p className="text-sm text-[#9c9ca8]">
            Campeón +100 · Podio +60 · Top 8 +30 · Eliminado +10 de reputación.
          </p>
        </div>

        <div className="flex items-center gap-2 border-t border-[#23232c] pt-3 overflow-x-auto">
          {(
            [
              { id: 'ligas', label: 'Ligas y rivales' },
              { id: 'mundial', label: 'Ranking Mundial' },
              { id: 'fama', label: 'Salón de la Fama' },
            ] as { id: RankingTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer border transition-colors ${
                subTab === t.id
                  ? 'bg-[#2a1717] border-[#e03131] text-[#f4f4f6]'
                  : 'bg-[#19191f] border-[#2a2a33] text-[#a8a8b5] hover:text-[#f4f4f6]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'ligas' && (
        <>
          <section className="rounded-xl bg-[#19191f] border border-[#2a2a33] p-5 sm:p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs text-[#9c9ca8]">
                  Posición #{playerRank} de {standings.length} entrenadores · Acto{' '}
                  {gym.currentAct}
                </div>
                <h2 className="font-display text-4xl font-bold text-[#f4f4f6] leading-none">
                  Liga {currentLeague.label}
                </h2>
                <p className="text-sm text-[#b4b4c0]">{currentLeague.unlockSummary}</p>
              </div>

              <div className="font-mono-num text-left sm:text-right">
                <div className="text-xs text-[#9c9ca8]">Reputación</div>
                <div className="text-3xl font-semibold text-[#f4f4f6]">
                  {gym.reputacionEntrenador}
                  <span className="text-sm text-[#71717d]">/1000</span>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-[#9c9ca8]">
                <span>
                  {nextLeague
                    ? `Progreso hacia Liga ${nextLeague.label}`
                    : 'Has alcanzado la máxima categoría'}
                </span>
                {nextLeague && (
                  <span className="font-mono-num">
                    {gym.reputacionEntrenador}/{nextLeague.minRep} rep.
                  </span>
                )}
              </div>
              <div className="h-2.5 w-full rounded-full bg-[#2a2a33] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#c92a2a] transition-[width] duration-200"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-2">
              {LEAGUES.map((l) => {
                const active = l.id === currentLeague.id;
                const unlocked = gym.reputacionEntrenador >= l.minRep;
                return (
                  <div
                    key={l.id}
                    className={`rounded-lg p-3 border text-xs ${
                      active
                        ? 'bg-[#2a1717] border-[#e03131] text-[#f4f4f6]'
                        : unlocked
                        ? 'bg-[#202028] border-[#343440] text-[#d4d4de]'
                        : 'bg-[#15151a] border-[#222229] text-[#6d6d7c]'
                    }`}
                  >
                    <div className="font-semibold">{l.label}</div>
                    <div className="font-mono-num text-[11px] mt-0.5">
                      {l.minRep}–{l.maxRep}
                    </div>
                    <div className="text-[11px] mt-1">
                      {l.sponsorWeekly > 0 ? '+100 patroc.' : `Máx ${l.maxClients} cli.`}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <section className="lg:col-span-7 rounded-xl bg-[#19191f] border border-[#2a2a33] p-5 sm:p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#f4f4f6]">
                Clasificación de entrenadores
              </h2>
              <div className="divide-y divide-[#272730]">
                {standings.map((row, i) => (
                  <div
                    key={row.id}
                    className={`py-3.5 flex items-center justify-between gap-3 ${
                      row.isPlayer ? 'text-[#f4f4f6]' : 'text-[#b4b4c0]'
                    }`}
                  >
                    <div className="flex items-baseline gap-3 min-w-0">
                      <span className="font-mono-num text-sm font-semibold text-[#8f8f9c] w-6 shrink-0">
                        #{i + 1}
                      </span>
                      <div className="min-w-0">
                        <div
                          className={`text-sm truncate ${
                            row.isPlayer ? 'font-bold text-[#ff8787]' : 'font-medium text-[#e4e4ec]'
                          }`}
                        >
                          {row.name}
                        </div>
                        <div className="text-xs text-[#8f8f9c]">{row.styleLabel}</div>
                      </div>
                    </div>

                    <span className="font-mono-num text-base font-semibold text-[#f4f4f6] shrink-0">
                      {row.reputation}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="lg:col-span-5 rounded-xl bg-[#19191f] border border-[#2a2a33] p-5 sm:p-6 space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#f4f4f6]">
                Mensajes de rivales
              </h2>
              {gym.mensajesRivales.length === 0 ? (
                <p className="text-sm text-[#9c9ca8] leading-relaxed">
                  Los entrenadores rivales te escribirán cuando termines el ciclo de 12 semanas
                  de tu primer cliente.
                </p>
              ) : (
                <div className="space-y-3">
                  {gym.mensajesRivales.map((m) => (
                    <article
                      key={m.id}
                      className="rounded-lg bg-[#22222a] p-4 space-y-1.5 text-sm"
                    >
                      <div className="flex items-baseline justify-between gap-2 text-xs text-[#9c9ca8]">
                        <span className="font-semibold text-[#f4f4f6]">
                          {m.rivalName} · {m.styleLabel}
                        </span>
                        <span>
                          {m.clientName} ({m.tier})
                        </span>
                      </div>
                      <p className="text-[#d4d4de] italic leading-relaxed">{m.text}</p>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}

      {subTab === 'mundial' && (
        <div className="space-y-6">
          {champion && (
            <section className="rounded-xl bg-[#2a1717] border border-[#7c2626] p-5 sm:p-6 space-y-2">
              <div className="text-xs font-medium text-[#ff8787]">
                Campeón Mundial actual · {champion.country}
              </div>
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                <h2 className="font-display text-3xl font-bold text-[#f4f4f6]">
                  {champion.name}
                </h2>
                <span className="font-mono-num text-sm text-[#ffd43b]">
                  Puntuación a batir: {champion.scoreToBeat ?? 82}
                </span>
              </div>
              <p className="text-sm text-[#e4e4ec] leading-relaxed">
                {champion.bio}
              </p>
              <div className="text-xs text-[#b4b4c0]">Estilo: {champion.styleLabel}</div>
            </section>
          )}

          <section className="rounded-xl bg-[#19191f] border border-[#2a2a33] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-2xl font-bold text-[#f4f4f6]">
                Top 20 Mundial
              </h2>
              <span className="text-xs text-[#9c9ca8]">
                {gym.currentAct >= 4
                  ? `Tu puesto actual: #${worldData.playerRank}`
                  : 'Entras oficialmente al llegar a Liga Continental (700 rep.)'}
              </span>
            </div>

            <div className="divide-y divide-[#272730]">
              {worldData.entries.slice(0, 21).map((entry, idx) => (
                <div
                  key={entry.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-baseline gap-3 min-w-0">
                    <span className="font-mono-num text-xs text-[#8f8f9c] w-7 shrink-0">
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div
                        className={`text-sm truncate ${
                          entry.isPlayer
                            ? 'font-bold text-[#ff8787]'
                            : entry.isChampion
                            ? 'font-semibold text-[#ffd43b]'
                            : 'font-medium text-[#e4e4ec]'
                        }`}
                      >
                        {entry.name}
                      </div>
                      <div className="text-xs text-[#8f8f9c]">
                        {entry.country} · {entry.styleLabel}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono-num text-sm font-semibold text-[#f4f4f6] shrink-0">
                    {entry.reputation}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {subTab === 'fama' && (
        <section className="rounded-xl bg-[#19191f] border border-[#2a2a33] p-5 sm:p-6 space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-[#f4f4f6]">
              Salón de la Fama
            </h2>
            <p className="text-xs text-[#9c9ca8]">
              Registro persistente entre partidas. Se añade una entrada al alcanzar la Liga
              Mundial.
            </p>
          </div>

          {gym.hallOfFame.length === 0 ? (
            <p className="text-sm text-[#9c9ca8] leading-relaxed">
              Todavía no hay carreras inscritas en el Salón de la Fama. Lleva El Gimnasio del
              Viejo hasta los 900 puntos de reputación para grabar tu nombre aquí.
            </p>
          ) : (
            <div className="divide-y divide-[#272730]">
              {gym.hallOfFame.map((entry) => (
                <article
                  key={entry.id}
                  className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-0.5">
                    <div className="text-sm font-semibold text-[#f4f4f6]">
                      {entry.coachLabel}
                      {entry.isLegend && (
                        <span className="text-xs text-[#ffd43b] ml-2">Leyenda</span>
                      )}
                    </div>
                    <div className="text-xs text-[#9c9ca8]">
                      {entry.dateLabel} · Acto {entry.actReached} · Mejor cliente:{' '}
                      {entry.bestClientName} ({entry.bestClientScore} pts)
                    </div>
                  </div>
                  <div className="font-mono-num text-sm text-[#e4e4ec] shrink-0">
                    {entry.reputation} rep · {entry.championships} títulos
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
