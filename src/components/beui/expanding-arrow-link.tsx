"use client";
// beui.dev/components/motion/expanding-arrow-button

import {
  m,
  useReducedMotion,
  type HTMLMotionProps,
} from "motion/react";
import {
  forwardRef,
  useState,
  type FocusEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { EASE_OUT, SPRING_LAYOUT, SPRING_PRESS } from "./lib/ease";
import { useHoverCapable } from "./lib/hooks/use-hover-capable";
import { cn } from "./lib/utils";
import styles from "./expanding-arrow-link.module.css";

export interface ExpandingArrowLinkProps extends Omit<
  HTMLMotionProps<"a">,
  "children"
> {
  children: ReactNode;
  href: string;
  accentClassName?: string;
  labelClassName?: string;
}

const ARROW_OPACITY = [1, 0.78, 0.54, 0.32, 0.16] as const;

function DottedChevron({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 28"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="4" cy="4" r="2" fill="currentColor" />
      <circle cx="10" cy="9" r="2" fill="currentColor" />
      <circle cx="16" cy="14" r="2" fill="currentColor" />
      <circle cx="10" cy="19" r="2" fill="currentColor" />
      <circle cx="4" cy="24" r="2" fill="currentColor" />
    </svg>
  );
}

/** Resting icon: the same chevron drawn solid. Five dots alone in a tile read
 *  as a loading spinner; the dotted trail still plays on hover and focus. */
function SolidChevron({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 28" fill="none" aria-hidden="true" className={className}>
      <path d="M4 4 L16 14 L4 24" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export const ExpandingArrowLink = forwardRef<
  HTMLAnchorElement,
  ExpandingArrowLinkProps
>(function ExpandingArrowLink(
  {
    children,
    className,
    accentClassName,
    labelClassName,
    onMouseEnter,
    onMouseLeave,
    onFocus,
    onBlur,
    ...rest
  },
  ref,
) {
  const reduce = useReducedMotion();
  const canHover = useHoverCapable();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const active = !reduce && ((canHover && hovered) || focused);
  const layoutTransition = reduce ? { duration: 0 } : SPRING_LAYOUT;

  const handleMouseEnter = (event: MouseEvent<HTMLAnchorElement>) => {
    setHovered(true);
    onMouseEnter?.(event);
  };

  const handleMouseLeave = (event: MouseEvent<HTMLAnchorElement>) => {
    setHovered(false);
    onMouseLeave?.(event);
  };

  const handleFocus = (event: FocusEvent<HTMLAnchorElement>) => {
    setFocused(event.currentTarget.matches(":focus-visible"));
    onFocus?.(event);
  };

  const handleBlur = (event: FocusEvent<HTMLAnchorElement>) => {
    setFocused(false);
    onBlur?.(event);
  };

  return (
    <m.a
      ref={ref}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      whileTap={reduce ? undefined : { scale: 0.97 }}
      transition={SPRING_PRESS}
      className={cn(
        styles.link,
        className,
      )}
      {...rest}
    >
      <m.span
        layout="size"
        aria-hidden="true"
        transition={layoutTransition}
        style={{
          width: active ? "calc(100% - 12px)" : 44,
          borderRadius: 12,
        }}
        className={cn(
          styles.accent,
          accentClassName,
        )}
      >
        <m.span
          animate={{ opacity: active ? 0 : 1 }}
          transition={{ duration: reduce ? 0 : 0.1, ease: EASE_OUT }}
          className={styles.single}
        >
          <SolidChevron className={styles.chevron} />
        </m.span>

        <span className={styles.trail}>
          {ARROW_OPACITY.map((opacity, index) => (
            <m.span
              key={opacity}
              animate={{
                opacity: active ? 1 : 0,
                transform:
                  active && !reduce ? "translateX(0px)" : "translateX(-6px)",
              }}
              transition={{
                duration: reduce ? 0 : 0.18,
                delay: active && !reduce ? 0.04 + index * 0.025 : 0,
                ease: EASE_OUT,
              }}
              style={{ color: `rgb(255 255 255 / ${opacity})` }}
              className={styles.arrow}
            >
              <DottedChevron className={styles.chevron} />
            </m.span>
          ))}
        </span>
      </m.span>

      <m.span
        animate={{
          opacity: active ? 0 : 1,
          transform:
            active && !reduce ? "translateX(6px)" : "translateX(0px)",
        }}
        transition={{ duration: reduce ? 0 : 0.12, ease: EASE_OUT }}
        className={cn(
          styles.label,
          labelClassName,
        )}
      >
        {children}
      </m.span>
    </m.a>
  );
});

