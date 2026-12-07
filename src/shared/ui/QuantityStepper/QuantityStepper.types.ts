export interface QuantityStepperProps {
  quantity: number;
  itemLabel: string;
  onIncrement: () => void;
  onDecrement: () => void;
  size?: "card" | "compact";
  min?: number;
  max?: number;
  disableDecrement?: boolean;
  disableIncrement?: boolean;
}
