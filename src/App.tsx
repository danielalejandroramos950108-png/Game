import { useEffect, useState } from 'react';
import { FlaskConical, Hammer, Home, Trophy, UserPlus } from 'lucide-react';
import { ActTransitionModal } from './components/ActTransitionModal';
import { AvailableClientsScreen } from './components/AvailableClientsScreen';
import { EthicalDilemmaModal } from './components/EthicalDilemmaModal';
import { EventModal } from './components/EventModal';
import { FinalEventSceneModal } from './components/FinalEventSceneModal';
import { GymMainScreen } from './components/GymMainScreen';
import { GymUpgradesScreen } from './components/GymUpgradesScreen';
import { HistoryScreen } from './components/HistoryScreen';
import { InternationalCompModal } from './components/InternationalCompModal';
import { LaboratoryScreen } from './components/LaboratoryScreen';
import { LegendRecordScreen } from './components/LegendRecordScreen';
import { PlanWeekScreen } from './components/PlanWeekScreen';
import { RankingScreen } from './components/RankingScreen';
import { SaveSlotsModal } from './components/SaveSlotsModal';
import { SeasonSummaryModal } from './components/SeasonSummaryModal';
import { TalkToDaniScreen } from './components/TalkToDaniScreen';
import { SpecializationScreen } from './components/SpecializationScreen';
import {
  acceptCandidate,
  advanceClientWeek,
  createInitialGymState,
  generateCandidateClients,
  getLeagueForReputation,
  negotiateClientObjective,
  rejectCandidate,
  removeFinishedClient,
  resolveClientEvent,
} from './game/phase2';
import {
  continuePreparingClient,
  dismissFinalEventScene,
  runFinalEvent,
} from './game/finalEvents';
import {
  chooseSpecialization,
  dismissActTransition,
  dismissInternationalComp,
  dismissSeasonSummary,
  purchaseUpgrade,
  resolveEthicalDilemma,
  respecSpecialization,
  selectInternationalCompetition,
  unlockSpecNode,
} from './game/phase3';
import {
  deleteSlotState,
  loadGlobalMeta,
  loadGymState,
  loadSlotState,
  saveGymState,
  setActiveSlot,
} from './game/storage';
import {
  ActiveTab,
  GymState,
  GymUpgradeId,
  InternationalCompType,
  ObjectiveId,
  SpecializationBranch,
  WeeklyDecisions,
} from './game/types';

export default function App() {
  const [gym, setGym] = useState<GymState>(() => {
    const loaded = loadGymState();
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1' && !loaded.introSeen) {
        return { ...loaded, introSeen: true };
      }
    }
    return loaded;
  });

  const [activeTab, setActiveTab] = useState<ActiveTab>('gimnasio');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [savesOpen, setSavesOpen] = useState(false);
  const [slotsRevision, setSlotsRevision] = useState(0);

  useEffect(() => {
    saveGymState(gym);
    if (typeof document !== 'undefined') {
      document.body.dataset.state = 'playing';
    }
  }, [gym]);

  useEffect(() => {
    if (!toastMsg) return;
    const timer = window.setTimeout(() => setToastMsg(null), 3500);
    return () => window.clearTimeout(timer);
  }, [toastMsg]);

  const selectedClient =
    gym.clientesActivos.find((c) => c.id === gym.selectedClientId) ??
    gym.clientesActivos[0];

  const handleNavigate = (tab: ActiveTab) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleConfirmWeek = (decisions: WeeklyDecisions) => {
    setGym((prev) => {
      const client =
        prev.clientesActivos.find((c) => c.id === prev.selectedClientId) ??
        prev.clientesActivos[0];
      const next = advanceClientWeek(prev, client.id, decisions);
      const updated = next.clientesActivos.find((c) => c.id === client.id);
      if (updated?.finished) {
        setToastMsg(
          `${client.nombre} terminó las 12 semanas: ${updated.finalResult?.tier} (+${updated.finalResult?.reputationEarned} rep.).`
        );
      } else if (updated?.pendingEvent) {
        setToastMsg(`Semana ${client.semana} completada. Hay una decisión pendiente.`);
      } else {
        setToastMsg(`Semana ${client.semana} completada para ${client.nombre}.`);
      }
      return next;
    });
    handleNavigate('gimnasio');
  };

  const handleResolveEvent = (optionId: string) => {
    setGym((prev) => resolveClientEvent(prev, selectedClient.id, optionId));
    setToastMsg('Decisión guardada. Se explicará en el siguiente informe.');
  };

  const handleProposeObjective = (nextObj: ObjectiveId) => {
    setGym((prev) => ({
      ...prev,
      clientesActivos: prev.clientesActivos.map((c) =>
        c.id === selectedClient.id
          ? negotiateClientObjective(c, nextObj, prev).client
          : c
      ),
    }));
  };

  const handleAcceptCandidate = (candidateId: string) => {
    setGym((prev) => {
      const next = acceptCandidate(prev, candidateId);
      const added = next.clientesActivos[next.clientesActivos.length - 1];
      if (next.clientesActivos.length > prev.clientesActivos.length && added) {
        setToastMsg(`${added.nombre} se ha unido al gimnasio.`);
      }
      return next;
    });
    handleNavigate('gimnasio');
  };

  const handleRejectCandidate = (candidateId: string) => {
    setGym((prev) => rejectCandidate(prev, candidateId));
  };

  const handleRefreshCandidates = () => {
    setGym((prev) => {
      const league = getLeagueForReputation(prev.reputacionEntrenador);
      const fresh = generateCandidateClients(league.id, 2);
      return {
        ...prev,
        clientesDisponibles: [...fresh, ...prev.clientesDisponibles].slice(0, 6),
      };
    });
  };

  const handleReleaseClient = (clientId: string) => {
    setGym((prev) => removeFinishedClient(prev, clientId));
    setToastMsg('Plaza liberada. Puedes aceptar un nuevo cliente.');
  };

  const handlePurchaseUpgrade = (id: GymUpgradeId) => {
    setGym((prev) => purchaseUpgrade(prev, id));
    setToastMsg('Mejora instalada en el gimnasio.');
  };

  const handleChooseBranch = (branch: SpecializationBranch) => {
    setGym((prev) => chooseSpecialization(prev, branch));
    setToastMsg('Especialización actualizada.');
  };

  const handleUnlockNode = (nodeId: string) => {
    setGym((prev) => unlockSpecNode(prev, nodeId));
    setToastMsg('Nodo de especialización desbloqueado.');
  };

  const handleRespec = () => {
    setGym((prev) => respecSpecialization(prev));
    setToastMsg('Rama reiniciada (cambio gratuito de este acto usado).');
  };

  const handleResolveDilemma = (optionId: string) => {
    setGym((prev) => resolveEthicalDilemma(prev, optionId));
    setToastMsg('Decisión registrada. Se notará en el próximo informe.');
  };

  const handleSelectIntComp = (compType: InternationalCompType) => {
    setGym((prev) => selectInternationalCompetition(prev, compType));
    setToastMsg('Inscripción internacional confirmada.');
  };

  const handleSkipIntComp = () => {
    setGym((prev) => dismissInternationalComp(prev));
  };

  const handleLoadSlot = (slot: 1 | 2 | 3) => {
    const loaded = loadSlotState(slot);
    if (loaded) {
      setActiveSlot(slot);
      setGym(loaded);
      setSavesOpen(false);
      handleNavigate('gimnasio');
      setToastMsg(`Ranura ${slot} cargada.`);
    }
  };

  const handleNewGame = (slot: 1 | 2 | 3, legendMode = false) => {
    const fresh = createInitialGymState({
      activeSlot: slot,
      globalMeta: loadGlobalMeta(),
      isLegendMode: legendMode,
      introSeen: legendMode,
    });
    setActiveSlot(slot);
    saveGymState(fresh);
    setGym(fresh);
    setSavesOpen(false);
    handleNavigate('gimnasio');
    setToastMsg(
      legendMode
        ? `Modo Leyenda iniciado en la Ranura ${slot}.`
        : `Nueva carrera iniciada en la Ranura ${slot}.`
    );
  };

  const handleDeleteSlot = (slot: 1 | 2 | 3) => {
    deleteSlotState(slot);
    setSlotsRevision((v) => v + 1);
    setToastMsg(`Ranura ${slot} borrada.`);
  };

  const handleStartLegend = () => {
    handleNewGame(gym.activeSlot, true);
  };

  const handleTriggerFinalEvent = (clientId: string) => {
    setGym((prev) => runFinalEvent(prev, clientId, false));
  };

  const handleContinuePreparing = (clientId: string) => {
    setGym((prev) => {
      const next = continuePreparingClient(prev, clientId);
      const updated = next.clientesActivos.find((c) => c.id === clientId);
      if (updated?.pendingFinalEventScene?.forced) {
        setToastMsg('Se acabó el tiempo. Se ejecutó el evento final.');
      } else {
        setToastMsg('Seguimos preparando una semana más (+5 preparación).');
      }
      return next;
    });
  };

  const handleDismissFinalEventScene = () => {
    setGym((prev) => dismissFinalEventScene(prev, selectedClient.id));
    handleNavigate('historial');
  };

  const handleDismissIntro = () => {
    setGym((prev) => ({ ...prev, introSeen: true }));
  };

  const topNavItems: { id: ActiveTab; label: string; shortLabel: string; icon: typeof Home }[] = [
    { id: 'gimnasio', label: 'Gimnasio', shortLabel: 'Gimnasio', icon: Home },
    { id: 'disponibles', label: 'Disponibles', shortLabel: 'Clientes', icon: UserPlus },
    { id: 'mejorar', label: 'Mejorar', shortLabel: 'Mejorar', icon: Hammer },
    { id: 'ranking', label: 'Ranking', shortLabel: 'Ranking', icon: Trophy },
    { id: 'laboratorio', label: 'Laboratorio', shortLabel: 'Lab', icon: FlaskConical },
  ];

  const isClientSubView =
    activeTab === 'planificar' ||
    activeTab === 'hablar' ||
    activeTab === 'historial' ||
    activeTab === 'especializacion' ||
    activeTab === 'leyenda';

  const modalOpen = Boolean(
    selectedClient.pendingEvent ||
      selectedClient.pendingFinalEventScene ||
      gym.pendingActTransition ||
      gym.pendingEthicalDilemma ||
      gym.pendingInternationalComp ||
      gym.pendingSeasonSummary ||
      savesOpen
  );

  return (
    <div className="min-h-screen bg-[#111113] text-[#f4f4f6] flex flex-col">
      {/* Top Bar: clean 3-zone header */}
      <header className="sticky top-0 z-30 h-[52px] md:h-16 bg-[#111113] border-b border-[#25252e]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 md:gap-8">
          <button
            type="button"
            onClick={() => handleNavigate('gimnasio')}
            className="font-display text-xl md:text-2xl font-bold tracking-wide text-[#f4f4f6] whitespace-nowrap shrink-0 cursor-pointer"
          >
            El Gimnasio del Viejo
          </button>

          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {topNavItems.map((item) => {
              const isActive =
                activeTab === item.id || (item.id === 'gimnasio' && isClientSubView);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-[#e03131] text-[#f4f4f6]'
                      : 'border-transparent text-[#9c9ca8] hover:text-[#f4f4f6]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() =>
                handleNavigate(selectedClient.finished ? 'gimnasio' : 'planificar')
              }
              className="min-h-[36px] md:min-h-[40px] px-3.5 md:px-4 py-1.5 rounded-lg bg-[#c92a2a] hover:bg-[#e03131] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {selectedClient.finished
                ? 'Ver resultado'
                : `${selectedClient.nombre} · S${selectedClient.semana}`}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24 md:pt-8 md:pb-12">
        {toastMsg && !modalOpen && (
          <div
            role="status"
            aria-live="polite"
            className="mb-5 rounded-lg bg-[#22222b] border border-[#3a3a48] px-4 py-3 text-sm text-[#e8e8f0]"
          >
            {toastMsg}
          </div>
        )}

        {activeTab === 'gimnasio' && (
          <GymMainScreen
            gym={gym}
            selectedClient={selectedClient}
            onSelectClient={(id) =>
              setGym((prev) => ({ ...prev, selectedClientId: id }))
            }
            onNavigate={handleNavigate}
            onOpenSaves={() => setSavesOpen(true)}
            onDismissIntro={handleDismissIntro}
            onReleaseClient={handleReleaseClient}
            onTriggerFinalEvent={handleTriggerFinalEvent}
            onContinuePreparing={handleContinuePreparing}
          />
        )}

        {activeTab === 'disponibles' && (
          <AvailableClientsScreen
            gym={gym}
            onAccept={handleAcceptCandidate}
            onReject={handleRejectCandidate}
            onRefreshCandidates={handleRefreshCandidates}
            onBack={() => handleNavigate('gimnasio')}
          />
        )}

        {activeTab === 'mejorar' && (
          <GymUpgradesScreen
            gym={gym}
            onPurchase={handlePurchaseUpgrade}
            onBack={() => handleNavigate('gimnasio')}
          />
        )}

        {activeTab === 'especializacion' && (
          <SpecializationScreen
            gym={gym}
            onChooseBranch={handleChooseBranch}
            onUnlockNode={handleUnlockNode}
            onRespec={handleRespec}
            onBack={() => handleNavigate('gimnasio')}
          />
        )}

        {activeTab === 'leyenda' && (
          <LegendRecordScreen
            gym={gym}
            onStartLegend={handleStartLegend}
            onBack={() => handleNavigate('gimnasio')}
          />
        )}

        {activeTab === 'ranking' && (
          <RankingScreen gym={gym} onBack={() => handleNavigate('gimnasio')} />
        )}

        {activeTab === 'planificar' && !selectedClient.finished && (
          <PlanWeekScreen
            gym={gym}
            client={selectedClient}
            onConfirmWeek={handleConfirmWeek}
            onBack={() => handleNavigate('gimnasio')}
          />
        )}

        {activeTab === 'hablar' && !selectedClient.finished && (
          <TalkToDaniScreen
            client={selectedClient}
            onProposeObjective={handleProposeObjective}
            onBack={() => handleNavigate('gimnasio')}
          />
        )}

        {activeTab === 'historial' && (
          <HistoryScreen
            client={selectedClient}
            onBack={() => handleNavigate('gimnasio')}
            onPlanWeek={() => handleNavigate('planificar')}
          />
        )}

        {activeTab === 'laboratorio' && (
          <LaboratoryScreen onBack={() => handleNavigate('gimnasio')} />
        )}
      </main>

      {/* Mobile bottom tab bar (60px height + 52px top bar = 112px / 844px = 13.2% < 15% cap) */}
      <nav
        aria-label="Navegación móvil"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-[60px] bg-[#141418] border-t border-[#25252e] grid grid-cols-5"
      >
        {topNavItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            activeTab === item.id || (item.id === 'gimnasio' && isClientSubView);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleNavigate(item.id)}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors cursor-pointer ${
                isActive ? 'text-[#ff6b6b]' : 'text-[#8f8f9c]'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className="w-5 h-5" aria-hidden="true" />
              <span className="text-[10px] font-medium leading-none">
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Phase 3 Modals (priority order) */}
      {selectedClient.pendingFinalEventScene && (
        <FinalEventSceneModal
          eventResult={selectedClient.pendingFinalEventScene}
          onContinue={handleDismissFinalEventScene}
        />
      )}

      {!selectedClient.pendingFinalEventScene && gym.pendingActTransition && (
        <ActTransitionModal
          actId={gym.pendingActTransition}
          onContinue={() => setGym((prev) => dismissActTransition(prev))}
        />
      )}

      {!selectedClient.pendingFinalEventScene &&
        !gym.pendingActTransition &&
        selectedClient.pendingEvent && (
          <EventModal
            event={selectedClient.pendingEvent}
            onChoose={handleResolveEvent}
          />
        )}

      {!selectedClient.pendingFinalEventScene &&
        !gym.pendingActTransition &&
        !selectedClient.pendingEvent &&
        gym.pendingEthicalDilemma && (
          <EthicalDilemmaModal
            dilemma={gym.pendingEthicalDilemma}
            onChoose={handleResolveDilemma}
          />
        )}

      {!selectedClient.pendingFinalEventScene &&
        !gym.pendingActTransition &&
        !selectedClient.pendingEvent &&
        !gym.pendingEthicalDilemma &&
        gym.pendingInternationalComp && (
          <InternationalCompModal
            gym={gym}
            onSelect={handleSelectIntComp}
            onSkip={handleSkipIntComp}
          />
        )}

      {!selectedClient.pendingFinalEventScene &&
        !gym.pendingActTransition &&
        !selectedClient.pendingEvent &&
        !gym.pendingEthicalDilemma &&
        !gym.pendingInternationalComp &&
        gym.pendingSeasonSummary && (
          <SeasonSummaryModal
            summary={gym.pendingSeasonSummary}
            onContinue={() => setGym((prev) => dismissSeasonSummary(prev))}
          />
        )}

      {savesOpen && (
        <SaveSlotsModal
          key={slotsRevision}
          activeSlot={gym.activeSlot}
          legendModeUnlocked={gym.legendModeUnlocked}
          onLoadSlot={handleLoadSlot}
          onNewGame={handleNewGame}
          onDeleteSlot={handleDeleteSlot}
          onClose={() => setSavesOpen(false)}
        />
      )}
    </div>
  );
}
