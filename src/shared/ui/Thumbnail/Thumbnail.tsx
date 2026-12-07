import Image from "next/image";
import styles from "./Thumbnail.module.css";
import type { ThumbnailProps, ThumbnailSize } from "./Thumbnail.types";

const SIZE_CONFIG: Record<ThumbnailSize, { className: string; imageSize: number }> = {
  sm: { className: styles.sm, imageSize: 28 },
  md: { className: styles.md, imageSize: 32 },
};

export function Thumbnail(props: ThumbnailProps) {
  const sizeConfig = SIZE_CONFIG[props.size ?? "md"];
  const classes = [styles.thumbnail, sizeConfig.className, props.className ?? ""]
    .filter(Boolean)
    .join(" ");

  if (props.src === undefined) {
    return <div className={classes}>{props.children}</div>;
  }

  return (
    <div className={classes}>
      <Image
        src={props.src}
        alt={props.alt}
        width={sizeConfig.imageSize}
        height={sizeConfig.imageSize}
        unoptimized
        className={styles.image}
      />
    </div>
  );
}
