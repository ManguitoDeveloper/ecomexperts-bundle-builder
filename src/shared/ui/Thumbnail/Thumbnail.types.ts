import type { ReactNode } from "react";

export type ThumbnailSize = "sm" | "md";

interface ThumbnailBaseProps {
  size?: ThumbnailSize;
  className?: string;
}

export type ThumbnailProps =
  | (ThumbnailBaseProps & {
      src: string;
      alt: string;
      children?: never;
    })
  | (ThumbnailBaseProps & {
      children: ReactNode;
      src?: never;
      alt?: never;
    });
