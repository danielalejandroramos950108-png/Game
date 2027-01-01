import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  ClipboardList,
  Crown,
  Hammer,
  MessageSquare,
  Save,
  Trophy,
  UserPlus,
} from 'lucide-react';
import {
  ACTS,
  ARCHETYPES,
  DIET_OPTIONS,
  FINAL_EVENTS,
  OBJECTIVES,
  REST_OPTIONS,
  TRAINING_OPTIONS,
} from '../game/data';
import { TOTAL_WEEKS } from '../game/engine';
import {
  calculateClientReadiness,
  EVENT_REWARDS,
  isNonCompObjective,
} from '../game/finalEvents';
import { calculateGymEconomy, getLeagueForReputation } from '../game/phase2';
import { ActiveTab, ClientProfile, GymState } from '../game/types';
import { StatBar } from './StatBar';

interface GymMainScreenProps {
  gym: GymState;
  selectedClient: ClientProfile;
  onSelectClient: (clientId: string) => void;
  onNavigate: (tab: ActiveTab) => void;
  onOpenSaves: () => void;
  onDismissIntro: () => void;
  onReleaseClient: (clientId: string) => void;
  onTriggerFinalEvent: (clientId: string) => void;
  onContinuePreparing: (clientId: string) => void;
}

export function GymMainScreen({
  gym,
  selectedClient,
  onSelectClient,
  onNavigate,
  onOpenSaves,
  onDismissIntro,
  onReleaseClient,
  onTriggerFinalEvent,
  onContinuePreparing,
}: GymMainScreenProps) {
  const league = getLeagueForReputation(gym.reputacionEntrenador);
  const act = ACTS[gym.currentAct];
  const econ = calculateGymEconomy(gym);
  const activeCount = gym.clientesActivos.filter((c) => !c.finished).length;
  const arch = ARCHETYPES[selectedClient.arquetipo];
  const obj = OBJECTIVES[selectedClient.objetivoActual];
  const declObj = OBJECTIVES[selectedClient.objetivoDeclarado];
  const lastRecord =
    selectedClient.historialSemanal.length > 0
      ? selectedClient.historialSemanal[selectedClient.historialSemanal.length - 1]
      : null;
  const progressPct = ((selectedClient.semana - 1) / TOTAL_WEEKS) * 100;

  return (
    <div className="space-y-6">
      {/* Intro story context */}
      {!gym.introSeen && gym.semanaGimnasio === 1 && (
        <section
          aria-label="Historia del gimnasio"
          className="rounded-xl bg-[#19191f] border border-[#2c2c35] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="space-y-1.5 max-w-2xl">
            <h2 className="font-display text-2xl font-bold tracking-wide text-[#f4f4f6]">
              El gimnasio depende de tu criterio
            </h2>
            <p className="text-sm leading-relaxed text-[#b4b4c0]">
              El viejo dueño te dejó el local con deudas y a Dani como primer cliente fiel.
              Ahora también puedes aceptar nuevos clientes, leer su arquetipo y subir de liga
              hasta el circuito mundial.
            </p>
          </div>
          <button
            type="button"
            onClick={onDismissIntro}
            className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#272730] hover:bg-[#32323d] text-sm font-medium text-[#f4f4f6] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
          >
            Entendido
          </button>
        </section>
      )}

      {/* Gym Economy & League Summary Strip */}
      <section
        aria-label="Estado del gimnasio"
        className="rounded-xl bg-[#19191f] border border-[#2a2a33] p-4 sm:p-5 space-y-4"
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="space-y-0.5">
            <div className="text-xs text-[#9c9ca8]">
              Acto {gym.currentAct} · Liga {league.label}
            </div>
            <div className="font-display text-2xl font-bold text-[#f4f4f6] leading-tight">
              {gym.reputacionEntrenador}
              <span className="font-mono-num text-sm font-normal text-[#a8a8b5] ml-1">
                /1000 rep
              </span>
            </div>
            <div className="text-[11px] text-[#8f8f9c] truncate">
              {gym.currentAct >= 5
                ? `Temporada ${gym.seasonNumber} · Sem. ${gym.seasonWeek}/24`
                : act.title.replace(/^Acto \d+ — /, '')}
            </div>
          </div>

          <div className="space-y-0.5">
            <div className="text-xs text-[#9c9ca8]">Caja del gimnasio</div>
            <div className="font-mono-num text-2xl font-semibold text-[#f4f4f6] leading-tight">
              {gym.dinero} pesos
            </div>
            <div className="text-[11px] font-mono-num text-[#8f8f9c]">
              XP Entrenador: {gym.coachXp}
            </div>
          </div>

          <div className="space-y-0.5">
            <div className="text-xs text-[#9c9ca8]">Balance semanal</div>
            <div
              className={`font-mono-num text-lg font-semibold leading-tight ${
                econ.netWeekly >= 0 ? 'text-[#69db7c]' : 'text-[#ff6b6b]'
              }`}
            >
              {econ.netWeekly >= 0 ? `+${econ.netWeekly}` : econ.netWeekly} pesos
            </div>
            <div className="text-[11px] font-mono-num text-[#8f8f9c]">
              +{econ.totalIncome} ing · −{econ.totalExpenses} gas
              {econ.legendBonusIncome > 0 ? ' (+ley.)' : econ.sponsorIncome > 0 ? ' (+pat.)' : ''}
            </div>
          </div>

          <div className="space-y-0.5">
            <div className="text-xs text-[#9c9ca8]">Plantilla activa</div>
            <div className="font-mono-num text-2xl font-semibold text-[#f4f4f6] leading-tight">
              {activeCount}/{league.maxClients}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('disponibles')}
              className="text-xs text-[#ff8787] hover:text-[#ffa8a8] inline-flex items-center gap-1 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{gym.clientesDisponibles.length} disponibles</span>
            </button>
          </div>
        </div>

        {/* Career quick actions */}
        <div className="pt-3 border-t border-[#272730] flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('mejorar')}
            className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#22222b] hover:bg-[#2c2c38] border border-[#30303b] text-xs font-medium text-[#e4e4ec] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Hammer className="w-3.5 h-3.5 text-[#a8a8b5]" aria-hidden="true" />
            <span>Mejorar ({gym.ownedUpgrades.length}/6)</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('especializacion')}
            className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#22222b] hover:bg-[#2c2c38] border border-[#30303b] text-xs font-medium text-[#e4e4ec] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Award className="w-3.5 h-3.5 text-[#a8a8b5]" aria-hidden="true" />
            <span>
              Especialización{gym.specialization ? '' : gym.currentAct >= 3 ? ' (elegir)' : ''}
            </span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('leyenda')}
            className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#22222b] hover:bg-[#2c2c38] border border-[#30303b] text-xs font-medium text-[#ffe066] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Crown className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{gym.isLegendMode ? 'Modo Leyenda' : 'Leyenda'}</span>
          </button>
          <button
            type="button"
            onClick={onOpenSaves}
            className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#22222b] hover:bg-[#2c2c38] border border-[#30303b] text-xs font-medium text-[#b4b4c0] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap sm:ml-auto"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Ranura {gym.activeSlot}</span>
          </button>
        </div>
      </section>

      {/* Active Clients Selector */}
      <section aria-label="Clientes activos" className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-bold text-[#f4f4f6] whitespace-nowrap">
            Clientes activos
          </h2>
          <div className="flex items-center gap-3 text-xs shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('disponibles')}
              className="text-[#a8a8b5] hover:text-[#f4f4f6] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <UserPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Disponibles ({gym.clientesDisponibles.length})</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('ranking')}
              className="hidden sm:inline-flex text-[#a8a8b5] hover:text-[#f4f4f6] items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Trophy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Ranking</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {gym.clientesActivos.map((c) => {
            const isSelected = c.id === selectedClient.id;
            const cArch = ARCHETYPES[c.arquetipo];
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectClient(c.id)}
                className={`text-left rounded-xl p-4 border transition-colors cursor-pointer min-h-[76px] ${
                  isSelected
                    ? 'bg-[#2a1717] border-[#e03131] text-[#f4f4f6]'
                    : 'bg-[#19191f] border-[#2a2a33] hover:border-[#4b4b5c] text-[#f4f4f6]'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-base font-semibold truncate">
                    {c.nombre}, {c.edad}
                  </span>
                  <span className="font-mono-num text-xs text-[#a8a8b5] shrink-0">
                    {c.finished
                      ? c.finalResult?.tier ?? 'Listo'
                      : `Sem. ${c.semana}/${TOTAL_WEEKS}`}
                  </span>
                </div>
                <div className="text-xs text-[#b4b4c0] mt-1 truncate">
                  {c.isDani ? 'Cliente fiel · Voluntarioso' : cArch.label} ·{' '}
                  {OBJECTIVES[c.objetivoActual].shortLabel}
                </div>
                <div className="flex items-center gap-3 mt-2 text-[11px] font-mono-num text-[#9c9ca8]">
                  <span>Mús {c.musculo}</span>
                  <span>Gra {c.grasa}</span>
                  <span>Fue {c.fuerza}</span>
                  <span>Mor {c.moral}</span>
                  {c.lesionActiva && <span className="text-[#ff6b6b]">Lesión</span>}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Alerts for selected client / zero money */}
      {gym.dinero === 0 && (
        <section
          role="alert"
          className="rounded-xl bg-[#2b1f15] border border-[#7c5326] p-4 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-[#f59f00] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-sm text-[#ffe8cc] leading-relaxed">
            No queda dinero en caja. Todos los clientes activos pasan a dieta de{' '}
            <strong>Ahorro</strong> y pierden moral hasta recuperar ingresos.
          </p>
        </section>
      )}

      {selectedClient.lesionActiva && !selectedClient.finished && (
        <section
          role="alert"
          className="rounded-xl bg-[#2b1515] border border-[#7c2626] p-4 flex items-start gap-3"
        >
          <AlertTriangle className="w-5 h-5 text-[#ff6b6b] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-sm text-[#f2c6c6] leading-relaxed">
            {selectedClient.nombre} arrastra una lesión activa. Esta semana su entrenamiento
            queda fijado en <strong>Descanso</strong>.
          </p>
        </section>
      )}

      {/* Selected Client Detail & Latest Report */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 rounded-xl bg-[#19191f] border border-[#2a2a33] p-5 sm:p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#272730]">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#9c9ca8]">
                <span>{selectedClient.isDani ? 'Cliente principal' : arch.label}</span>
                <span aria-hidden="true">·</span>
                <span>Declarado: {declObj.label}</span>
                <span aria-hidden="true">·</span>
                <span>Cuota: +{declObj.weeklyFee} pesos/sem</span>
              </div>
              <h1 className="font-display text-4xl font-bold text-[#f4f4f6] leading-none">
                {selectedClient.nombre}, {selectedClient.edad} años
              </h1>
            </div>

            <div className="font-mono-num text-sm text-[#a8a8b5] shrink-0">
              {selectedClient.finished
                ? 'Ciclo completado'
                : `Semana ${selectedClient.semana} de ${TOTAL_WEEKS}`}
            </div>
          </div>

          <p className="text-sm text-[#b4b4c0] leading-relaxed">
            {selectedClient.historia}
          </p>

          {/* Non-competitive final event ready card */}
          {!selectedClient.finished &&
            isNonCompObjective(selectedClient.objetivoActual) &&
            selectedClient.listoParaEvento && (
              <section
                aria-label="Evento final disponible"
                className="rounded-xl bg-[#2a1d17] border border-[#b06d2e] p-4 sm:p-5 space-y-3"
              >
                <div className="space-y-1">
                  <div className="text-xs font-medium text-[#ffd43b]">
                    Preparación: {selectedClient.readiness ?? calculateClientReadiness(selectedClient)}/100
                  </div>
                  <p className="text-sm sm:text-base font-semibold text-[#f4f4f6]">
                    Listo para {FINAL_EVENTS[selectedClient.objetivoActual].name}. ¿Lo hacemos ya
                    o seguimos preparando?
                  </p>
                  {(selectedClient.listoParaEventoSemanas ?? 0) >= 3 && (
                    <p className="text-xs font-medium text-[#ff8787]">
                      Está en su mejor momento. Si esperamos más, se estanca.
                    </p>
                  )}
                </div>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={() => onTriggerFinalEvent(selectedClient.id)}
                    className="flex-1 min-h-[44px] px-4 py-2.5 rounded-lg bg-[#c92a2a] hover:bg-[#e03131] text-white text-sm font-semibold cursor-pointer"
                  >
                    Hacer evento esta semana
                  </button>
                  <button
                    type="button"
                    onClick={() => onContinuePreparing(selectedClient.id)}
                    className="flex-1 min-h-[44px] px-4 py-2.5 rounded-lg bg-[#24242d] hover:bg-[#32323d] border border-[#3a3a48] text-sm font-medium text-[#f4f4f6] cursor-pointer"
                  >
                    Seguir preparando
                  </button>
                </div>
              </section>
            )}

          {/* Projection indicator from week 6 onward for competitive goals */}
          {!selectedClient.finished &&
            !isNonCompObjective(selectedClient.objetivoActual) &&
            selectedClient.semana >= 6 &&
            selectedClient.currentProjection && (
              <div className="rounded-lg bg-[#22222b] border border-[#343440] px-4 py-3 flex flex-wrap items-baseline justify-between gap-2">
                <div className="text-sm font-medium text-[#f4f4f6]">
                  Proyección:{' '}
                  <span
                    className={
                      selectedClient.currentProjection === 'Campeón' ||
                      selectedClient.currentProjection === 'Podio'
                        ? 'text-[#69db7c]'
                        : selectedClient.currentProjection === 'Top 8'
                        ? 'text-[#ffd43b]'
                        : 'text-[#ff6b6b]'
                    }
                  >
                    {selectedClient.currentProjection}
                  </span>
                </div>
                <span className="text-xs text-[#9c9ca8]">
                  Estimación aproximada según el ritmo actual
                </span>
              </div>
            )}

          {/* Readiness line for non-competitive goals before threshold */}
          {!selectedClient.finished &&
            isNonCompObjective(selectedClient.objetivoActual) &&
            !selectedClient.listoParaEvento && (
              <div className="rounded-lg bg-[#22222b] border border-[#343440] px-4 py-3 flex flex-wrap items-baseline justify-between gap-2 text-xs">
                <span className="text-[#f4f4f6] font-medium">
                  Objetivo final: {FINAL_EVENTS[selectedClient.objetivoActual].name}
                </span>
                <span className="font-mono-num text-[#b4b4c0]">
                  Preparación: {selectedClient.readiness ?? calculateClientReadiness(selectedClient)}
                  /100 (mín. sem. {FINAL_EVENTS[selectedClient.objetivoActual].minSemanas})
                </span>
              </div>
            )}

          {/* 12-week progress bar */}
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2 text-xs text-[#8f8f9c]">
              <span>Progreso</span>
              <span className="font-mono-num">
                {selectedClient.historialSemanal.length}/{TOTAL_WEEKS} sem. completadas
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#26262f] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#c92a2a] transition-[width] duration-200"
                style={{ width: `${selectedClient.finished ? 100 : progressPct}%` }}
              />
            </div>
          </div>

          {/* Visible stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
            <StatBar
              label="Músculo"
              value={selectedClient.musculo}
              delta={lastRecord?.deltas.musculo}
              tone="red"
            />
            <StatBar
              label="Grasa"
              value={selectedClient.grasa}
              delta={lastRecord?.deltas.grasa}
              tone="amber"
              invertGood
              hintText="cuanto menor, mejor"
            />
            <StatBar
              label="Fuerza"
              value={selectedClient.fuerza}
              delta={lastRecord?.deltas.fuerza}
              tone="neutral"
            />
            <StatBar
              label="Moral"
              value={selectedClient.moral}
              delta={lastRecord?.deltas.moral}
              tone={selectedClient.moral < 40 ? 'amber' : 'green'}
            />
          </div>

          <div className="pt-3 border-t border-[#272730] text-sm text-[#e4e4ec]">
            Objetivo actual: <strong>{obj.label}</strong>
            <span className="text-[#9c9ca8]"> · {obj.description}</span>
          </div>

          {/* Action buttons */}
          {selectedClient.finished ? (
            <div className="space-y-3 pt-1">
              <div className="rounded-lg bg-[#22222b] p-4 text-sm text-[#e8e8f0] space-y-1">
                <div className="font-semibold">
                  {selectedClient.eventoFinalResult
                    ? `${selectedClient.eventoFinalResult.eventName}: ${
                        EVENT_REWARDS[selectedClient.eventoFinalResult.outcome].label
                      } (${selectedClient.eventoFinalResult.score}/100)`
                    : `Resultado: ${selectedClient.finalResult?.tier} (puntuación ${selectedClient.finalResult?.score})`}
                  {selectedClient.finalResult?.reputationEarned
                    ? ` · +${selectedClient.finalResult.reputationEarned} reputación`
                    : ''}
                </div>
                <p className="text-xs text-[#b4b4c0]">
                  {selectedClient.finalResult?.emotionalText}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('historial')}
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-lg bg-[#24242d] hover:bg-[#2f2f3b] border border-[#343440] text-sm font-medium text-[#f4f4f6] cursor-pointer"
                >
                  Ver historial y aprendizaje
                </button>
                <button
                  type="button"
                  onClick={() => onReleaseClient(selectedClient.id)}
                  className="flex-1 min-h-[44px] px-4 py-2.5 rounded-lg bg-[#c92a2a] hover:bg-[#e03131] text-sm font-semibold text-white cursor-pointer"
                >
                  {selectedClient.eventoFinalResult ? 'Liberar plaza' : 'Reemplazar cliente'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('planificar')}
                className="w-full min-h-[48px] px-5 py-3 rounded-lg bg-[#c92a2a] hover:bg-[#e03131] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <ClipboardList className="w-4 h-4" aria-hidden="true" />
                <span>Planificar semana {selectedClient.semana}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('hablar')}
                  className="min-h-[44px] px-4 py-2.5 rounded-lg bg-[#24242d] hover:bg-[#2f2f3b] border border-[#343440] text-sm font-medium text-[#f4f4f6] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 text-[#a8a8b5]" aria-hidden="true" />
                  <span>Hablar con cliente</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('historial')}
                  className="min-h-[44px] px-4 py-2.5 rounded-lg bg-[#24242d] hover:bg-[#2f2f3b] border border-[#343440] text-sm font-medium text-[#f4f4f6] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-[#a8a8b5]" aria-hidden="true" />
                  <span>Ver historial ({selectedClient.historialSemanal.length})</span>
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Right column: Client weekly report */}
        <aside className="lg:col-span-5 rounded-xl bg-[#19191f] border border-[#2a2a33] p-5 sm:p-6 space-y-5">
          {lastRecord ? (
            <>
              <div className="space-y-1 pb-4 border-b border-[#272730]">
                <div className="text-xs text-[#9c9ca8]">
                  Último informe de {selectedClient.nombre}
                </div>
                <h2 className="font-display text-2xl font-bold text-[#f4f4f6]">
                  Semana {lastRecord.semana}
                </h2>
                <p className="text-xs text-[#9c9ca8]">
                  {TRAINING_OPTIONS[lastRecord.decisiones.training].label}
                  {lastRecord.forcedRest ? ' (forzado)' : ''} ·{' '}
                  {DIET_OPTIONS[lastRecord.decisiones.diet].label} ·{' '}
                  {REST_OPTIONS[lastRecord.decisiones.rest].label}
                </p>
              </div>

              <div className="space-y-3 text-sm leading-relaxed text-[#d4d4de]">
                {lastRecord.reporteLines.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>

              <button
                type="button"
                onClick={() => onNavigate('historial')}
                className="min-h-[40px] text-sm font-medium text-[#ff6b6b] hover:text-[#ff8787] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Ver historial completo</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </>
          ) : (
            <div className="space-y-3">
              <div className="text-xs text-[#9c9ca8]">Cuaderno del entrenador</div>
              <h2 className="font-display text-2xl font-bold text-[#f4f4f6]">
                Aprende a leer a {selectedClient.nombre}
              </h2>
              <p className="text-sm leading-relaxed text-[#b4b4c0]">
                Cada cliente tiene rasgos ocultos que no verás en las barras. Al cerrar la
                semana aparecerán pistas en el informe: si responde bien al volumen, si tiene
                una lesión crónica o si necesita más proteína.
              </p>
              <p className="text-sm leading-relaxed text-[#b4b4c0]">
                Recuerda vigilar la caja del gimnasio: cuanto más crece la plantilla, más
                suben los gastos compartidos.
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
