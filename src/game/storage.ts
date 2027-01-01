import { createInitialGymState } from './phase2';
import { GymState } from './types';

const GYM_STORAGE_KEY = 'el_gimnasio_del_viejo_gym_v2';

export function loadGymState(): GymState {
  if (typeof window === 'undefined') {
    return createInitialGymState();
  }
  try {
    const raw = window.localStorage.getItem(GYM_STORAGE_KEY);
    if (!raw) return createInitialGymState();
    const parsed = JSON.parse(raw) as Partial<GymState>;
    if (
      typeof parsed.dinero !== 'number' ||
      !Array.isArray(parsed.clientesActivos) ||
      parsed.clientesActivos.length === 0
    ) {
      return createInitialGymState();
    }
    return {
      ...createInitialGymState(),
      ...parsed,
    };
  } catch {
    return createInitialGymState();
  }
}

export function saveGymState(state: GymState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GYM_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private mode errors gracefully
  }
}
