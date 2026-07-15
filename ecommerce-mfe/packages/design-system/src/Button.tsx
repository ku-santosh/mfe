import React from "react";
import styles from "./Button.module.scss";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger";
}

/**
 * Shared, presentational-only Button. No business logic lives here —
 * that's what keeps this safe to share across independently-deployed
 * micro apps without coupling their release cycles.
 */
export function Button({ variant = "primary", className, children, ...rest }: ButtonProps) {
  const variantClass = styles[variant] ?? styles.primary;
  return (
    <button className={[styles.button, variantClass, className].filter(Boolean).join(" ")} {...rest}>
      {children}
    </button>
  );
}
