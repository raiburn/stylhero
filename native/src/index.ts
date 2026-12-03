// The `// Group` comments below are the sections of the docs site sidebar (ui/docs/extract.mjs).

// Theme
export {
  ThemeProvider,
  useTheme,
  createTheme,
  type Theme,
  type ThemeProviderProps,
  type FontResolver,
} from "./theme/ThemeProvider";
export * from "./theme/tokens";

// Core
export { Text, type TextProps, type TextVariant, type TextTone } from "./components/Text";
export { Stack, type StackProps } from "./components/Stack";
export { Button, MIN_TOUCH_TARGET, type ButtonProps, type ButtonVariant, type ButtonSize } from "./components/Button";
export { IconButton, type IconButtonProps } from "./components/IconButton";
export { Badge, type BadgeProps, type BadgeTone } from "./components/Badge";
export { Card, type CardProps } from "./components/Card";
export { ListItem, type ListItemProps } from "./components/ListItem";
export { Avatar, initials, type AvatarProps } from "./components/Avatar";
export { Divider, type DividerProps } from "./components/Divider";
export { useReducedMotion, useScreenReader } from "./a11y";

// Feedback
export { Spinner, type SpinnerProps } from "./components/Spinner";
export { ProgressBar, type ProgressBarProps } from "./components/ProgressBar";
export { Skeleton, type SkeletonProps } from "./components/Skeleton";
export { Alert, type AlertProps, type AlertTone } from "./components/Alert";
export { EmptyState, type EmptyStateProps } from "./components/EmptyState";
export { ToastProvider, useToast, type ToastProviderProps, type ToastOptions, type ToastApi, type ToastTone } from "./components/Toast";

// Inputs
export { TextField, type TextFieldProps } from "./components/TextField";
export { Textarea, type TextareaProps } from "./components/Textarea";
export { NumberInput, type NumberInputProps } from "./components/NumberInput";
export { Select, type SelectProps, type SelectOption } from "./components/Select";
export { DatePicker, type DatePickerProps } from "./components/DatePicker";
export { Slider, type SliderProps } from "./components/Slider";
export { Switch, type SwitchProps } from "./components/Switch";
export { Checkbox, type CheckboxProps } from "./components/Checkbox";
export { RadioGroup, type RadioGroupProps, type RadioOption } from "./components/RadioGroup";
export { Chip, type ChipProps } from "./components/Chip";
export { SegmentedControl, type SegmentedControlProps, type Segment } from "./components/SegmentedControl";

// Navigation
export { Tabs, type TabsProps, type TabItem } from "./components/Tabs";
export { Accordion, type AccordionProps, type AccordionItem } from "./components/Accordion";
export { Stepper, type StepperProps } from "./components/Stepper";

// Overlays
export { Dialog, type DialogProps } from "./components/Dialog";
export { BottomSheet, type BottomSheetProps } from "./components/BottomSheet";
