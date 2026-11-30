"use client";

import { forwardRef, useEffect, useId, useRef, useState, type FocusEventHandler, type ReactNode } from "react";
import {
  autoUpdate, flip, offset, size, useDismiss, useFloating, useInteractions, useListNavigation, useMergeRefs, useRole, FloatingPortal,
} from "@floating-ui/react";
import { cn } from "../cn";
import { CheckIcon, XIcon } from "../icons";
import { Field, useField, type FieldProps } from "./Field";

export type ComboboxOption = { value: string; label: string; hint?: string };

type ComboboxCommon = FieldProps & {
  /**
   * The options to pick from. With `loadOptions`, optional: pass the already selected
   * option(s) here so their labels show before anything has loaded.
   */
  options?: Array<ComboboxOption | string>;
  /**
   * Loads the options for what's typed, e.g. from your API. Runs once typing pauses
   * (`debounceMs`); out-of-date requests are aborted through `signal` and their results ignored.
   * The results are shown as they come: filter them on the server.
   */
  loadOptions?: (query: string, signal: AbortSignal) => Promise<Array<ComboboxOption | string>>;
  /** With `loadOptions`: milliseconds to wait after the last keystroke. */
  debounceMs?: number;
  /** With `loadOptions`: don't load until this many characters are typed. */
  minQueryLength?: number;
  /** With `loadOptions`: shown while options load. */
  loadingText?: ReactNode;
  /** With `loadOptions`: shown when `loadOptions` rejects. */
  loadErrorText?: ReactNode;
  placeholder?: string;
  /** Shown when nothing matches. */
  emptyText?: ReactNode;
  id?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
  /** Runs when the text box loses focus (react-hook-form's `field.onBlur`). */
  onBlur?: FocusEventHandler<HTMLInputElement>;
};
type ComboboxSingle = ComboboxCommon & {
  multiple?: false;
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
};
type ComboboxMultiple = ComboboxCommon & {
  /** Pick several; they show as chips in the field (MUI's Autocomplete multiple / Select multiple). */
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
};
export type ComboboxProps = ComboboxSingle | ComboboxMultiple;

const normalize = (o: ComboboxOption | string): ComboboxOption => (typeof o === "string" ? { value: o, label: o } : o);
const toList = (v: string | string[] | null | undefined) => (v == null ? [] : Array.isArray(v) ? v : [v]);

/**
 * Text input with a filtered list of options (MUI calls it Autocomplete).
 * `ref` points at the text box. With `name`, native forms submit the option values (not the labels).
 * Give it `loadOptions` to search a server instead of a fixed list.
 */
export const Combobox = forwardRef<HTMLInputElement, ComboboxProps>((props, ref) => {
  const {
    options: raw = [], loadOptions, debounceMs = 250, minQueryLength = 0, loadingText = "Loading…", loadErrorText = "Couldn't load options",
    placeholder, emptyText = "No matches", id, name, disabled, label, hint, error, className, multiple, onBlur,
  } = props;
  const options = raw.map(normalize);
  const remote = loadOptions !== undefined;
  const { fieldId, message, controlProps } = useField(id, { hint, error });
  const listId = useId();
  const [internal, setInternal] = useState<string[]>(toList(props.defaultValue));
  const controlled = props.value !== undefined;
  const values = controlled ? toList(props.value) : internal;
  // labels of options seen in loaded results, so picked ones keep their label after the results change
  const known = useRef(new Map<string, ComboboxOption>());
  const find = (v: string) => options.find((o) => o.value === v) ?? known.current.get(v);
  const selected = values[0] === undefined ? undefined : find(values[0]);
  const [query, setQuery] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const listRef = useRef<Array<HTMLElement | null>>([]);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  const [loaded, setLoaded] = useState<ComboboxOption[]>([]);
  const [status, setStatus] = useState<"short" | "loading" | "error" | "done">("short");
  const load = useRef(loadOptions);
  load.current = loadOptions;
  const typed = (query ?? "").trim();
  useEffect(() => {
    if (!remote || !open) return;
    if (typed.length < minQueryLength) { setLoaded([]); setStatus("short"); return; }
    setStatus("loading");
    const controller = new AbortController();
    const timer = setTimeout(() => {
      load.current!(typed, controller.signal).then(
        (result) => {
          if (controller.signal.aborted) return;
          const next = result.map(normalize);
          for (const o of next) known.current.set(o.value, o);
          setLoaded(next);
          setStatus("done");
        },
        () => { if (!controller.signal.aborted) setStatus("error"); },
      );
    }, debounceMs);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [remote, open, typed, minQueryLength, debounceMs]);

  const q = query?.trim().toLowerCase();
  const filtered = remote ? (status === "done" ? loaded : []) : q ? options.filter((o) => o.label.toLowerCase().includes(q)) : options;
  const statusText = !remote || !open ? ""
    : status === "loading" ? loadingText
    : status === "error" ? loadErrorText
    : status === "short" ? `Type at least ${minQueryLength} characters`
    : loaded.length ? `${loaded.length} ${loaded.length === 1 ? "option" : "options"}` : emptyText;

  const { refs, floatingStyles, context } = useFloating({
    open,
    onOpenChange: (o) => {
      setOpen(o);
      if (!o) setQuery(null);
    },
    placement: "bottom-start",
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(4),
      flip({ padding: 8 }),
      size({
        padding: 8,
        apply({ rects, availableHeight, elements }) {
          Object.assign(elements.floating.style, {
            width: `${rects.reference.width}px`,
            maxHeight: `${Math.min(availableHeight, 288)}px`,
          });
        },
      }),
    ],
  });
  const wrapRefs = useMergeRefs([wrapRef, refs.setPositionReference]);
  const inputRef = useMergeRefs([refs.setReference, ref]);
  const { getReferenceProps, getFloatingProps, getItemProps } = useInteractions([
    useRole(context, { role: "listbox" }),
    useDismiss(context),
    useListNavigation(context, { listRef, activeIndex, onNavigate: setActiveIndex, virtual: true, loop: true }),
  ]);

  const commit = (next: string[]) => {
    if (!controlled) setInternal(next);
    if (props.multiple) props.onValueChange?.(next);
    else props.onValueChange?.(next[0] ?? null);
  };

  const choose = (o: ComboboxOption) => {
    if (multiple) {
      commit(values.includes(o.value) ? values.filter((v) => v !== o.value) : [...values, o.value]);
      setQuery(null);
      return;
    }
    commit([o.value]);
    setQuery(null);
    setActiveIndex(null);
    setOpen(false);
  };

  const input = (
    <input
      {...controlProps}
      {...getReferenceProps({
        ref: inputRef,
        className: multiple ? "sh-combobox__input" : "sh-input",
        disabled,
        placeholder: multiple && values.length ? undefined : placeholder,
        autoComplete: "off",
        "aria-autocomplete": "list",
        "aria-controls": open ? listId : undefined,
        value: query ?? (multiple ? "" : selected?.label ?? ""),
        onChange: (e: React.ChangeEvent<HTMLInputElement>) => {
          setQuery(e.target.value);
          setOpen(true);
          setActiveIndex(0);
          if (!multiple && e.target.value === "" && values.length) commit([]);
        },
        onClick: () => setOpen(true),
        onKeyDown: (e: React.KeyboardEvent) => {
          if (e.key === "Enter" && open && activeIndex !== null && filtered[activeIndex]) {
            e.preventDefault();
            choose(filtered[activeIndex]);
          }
          if (multiple && e.key === "Backspace" && !query && values.length) commit(values.slice(0, -1));
        },
        onBlur: (e: React.FocusEvent<HTMLInputElement>) => { setQuery(null); onBlur?.(e); },
      })}
    />
  );

  return (
    <Field fieldId={fieldId} label={label} message={message} error={error} className={className}>
      {multiple ? (
        <div
          ref={wrapRefs}
          className={cn("sh-input sh-combobox sh-combobox--multi", disabled && "sh-combobox--disabled")}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) { e.preventDefault(); wrapRef.current?.querySelector("input")?.focus(); setOpen(true); }
          }}
        >
          {values.map((v) => {
            const o = find(v);
            return (
              <span key={v} className="sh-combobox__tag">
                {o?.label ?? v}
                <button type="button" aria-label={`Remove ${o?.label ?? v}`} tabIndex={-1} disabled={disabled} onClick={() => commit(values.filter((x) => x !== v))}>
                  <XIcon />
                </button>
                {name && <input type="hidden" name={name} value={v} />}
              </span>
            );
          })}
          {input}
        </div>
      ) : (
        <div className="sh-select-wrap sh-combobox">
          {input}
          {name && <input type="hidden" name={name} value={values[0] ?? ""} />}
        </div>
      )}
      {remote && <span className="sh-visually-hidden" role="status">{statusText}</span>}
      {open && (
        <FloatingPortal>
          <div
            ref={refs.setFloating}
            id={listId}
            style={floatingStyles}
            className="sh-listbox"
            aria-multiselectable={multiple || undefined}
            aria-busy={(remote && status === "loading") || undefined}
            {...getFloatingProps()}
          >
            {remote && status !== "done" ? (
              <div className={cn("sh-listbox__empty", status === "loading" && "sh-listbox__loading", status === "error" && "sh-listbox__error")}>
                {status === "loading" && <span className="sh-spinner sh-spinner--sm" aria-hidden="true" />}
                {statusText}
              </div>
            ) : filtered.length === 0 && <div className="sh-listbox__empty">{emptyText}</div>}
            {filtered.map((o, i) => (
              <div
                key={o.value}
                id={`${listId}-${i}`}
                role="option"
                aria-selected={values.includes(o.value)}
                className={cn("sh-listbox__option", activeIndex === i && "sh-listbox__option--active")}
                {...getItemProps({
                  ref: (el: HTMLElement | null) => { listRef.current[i] = el; },
                  onClick: () => choose(o),
                  // keep focus in the input
                  onMouseDown: (e: React.MouseEvent) => e.preventDefault(),
                })}
              >
                <span className="sh-listbox__text">
                  {o.label}
                  {o.hint && <span className="sh-listbox__hint">{o.hint}</span>}
                </span>
                {values.includes(o.value) && <CheckIcon />}
              </div>
            ))}
          </div>
        </FloatingPortal>
      )}
    </Field>
  );
});
Combobox.displayName = "Combobox";
