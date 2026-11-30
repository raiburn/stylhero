import { fireEvent, render, screen } from "@testing-library/react-native";
import { StyleSheet } from "react-native";
import { Chip, RadioGroup, Spinner, colors } from "../src";

const light = colors.light;
const flat = (el: { props: { style?: unknown } }) => StyleSheet.flatten(el.props.style as never) ?? {};

const mockFontScale = { value: 1 };
jest.mock("react-native/Libraries/Utilities/useWindowDimensions", () => ({
  __esModule: true,
  default: () => ({ width: 390, height: 844, scale: 3, fontScale: mockFontScale.value }),
}));

describe("Spinner showLabel", () => {
  it("shows the label next to the spinner and reads both as one element", async () => {
    await render(<Spinner label="Loading your builds…" showLabel />);
    const spinner = screen.getByRole("progressbar", { name: "Loading your builds…" });
    expect(spinner).toBeBusy();
    // visible, but inside the one accessible element (not a second stop for screen readers)
    expect(screen.getByText("Loading your builds…")).toBeOnTheScreen();
    expect(flat(spinner)).toMatchObject({ flexDirection: "row", minHeight: 44 });
  });

  it("keeps the label hidden by default", async () => {
    await render(<Spinner label="Loading" />);
    expect(screen.queryByText("Loading")).toBeNull();
  });
});

describe("Chip selectionRole", () => {
  it("is a checkbox for multi-select chips", async () => {
    const onPress = jest.fn();
    await render(
      <Chip selectionRole="checkbox" selected onPress={onPress}>
        Fortnite
      </Chip>
    );
    const chip = screen.getByRole("checkbox", { name: "Fortnite" });
    expect(chip).toBeChecked();
    await fireEvent.press(chip);
    expect(onPress).toHaveBeenCalled();
  });

  it("is a radio for single-choice chips, unchecked when not selected", async () => {
    await render(
      <Chip selectionRole="radio" selected={false} onPress={() => {}}>
        $1,500
      </Chip>
    );
    expect(screen.getByRole("radio", { name: "$1,500" })).not.toBeChecked();
  });

  it("stays a selected button by default", async () => {
    await render(
      <Chip selected onPress={() => {}}>
        In stock
      </Chip>
    );
    expect(screen.getByRole("button", { name: "In stock" })).toBeSelected();
  });
});

describe("RadioGroup card variant", () => {
  const options = [
    { value: "FHD", label: "1080p", description: "Budget" },
    { value: "QHD", label: "1440p", description: "Sweet spot" },
    { value: "UHD", label: "4K", description: "Premium" },
  ];
  afterEach(() => (mockFontScale.value = 1));

  it("lays tiles side by side with the checked one highlighted", async () => {
    const onChange = jest.fn();
    await render(<RadioGroup variant="card" hideLabel label="Resolution" options={options} value="QHD" onChange={onChange} testID="rg" />);
    expect(screen.getByTestId("rg").props.accessibilityLabel).toBe("Resolution");
    expect(screen.queryByText("Resolution")).toBeNull();
    const qhd = screen.getByRole("radio", { name: "1440p" });
    expect(qhd).toBeChecked();
    expect(qhd.props.accessibilityHint).toBe("Sweet spot");
    expect(flat(qhd)).toMatchObject({ flex: 1, borderColor: light.primary, backgroundColor: light.primarySoft });
    expect(flat(screen.getByRole("radio", { name: "4K" }))).toMatchObject({ borderColor: light.lineStrong });
    await fireEvent.press(screen.getByRole("radio", { name: "4K" }));
    expect(onChange).toHaveBeenCalledWith("UHD");
  });

  it("stacks the tiles with large text", async () => {
    mockFontScale.value = 2;
    await render(<RadioGroup variant="card" label="Resolution" options={options} value="QHD" onChange={() => {}} />);
    expect(flat(screen.getByRole("radio", { name: "1080p" })).flex).toBeUndefined();
  });
});
