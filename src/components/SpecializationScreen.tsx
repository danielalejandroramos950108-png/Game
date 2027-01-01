import { ArrowLeft, Check, RotateCcw } from 'lucide-react';
import { SPECIALIZATION_BRANCHES, SPECIALIZATION_LIST } from '../game/data';
import { hasSpecNode } from '../game/phase3';
import { GymState, SpecializationBranch } from '../game/types';

interface SpecializationScreenProps {
  gym: GymState;
  onChooseBranch: (branch: SpecializationBranch) => void;
  onUnlockNode: (nodeId: string) => void;
  onRespec: () => void;
  onBack: () => void;
}

export function SpecializationScreen({
  gym,
  onChooseBranch,
  onUnlockNode,
  onRespec,
  onBack,
}: SpecializationScreenProps) {
  const lockedByAct = gym.currentAct < 3;
  const activeBranch = gym.specialization
    ? SPECIALIZATION_BRANCHES[gym.specialization]
    : null;
  const canRespec =
    gym.specialization !== null && gym.respecUsedInAct !== gym.currentAct;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-[#272730]">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm text-[#a8a8b5] hover:text-[#f4f4f6] mb-1 cursor-pointer min-h-[36px]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Volver al gimnasio</span>
          </button>
          <h1 className="font-display text-4xl font-bold text-[#f4f4f6] leading-none">
            Especialización del entrenador
          </h1>
          <p className="text-sm text-[#9c9ca8]">
            Gana XP al cerrar ciclos (Campeón +50 · Podio +30 · Top 8 +15 · Eliminado +5).
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="font-mono-num text-left sm:text-right">
            <div className="text-xs text-[#9c9ca8]">XP disponible</div>
            <div className="text-2xl font-semibold text-[#f4f4f6]">{gym.coachXp} XP</div>
          </div>
          {activeBranch && (
            <button
              type="button"
              disabled={!canRespec}
              onClick={onRespec}
              className={`min-h-[44px] px-4 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 border ${
                canRespec
                  ? 'bg-[#24242d] hover:bg-[#32323d] border-[#3a3a48] text-[#f4f4f6] cursor-pointer'
                  : 'bg-[#17171d] border-[#25252e] text-[#666674] cursor-not-allowed'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{canRespec ? 'Cambiar rama (1 gratis/acto)' : 'Cambio usado'}</span>
            </button>
          )}
        </div>
      </div>

      {lockedByAct && (
        <section className="rounded-xl bg-[#19191f] border border-[#2a2a33] p-6 space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#f4f4f6]">
            Disponible desde el Acto 3 (Liga Nacional)
          </h2>
          <p className="text-sm text-[#b4b4c0] leading-relaxed">
            Ahora estás en el Acto {gym.currentAct}. Sigue acumulando reputación hasta llegar a
            400 puntos para desbloquear la elección de rama y sus 5 nodos.
          </p>
        </section>
      )}

      {/* 3 Branch cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {SPECIALIZATION_LIST.map((branch) => {
          const isSelected = gym.specialization === branch.id;
          return (
            <article
              key={branch.id}
              className={`rounded-xl p-5 border flex flex-col justify-between gap-4 ${
                isSelected
                  ? 'bg-[#2a1717] border-[#e03131]'
                  : 'bg-[#19191f] border-[#2a2a33]'
              }`}
            >
              <div className="space-y-2">
                <h2 className="font-display text-3xl font-bold text-[#f4f4f6]">
                  {branch.name}
                </h2>
                <p className="text-sm text-[#b4b4c0] leading-relaxed">{branch.summary}</p>
                <div className="text-xs text-[#69db7c] font-medium pt-1">
                  Pasiva: {branch.corePassive}
                </div>
                {branch.drawback && (
                  <div className="text-xs text-[#ff8787] font-medium">
                    Contrapartida: {branch.drawback}
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={lockedByAct || isSelected || (gym.specialization !== null && !canRespec)}
                onClick={() => onChooseBranch(branch.id)}
                className={`min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                  isSelected
                    ? 'bg-[#3a1f1f] text-[#ffa8a8] cursor-default'
                    : lockedByAct || (gym.specialization !== null && !canRespec)
                    ? 'bg-[#22222b] text-[#6c6c7a] cursor-not-allowed'
                    : 'bg-[#c92a2a] hover:bg-[#e03131] text-white cursor-pointer'
                }`}
              >
                {isSelected
                  ? 'Rama activa'
                  : gym.specialization === null
                  ? `Elegir ${branch.name}`
                  : `Cambiar a ${branch.name}`}
              </button>
            </article>
          );
        })}
      </section>

      {/* Nodes for active branch */}
      {activeBranch && (
        <section className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#f4f4f6]">
            Nodos de {activeBranch.name} ({gym.specNodesUnlocked.length}/5)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {activeBranch.nodes.map((node) => {
              const unlocked = hasSpecNode(gym, node.id);
              const prevUnlocked =
                node.tier === 1 ||
                hasSpecNode(
                  gym,
                  activeBranch.nodes.find((n) => n.tier === node.tier - 1)?.id ?? ''
                );
              const canBuy = !unlocked && prevUnlocked && gym.coachXp >= node.xpCost;

              return (
                <article
                  key={node.id}
                  className={`rounded-xl p-4 border flex flex-col justify-between gap-3 ${
                    unlocked
                      ? 'bg-[#1b241d] border-[#2f5a39]'
                      : 'bg-[#19191f] border-[#2a2a33]'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-baseline justify-between gap-2 text-xs text-[#9c9ca8]">
                      <span>Nivel {node.tier}</span>
                      <span className="font-mono-num">{node.xpCost} XP</span>
                    </div>
                    <h3 className="text-sm font-semibold text-[#f4f4f6] leading-snug">
                      {node.name}
                    </h3>
                    <p className="text-xs text-[#b4b4c0] leading-relaxed">
                      {node.description}
                    </p>
                  </div>

                  {unlocked ? (
                    <div className="min-h-[38px] rounded-lg bg-[#233326] text-[#69db7c] text-xs font-medium inline-flex items-center justify-center gap-1">
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Activo</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!canBuy}
                      onClick={() => onUnlockNode(node.id)}
                      className={`min-h-[38px] rounded-lg text-xs font-semibold px-2 ${
                        canBuy
                          ? 'bg-[#c92a2a] hover:bg-[#e03131] text-white cursor-pointer'
                          : 'bg-[#22222b] text-[#6c6c7a] cursor-not-allowed'
                      }`}
                    >
                      {!prevUnlocked
                        ? 'Bloqueado'
                        : gym.coachXp < node.xpCost
                        ? `Faltan ${node.xpCost - gym.coachXp} XP`
                        : 'Desbloquear'}
                    </button>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
