"use client";

import { useId } from "react";
import { useI18n } from "@lib/i18n/I18nProvider";

export interface SatisfactionGuaranteeBadgeProps {
  size?: number;
  width?: number;
  height?: number;
  className?: string;
}

const SEAL_PATH =
  "M 197.53 84.73 C 199.28 95.89 190.13 104.31 188.55 114.18 C 186.97 124.06 193.03 134.91 187.88 144.97 C 182.73 155.03 170.39 156.47 163.3 163.52 C 156.22 170.58 154.74 182.93 144.66 188.04 C 134.59 193.15 123.75 187.05 113.87 188.6 C 103.99 190.15 95.54 199.26 84.39 197.48 C 73.23 195.69 68.05 184.39 59.15 179.83 C 50.24 175.28 38.05 177.69 30.07 169.68 C 22.1 161.68 24.55 149.49 20.02 140.57 C 15.5 131.66 4.22 126.44 2.47 115.27 C 0.72 104.11 9.87 95.69 11.45 85.82 C 13.03 75.94 6.97 65.09 12.12 55.03 C 17.27 44.97 29.61 43.53 36.7 36.48 C 43.78 29.42 45.26 17.07 55.34 11.96 C 65.41 6.85 76.25 12.95 86.13 11.4 C 96.01 9.85 104.46 0.74 115.61 2.52 C 126.77 4.31 131.95 15.61 140.85 20.17 C 149.76 24.72 161.95 22.31 169.93 30.32 C 177.9 38.32 175.45 50.51 179.98 59.43 C 184.5 68.34 195.78 73.56 197.53 84.73 Z";

const RING_PATH =
  "M 69.9 32.4 A 74 74 0 1 1 130.1 167.6 A 74 74 0 1 1 69.9 32.4";

const RING_FONT_FAMILY = "var(--font-gilroy), -apple-system, BlinkMacSystemFont, sans-serif";

export function SatisfactionGuaranteeBadge({
  size = 96,
  width,
  height,
  className,
}: SatisfactionGuaranteeBadgeProps) {
  const { t } = useI18n();
  const ringId = useId();
  const resolvedWidth = width ?? size;
  const resolvedHeight = height ?? size;
  const ringText = t("bundleBuilder.guarantee.ringText");

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 200"
      width={resolvedWidth}
      height={resolvedHeight}
      role="img"
      aria-label={t("bundleBuilder.guarantee.badgeAriaLabel")}
      className={className}
    >
      <defs>
        <path id={ringId} d={RING_PATH} />
      </defs>

      <path d={SEAL_PATH} fill="var(--color-brand, #4E2FD2)" />

      <text
        fill="#FFFFFF"
        fontFamily={RING_FONT_FAMILY}
        fontSize={9.7}
        fontWeight={500}
        letterSpacing="0.01em"
      >
        <textPath href={`#${ringId}`} startOffset="0%">
          {ringText}
        </textPath>
        <textPath href={`#${ringId}`} startOffset="30%" textAnchor="middle">
          ~
        </textPath>
        <textPath href={`#${ringId}`} startOffset="33.33%">
          {ringText}
        </textPath>
        <textPath href={`#${ringId}`} startOffset="63.33%" textAnchor="middle">
          ~
        </textPath>
        <textPath href={`#${ringId}`} startOffset="66.67%">
          {ringText}
        </textPath>
        <textPath href={`#${ringId}`} startOffset="96.67%" textAnchor="middle">
          ~
        </textPath>
      </text>

      <g transform="rotate(-12 100 100)">
        <text
          x={100}
          y={74}
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily={RING_FONT_FAMILY}
          fontSize={35}
          fontWeight={700}
          letterSpacing="-0.02em"
        >
          100%
        </text>
        <line
          x1="56"
          y1="83"
          x2="144"
          y2="83"
          stroke="#FFFFFF"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <text
          x={100}
          y={104}
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily={RING_FONT_FAMILY}
          fontSize={18.5}
          fontWeight={500}
        >
          Wyze
        </text>
        <text
          x={100}
          y={123}
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily={RING_FONT_FAMILY}
          fontSize={18.5}
          fontWeight={500}
        >
          satisfaction
        </text>
        <text
          x={100}
          y={142}
          textAnchor="middle"
          fill="#FFFFFF"
          fontFamily={RING_FONT_FAMILY}
          fontSize={18.5}
          fontWeight={500}
        >
          guarantee
        </text>
      </g>
    </svg>
  );
}
