export type ThumbnailSize = "sm" | "md";

export interface ThumbnailProps {
  src: string;
  alt: string;
  size?: ThumbnailSize;
  className?: string;
}
