import { NarrativeEvent } from '../game/types';

interface EventModalProps {
  event: NarrativeEvent;
  onChoose: (optionId: string) => void;
}

export function EventModal({ event, onChoose }: EventModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
      role="dialog"
      aria-modal="true"
      aria-labelledby="event-modal-title"
    >
      <div className="w-full max-w-lg rounded-xl bg-[#19191f] border border-[#3a3a46] p-6 space-y-5 shadow-2xl">
        <div className="space-y-1.5 pb-4 border-b border-[#2a2a33]">
          <div className="text-xs text-[#ff8787] font-medium">
            Decisión especial · Semana {event.week}
          </div>
          <h2
            id="event-modal-title"
            className="font-display text-3xl font-bold text-[#f4f4f6] leading-tight"
          >
            {event.title}
          </h2>
        </div>

        <p className="text-sm sm:text-[15px] leading-relaxed text-[#d4d4de]">
          {event.prompt}
        </p>

        <blockquote className="rounded-lg bg-[#22222a] px-4 py-3 text-sm italic text-[#c4c4d0]">
          {event.daniQuote}
        </blockquote>

        <div className="space-y-3 pt-1">
          {event.options.map((opt, idx) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChoose(opt.id)}
              className={`w-full text-left rounded-lg p-4 border transition-colors min-h-[52px] cursor-pointer ${
                idx === 0
                  ? 'bg-[#2a1717] border-[#a62626] hover:border-[#e03131] text-[#f4f4f6]'
                  : 'bg-[#23232c] border-[#343440] hover:border-[#525263] text-[#f4f4f6]'
              }`}
            >
              <div className="text-sm font-semibold">{opt.label}</div>
              <div className="text-xs text-[#a8a8b5] mt-1">{opt.summary}</div>
            </button>
          ))}
        </div>

        <p className="text-xs text-[#7c7c8a]">
          El resultado exacto de tu decisión se explicará en el próximo informe semanal.
        </p>
      </div>
    </div>
  );
}
