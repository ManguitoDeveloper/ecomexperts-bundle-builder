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
      <path d="M0 0L5 7L10 0H0Z" fill="currentColor" />
    </svg>
  );
}
