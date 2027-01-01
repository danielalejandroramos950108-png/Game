interface StatBarProps {
  label: string;
  value: number;
  max?: number;
  delta?: number;
  tone?: 'red' | 'neutral' | 'amber' | 'green' | 'muted';
  hintText?: string;
  invertGood?: boolean;
}

const FILL_CLASSES: Record<NonNullable<StatBarProps['tone']>, string> = {
  red: 'bg-[#e03131]',
  neutral: 'bg-[#d4d4dc]',
  amber: 'bg-[#d97706]',
  green: 'bg-[#37b24d]',
  muted: 'bg-[#868696]',
};

export function StatBar({
  label,
  value,
  max = 100,
  delta,
  tone = 'neutral',
  hintText,
  invertGood = false,
}: StatBarProps) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));

  let deltaLabel = '';
  let deltaClass = 'text-[#868696]';
  if (typeof delta === 'number' && delta !== 0) {
    deltaLabel = delta > 0 ? `+${delta}` : `${delta}`;
    const isPositive = invertGood ? delta < 0 : delta > 0;
    deltaClass = isPositive ? 'text-[#51cf66]' : 'text-[#ff6b6b]';
  }

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <div className="flex items-baseline gap-2 min-w-0">
          <span className="text-sm font-medium text-[#e4e4e9]">{label}</span>
          {hintText && (
            <span className="text-xs text-[#868696] truncate">{hintText}</span>
          )}
        </div>
        <div className="flex items-baseline gap-2 shrink-0 font-mono-num">
          {deltaLabel && (
            <span className={`text-xs font-medium ${deltaClass}`}>
              {deltaLabel}
            </span>
          )}
          <span className="text-base font-semibold text-[#f4f4f6]">
            {Math.round(value)}
          </span>
          <span className="text-xs text-[#71717d]">/{max}</span>
        </div>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={max}
        className="h-2.5 w-full overflow-hidden rounded-full bg-[#2a2a33]"
      >
        <div
          className={`h-full rounded-full transition-[width] duration-200 ease-out ${FILL_CLASSES[tone]}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
