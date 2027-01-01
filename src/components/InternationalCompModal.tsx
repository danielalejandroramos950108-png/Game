import { INTERNATIONAL_COMP_LIST } from '../game/data';
import { hasUpgrade } from '../game/phase3';
import { GymState, InternationalCompType } from '../game/types';

interface InternationalCompModalProps {
  gym: GymState;
  onSelect: (type: InternationalCompType) => void;
  onSkip: () => void;
}

export function InternationalCompModal({
  gym,
  onSelect,
  onSkip,
}: InternationalCompModalProps) {
  const hasMarketing = hasUpgrade(gym, 'marketing_gimnasio');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="int-comp-title"
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-2xl rounded-xl bg-[#19191f] border border-[#3c3c48] p-6 sm:p-7 space-y-5">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-[#ff8787]">
            Circuito internacional
          </div>
          <h2
            id="int-comp-title"
            className="font-display text-3xl font-bold text-[#f4f4f6] leading-tight"
          >
            Elige el tipo de competición
          </h2>
          <p className="text-sm text-[#b4b4c0] leading-relaxed">
            Se acerca la semana final del ciclo. Puedes inscribir a tu cliente en un formato
            internacional con riesgos y recompensas distintas. Caja actual:{' '}
            <span className="font-mono-num text-[#f4f4f6]">{gym.dinero} pesos</span>.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {INTERNATIONAL_COMP_LIST.map((comp) => {
            const cantAfford = comp.entryCost > 0 && gym.dinero < comp.entryCost;
            return (
              <button
                key={comp.id}
                type="button"
                disabled={cantAfford}
                onClick={() => onSelect(comp.id)}
                className={`text-left rounded-xl p-4 border flex flex-col justify-between gap-3 transition-colors min-h-[160px] ${
                  cantAfford
                    ? 'bg-[#15151a] border-[#25252e] text-[#6d6d7c] cursor-not-allowed'
                    : 'bg-[#22222b] hover:bg-[#2c2c38] border-[#343440] hover:border-[#e03131] text-[#f4f4f6] cursor-pointer'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold leading-snug">{comp.name}</span>
                  </div>
                  <div className="font-mono-num text-xs text-[#ffd43b]">
                    {comp.entryCost > 0 ? `Coste: ${comp.entryCost} pesos` : 'Sin coste extra'}
                  </div>
                  <p className="text-xs text-[#b4b4c0] leading-relaxed">{comp.summary}</p>
                </div>
                <div className="space-y-1 text-[11px] pt-2 border-t border-[#2f2f3b]">
                  <div className="text-[#69db7c]">{comp.rewardNote}</div>
                  <div className="text-[#ff8787]">{comp.riskNote}</div>
                  {comp.id === 'mediatica' && hasMarketing && (
                    <div className="text-[#ffd43b]">Marketing activo: +10 moral listo</div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onSkip}
          className="w-full min-h-[44px] rounded-lg bg-[#24242d] hover:bg-[#2f2f3b] border border-[#343440] text-sm font-medium text-[#d4d4de] cursor-pointer"
        >
          Competir en formato estándar
        </button>
      </div>
    </div>
  );
}
