import type { SVGProps } from "react";

export interface ChevronIconProps extends SVGProps<SVGSVGElement> {
  direction?: "up" | "down";
}

export function ChevronIcon({
  direction = "down",
  width = 10,
  height = 7,
  style,
  ...props
}: ChevronIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 10 7"
      width={width}
      height={height}
      fill="none"
      aria-hidden="true"
      style={{
        transform: direction === "up" ? "rotate(180deg)" : "rotate(0deg)",
        ...style,
      }}
      {...props}
    >
      <path
        d="M1.1 0.4H8.9C9.5 0.4 9.85 1.08 9.48 1.56L5.58 6.52C5.28 6.9 4.72 6.9 4.42 6.52L0.52 1.56C0.15 1.08 0.5 0.4 1.1 0.4Z"
        fill="currentColor"
      />
    </svg>
  );
}
