import { EthicalDilemma } from '../game/types';

interface EthicalDilemmaModalProps {
  dilemma: EthicalDilemma;
  onChoose: (optionId: string) => void;
}

export function EthicalDilemmaModal({ dilemma, onChoose }: EthicalDilemmaModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dilemma-title"
      className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-xl rounded-xl bg-[#19191f] border border-[#3c3c48] p-6 sm:p-7 space-y-5">
        <div className="space-y-1.5">
          <div className="text-xs font-medium text-[#ffd43b]">Dilema ético</div>
          <h2
            id="dilemma-title"
            className="font-display text-3xl font-bold text-[#f4f4f6] leading-tight"
          >
            {dilemma.title}
          </h2>
          <p className="text-sm text-[#d4d4de] leading-relaxed">{dilemma.prompt}</p>
        </div>

        <div className="space-y-2.5">
          {dilemma.options.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChoose(opt.id)}
              className="w-full text-left rounded-xl p-4 bg-[#22222b] hover:bg-[#2c2c38] border border-[#343440] hover:border-[#e03131] transition-colors cursor-pointer min-h-[56px]"
            >
              <div className="text-sm font-semibold text-[#f4f4f6]">{opt.label}</div>
              <p className="text-xs text-[#b4b4c0] mt-1 leading-relaxed">{opt.summary}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
