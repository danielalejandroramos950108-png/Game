import { ArrowLeft, Check } from 'lucide-react';
import { GYM_UPGRADE_LIST } from '../game/data';
import { hasUpgrade } from '../game/phase3';
import { GymState, GymUpgradeId } from '../game/types';

interface GymUpgradesScreenProps {
  gym: GymState;
  onPurchase: (id: GymUpgradeId) => void;
  onBack: () => void;
}

export function GymUpgradesScreen({ gym, onPurchase, onBack }: GymUpgradesScreenProps) {
  const ownedCount = gym.ownedUpgrades.length;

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
            Mejorar gimnasio
          </h1>
          <p className="text-sm text-[#9c9ca8]">
            Invierte en instalaciones permanentes. Mejoras adquiridas:{' '}
            <span className="font-mono-num text-[#f4f4f6]">
              {ownedCount}/{GYM_UPGRADE_LIST.length}
            </span>
          </p>
        </div>

        <div className="font-mono-num text-left sm:text-right">
          <div className="text-xs text-[#9c9ca8]">Caja disponible</div>
          <div className="text-2xl font-semibold text-[#f4f4f6]">{gym.dinero} pesos</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {GYM_UPGRADE_LIST.map((up) => {
          const owned = hasUpgrade(gym, up.id);
          const canAfford = gym.dinero >= up.cost;

          return (
            <article
              key={up.id}
              className={`rounded-xl p-5 border flex flex-col justify-between gap-4 ${
                owned
                  ? 'bg-[#1b241d] border-[#2f5a39]'
                  : 'bg-[#19191f] border-[#2a2a33]'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="font-display text-2xl font-bold text-[#f4f4f6] leading-tight">
                    {up.name}
                  </h2>
                  <span
                    className={`font-mono-num text-sm font-semibold shrink-0 ${
                      owned ? 'text-[#69db7c]' : 'text-[#f4f4f6]'
                    }`}
                  >
                    {owned ? 'Comprada' : `${up.cost} pesos`}
                  </span>
                </div>
                <div className="text-xs font-medium text-[#ff8787]">
                  Efecto: {up.effectLabel}
                </div>
                <p className="text-sm text-[#b4b4c0] leading-relaxed">{up.description}</p>
              </div>

              {owned ? (
                <div className="min-h-[44px] px-4 py-2.5 rounded-lg bg-[#233326] text-[#69db7c] text-sm font-medium inline-flex items-center justify-center gap-2">
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Instalación activa</span>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={!canAfford}
                  onClick={() => onPurchase(up.id)}
                  className={`min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                    canAfford
                      ? 'bg-[#c92a2a] hover:bg-[#e03131] text-white cursor-pointer'
                      : 'bg-[#22222b] text-[#6c6c7a] cursor-not-allowed'
                  }`}
                >
                  {canAfford
                    ? `Comprar mejora (−${up.cost} pesos)`
                    : `Faltan ${up.cost - gym.dinero} pesos`}
                </button>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
