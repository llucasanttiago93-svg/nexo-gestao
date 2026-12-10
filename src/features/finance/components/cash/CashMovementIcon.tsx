import { MOVEMENT_STYLES, type MovementKind } from "@/features/finance/components/cash/cash-movement.view";

interface CashMovementIconProps {
  kind: MovementKind;
  boxClassName: string;
  size: number;
}

export function CashMovementIcon({ kind, boxClassName, size }: CashMovementIconProps) {
  const style = MOVEMENT_STYLES[kind];
  const Icon = style.icon;

  return (
    <div className={`flex shrink-0 items-center justify-center rounded-lg ${boxClassName} ${style.background}`}>
      <Icon size={size} className={style.text} />
    </div>
  );
}
