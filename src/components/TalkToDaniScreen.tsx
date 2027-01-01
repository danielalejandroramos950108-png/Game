import { ArrowDown, ArrowLeft, ArrowUp, Check } from 'lucide-react';
import { ARCHETYPES, OBJECTIVE_LIST, OBJECTIVES } from '../game/data';
import { getObjectiveOrderIndex } from '../game/engine';
import { getClientAmbientSpeech } from '../game/phase2';
import { ClientProfile, ObjectiveId } from '../game/types';
import { StatBar } from './StatBar';

interface TalkToDaniScreenProps {
  client: ClientProfile;
  onProposeObjective: (next: ObjectiveId) => void;
  onBack: () => void;
}

export function TalkToDaniScreen({
  client,
  onProposeObjective,
  onBack,
}: TalkToDaniScreenProps) {
  const currentIdx = getObjectiveOrderIndex(client.objetivoActual);
  const currentObj = OBJECTIVES[client.objetivoActual];
  const arch = ARCHETYPES[client.arquetipo];
  const ambientSpeech = getClientAmbientSpeech(client);
  const lastNeg = client.lastNegotiation;

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-[#272730] space-y-1">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-[#a8a8b5] hover:text-[#f4f4f6] transition-colors mb-1 cursor-pointer min-h-[36px]"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Volver al gimnasio</span>
        </button>
        <h1 className="font-display text-4xl font-bold text-[#f4f4f6] leading-none">
          Hablar con {client.nombre}
        </h1>
        <p className="text-sm text-[#9c9ca8]">
          {client.isDani ? 'Cliente fiel · Voluntarioso e inseguro' : `${arch.label} · ${arch.personalityLabel}`}
          . Adapta el objetivo a su personalidad y moral.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 rounded-xl bg-[#19191f] border border-[#2a2a33] p-5 sm:p-6 space-y-5">
          <div className="space-y-1">
            <div className="text-xs text-[#9c9ca8]">
              {client.nombre}, {client.edad} años · Objetivo actual: {currentObj.label}
            </div>
            <h2 className="font-display text-2xl font-bold text-[#f4f4f6]">
              Lo que dice hoy
            </h2>
          </div>

          <blockquote className="rounded-lg bg-[#22222b] p-4 text-[15px] leading-relaxed text-[#e8e8f0] italic">
            {lastNeg ? lastNeg.daniReply : ambientSpeech}
          </blockquote>

          {lastNeg && (
            <div className="text-xs text-[#b4b4c0] flex flex-wrap items-center gap-2 pt-1">
              <span>
                Cambio: {OBJECTIVES[lastNeg.previousObjective].label} →{' '}
                {OBJECTIVES[lastNeg.newObjective].label}
              </span>
              <span aria-hidden="true">·</span>
              <span
                className={`font-mono-num font-medium ${
                  lastNeg.moralDelta > 0
                    ? 'text-[#51cf66]'
                    : lastNeg.moralDelta < 0
                    ? 'text-[#ff6b6b]'
                    : 'text-[#a8a8b5]'
                }`}
              >
                Moral {lastNeg.moralDelta > 0 ? `+${lastNeg.moralDelta}` : lastNeg.moralDelta}
              </span>
            </div>
          )}

          <div className="pt-4 border-t border-[#272730]">
            <StatBar
              label="Moral actual"
              value={client.moral}
              tone={client.moral < 40 ? 'amber' : 'green'}
            />
          </div>
        </section>

        <section className="lg:col-span-7 space-y-3">
          <div className="flex items-baseline justify-between">
            <h2 className="font-display text-2xl font-bold text-[#f4f4f6]">
              Proponer nuevo objetivo
            </h2>
            <span className="text-xs text-[#868696]">
              Semana {client.semana} de 12
            </span>
          </div>

          <div className="space-y-2.5">
            {OBJECTIVE_LIST.map((obj, idx) => {
              const isCurrent = obj.id === client.objetivoActual;
              const diff = idx - currentIdx;
              const directionLabel = isCurrent
                ? 'Objetivo actual'
                : diff > 0
                ? 'Subir objetivo'
                : 'Bajar objetivo';

              return (
                <button
                  key={obj.id}
                  type="button"
                  disabled={isCurrent}
                  onClick={() => onProposeObjective(obj.id)}
                  className={`w-full text-left rounded-xl p-4 border transition-colors min-h-[60px] cursor-pointer ${
                    isCurrent
                      ? 'bg-[#2a1717] border-[#c92a2a] text-[#f4f4f6] cursor-default'
                      : 'bg-[#19191f] border-[#2a2a33] hover:border-[#4b4b5c] text-[#f4f4f6]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm sm:text-base font-semibold">{obj.label}</span>
                      <span className="text-xs text-[#8f8f9c]">· {obj.pressureNote}</span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-medium ${
                        isCurrent
                          ? 'text-[#ff8787]'
                          : diff > 0
                          ? 'text-[#e8e8f0]'
                          : 'text-[#a8a8b5]'
                      }`}
                    >
                      {isCurrent && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                      {!isCurrent && diff > 0 && <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />}
                      {!isCurrent && diff < 0 && <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />}
                      <span>{directionLabel}</span>
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#b4b4c0] mt-1 leading-relaxed">
                    {obj.description}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
