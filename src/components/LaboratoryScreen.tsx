import { useState } from 'react';
import { ArrowLeft, RotateCcw, Play } from 'lucide-react';
import {
  DIET_LIST,
  LAB_PERSONALITIES,
  OBJECTIVE_LIST,
  OBJECTIVES,
  REST_LIST,
  TRAINING_LIST,
} from '../game/data';
import { createInitialLabState, simulateLabWeek } from '../game/engine';
import {
  DietOption,
  LabPersonality,
  LabState,
  ObjectiveId,
  RestOption,
  TrainingOption,
} from '../game/types';
import { StatBar } from './StatBar';

interface LaboratoryScreenProps {
  onBack: () => void;
}

export function LaboratoryScreen({ onBack }: LaboratoryScreenProps) {
  const [lab, setLab] = useState<LabState>(() => createInitialLabState());
  const [training, setTraining] = useState<TrainingOption>('volumen');
  const [diet, setDiet] = useState<DietOption>('equilibrada');
  const [rest, setRest] = useState<RestOption>('normal');

  const handleReset = () => {
    setLab(createInitialLabState());
  };

  const handleSimulate = () => {
    setLab((prev) => simulateLabWeek(prev, { training, diet, rest }));
  };

  const handleCeilingChange = (val: number) => {
    setLab((prev) => ({ ...prev, techoReal: val }));
  };

  const handleInitialFatigueChange = (val: number) => {
    setLab((prev) => ({
      ...prev,
      initialFatigue: val,
      fatigaReal: prev.logs.length === 0 ? val : prev.fatigaReal,
    }));
  };

  const handlePersonalityChange = (personality: LabPersonality) => {
    setLab((prev) => ({ ...prev, personality }));
  };

  const handleObjectiveChange = (objetivo: ObjectiveId) => {
    setLab((prev) => ({ ...prev, objetivo }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#272730]">
        <div className="space-y-1 max-w-2xl">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm text-[#a8a8b5] hover:text-[#f4f4f6] transition-colors mb-1 cursor-pointer min-h-[36px]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Volver a la partida principal</span>
          </button>
          <h1 className="font-display text-4xl font-bold text-[#f4f4f6] leading-none">
            Modo laboratorio
          </h1>
          <p className="text-sm text-[#b4b4c0] leading-relaxed">
            Aquí puedes experimentar sin consecuencias. Los stats ocultos están visibles para
            que aprendas cómo responde el sistema.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="min-h-[44px] px-4 py-2 rounded-lg bg-[#24242d] hover:bg-[#31313e] border border-[#363644] text-sm font-medium text-[#f4f4f6] inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
          <span>Reiniciar laboratorio</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Client trait configuration + controls */}
        <section className="lg:col-span-6 rounded-xl bg-[#19191f] border border-[#2a2a33] p-5 sm:p-6 space-y-6">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-[#f4f4f6]">
              Rasgos del cliente ficticio
            </h2>
            <p className="text-xs text-[#8f8f9c]">
              Ajusta el límite real, la personalidad y el punto de partida. No afecta a Dani.
            </p>
          </div>

          {/* Sliders */}
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <label htmlFor="lab-techo" className="text-[#e4e4ec] font-medium">
                  Techo real <span className="text-xs text-[#868696] font-mono-num">(techo_real)</span>
                </label>
                <span className="font-mono-num text-[#ff8787] font-semibold">
                  {lab.techoReal}
                </span>
              </div>
              <input
                id="lab-techo"
                type="range"
                min={30}
                max={95}
                value={lab.techoReal}
                onChange={(e) => handleCeilingChange(Number(e.target.value))}
                className="gym-slider"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <label htmlFor="lab-fatiga" className="text-[#e4e4ec] font-medium">
                  Fatiga inicial
                </label>
                <span className="font-mono-num text-[#f4f4f6] font-semibold">
                  {lab.initialFatigue}
                </span>
              </div>
              <input
                id="lab-fatiga"
                type="range"
                min={0}
                max={90}
                value={lab.initialFatigue}
                onChange={(e) => handleInitialFatigueChange(Number(e.target.value))}
                className="gym-slider"
              />
            </div>
          </div>

          {/* Personality */}
          <div className="space-y-2">
            <div className="text-sm font-medium text-[#e4e4ec]">Personalidad</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {LAB_PERSONALITIES.map((p) => {
                const active = lab.personality === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handlePersonalityChange(p.id)}
                    className={`min-h-[44px] px-3 py-2 rounded-lg border text-xs font-medium text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2a1717] border-[#e03131] text-[#f4f4f6]'
                        : 'bg-[#22222a] border-[#31313e] text-[#b4b4c0] hover:border-[#4b4b5c]'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Objective */}
          <div className="space-y-2">
            <label htmlFor="lab-objetivo" className="block text-sm font-medium text-[#e4e4ec]">
              Objetivo (valor de exigencia)
            </label>
            <select
              id="lab-objetivo"
              value={lab.objetivo}
              onChange={(e) => handleObjectiveChange(e.target.value as ObjectiveId)}
              className="w-full min-h-[44px] rounded-lg bg-[#22222a] border border-[#343442] px-3 text-sm text-[#f4f4f6] focus:outline-none focus:border-[#e03131]"
            >
              {OBJECTIVE_LIST.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label} (exigencia {o.targetValue})
                </option>
              ))}
            </select>
          </div>

          {/* Weekly combo selectors */}
          <div className="pt-4 border-t border-[#272730] space-y-4">
            <h3 className="font-display text-xl font-bold text-[#f4f4f6]">
              Probar semana {lab.week}
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="lab-train" className="block text-xs text-[#9c9ca8]">
                  Entrenamiento
                </label>
                <select
                  id="lab-train"
                  value={lab.lesionActiva ? 'descanso' : training}
                  disabled={lab.lesionActiva}
                  onChange={(e) => setTraining(e.target.value as TrainingOption)}
                  className="w-full min-h-[42px] rounded-lg bg-[#22222a] border border-[#343442] px-2.5 text-xs text-[#f4f4f6]"
                >
                  {TRAINING_LIST.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="lab-diet" className="block text-xs text-[#9c9ca8]">
                  Dieta
                </label>
                <select
                  id="lab-diet"
                  value={diet}
                  onChange={(e) => setDiet(e.target.value as DietOption)}
                  className="w-full min-h-[42px] rounded-lg bg-[#22222a] border border-[#343442] px-2.5 text-xs text-[#f4f4f6]"
                >
                  {DIET_LIST.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label htmlFor="lab-rest" className="block text-xs text-[#9c9ca8]">
                  Descanso
                </label>
                <select
                  id="lab-rest"
                  value={rest}
                  onChange={(e) => setRest(e.target.value as RestOption)}
                  className="w-full min-h-[42px] rounded-lg bg-[#22222a] border border-[#343442] px-2.5 text-xs text-[#f4f4f6]"
                >
                  {REST_LIST.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSimulate}
              className="w-full min-h-[48px] px-5 py-3 rounded-lg bg-[#c92a2a] hover:bg-[#e03131] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>Simular semana {lab.week}</span>
            </button>
          </div>
        </section>

        {/* Right: Real-time visible + HIDDEN stats & rule log */}
        <section className="lg:col-span-6 space-y-6">
          <div className="rounded-xl bg-[#19191f] border border-[#2a2a33] p-5 sm:p-6 space-y-5">
            <div className="flex items-baseline justify-between">
              <h2 className="font-display text-2xl font-bold text-[#f4f4f6]">
                Variables en tiempo real
              </h2>
              <span className="font-mono-num text-xs text-[#9c9ca8]">
                Semana simulada: {lab.week}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
              <StatBar label="Músculo" value={lab.musculo} tone="red" />
              <StatBar label="Grasa" value={lab.grasa} tone="amber" invertGood />
              <StatBar label="Fuerza" value={lab.fuerza} tone="neutral" />
              <StatBar label="Moral" value={lab.moral} tone="green" />
            </div>

            <div className="pt-4 border-t border-[#272730] space-y-4">
              <div className="text-xs font-medium text-[#ff8787]">
                Variables ocultas (visibles solo aquí para aprender)
              </div>
              <StatBar
                label="Fatiga real"
                value={lab.fatigaReal}
                tone={lab.fatigaReal > 70 ? 'red' : lab.fatigaReal > 50 ? 'amber' : 'muted'}
                hintText={lab.fatigaReal > 70 ? 'zona crítica > 70' : 'segura si ≤ 70'}
              />
              <StatBar
                label="Riesgo de lesión"
                value={lab.riesgoLesion}
                tone={lab.riesgoLesion > 62 ? 'red' : 'muted'}
                hintText={lab.lesionActiva ? 'lesión activa' : undefined}
              />
              <div className="flex justify-between items-baseline text-sm pt-1">
                <span className="text-[#b4b4c0]">techo_real vs exigencia del objetivo</span>
                <span className="font-mono-num text-[#f4f4f6]">
                  {lab.techoReal} vs {OBJECTIVES[lab.objetivo].targetValue}
                </span>
              </div>
            </div>
          </div>

          {/* Rule trace log */}
          <div className="rounded-xl bg-[#19191f] border border-[#2a2a33] p-5 sm:p-6 space-y-3">
            <h3 className="font-display text-xl font-bold text-[#f4f4f6]">
              Registro de reglas aplicadas
            </h3>
            {lab.logs.length === 0 ? (
              <p className="text-sm text-[#8f8f9c]">
                Pulsa «Simular semana» para observar qué reglas internas se activan según tu
                combinación de carga, dieta, descanso y objetivo.
              </p>
            ) : (
              <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                {lab.logs.map((entry) => (
                  <div
                    key={entry.week}
                    className="rounded-lg bg-[#22222a] p-3.5 text-xs space-y-1.5"
                  >
                    <div className="flex justify-between gap-2 text-[#f4f4f6] font-medium">
                      <span>
                        Semana {entry.week} · {entry.note}
                      </span>
                      <span className="font-mono-num text-[#a8a8b5] shrink-0">
                        Fat {entry.fatigaReal} · Rie {entry.riesgoLesion}
                      </span>
                    </div>
                    <ul className="space-y-1 text-[#b4b4c0]">
                      {entry.rulesTriggered.map((rule, i) => (
                        <li key={i}>• {rule}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
