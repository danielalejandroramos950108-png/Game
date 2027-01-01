import { Crown, Trash2, X } from 'lucide-react';
import { listSaveSlots } from '../game/storage';
import { SaveSlotMeta } from '../game/types';

interface SaveSlotsModalProps {
  activeSlot: 1 | 2 | 3;
  legendModeUnlocked: boolean;
  onLoadSlot: (slot: 1 | 2 | 3) => void;
  onNewGame: (slot: 1 | 2 | 3, legendMode?: boolean) => void;
  onDeleteSlot: (slot: 1 | 2 | 3) => void;
  onClose: () => void;
}

export function SaveSlotsModal({
  activeSlot,
  legendModeUnlocked,
  onLoadSlot,
  onNewGame,
  onDeleteSlot,
  onClose,
}: SaveSlotsModalProps) {
  const slots: SaveSlotMeta[] = listSaveSlots();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-slots-title"
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="w-full max-w-xl rounded-xl bg-[#19191f] border border-[#3a3a48] p-6 space-y-5 my-auto">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2
              id="save-slots-title"
              className="font-display text-3xl font-bold text-[#f4f4f6] leading-none"
            >
              Ranuras de guardado
            </h2>
            <p className="text-xs text-[#9c9ca8]">
              Guardado automático en cada acción. El Salón de la Fama y Modo Leyenda se
              conservan entre partidas.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar guardados"
            className="min-w-[40px] min-h-[40px] rounded-lg bg-[#24242d] hover:bg-[#32323d] flex items-center justify-center text-[#b4b4c0] cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-3">
          {slots.map((s) => {
            const isCurrent = s.slot === activeSlot;
            return (
              <div
                key={s.slot}
                className={`rounded-xl p-4 border space-y-3 ${
                  isCurrent
                    ? 'bg-[#2a1717] border-[#e03131]'
                    : 'bg-[#22222b] border-[#30303b]'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold text-[#f4f4f6]">
                      {s.label}
                      {isCurrent && (
                        <span className="text-xs font-normal text-[#ff8787] ml-2">
                          (Activa)
                        </span>
                      )}
                    </div>
                    {s.exists ? (
                      <div className="text-xs text-[#b4b4c0] mt-0.5 font-mono-num">
                        Liga {s.leagueLabel} · {s.reputation} rep · {s.dinero} pesos · Sem.{' '}
                        {s.semanaGimnasio} · {s.activeClients} cli.
                      </div>
                    ) : (
                      <div className="text-xs text-[#8f8f9c] mt-0.5">
                        Disponible para empezar una nueva carrera.
                      </div>
                    )}
                  </div>
                  {s.exists && s.updatedAt && (
                    <span className="text-[11px] font-mono-num text-[#8f8f9c] shrink-0">
                      {s.updatedAt}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {s.exists && (
                    <button
                      type="button"
                      onClick={() => onLoadSlot(s.slot)}
                      className="min-h-[40px] px-4 py-2 rounded-lg bg-[#c92a2a] hover:bg-[#e03131] text-white text-xs font-semibold cursor-pointer"
                    >
                      {isCurrent ? 'Continuar' : 'Cargar partida'}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onNewGame(s.slot, false)}
                    className="min-h-[40px] px-4 py-2 rounded-lg bg-[#2a2a35] hover:bg-[#363644] text-[#f4f4f6] text-xs font-medium cursor-pointer"
                  >
                    {s.exists ? 'Reiniciar carrera' : 'Nueva carrera'}
                  </button>
                  {legendModeUnlocked && (
                    <button
                      type="button"
                      onClick={() => onNewGame(s.slot, true)}
                      className="min-h-[40px] px-4 py-2 rounded-lg bg-[#382b18] hover:bg-[#4a3920] border border-[#8c6a2f] text-[#ffe066] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Crown className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Modo Leyenda</span>
                    </button>
                  )}
                  {s.exists && !isCurrent && (
                    <button
                      type="button"
                      onClick={() => onDeleteSlot(s.slot)}
                      aria-label={`Borrar ranura ${s.slot}`}
                      className="min-h-[40px] px-3 py-2 rounded-lg bg-[#241b1b] hover:bg-[#3b2222] text-[#ff8787] text-xs inline-flex items-center gap-1 cursor-pointer ml-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Borrar</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
