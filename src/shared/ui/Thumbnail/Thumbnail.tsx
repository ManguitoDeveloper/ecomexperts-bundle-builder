import Image from "next/image";
import styles from "./Thumbnail.module.css";
import type { ThumbnailProps, ThumbnailSize } from "./Thumbnail.types";

const SIZE_CONFIG: Record<ThumbnailSize, { className: string; imageSize: number }> = {
  sm: { className: styles.sm, imageSize: 28 },
  md: { className: styles.md, imageSize: 32 },
};

export function Thumbnail({
  src,
  alt,
  size = "md",
  className,
}: ThumbnailProps) {
  const sizeConfig = SIZE_CONFIG[size];
  const classes = [styles.thumbnail, sizeConfig.className, className ?? ""]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={classes}>
      <Image
        src={src}
        alt={alt}
        width={sizeConfig.imageSize}
        height={sizeConfig.imageSize}
        unoptimized
        className={styles.image}
      />
    </div>
  );
}
