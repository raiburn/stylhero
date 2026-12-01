import type { ReactElement } from "react";
import { useTheme } from "../theme/ThemeProvider";
import { TextField, type TextFieldProps } from "./TextField";

export type TextareaProps = Omit<TextFieldProps, "multiline" | "leading" | "trailing" | "counter" | "numberOfLines"> & {
  /** Visible height in lines before the field scrolls. Default 4. */
  rows?: number;
  /**
   * With `maxLength`, show a "12/200" count under the field. Default true.
   * Screen readers hear the limit in the hint instead of the running count.
   */
  showCount?: boolean;
};

/**
 * Multi-line text field: same label, hint and error behavior as `TextField`,
 * a taller input that starts at the top, and an optional character count.
 */
export function Textarea({ rows = 4, showCount = true, maxLength, value, defaultValue, hint, inputStyle, ...props }: TextareaProps): ReactElement {
  const theme = useTheme();
  const lineHeight = theme.text("body").lineHeight ?? 24;
  const length = (value ?? defaultValue ?? "").length;
  const limit = maxLength ? `Up to ${maxLength} characters` : undefined;

  return (
    <TextField
      {...props}
      multiline
      value={value}
      defaultValue={defaultValue}
      maxLength={maxLength}
      hint={hint && limit ? `${hint}. ${limit}` : (hint ?? limit)}
      counter={maxLength && showCount ? `${length}/${maxLength}` : undefined}
      textAlignVertical="top"
      inputStyle={[{ minHeight: lineHeight * rows + theme.spacing[2] * 2, maxHeight: lineHeight * Math.max(rows * 2, 8) }, inputStyle]}
    />
  );
}
