"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { AnimationEvent, MouseEvent } from "react";
import { useI18n } from "@lib/i18n/I18nProvider";
import { MODAL_EXIT_DURATION_MS } from "./Modal.constants";
import styles from "./Modal.module.css";
import type { ModalProps } from "./Modal.types";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return true;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function Modal({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = "sm",
}: ModalProps) {
  const { t } = useI18n();
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const [isClosing, setIsClosing] = useState(false);

  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setIsClosing(false);
    } else if (!prefersReducedMotion()) {
      setIsClosing(true);
    }
  }

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousActiveElement =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseRef.current();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previousActiveElement && document.contains(previousActiveElement)) {
        previousActiveElement.focus();
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isClosing) {
      return;
    }

    const timer = window.setTimeout(() => {
      setIsClosing(false);
    }, MODAL_EXIT_DURATION_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [isClosing]);

  if (!isOpen && !isClosing) {
    return null;
  }

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (!isClosing && event.target === event.currentTarget) {
      onClose();
    }
  };

  const handleDialogAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (isClosing && event.target === event.currentTarget) {
      setIsClosing(false);
    }
  };

  const overlayClassName = isClosing
    ? `${styles.overlay} ${styles.overlayClosing}`
    : styles.overlay;

  const dialogClassName = `${styles.dialog} ${maxWidth === "md" ? styles.md : styles.sm}${
    isClosing ? ` ${styles.dialogClosing}` : ""
  }`;

  return (
    <div className={overlayClassName} onClick={handleBackdropClick}>
      <div
        className={dialogClassName}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onAnimationEnd={handleDialogAnimationEnd}
      >
        <div className={styles.header}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            className={styles.closeButton}
            onClick={isClosing ? undefined : onClose}
            aria-label={
              title
                ? t("common.modal.closeDialogNamed", { title })
                : t("common.modal.closeDialog")
            }
          >
            ×
          </button>
        </div>
        <div className={styles.body}>{children}</div>
      </div>
    </div>
  );
}
