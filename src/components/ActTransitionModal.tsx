import { ArrowRight } from 'lucide-react';
import { ACTS } from '../game/data';
import { ActId } from '../game/types';

interface ActTransitionModalProps {
  actId: ActId;
  onContinue: () => void;
}

export function ActTransitionModal({ actId, onContinue }: ActTransitionModalProps) {
  const act = ACTS[actId];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="act-transition-title"
      className="fixed inset-0 z-50 bg-[#0d0d10]/96 flex items-start sm:items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div className="w-full max-w-2xl rounded-xl bg-[#19191f] border border-[#3a3a48] p-5 sm:p-8 space-y-5 sm:space-y-6 my-2 sm:my-auto">
        <div className="space-y-1">
          <div className="text-xs font-medium tracking-wide text-[#ff8787]">
            Nuevo capítulo desbloqueado
          </div>
          <h2
            id="act-transition-title"
            className="font-display text-4xl sm:text-5xl font-bold text-[#f4f4f6] leading-tight"
          >
            {act.title}
          </h2>
        </div>

        {/* Illustration placeholder rectangle requested by spec */}
        <div
          className={`w-full h-36 sm:h-44 rounded-lg border flex items-center justify-center p-6 text-center ${act.placeholderBg}`}
        >
          <p className="text-sm font-medium text-[#d4d4de] max-w-md leading-relaxed">
            {act.placeholderLabel}
          </p>
        </div>

        <p className="text-base leading-relaxed text-[#e4e4ec]">{act.story}</p>

        <div className="rounded-lg bg-[#22222b] border border-[#2f2f3b] p-4 sm:p-5 space-y-2.5 text-sm">
          <div className="text-xs font-semibold text-[#a8a8b5]">Novedades de este acto</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[#d4d4de]">
            <div>
              <div className="text-xs text-[#8f8f9c]">Liga</div>
              <div className="font-medium text-[#f4f4f6]">{act.newLeague}</div>
            </div>
            <div>
              <div className="text-xs text-[#8f8f9c]">Arquetipos</div>
              <div className="font-medium text-[#f4f4f6]">{act.newArchetypes}</div>
            </div>
            <div>
              <div className="text-xs text-[#8f8f9c]">Rival</div>
              <div className="font-medium text-[#f4f4f6]">{act.newRival}</div>
            </div>
            <div>
              <div className="text-xs text-[#8f8f9c]">Mecánica</div>
              <div className="font-medium text-[#f4f4f6]">{act.newMechanic}</div>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onContinue}
          className="w-full min-h-[48px] px-5 py-3 rounded-lg bg-[#c92a2a] hover:bg-[#e03131] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <span>Continuar</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
