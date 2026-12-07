import { createRef, useState, type ComponentRef } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { AccessibilityInfo, TextInput } from "react-native";
import { NumberInput, Select, Slider, Textarea } from "../src";
import { clampNumber, formatNumber, mentionsRange, parseNumber } from "../src/components/NumberInput";
import { snapToStep, valueAtPosition } from "../src/components/Slider";

const RESOLUTIONS = [
  { value: "1080p", label: "1080p" },
  { value: "1440p", label: "1440p", description: "Most popular" },
  { value: "4k", label: "4K", disabled: true },
] as const;
type Res = (typeof RESOLUTIONS)[number]["value"];

describe("Select", () => {
  function Harness({ onChange = () => {} }: { onChange?: (v: Res) => void }) {
    const [value, setValue] = useState<Res>();
    return (
      <Select
        label="Resolution"
        options={[...RESOLUTIONS]}
        value={value}
        onChange={(v) => {
          setValue(v);
          onChange(v);
        }}
        hint="Pick your monitor"
        testID="res"
      />
    );
  }

  it("is a labelled button that says nothing is chosen yet", async () => {
    await render(<Harness />);
    const field = screen.getByRole("button", { name: "Resolution" });
    expect(field).toHaveAccessibilityValue({ text: "Not chosen" });
    expect(field.props.accessibilityHint).toBe("Pick your monitor");
    expect(field).not.toBeExpanded();
    expect(screen.getByText("Choose…")).toBeOnTheScreen();
  });

  it("opens a sheet of radios, and choosing one closes it and shows the value", async () => {
    const onChange = jest.fn();
    await render(<Harness onChange={onChange} />);
    await fireEvent.press(screen.getByRole("button", { name: "Resolution" }));

    expect(screen.getByRole("button", { name: "Resolution" })).toBeExpanded();
    const option = await screen.findByRole("radio", { name: "1440p" });
    expect(option).not.toBeChecked();
    expect(option.props.accessibilityHint).toBe("Most popular");
    expect(option.props["aria-posinset"]).toBe(2);
    expect(option.props["aria-setsize"]).toBe(3);
    expect(screen.getByRole("radio", { name: "4K" })).toBeDisabled();

    await fireEvent.press(option);
    expect(onChange).toHaveBeenCalledWith("1440p");
    const field = screen.getByRole("button", { name: "Resolution" });
    expect(field).toHaveAccessibilityValue({ text: "1440p" });
    expect(field).not.toBeExpanded();
  });

  it("puts screen reader focus back on the field after closing", async () => {
    jest.useFakeTimers();
    const send = jest.spyOn(AccessibilityInfo, "sendAccessibilityEvent").mockImplementation(() => {});
    await render(<Harness />);
    await fireEvent.press(screen.getByRole("button", { name: "Resolution" }));
    await fireEvent.press(await screen.findByRole("radio", { name: "1080p" }));
    await act(() => jest.advanceTimersByTime(400));
    expect(send).toHaveBeenCalledWith(expect.anything(), "focus");
    send.mockRestore();
    jest.useRealTimers();
  });

  it("marks an error as invalid and reads it as the hint", async () => {
    await render(<Select label="Resolution" options={[...RESOLUTIONS]} onChange={() => {}} error="Choose a resolution" />);
    const field = screen.getByRole("button", { name: "Resolution" });
    expect(field.props["aria-invalid"]).toBe(true);
    expect(field.props.accessibilityHint).toBe("Choose a resolution");
  });
});

describe("NumberInput", () => {
  function Harness({ initial = 2, onChange = () => {} }: { initial?: number | null; onChange?: (v: number | null) => void }) {
    const [value, setValue] = useState<number | null>(initial);
    return (
      <NumberInput
        label="Quantity"
        value={value}
        onChange={(v) => {
          setValue(v);
          onChange(v);
        }}
        min={1}
        max={5}
        testID="qty"
      />
    );
  }

  it("steps with labelled buttons, announces the value and stops at the bounds", async () => {
    const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => {});
    await render(<Harness initial={4} />);
    const plus = screen.getByRole("button", { name: "Increase Quantity" });
    await fireEvent.press(plus);
    expect(screen.getByTestId("qty")).toHaveDisplayValue("5");
    expect(announce).toHaveBeenLastCalledWith("5");
    expect(screen.getByRole("button", { name: "Increase Quantity" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Decrease Quantity" })).toBeEnabled();
    announce.mockRestore();
  });

  it("passes a ref to the text input, so forms can focus it", async () => {
    const ref = createRef<ComponentRef<typeof TextInput>>();
    await render(<NumberInput ref={ref} label="Budget" value={null} onChange={() => {}} />);
    expect(ref.current).toBeTruthy();
    expect(typeof ref.current?.focus).toBe("function");
  });

  it("passes announceError through to the field", async () => {
    await render(<NumberInput label="Budget" value={null} onChange={() => {}} error="Enter your budget" announceError={false} />);
    expect(screen.getByText("Enter your budget").props.accessibilityLiveRegion).toBe("none");
  });

  it("says its range in the hint", async () => {
    await render(<Harness />);
    expect(screen.getByLabelText("Quantity").props.accessibilityHint).toBe("From 1 to 5");
  });

  it("doesn't repeat the range when the hint already says it", async () => {
    const { rerender } = await render(
      <NumberInput label="Budget" value={1500} onChange={() => {}} min={500} max={10000} hint="From $500 to $10,000" />
    );
    expect(screen.getByLabelText("Budget").props.accessibilityHint).toBe("From $500 to $10,000");
    // a hint about something else still gets the range
    await rerender(<NumberInput label="Budget" value={1500} onChange={() => {}} min={500} max={10000} hint="Before tax" />);
    expect(screen.getByLabelText("Budget").props.accessibilityHint).toBe("Before tax. From 500 to 10000");
    // an error replaces the hint, so the range comes back unless the error says it
    await rerender(<NumberInput label="Budget" value={1500} onChange={() => {}} min={500} max={10000} hint="From $500 to $10,000" error="Too high" />);
    expect(screen.getByLabelText("Budget").props.accessibilityHint).toBe("Too high. From 500 to 10000");
  });

  it("finds the limits in a hint's numbers", () => {
    expect(mentionsRange("From $500 to $10,000", 500, 10000)).toBe(true);
    expect(mentionsRange("From 1 to 50% of the price", 1, 50)).toBe(true);
    expect(mentionsRange("Up to 10 items", 1, 10)).toBe(false);
    expect(mentionsRange("At least 0.5 kg", 0.5)).toBe(true);
    expect(mentionsRange("Between 10 and 100", 1, 100)).toBe(false);
    expect(mentionsRange("De 500 a 10\u00a0000 $", 500, 10000)).toBe(true);
    expect(mentionsRange("Any number")).toBe(false);
  });

  it("passes typed numbers through and clamps on blur", async () => {
    const onChange = jest.fn();
    await render(<Harness onChange={onChange} />);
    const input = screen.getByTestId("qty");
    await fireEvent.changeText(input, "9");
    expect(onChange).toHaveBeenLastCalledWith(9);
    await fireEvent(input, "blur");
    expect(onChange).toHaveBeenLastCalledWith(5);
    expect(input).toHaveDisplayValue("5");
  });

  it("puts the last value back when the text isn't a number, and allows empty", async () => {
    const onChange = jest.fn();
    await render(<Harness onChange={onChange} />);
    const input = screen.getByTestId("qty");
    await fireEvent.changeText(input, "-");
    expect(onChange).not.toHaveBeenCalled();
    await fireEvent(input, "blur");
    expect(input).toHaveDisplayValue("2");
    await fireEvent.changeText(input, "");
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it("starts at min when stepping from empty", async () => {
    await render(<Harness initial={null} />);
    await fireEvent.press(screen.getByRole("button", { name: "Increase Quantity" }));
    expect(screen.getByTestId("qty")).toHaveDisplayValue("1");
  });

  it("keeps finer typed values with precision, without padding whole numbers", async () => {
    const onChange = jest.fn();
    function Pct() {
      const [v, setV] = useState<number | null>(5);
      return <NumberInput label="Minimum drop" value={v} onChange={(n) => { setV(n); onChange(n); }} min={1} max={90} precision={1} testID="pct" />;
    }
    await render(<Pct />);
    const input = screen.getByTestId("pct");
    expect(input).toHaveDisplayValue("5");
    expect(input.props.keyboardType).toBe("decimal-pad");
    await fireEvent.changeText(input, "2,54");
    await fireEvent(input, "blur");
    expect(onChange).toHaveBeenLastCalledWith(2.5);
    expect(input).toHaveDisplayValue("2.5");
    await fireEvent.press(screen.getByRole("button", { name: "Increase Minimum drop" }));
    expect(input).toHaveDisplayValue("3.5");
  });

  it("parses and rounds", () => {
    expect(parseNumber("1,5")).toBe(1.5);
    expect(parseNumber(" 12 ")).toBe(12);
    expect(parseNumber("")).toBeNull();
    expect(parseNumber("1.2.3")).toBeUndefined();
    expect(clampNumber(0.1 + 0.2, { step: 0.1 })).toBe(0.3);
    expect(clampNumber(-3, { min: 0 })).toBe(0);
    expect(clampNumber(2.54, { step: 1, precision: 1 })).toBe(2.5);
    expect(formatNumber(1.5, 2, 2)).toBe("1.50");
    expect(formatNumber(5, 1, 0)).toBe("5");
    expect(formatNumber(2.5, 2, 0)).toBe("2.5");
  });
});

describe("Slider", () => {
  it("is adjustable with a formatted value", async () => {
    await render(<Slider label="Budget" value={1500} min={500} max={5000} step={50} formatValue={(v) => `$${v}`} onChange={() => {}} />);
    const slider = screen.getByRole("adjustable", { name: "Budget" });
    expect(slider).toHaveAccessibilityValue({ min: 500, max: 5000, now: 1500, text: "$1500" });
    // also shown next to the label (hidden from screen readers, which read the slider's value)
    expect(screen.getByText("$1500", { includeHiddenElements: true })).toBeOnTheScreen();
  });

  it("moves by about a tenth of a long range per screen reader swipe", async () => {
    const onChange = jest.fn();
    const onChangeEnd = jest.fn();
    await render(<Slider label="Budget" value={1500} min={500} max={5000} step={50} onChange={onChange} onChangeEnd={onChangeEnd} />);
    const slider = screen.getByRole("adjustable", { name: "Budget" });
    await fireEvent(slider, "accessibilityAction", { nativeEvent: { actionName: "increment" } });
    expect(onChange).toHaveBeenLastCalledWith(1950);
    expect(onChangeEnd).toHaveBeenLastCalledWith(1950);
    await fireEvent(slider, "accessibilityAction", { nativeEvent: { actionName: "decrement" } });
    expect(onChange).toHaveBeenLastCalledWith(1050);
  });

  it("moves by one step on a short range, and not past the ends", async () => {
    const onChange = jest.fn();
    await render(<Slider label="Rating" value={5} min={1} max={5} onChange={onChange} />);
    const slider = screen.getByRole("adjustable", { name: "Rating" });
    await fireEvent(slider, "accessibilityAction", { nativeEvent: { actionName: "increment" } });
    expect(onChange).not.toHaveBeenCalled();
    await fireEvent(slider, "accessibilityAction", { nativeEvent: { actionName: "decrement" } });
    expect(onChange).toHaveBeenCalledWith(4);
  });

  it("ignores swipes when disabled", async () => {
    const onChange = jest.fn();
    await render(<Slider label="Volume" value={50} disabled onChange={onChange} />);
    const slider = screen.getByRole("adjustable", { name: "Volume" });
    expect(slider).toBeDisabled();
    await fireEvent(slider, "accessibilityAction", { nativeEvent: { actionName: "increment" } });
    expect(onChange).not.toHaveBeenCalled();
  });

  it("maps a touch position to a snapped value", () => {
    expect(valueAtPosition(150, 300, 0, 100, 10)).toBe(50);
    expect(valueAtPosition(-20, 300, 0, 100, 10)).toBe(0);
    expect(valueAtPosition(400, 300, 0, 100, 10)).toBe(100);
    expect(valueAtPosition(10, 0, 0, 100, 10)).toBe(0);
    expect(snapToStep(0.34, 0, 1, 0.1)).toBe(0.3);
    expect(snapToStep(530, 500, 5000, 50)).toBe(550);
  });
});

describe("Textarea", () => {
  it("is multi-line, says its limit and shows a count", async () => {
    await render(<Textarea label="Notes" hint="Anything we should know" value="Hello" maxLength={200} onChangeText={() => {}} />);
    const input = screen.getByLabelText("Notes");
    expect(input.props.multiline).toBe(true);
    expect(input.props.maxLength).toBe(200);
    expect(input.props.accessibilityHint).toBe("Anything we should know. Up to 200 characters");
    expect(screen.getByText("5/200", { includeHiddenElements: true })).toBeOnTheScreen();
  });

  it("hides the count with showCount={false}", async () => {
    await render(<Textarea label="Notes" value="Hi" maxLength={50} showCount={false} onChangeText={() => {}} />);
    expect(screen.queryByText("2/50", { includeHiddenElements: true })).toBeNull();
    expect(screen.getByLabelText("Notes").props.accessibilityHint).toBe("Up to 50 characters");
  });
});
