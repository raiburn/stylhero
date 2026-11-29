"use client";

import { forwardRef, useId, useState, type FieldsetHTMLAttributes, type ReactNode } from "react";
import { cn } from "../cn";
import { Checkbox, Radio } from "./Checkbox";

export type FieldSetProps = FieldsetHTMLAttributes<HTMLFieldSetElement> & {
  /** The group's question, e.g. "Notify me by". */
  legend: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** Lay the options out side by side. */
  row?: boolean;
  children: ReactNode;
};

/** Groups related controls under one label (MUI's FormControl + FormLabel + FormGroup). */
export const FieldSet = forwardRef<HTMLFieldSetElement, FieldSetProps>(({ legend, hint, error, row, children, className, ...props }, ref) => {
  const id = useId();
  const message = error ?? hint;
  return (
    <fieldset ref={ref} className={cn("sh-fieldset", error ? "sh-field--error" : undefined, className)} aria-describedby={message ? id : undefined} {...props}>
      <legend className="sh-field__label">{legend}</legend>
      <div className={cn("sh-fieldset__options", row && "sh-fieldset__options--row")}>{children}</div>
      {message && <span id={id} className="sh-field__hint">{message}</span>}
    </fieldset>
  );
});
FieldSet.displayName = "FieldSet";

export type ChoiceOption = { value: string; label: ReactNode; hint?: ReactNode; disabled?: boolean };
const norm = (o: ChoiceOption | string): ChoiceOption => (typeof o === "string" ? { value: o, label: o } : o);

export type RadioGroupProps = Omit<FieldSetProps, "children" | "defaultValue"> & {
  options: Array<ChoiceOption | string>;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  name?: string;
};

/**
 * A set of radios: pick exactly one. Arrow keys move between them (native).
 * `ref` points at the radio that takes focus (the checked one, else the first enabled one),
 * so form libraries can focus the group, e.g. react-hook-form's `field.ref`.
 */
export const RadioGroup = forwardRef<HTMLInputElement, RadioGroupProps>(({ options, value, defaultValue, onValueChange, name, ...set }, ref) => {
  const auto = useId();
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;
  const opts = options.map(norm);
  const focusValue = opts.find((o) => o.value === current && !o.disabled)?.value ?? opts.find((o) => !o.disabled)?.value;
  return (
    <FieldSet {...set}>
      {opts.map((o) => (
        <Radio
          key={o.value}
          ref={o.value === focusValue ? ref : undefined}
          name={name ?? auto}
          value={o.value}
          label={o.label}
          hint={o.hint}
          disabled={o.disabled}
          checked={current === o.value}
          onChange={() => { if (value === undefined) setInternal(o.value); onValueChange?.(o.value); }}
        />
      ))}
    </FieldSet>
  );
});
RadioGroup.displayName = "RadioGroup";

export type CheckboxGroupProps = Omit<FieldSetProps, "children" | "defaultValue"> & {
  options: Array<ChoiceOption | string>;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** Adds a "Select all" checkbox on top (with the mixed state). */
  selectAll?: ReactNode;
  /** Submits each checked value under this name in native forms. */
  name?: string;
};

/**
 * A set of checkboxes: pick any number.
 * `ref` points at the first checkbox that can take focus ("Select all" when shown).
 */
export const CheckboxGroup = forwardRef<HTMLInputElement, CheckboxGroupProps>(({ options, value, defaultValue = [], onValueChange, selectAll, name, ...set }, ref) => {
  const [internal, setInternal] = useState(defaultValue);
  const current = value ?? internal;
  const opts = options.map(norm);
  const set_ = (next: string[]) => { if (value === undefined) setInternal(next); onValueChange?.(next); };
  const enabled = opts.filter((o) => !o.disabled).map((o) => o.value);
  const all = enabled.length > 0 && enabled.every((v) => current.includes(v));
  const firstEnabled = opts.find((o) => !o.disabled)?.value;
  return (
    <FieldSet {...set}>
      {selectAll && (
        <Checkbox
          ref={ref}
          label={selectAll}
          checked={all}
          indeterminate={!all && current.length > 0}
          onChange={() => set_(all ? current.filter((v) => !enabled.includes(v)) : [...new Set([...current, ...enabled])])}
        />
      )}
      {opts.map((o) => (
        <Checkbox
          key={o.value}
          ref={!selectAll && o.value === firstEnabled ? ref : undefined}
          name={name}
          value={o.value}
          label={o.label}
          hint={o.hint}
          disabled={o.disabled}
          checked={current.includes(o.value)}
          onChange={(e) => set_(e.target.checked ? [...current, o.value] : current.filter((v) => v !== o.value))}
          className={selectAll ? "sh-check--nested" : undefined}
        />
      ))}
    </FieldSet>
  );
});
CheckboxGroup.displayName = "CheckboxGroup";
