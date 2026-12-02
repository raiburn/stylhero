import { useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { AccessibilityInfo } from "react-native";
import { DatePicker } from "../src";
import { addMonths, monthGrid, sameDay } from "../src/components/DatePicker";

beforeEach(() => {
  jest.useFakeTimers({ now: new Date(2026, 11, 1, 10, 30), doNotFake: ["nextTick", "setImmediate"] });
});
afterEach(() => jest.useRealTimers());

function Harness(props: Partial<React.ComponentProps<typeof DatePicker>> & { initial?: Date | null; spy?: (d: Date) => void }) {
  const { initial = null, spy = () => {}, ...rest } = props;
  const [value, setValue] = useState<Date | null>(initial);
  return (
    <DatePicker
      label="Delivery date"
      locale="en-US"
      value={value}
      onChange={(d) => {
        setValue(d);
        spy(d);
      }}
      testID="date"
      {...rest}
    />
  );
}

const open = async () => fireEvent.press(screen.getByRole("button", { name: "Delivery date" }));

describe("DatePicker", () => {
  it("is a labelled button that says nothing is chosen yet", async () => {
    await render(<Harness hint="We deliver Monday to Friday" />);
    const field = screen.getByRole("button", { name: "Delivery date" });
    expect(field).toHaveAccessibilityValue({ text: "Not chosen" });
    expect(field.props.accessibilityHint).toBe("We deliver Monday to Friday");
    expect(screen.getByText("Choose a date")).toBeOnTheScreen();
  });

  it("opens on the current month with full-date day names and marks today", async () => {
    await render(<Harness />);
    await open();
    expect(await screen.findByRole("header", { name: "December 2026" })).toBeOnTheScreen();
    const today = screen.getByRole("button", { name: "Tuesday, December 1, 2026" });
    expect(today.props.accessibilityHint).toBe("Today");
    expect(screen.getByRole("button", { name: "Thursday, December 31, 2026" })).toBeOnTheScreen();
  });

  it("chooses a day, closes, shows it in the field and returns focus", async () => {
    const send = jest.spyOn(AccessibilityInfo, "sendAccessibilityEvent").mockImplementation(() => {});
    const spy = jest.fn();
    await render(<Harness spy={spy} />);
    await open();
    await fireEvent.press(await screen.findByRole("button", { name: "Friday, December 18, 2026" }));
    expect(spy).toHaveBeenCalledWith(new Date(2026, 11, 18));
    const field = screen.getByRole("button", { name: "Delivery date" });
    expect(field).toHaveAccessibilityValue({ text: "Dec 18, 2026" });
    expect(field).not.toBeExpanded();
    await act(() => jest.advanceTimersByTime(400));
    expect(send).toHaveBeenCalledWith(expect.anything(), "focus");
    send.mockRestore();
  });

  it("opens on the chosen day's month and marks it selected", async () => {
    await render(<Harness initial={new Date(2027, 2, 5)} />);
    await open();
    expect(await screen.findByRole("header", { name: "March 2027" })).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Friday, March 5, 2027" })).toBeSelected();
  });

  it("moves between months and stops at min and max", async () => {
    await render(<Harness min={new Date(2026, 10, 20)} max={new Date(2027, 0, 10)} />);
    await open();
    const prev = await screen.findByRole("button", { name: "Previous month" });
    await fireEvent.press(prev);
    expect(screen.getByRole("header", { name: "November 2026" })).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Previous month" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Thursday, November 19, 2026" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Friday, November 20, 2026" })).toBeEnabled();

    await fireEvent.press(screen.getByRole("button", { name: "Next month" }));
    await fireEvent.press(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByRole("header", { name: "January 2027" })).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Next month" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Monday, January 11, 2027" })).toBeDisabled();
  });

  it("disables days with isDateDisabled", async () => {
    const weekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;
    const spy = jest.fn();
    await render(<Harness isDateDisabled={weekend} spy={spy} />);
    await open();
    const saturday = await screen.findByRole("button", { name: "Saturday, December 5, 2026" });
    expect(saturday).toBeDisabled();
    await fireEvent.press(saturday);
    expect(spy).not.toHaveBeenCalled();
  });

  it("uses the locale and a custom format", async () => {
    await render(<Harness locale="es-MX" initial={new Date(2026, 11, 1)} formatDate={(d) => d.toISOString().slice(0, 10)} />);
    expect(screen.getByRole("button", { name: "Delivery date" })).toHaveAccessibilityValue({ text: "2026-12-01" });
    await open();
    expect(await screen.findByRole("header", { name: "diciembre de 2026" })).toBeOnTheScreen();
  });

  it("marks an error as invalid and reads it as the hint", async () => {
    await render(<Harness error="Choose a delivery date" />);
    const field = screen.getByRole("button", { name: "Delivery date" });
    expect(field.props["aria-invalid"]).toBe(true);
    expect(field.props.accessibilityHint).toBe("Choose a delivery date");
  });
});

describe("date helpers", () => {
  it("lays a month out in 6 weeks from the chosen first weekday", () => {
    // December 2026 starts on a Tuesday
    const sunday = monthGrid(2026, 11, 0);
    expect(sunday).toHaveLength(42);
    expect(sunday.slice(0, 2)).toEqual([null, null]);
    expect(sunday[2]).toEqual(new Date(2026, 11, 1));
    expect(sunday.filter(Boolean)).toHaveLength(31);
    const monday = monthGrid(2026, 11, 1);
    expect(monday[1]).toEqual(new Date(2026, 11, 1));
  });

  it("adds months across years and compares days", () => {
    expect(addMonths(new Date(2026, 11, 31), 1)).toEqual(new Date(2027, 0, 1));
    expect(addMonths(new Date(2026, 0, 31), -1)).toEqual(new Date(2025, 11, 1));
    expect(sameDay(new Date(2026, 11, 1, 23), new Date(2026, 11, 1, 1))).toBe(true);
    expect(sameDay(null, new Date())).toBe(false);
  });
});
