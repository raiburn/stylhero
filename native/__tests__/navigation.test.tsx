import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { StyleSheet, Text } from "react-native";

const flat = (el: { props: { style?: unknown } }) => StyleSheet.flatten(el.props.style as never) ?? {};
import { Accordion, Stepper, Tabs } from "../src";

const mockFontScale = { value: 1 };
jest.mock("react-native/Libraries/Utilities/useWindowDimensions", () => ({
  __esModule: true,
  default: () => ({ width: 390, height: 844, scale: 3, fontScale: mockFontScale.value }),
}));
afterEach(() => (mockFontScale.value = 1));

describe("Tabs", () => {
  type Section = "parts" | "games" | "notes";
  function Harness({ keepMounted, onChange = () => {} }: { keepMounted?: boolean; onChange?: (v: Section) => void }) {
    const [value, setValue] = useState<Section>("parts");
    return (
      <Tabs
        accessibilityLabel="Build sections"
        value={value}
        onChange={(v) => {
          setValue(v);
          onChange(v);
        }}
        keepMounted={keepMounted}
        testID="tabs"
        tabs={[
          { value: "parts", label: "Parts", content: <Text>Parts list</Text> },
          { value: "games", label: "Games", content: <Text>Games list</Text> },
          { value: "notes", label: "Notes", content: <Text>Notes text</Text>, disabled: true },
        ]}
      />
    );
  }

  it("marks the selected tab and says each tab's position", async () => {
    await render(<Harness />);
    const parts = screen.getByRole("tab", { name: "Parts" });
    expect(parts).toBeSelected();
    expect(parts.props["aria-posinset"]).toBe(1);
    expect(parts.props["aria-setsize"]).toBe(3);
    expect(screen.getByRole("tab", { name: "Games" })).not.toBeSelected();
    expect(screen.getByRole("tab", { name: "Notes" })).toBeDisabled();
  });

  it("shows only the selected tab's content and switches on press", async () => {
    const onChange = jest.fn();
    await render(<Harness onChange={onChange} />);
    expect(screen.getByText("Parts list")).toBeOnTheScreen();
    expect(screen.queryByText("Games list")).toBeNull();
    await fireEvent.press(screen.getByRole("tab", { name: "Games" }));
    expect(onChange).toHaveBeenCalledWith("games");
    expect(screen.getByText("Games list")).toBeOnTheScreen();
    expect(screen.queryByText("Parts list")).toBeNull();
    expect(screen.getByRole("tab", { name: "Games" })).toBeSelected();
  });

  it("keeps hidden panels mounted but out of reach with keepMounted", async () => {
    await render(<Harness keepMounted />);
    expect(screen.queryByText("Games list")).toBeNull();
    expect(screen.getByText("Games list", { includeHiddenElements: true })).toBeTruthy();
  });

  it("scrolls when there are more than three tabs, and shares the width otherwise", async () => {
    const tabs = ["A", "B", "C", "D"].map((v) => ({ value: v, label: v }));
    const { rerender } = await render(<Tabs tabs={tabs} value="A" onChange={() => {}} testID="t" />);
    // scrolling tabs size to their label; shared tabs split the width
    expect(flat(screen.getByRole("tab", { name: "A" })).flex).toBeUndefined();
    await rerender(<Tabs tabs={tabs.slice(0, 3)} value="A" onChange={() => {}} testID="t" />);
    expect(flat(screen.getByRole("tab", { name: "A" })).flex).toBe(1);
  });
});

describe("Accordion", () => {
  const items = [
    { value: "cpu", title: "Processor", subtitle: "Ryzen 7 9800X3D", content: <Text>CPU details</Text> },
    { value: "gpu", title: "Graphics card", content: <Text>GPU details</Text> },
    { value: "psu", title: "Power supply", content: <Text>PSU details</Text>, disabled: true },
  ];

  it("is a list of buttons that say whether they're expanded", async () => {
    await render(<Accordion items={items} />);
    const cpu = screen.getByRole("button", { name: "Processor, Ryzen 7 9800X3D" });
    expect(cpu).not.toBeExpanded();
    expect(screen.queryByText("CPU details")).toBeNull();
    await fireEvent.press(cpu);
    expect(screen.getByRole("button", { name: "Processor, Ryzen 7 9800X3D" })).toBeExpanded();
    expect(screen.getByText("CPU details")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Power supply" })).toBeDisabled();
  });

  it("opens one section at a time by default", async () => {
    await render(<Accordion items={items} defaultExpanded={["cpu"]} />);
    await fireEvent.press(screen.getByRole("button", { name: "Graphics card" }));
    expect(screen.getByText("GPU details")).toBeOnTheScreen();
    expect(screen.queryByText("CPU details")).toBeNull();
  });

  it("opens several with multiple, and closes on a second press", async () => {
    const onChange = jest.fn();
    await render(<Accordion items={items} multiple defaultExpanded={["cpu"]} onChange={onChange} />);
    await fireEvent.press(screen.getByRole("button", { name: "Graphics card" }));
    expect(onChange).toHaveBeenLastCalledWith(["cpu", "gpu"]);
    expect(screen.getByText("CPU details")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Graphics card" }));
    expect(onChange).toHaveBeenLastCalledWith(["cpu"]);
    expect(screen.queryByText("GPU details")).toBeNull();
  });

  it("follows `expanded` when controlled", async () => {
    const onChange = jest.fn();
    await render(<Accordion items={items} expanded={["gpu"]} onChange={onChange} />);
    expect(screen.getByText("GPU details")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: "Processor, Ryzen 7 9800X3D" }));
    expect(onChange).toHaveBeenCalledWith(["cpu"]);
    // the parent didn't change `expanded`, so nothing moves
    expect(screen.getByText("GPU details")).toBeOnTheScreen();
    expect(screen.queryByText("CPU details")).toBeNull();
  });
});

describe("Stepper", () => {
  const steps = ["Budget", "Games", "Look", "Review"];

  it("bar: reads the position and step name as one progress element", async () => {
    await render(<Stepper steps={steps} current={1} />);
    const bar = screen.getByRole("progressbar", { name: "Step 2 of 4: Games" });
    expect(bar).toHaveAccessibilityValue({ min: 1, max: 4, now: 2 });
    expect(bar.props.accessibilityLiveRegion).toBe("polite");
  });

  it("bar: offers a way back with onStepPress", async () => {
    const onStepPress = jest.fn();
    await render(<Stepper steps={steps} current={2} onStepPress={onStepPress} />);
    await fireEvent.press(screen.getByRole("button", { name: "Back to Games" }));
    expect(onStepPress).toHaveBeenCalledWith(1);
  });

  it("dots: names every step with its state, and completed steps are buttons", async () => {
    const onStepPress = jest.fn();
    await render(<Stepper steps={steps} current={1} variant="dots" onStepPress={onStepPress} />);
    const done = screen.getByRole("button", { name: "Step 1 of 4: Budget, completed" });
    await fireEvent.press(done);
    expect(onStepPress).toHaveBeenCalledWith(0);
    const now = screen.getByLabelText("Step 2 of 4: Games, current");
    expect(now.props["aria-current"]).toBe("step");
    expect(now.props.accessibilityRole).toBeUndefined();
    expect(screen.getByLabelText("Step 3 of 4: Look, upcoming")).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: /Look/ })).toBeNull();
  });

  it("dots: falls back to the bar at large text sizes", async () => {
    mockFontScale.value = 2;
    await render(<Stepper steps={steps} current={0} variant="dots" />);
    expect(screen.getByRole("progressbar", { name: "Step 1 of 4: Budget" })).toBeOnTheScreen();
  });

  it("takes a custom position format", async () => {
    await render(<Stepper steps={steps} current={3} formatPosition={(s, t) => `Paso ${s} de ${t}`} />);
    expect(screen.getByRole("progressbar", { name: "Paso 4 de 4: Review" })).toBeOnTheScreen();
  });
});
