import type { SVGProps } from "react";

const SENSOR_PATHS = [
  "M20.2777 7.856C20.2777 8.549 19.8155 9.011 19.1222 9.011H9.8777C9.1844 9.011 8.7222 8.549 8.7222 7.856V2.656C8.7222 1.962 9.1844 1.5 9.8777 1.5H19.1222C19.8155 1.5 20.2777 1.962 20.2777 2.656V7.856Z",
  "M12.5352 4.967V5.544",
  "M16.5801 4.967V5.544",
  "M19.8876 14.269C16.9597 17.158 12.0407 17.158 9.1128 14.269",
  "M23.6355 17.967C18.5995 22.936 10.4013 22.936 5.3652 17.967",
  "M27.5 22.358C20.2387 29.291 8.7613 29.176 1.5 22.242",
] as const;

export function StepSensorIcon({
  width = 24,
  height = 24,
  ...props
}: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 29 31"
      width={width}
      height={height}
      fill="none"
      aria-hidden="true"
      {...props}
    >
      <g
        stroke="currentColor"
        strokeWidth="1.55"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {SENSOR_PATHS.map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
    </svg>
  );
}
