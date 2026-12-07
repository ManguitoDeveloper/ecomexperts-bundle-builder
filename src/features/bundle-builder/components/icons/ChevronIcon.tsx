import type { SVGProps } from "react";

export interface ChevronIconProps extends SVGProps<SVGSVGElement> {
  direction?: "up" | "down";
}

export function ChevronIcon({
  direction = "down",
  width = 10,
  height = 10,
  style,
  ...props
}: ChevronIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 12 12"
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
      <path d="M2.25 4L6 8.25L9.75 4H2.25Z" fill="currentColor" />
    </svg>
  );
}
