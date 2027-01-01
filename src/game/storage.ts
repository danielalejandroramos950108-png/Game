import { createInitialGymState, getLeagueForReputation } from './phase2';
import { createDefaultGlobalMeta, createInitialPhase3Fields } from './phase3';
import { GlobalCareerMeta, GymState, SaveSlotMeta } from './types';

const LEGACY_GYM_STORAGE_KEY = 'el_gimnasio_del_viejo_gym_v2';
const ACTIVE_SLOT_KEY = 'el_gimnasio_del_viejo_active_slot_v3';
const GLOBAL_META_KEY = 'el_gimnasio_del_viejo_global_v3';

export function getSlotKey(slot: 1 | 2 | 3): string {
  return `el_gimnasio_del_viejo_slot_${slot}_v3`;
}

export function loadGlobalMeta(): GlobalCareerMeta {
  if (typeof window === 'undefined') return createDefaultGlobalMeta();
  try {
    const raw = window.localStorage.getItem(GLOBAL_META_KEY);
    if (!raw) return createDefaultGlobalMeta();
    const parsed = JSON.parse(raw) as Partial<GlobalCareerMeta>;
    const defaults = createDefaultGlobalMeta();
    return {
      hallOfFame: Array.isArray(parsed.hallOfFame) ? parsed.hallOfFame : defaults.hallOfFame,
      legendModeUnlocked: Boolean(parsed.legendModeUnlocked),
      legendRecord: parsed.legendRecord ?? defaults.legendRecord,
    };
  } catch {
    return createDefaultGlobalMeta();
  }
}

export function saveGlobalMeta(meta: GlobalCareerMeta): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GLOBAL_META_KEY, JSON.stringify(meta));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function getActiveSlot(): 1 | 2 | 3 {
  if (typeof window === 'undefined') return 1;
  try {
    const raw = window.localStorage.getItem(ACTIVE_SLOT_KEY);
    if (raw === '2') return 2;
    if (raw === '3') return 3;
    return 1;
  } catch {
    return 1;
  }
}

export function setActiveSlot(slot: 1 | 2 | 3): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(ACTIVE_SLOT_KEY, String(slot));
  } catch {
    // Ignore storage errors
  }
}

function hydrateGymState(rawParsed: Partial<GymState>, slot: 1 | 2 | 3, globalMeta: GlobalCareerMeta): GymState {
  const base = createInitialGymState({ activeSlot: slot, globalMeta });
  const phase3Defaults = createInitialPhase3Fields(slot, globalMeta);
  return {
    ...base,
    ...phase3Defaults,
    ...rawParsed,
    activeSlot: slot,
    // Keep global Hall of Fame & Legend unlock synced upward
    hallOfFame:
      Array.isArray(rawParsed.hallOfFame) && rawParsed.hallOfFame.length >= globalMeta.hallOfFame.length
        ? rawParsed.hallOfFame
        : globalMeta.hallOfFame,
    legendModeUnlocked: Boolean(rawParsed.legendModeUnlocked || globalMeta.legendModeUnlocked),
    legendRecord: {
      bestClients:
        (rawParsed.legendRecord?.bestClients?.length ?? 0) >= globalMeta.legendRecord.bestClients.length
          ? rawParsed.legendRecord?.bestClients ?? []
          : globalMeta.legendRecord.bestClients,
      totalChampionships: Math.max(
        rawParsed.legendRecord?.totalChampionships ?? 0,
        globalMeta.legendRecord.totalChampionships
      ),
      totalReputationEarned: Math.max(
        rawParsed.legendRecord?.totalReputationEarned ?? 0,
        globalMeta.legendRecord.totalReputationEarned
      ),
      runsCompleted: Math.max(
        rawParsed.legendRecord?.runsCompleted ?? 0,
        globalMeta.legendRecord.runsCompleted
      ),
    },
  };
}

export function loadSlotState(slot: 1 | 2 | 3): GymState | null {
  if (typeof window === 'undefined') return null;
  const globalMeta = loadGlobalMeta();
  try {
    let raw = window.localStorage.getItem(getSlotKey(slot));
    // Seamless migration from Phase 2 single save into Slot 1
    if (!raw && slot === 1) {
      const legacy = window.localStorage.getItem(LEGACY_GYM_STORAGE_KEY);
      if (legacy) raw = legacy;
    }
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<GymState>;
    if (
      typeof parsed.dinero !== 'number' ||
      !Array.isArray(parsed.clientesActivos) ||
      parsed.clientesActivos.length === 0
    ) {
      return null;
    }
    return hydrateGymState(parsed, slot, globalMeta);
  } catch {
    return null;
  }
}

export function loadGymState(): GymState {
  const slot = getActiveSlot();
  const existing = loadSlotState(slot);
  if (existing) return existing;
  return createInitialGymState({ activeSlot: slot, globalMeta: loadGlobalMeta() });
}

export function saveGymState(state: GymState): void {
  if (typeof window === 'undefined') return;
  const slot = state.activeSlot ?? 1;
  try {
    const payload = {
      ...state,
      activeSlot: slot,
      _savedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(getSlotKey(slot), JSON.stringify(payload));
    setActiveSlot(slot);

    // Sync global persistent meta across all slots
    const prevMeta = loadGlobalMeta();
    const mergedMeta: GlobalCareerMeta = {
      hallOfFame:
        state.hallOfFame.length >= prevMeta.hallOfFame.length
          ? state.hallOfFame
          : prevMeta.hallOfFame,
      legendModeUnlocked: prevMeta.legendModeUnlocked || state.legendModeUnlocked,
      legendRecord: {
        bestClients: [...state.legendRecord.bestClients, ...prevMeta.legendRecord.bestClients]
          .filter(
            (item, idx, arr) =>
              arr.findIndex((x) => x.name === item.name && x.score === item.score) === idx
          )
          .sort((a, b) => b.score - a.score)
          .slice(0, 5),
        totalChampionships: Math.max(
          state.legendRecord.totalChampionships,
          prevMeta.legendRecord.totalChampionships
        ),
        totalReputationEarned: Math.max(
          state.legendRecord.totalReputationEarned,
          prevMeta.legendRecord.totalReputationEarned
        ),
        runsCompleted: Math.max(
          state.legendRecord.runsCompleted,
          prevMeta.legendRecord.runsCompleted
        ),
      },
    };
    saveGlobalMeta(mergedMeta);
  } catch {
    // Ignore storage quota or private mode errors gracefully
  }
}

export function deleteSlotState(slot: 1 | 2 | 3): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(getSlotKey(slot));
  } catch {
    // Ignore storage errors
  }
}

export function listSaveSlots(): SaveSlotMeta[] {
  const slots: (1 | 2 | 3)[] = [1, 2, 3];
  return slots.map((slot) => {
    if (typeof window === 'undefined') {
      return {
        slot,
        exists: false,
        label: `Ranura ${slot} · Vacía`,
        act: 1,
        leagueLabel: 'Local',
        reputation: 0,
        dinero: 300,
        semanaGimnasio: 1,
        activeClients: 0,
        isLegendMode: false,
        updatedAt: '',
      };
    }
    try {
      let raw = window.localStorage.getItem(getSlotKey(slot));
      if (!raw && slot === 1) raw = window.localStorage.getItem(LEGACY_GYM_STORAGE_KEY);
      if (!raw) {
        return {
          slot,
          exists: false,
          label: `Ranura ${slot} · Vacía`,
          act: 1,
          leagueLabel: 'Local',
          reputation: 0,
          dinero: 300,
          semanaGimnasio: 1,
          activeClients: 0,
          isLegendMode: false,
          updatedAt: '',
        };
      }
      const parsed = JSON.parse(raw) as Partial<GymState> & { _savedAt?: string };
      const rep = typeof parsed.reputacionEntrenador === 'number' ? parsed.reputacionEntrenador : 0;
      const league = getLeagueForReputation(rep);
      const act = parsed.currentAct ?? 1;
      return {
        slot,
        exists: true,
        label: parsed.isLegendMode
          ? `Ranura ${slot} · Modo Leyenda`
          : `Ranura ${slot} · Acto ${act}`,
        act,
        leagueLabel: league.label,
        reputation: rep,
        dinero: typeof parsed.dinero === 'number' ? parsed.dinero : 300,
        semanaGimnasio: typeof parsed.semanaGimnasio === 'number' ? parsed.semanaGimnasio : 1,
        activeClients: Array.isArray(parsed.clientesActivos)
          ? parsed.clientesActivos.filter((c) => !c.finished).length
          : 0,
        isLegendMode: Boolean(parsed.isLegendMode),
        updatedAt: parsed._savedAt
          ? new Date(parsed._savedAt).toLocaleString('es-ES', {
              day: '2-digit',
              month: '2-digit',
              hour: '2-digit',
              minute: '2-digit',
            })
          : 'Guardado',
      };
    } catch {
      return {
        slot,
        exists: false,
        label: `Ranura ${slot} · Vacía`,
        act: 1,
        leagueLabel: 'Local',
        reputation: 0,
        dinero: 300,
        semanaGimnasio: 1,
        activeClients: 0,
        isLegendMode: false,
        updatedAt: '',
      };
    }
  });
}
