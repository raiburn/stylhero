---
"@stylhero/ui": minor
---

Form library support (react-hook-form and others):

- `ref` on every form field that didn't take one: `Combobox`, `DatePicker`, `DateRangePicker`, `DateTimePicker`, `TimePicker`, `RadioGroup`, `CheckboxGroup`, `ToggleGroup`, `Rating` and `FieldSet`. It points at the element that should receive focus (the text box, the field's button, or the checked/first option), so `setFocus` and "focus the first invalid field on submit" work, including on React 18.
- `onBlur` on `Combobox`, `TimePicker`, the date pickers, `NumberInput` and `ToggleGroup`, for touched/blur validation.
- `CheckboxGroup` takes `name` and submits each checked value in native forms.
- **Changed:** a single-value `Combobox` with `name` now submits the option's value in native forms. It used to submit the visible label.
- README: a forms section with which fields use `register` and which use `Controller`.
