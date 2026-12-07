import type { ReactNode } from "react";

export interface CollapsibleProps {
  id: string;
  labelledBy: string;
  isOpen: boolean;
  children: ReactNode;
  className?: string;
}
