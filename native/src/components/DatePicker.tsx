import { useEffect, useMemo, useRef, useState, type ComponentRef, type ReactElement } from "react";
import { AccessibilityInfo, Pressable, View, type StyleProp, type ViewStyle } from "react-native";
import { dirSign } from "../a11y";
import { useTheme } from "../theme/ThemeProvider";
import { BottomSheet } from "./BottomSheet";
import { IconButton } from "./IconButton";
import { Text } from "./Text";

export type DatePickerProps = {
  /** Visible label, also read by screen readers. */
  label: string;
  /** The chosen day, or null. Only the date part is used. */
  value: Date | null;
  /** Called with the chosen day at local midnight. */
  onChange: (date: Date) => void;
  /** Earliest and latest days that can be chosen. */
  min?: Date;
  max?: Date;
  /** Days that can't be chosen besides those outside min/max, e.g. weekends. */
  isDateDisabled?: (date: Date) => boolean;
  /** Shown while nothing is chosen. Default "Choose a date". */
  placeholder?: string;
  hint?: string;
  /** Error message. Turns the border red and is read with the field. */
  error?: string;
  disabled?: boolean;
  /** BCP 47 locale for month, weekday and date names. Default: the device's. */
  locale?: string;
  /** 0 = Sunday (default), 1 = Monday, … */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  /** Text for the chosen date in the field. Default: medium date in `locale` ("Dec 1, 2026"). */
  formatDate?: (date: Date) => string;
  /** Spoken names of the month buttons. Default "Previous month" / "Next month". */
  previousMonthLabel?: string;
  nextMonthLabel?: string;
  /** Extra space under the calendar, e.g. the bottom safe-area inset. */
  bottomInset?: number;
  testID?: string;
  style?: StyleProp<ViewStyle>;
};

/** Local midnight of the same day. */
export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const sameDay = (a: Date | null | undefined, b: Date | null | undefined) =>
  Boolean(a && b) && a!.getFullYear() === b!.getFullYear() && a!.getMonth() === b!.getMonth() && a!.getDate() === b!.getDate();
/** First day of the month `n` months after `d`'s month. */
export const addMonths = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth() + n, 1);

/**
 * The days of a month laid out in weeks: 42 cells (6 weeks, so the calendar
 * doesn't change height between months), null where the cell belongs to
 * another month.
 */
export function monthGrid(year: number, month: number, weekStartsOn = 0): (Date | null)[] {
  const lead = (new Date(year, month, 1).getDay() - weekStartsOn + 7) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  return Array.from({ length: 42 }, (_, i) => {
    const day = i - lead + 1;
    return day >= 1 && day <= days ? new Date(year, month, day) : null;
  });
}

/**
 * Pick a day from a calendar. The field opens a bottom sheet with one month at
 * a time; every day is a button named with its full date ("Tuesday, December
 * 1, 2026"), and the month heading is announced when it changes. Choosing a
 * day closes the sheet and puts screen reader focus back on the field.
 */
export function DatePicker({
  label,
  value,
  onChange,
  min,
  max,
  isDateDisabled,
  placeholder = "Choose a date",
  hint,
  error,
  disabled,
  locale,
  weekStartsOn = 0,
  formatDate,
  previousMonthLabel = "Previous month",
  nextMonthLabel = "Next month",
  bottomInset,
  testID,
  style,
}: DatePickerProps): ReactElement {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const minDay = min ? startOfDay(min) : undefined;
  const maxDay = max ? startOfDay(max) : undefined;
  const initialMonth = () => {
    let d = value ?? new Date();
    if (minDay && d < minDay) d = minDay;
    if (maxDay && d > maxDay) d = maxDay;
    return addMonths(d, 0);
  };
  const [month, setMonth] = useState(initialMonth);
  const field = useRef<ComponentRef<typeof View>>(null);
  const wasOpen = useRef(false);

  const fmt = useMemo(
    () => ({
      field: new Intl.DateTimeFormat(locale, { dateStyle: "medium" }),
      day: new Intl.DateTimeFormat(locale, { weekday: "long", year: "numeric", month: "long", day: "numeric" }),
      month: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
      weekday: new Intl.DateTimeFormat(locale, { weekday: "short" }),
    }),
    [locale]
  );

  // RN doesn't move focus back out of a closed modal; send it to the field
  useEffect(() => {
    if (wasOpen.current && !open && field.current) {
      const node = field.current;
      const t = setTimeout(() => AccessibilityInfo.sendAccessibilityEvent?.(node, "focus"), 350);
      wasOpen.current = open;
      return () => clearTimeout(t);
    }
    wasOpen.current = open;
  }, [open]);

  const dayOff = (d: Date) => Boolean((minDay && d < minDay) || (maxDay && d > maxDay) || isDateDisabled?.(d));
  const canPrev = !minDay || addMonths(month, -1) >= addMonths(minDay, 0);
  const canNext = !maxDay || addMonths(month, 1) <= maxDay;
  const today = startOfDay(new Date());
  const cells = monthGrid(month.getFullYear(), month.getMonth(), weekStartsOn);
  // weekday names for the header row, from any week (Jan 4 2026 is a Sunday)
  const weekdays = Array.from({ length: 7 }, (_, i) => fmt.weekday.format(new Date(2026, 0, 4 + ((i + weekStartsOn) % 7))));
  const text = value ? (formatDate ?? fmt.field.format)(value) : undefined;
  const message = error ?? hint;
  const borderColor = error ? theme.colors.danger : open ? theme.colors.primary : theme.colors.lineStrong;
  const rtl = dirSign() === -1;

  return (
    <View style={[{ gap: theme.spacing[2] }, style]}>
      <Text style={[theme.text("small", "600"), { color: theme.colors.ink }]} importantForAccessibility="no" accessibilityElementsHidden>
        {label}
      </Text>
      <Pressable
        ref={field}
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: text ?? "Not chosen" }}
        accessibilityHint={message}
        accessibilityState={{ disabled: Boolean(disabled), expanded: open }}
        aria-haspopup="dialog"
        aria-invalid={error ? true : undefined}
        disabled={disabled}
        onPress={() => {
          setMonth(initialMonth());
          setOpen(true);
        }}
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          minHeight: 44,
          paddingHorizontal: theme.spacing[3],
          paddingVertical: theme.spacing[2],
          gap: theme.spacing[2],
          backgroundColor: pressed ? theme.colors.surfaceSunken : theme.colors.surfaceRaised,
          borderWidth: open || error ? 2 : 1,
          margin: open || error ? 0 : 1,
          borderColor,
          borderRadius: theme.radius.md,
          opacity: disabled ? 0.6 : 1,
        })}
      >
        <Text style={{ flex: 1, color: text ? theme.colors.ink : theme.colors.inkMuted }} maxFontSizeMultiplier={2}>
          {text ?? placeholder}
        </Text>
        <CalendarIcon color={theme.colors.inkMuted} />
      </Pressable>
      {message ? (
        <Text variant="small" tone={error ? "danger" : "muted"} accessibilityLiveRegion={error ? "polite" : "none"} importantForAccessibility={error ? "yes" : "no"}>
          {message}
        </Text>
      ) : null}

      <BottomSheet visible={open} onClose={() => setOpen(false)} title={label} bottomInset={bottomInset} testID={testID ? `${testID}-sheet` : undefined}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: theme.spacing[2] }}>
          <IconButton accessibilityLabel={previousMonthLabel} disabled={!canPrev} onPress={() => setMonth(addMonths(month, -1))}>
            <Arrow>{rtl ? "›" : "‹"}</Arrow>
          </IconButton>
          {/* announced when it changes, so screen reader users know where the month buttons took them */}
          <Text variant="strong" accessibilityRole="header" accessibilityLiveRegion="polite" maxFontSizeMultiplier={1.5}>
            {fmt.month.format(month)}
          </Text>
          <IconButton accessibilityLabel={nextMonthLabel} disabled={!canNext} onPress={() => setMonth(addMonths(month, 1))}>
            <Arrow>{rtl ? "‹" : "›"}</Arrow>
          </IconButton>
        </View>

        {/* each day's name says its weekday, so this row is only for sighted users */}
        <View style={{ flexDirection: "row" }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          {weekdays.map((w) => (
            <Text key={w} variant="small" maxFontSizeMultiplier={1.3} style={{ flex: 1, textAlign: "center" }}>
              {w}
            </Text>
          ))}
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
          {cells.map((d, i) => {
            if (!d) return <View key={`empty-${i}`} style={{ width: `${100 / 7}%`, height: 44 }} />;
            const selected = sameDay(d, value);
            const isToday = sameDay(d, today);
            const off = dayOff(d);
            return (
              <Pressable
                key={d.getDate()}
                accessibilityRole="button"
                accessibilityLabel={fmt.day.format(d)}
                accessibilityHint={isToday ? "Today" : undefined}
                accessibilityState={{ selected, disabled: off }}
                disabled={off}
                onPress={() => {
                  if (!selected) onChange(startOfDay(d));
                  setOpen(false);
                }}
                style={{ width: `${100 / 7}%`, height: 44, alignItems: "center", justifyContent: "center" }}
              >
                {({ pressed }) => (
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 20,
                      alignItems: "center",
                      justifyContent: "center",
                      borderWidth: isToday && !selected ? 1 : 0,
                      borderColor: theme.colors.primary,
                      backgroundColor: selected ? theme.colors.primary : pressed ? theme.colors.surfaceSunken : "transparent",
                      opacity: off ? 0.4 : 1,
                    }}
                  >
                    <Text
                      maxFontSizeMultiplier={1.5}
                      style={[theme.text("body", selected || isToday ? "700" : "400"), { color: selected ? theme.colors.onPrimary : theme.colors.ink }, off && { textDecorationLine: "line-through" }]}
                    >
                      {d.getDate()}
                    </Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </View>
      </BottomSheet>
    </View>
  );
}

function Arrow({ children }: { children: string }) {
  const theme = useTheme();
  return (
    <Text maxFontSizeMultiplier={1.5} style={[theme.text("h2"), { color: theme.colors.primary }]}>
      {children}
    </Text>
  );
}

/** A small calendar drawn with views, so no icon library is needed. */
function CalendarIcon({ color }: { color: string }) {
  return (
    <View importantForAccessibility="no" accessibilityElementsHidden style={{ width: 18, height: 16, borderWidth: 2, borderTopWidth: 5, borderColor: color, borderRadius: 3 }} />
  );
}
