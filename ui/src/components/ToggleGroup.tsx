"use client";

import { forwardRef, useState, type FocusEventHandler, type ReactNode } from "react";
import { cn } from "../cn";

export type ToggleOption = { value: string; label: ReactNode; disabled?: boolean };

type Common = {
  options: ToggleOption[];
  label?: string;
  size?: "sm" | "md";
  className?: string;
  /** Runs when focus leaves the group (react-hook-form's `field.onBlur`). */
  onBlur?: FocusEventHandler<HTMLDivElement>;
};
export type ToggleGroupProps =
  | (Common & { multiple?: false; value?: string; defaultValue?: string; onValueChange?: (value: string) => void })
  | (Common & { multiple: true; value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void });

/**
 * Segmented control. Single choice by default (a view switcher); `multiple` for independent toggles.
 * `ref` points at the button that takes focus (the first pressed one, else the first enabled one).
 */
export const ToggleGroup = forwardRef<HTMLButtonElement, ToggleGroupProps>((props, ref) => {
  const { options, label, size = "md", className, onBlur } = props;
  const [internal, setInternal] = useState<string | string[] | undefined>(
    props.defaultValue ?? (props.multiple ? [] : options[0]?.value)
  );
  const current = props.value ?? internal;
  const isOn = (v: string) => (Array.isArray(current) ? current.includes(v) : current === v);
  const focusValue = options.find((o) => isOn(o.value) && !o.disabled)?.value ?? options.find((o) => !o.disabled)?.value;

  const toggle = (v: string) => {
    if (props.multiple) {
      const list = (current as string[] | undefined) ?? [];
      const next = list.includes(v) ? list.filter((x) => x !== v) : [...list, v];
      if (props.value === undefined) setInternal(next);
      props.onValueChange?.(next);
    } else {
      if (props.value === undefined) setInternal(v);
      props.onValueChange?.(v);
    }
  };

  return (
    <div
      role="group"
      aria-label={label}
      className={cn("sh-toggle-group", size === "sm" && "sh-toggle-group--sm", className)}
      onBlur={onBlur && ((e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) onBlur(e); })}
    >
      {options.map((o) => (
        <button
          key={o.value}
          ref={o.value === focusValue ? ref : undefined}
          type="button"
          className="sh-toggle-group__item"
          aria-pressed={isOn(o.value)}
          disabled={o.disabled}
          onClick={() => toggle(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
});
ToggleGroup.displayName = "ToggleGroup";
