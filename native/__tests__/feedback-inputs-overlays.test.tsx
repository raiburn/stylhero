import { useState } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { AccessibilityInfo, I18nManager, StyleSheet, Text as RNText } from "react-native";
import {
  Alert,
  Avatar,
  BottomSheet,
  Button,
  Checkbox,
  Chip,
  Dialog,
  Divider,
  EmptyState,
  ProgressBar,
  RadioGroup,
  SegmentedControl,
  Skeleton,
  Spinner,
  Switch,
  ToastProvider,
  colors,
  initials,
  useToast,
  type ToastApi,
} from "../src";

const light = colors.light;
const flat = (el: { props: { style?: unknown } }) => StyleSheet.flatten(el.props.style as never) ?? {};

describe("Spinner", () => {
  it("is a busy progress bar named by its label", async () => {
    await render(<Spinner label="Loading builds" />);
    const spinner = screen.getByRole("progressbar", { name: "Loading builds" });
    expect(spinner).toBeBusy();
  });

  it("defaults the label to Loading", async () => {
    await render(<Spinner />);
    expect(screen.getByRole("progressbar", { name: "Loading" })).toBeOnTheScreen();
  });
});

describe("ProgressBar", () => {
  it("reports its value as a percentage and fills that much of the track", async () => {
    await render(<ProgressBar label="Uploading" value={0.42} testID="bar" />);
    const bar = screen.getByRole("progressbar", { name: "Uploading" });
    expect(bar.props.accessibilityValue).toEqual({ min: 0, max: 100, now: 42, text: "42%" });
    expect(screen.getByText("42%")).toBeOnTheScreen();
    expect(flat(screen.getByTestId("bar-fill"))).toMatchObject({ width: "42%", backgroundColor: light.primary });
  });

  it("clamps values outside 0 to 1", async () => {
    await render(<ProgressBar label="Done" value={3} />);
    expect(screen.getByRole("progressbar").props.accessibilityValue.now).toBe(100);
    expect(screen.getByRole("progressbar")).not.toBeBusy();
  });

  it("is busy with no value when indeterminate", async () => {
    await render(<ProgressBar label="Thinking" testID="bar" />);
    const bar = screen.getByRole("progressbar", { name: "Thinking" });
    expect(bar).toBeBusy();
    expect(bar.props.accessibilityValue).toBeUndefined();
    expect(screen.getByTestId("bar-indeterminate")).toBeOnTheScreen();
    expect(screen.queryByText(/%/)).toBeNull();
  });

  it("keeps the label for screen readers when hidden", async () => {
    await render(<ProgressBar label="Syncing" value={0.5} hideLabel />);
    expect(screen.getByRole("progressbar", { name: "Syncing" })).toBeOnTheScreen();
    expect(screen.queryByText("Syncing")).toBeNull();
  });
});

describe("Skeleton", () => {
  it("is hidden from screen readers and can be a circle", async () => {
    await render(<Skeleton circle height={40} testID="sk" />);
    const sk = screen.getByTestId("sk", { includeHiddenElements: true });
    expect(sk.props.importantForAccessibility).toBe("no-hide-descendants");
    expect(flat(sk)).toMatchObject({ width: 40, height: 40, backgroundColor: light.surfaceSunken });
  });

  it("does not pulse under Reduce Motion", async () => {
    const spy = jest.spyOn(AccessibilityInfo, "isReduceMotionEnabled").mockResolvedValue(true);
    try {
      await render(<Skeleton testID="sk" />);
      await waitFor(() => expect(flat(screen.getByTestId("sk", { includeHiddenElements: true })).opacity).toBe(1));
    } finally {
      spy.mockRestore();
    }
  });
});

describe("Alert", () => {
  it("shows title and message with tone colors and is not announced by default", async () => {
    await render(
      <Alert tone="danger" title="Couldn't save" testID="alert">
        Check your connection.
      </Alert>
    );
    expect(screen.getByText("Couldn't save")).toHaveStyle({ color: light.danger });
    expect(screen.getByText("Check your connection.")).toBeOnTheScreen();
    expect(screen.getByTestId("alert").props.accessibilityRole).toBeUndefined();
    expect(screen.getByTestId("alert")).toHaveStyle({ backgroundColor: light.dangerSoft });
  });

  it("is an alert and a live region when announce is set", async () => {
    await render(<Alert announce title="Saved" tone="success" testID="alert" />);
    const alert = screen.getByTestId("alert");
    expect(alert.props.accessibilityRole).toBe("alert");
    expect(alert.props.accessibilityLiveRegion).toBe("polite");
  });

  it("has a labelled dismiss button", async () => {
    const onDismiss = jest.fn();
    await render(<Alert onDismiss={onDismiss}>Heads up</Alert>);
    await fireEvent.press(screen.getByRole("button", { name: "Dismiss" }));
    expect(onDismiss).toHaveBeenCalled();
  });
});

describe("EmptyState", () => {
  it("has a heading, description and action", async () => {
    await render(<EmptyState title="No builds yet" description="Describe what you need." action={<Button>New build</Button>} />);
    expect(screen.getByRole("header", { name: "No builds yet" })).toBeOnTheScreen();
    expect(screen.getByText("Describe what you need.")).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "New build" })).toBeOnTheScreen();
  });
});

describe("Toast", () => {
  let api: ToastApi;
  const Grab = () => {
    api = useToast();
    return null;
  };

  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("shows a message, announces it, and closes after its duration", async () => {
    const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => {});
    await render(
      <ToastProvider>
        <Grab />
      </ToastProvider>
    );
    await act(async () => void api.show("Build saved"));
    expect(screen.getByText("Build saved")).toBeOnTheScreen();
    expect(announce).toHaveBeenCalledWith("Build saved");
    await act(async () => void jest.advanceTimersByTime(4000));
    expect(screen.queryByText("Build saved")).toBeNull();
    announce.mockRestore();
  });

  it("runs the action and closes", async () => {
    const undo = jest.fn();
    await render(
      <ToastProvider>
        <Grab />
      </ToastProvider>
    );
    await act(async () => void api.show({ message: "Part removed", action: { label: "Undo", onPress: undo } }));
    await fireEvent.press(screen.getByRole("button", { name: "Undo" }));
    expect(undo).toHaveBeenCalled();
    expect(screen.queryByText("Part removed")).toBeNull();
  });

  it("keeps action toasts open while a screen reader is on", async () => {
    const sr = jest.spyOn(AccessibilityInfo, "isScreenReaderEnabled").mockResolvedValue(true);
    try {
      await render(
        <ToastProvider>
          <Grab />
        </ToastProvider>
      );
      await act(async () => {});
      await act(async () => void api.show({ message: "Part removed", action: { label: "Undo", onPress: () => {} } }));
      await act(async () => void jest.advanceTimersByTime(60000));
      expect(screen.getByText("Part removed")).toBeOnTheScreen();
    } finally {
      sr.mockRestore();
    }
  });

  it("replaces the current toast and dismisses by id", async () => {
    await render(
      <ToastProvider>
        <Grab />
      </ToastProvider>
    );
    await act(async () => void api.show({ message: "First", duration: Infinity }));
    let id = 0;
    await act(async () => void (id = api.show({ message: "Second", duration: Infinity })));
    expect(screen.queryByText("First")).toBeNull();
    await act(async () => api.dismiss(id - 1)); // stale id: no effect
    expect(screen.getByText("Second")).toBeOnTheScreen();
    await act(async () => api.dismiss(id));
    expect(screen.queryByText("Second")).toBeNull();
  });

  it("explains a missing provider", async () => {
    const err = jest.spyOn(console, "error").mockImplementation(() => {});
    await expect(render(<Grab />)).rejects.toThrow(/ToastProvider/);
    err.mockRestore();
  });
});

describe("Switch", () => {
  const Controlled = ({ start = false, onChange = (_: boolean) => {} }) => {
    const [on, setOn] = useState(start);
    return (
      <Switch
        label="Wi-Fi"
        description="Use saved networks"
        value={on}
        onValueChange={(v) => {
          setOn(v);
          onChange(v);
        }}
        testID="sw"
      />
    );
  };

  it("is a switch named by its label that toggles from the whole row", async () => {
    const onChange = jest.fn();
    await render(<Controlled onChange={onChange} />);
    const sw = screen.getByRole("switch", { name: "Wi-Fi" });
    expect(sw).not.toBeChecked();
    expect(sw.props.accessibilityHint).toBe("Use saved networks");
    await fireEvent.press(sw);
    expect(onChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("switch", { name: "Wi-Fi" })).toBeChecked();
    expect(flat(screen.getByTestId("sw-track"))).toMatchObject({ backgroundColor: light.primary });
  });

  it("uses the 3:1 lineStrong track when off", async () => {
    await render(<Controlled />);
    expect(flat(screen.getByTestId("sw-track"))).toMatchObject({ backgroundColor: light.lineStrong });
  });

  it("does not toggle when disabled", async () => {
    const onValueChange = jest.fn();
    await render(<Switch accessibilityLabel="Dark mode" value={false} onValueChange={onValueChange} disabled />);
    const sw = screen.getByRole("switch", { name: "Dark mode" });
    await fireEvent.press(sw);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(sw).toBeDisabled();
  });
});

describe("Checkbox", () => {
  it("is a checkbox that reports checked, unchecked and mixed", async () => {
    const onChange = jest.fn();
    const { rerender } = await render(<Checkbox label="Include monitor" checked={false} onChange={onChange} />);
    await fireEvent.press(screen.getByRole("checkbox", { name: "Include monitor" }));
    expect(onChange).toHaveBeenLastCalledWith(true);

    await rerender(<Checkbox label="Include monitor" checked onChange={onChange} />);
    expect(screen.getByRole("checkbox")).toBeChecked();
    await fireEvent.press(screen.getByRole("checkbox"));
    expect(onChange).toHaveBeenLastCalledWith(false);

    await rerender(<Checkbox label="Include monitor" checked="mixed" onChange={onChange} />);
    expect(screen.getByRole("checkbox")).toBePartiallyChecked();
    await fireEvent.press(screen.getByRole("checkbox"));
    expect(onChange).toHaveBeenLastCalledWith(true);
  });

  it("reads the error with the checkbox and marks it invalid", async () => {
    await render(<Checkbox label="Accept terms" checked={false} onChange={() => {}} error="Required" testID="cb" />);
    const cb = screen.getByRole("checkbox", { name: "Accept terms" });
    expect(cb.props.accessibilityHint).toBe("Required");
    expect(cb.props["aria-invalid"]).toBe(true);
    expect(flat(screen.getByTestId("cb-box"))).toMatchObject({ borderColor: light.danger });
  });
});

describe("RadioGroup", () => {
  const options = [
    { value: "1080p", label: "1080p" },
    { value: "1440p", label: "1440p", description: "Most popular" },
    { value: "4k", label: "4K", disabled: true },
  ] as const;

  it("is a labelled radio group with position info and one checked radio", async () => {
    const onChange = jest.fn();
    await render(<RadioGroup label="Resolution" options={[...options]} value="1440p" onChange={onChange} testID="rg" />);
    // the group is a container, not one element, so each radio stays reachable
    expect(screen.getByTestId("rg").props).toMatchObject({ accessibilityRole: "radiogroup", accessibilityLabel: "Resolution" });
    const radios = screen.getAllByRole("radio");
    expect(radios).toHaveLength(3);
    expect(screen.getByRole("radio", { name: "1440p" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "1440p" }).props["aria-posinset"]).toBe(2);
    expect(screen.getByRole("radio", { name: "1440p" }).props["aria-setsize"]).toBe(3);
    expect(screen.getByRole("radio", { name: "1440p" }).props.accessibilityHint).toBe("Most popular");
    await fireEvent.press(screen.getByRole("radio", { name: "1080p" }));
    expect(onChange).toHaveBeenCalledWith("1080p");
  });

  it("skips disabled options and doesn't re-fire for the selected one", async () => {
    const onChange = jest.fn();
    await render(<RadioGroup label="Resolution" options={[...options]} value="1440p" onChange={onChange} />);
    await fireEvent.press(screen.getByRole("radio", { name: "4K" }));
    await fireEvent.press(screen.getByRole("radio", { name: "1440p" }));
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole("radio", { name: "4K" })).toBeDisabled();
  });
});

describe("Chip", () => {
  it("toggles as a selectable filter with a 44pt touch target", async () => {
    const onPress = jest.fn();
    await render(
      <Chip selected onPress={onPress}>
        In stock
      </Chip>
    );
    const chip = screen.getByRole("button", { name: "In stock" });
    expect(chip).toBeSelected();
    expect(32 + 2 * (chip.props.hitSlop as number)).toBeGreaterThanOrEqual(44);
    await fireEvent.press(chip);
    expect(onPress).toHaveBeenCalled();
  });

  it("has a separate remove button named after the chip", async () => {
    const onPress = jest.fn();
    const onRemove = jest.fn();
    await render(
      <Chip onPress={onPress} onRemove={onRemove}>
        AMD
      </Chip>
    );
    await fireEvent.press(screen.getByRole("button", { name: "Remove AMD" }));
    expect(onRemove).toHaveBeenCalled();
    expect(onPress).not.toHaveBeenCalled();
  });

  it("is plain text when not interactive", async () => {
    await render(<Chip>DDR5</Chip>);
    expect(screen.getByLabelText("DDR5")).toBeOnTheScreen();
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("SegmentedControl", () => {
  it("is a tab list with the selected tab marked", async () => {
    const onChange = jest.fn();
    await render(<SegmentedControl accessibilityLabel="Range" options={["Day", "Week", "Month"]} value="Week" onChange={onChange} testID="seg" />);
    expect(screen.getByTestId("seg").props).toMatchObject({ accessibilityRole: "tablist", accessibilityLabel: "Range" });
    expect(screen.getByRole("tab", { name: "Week" })).toBeSelected();
    expect(screen.getByRole("tab", { name: "Day" })).not.toBeSelected();
    await fireEvent.press(screen.getByRole("tab", { name: "Month" }));
    expect(onChange).toHaveBeenCalledWith("Month");
    await fireEvent.press(screen.getByRole("tab", { name: "Week" }));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("takes value/label objects", async () => {
    await render(
      <SegmentedControl
        options={[
          { value: "list", label: "List" },
          { value: "grid", label: "Grid", disabled: true },
        ]}
        value="list"
        onChange={() => {}}
      />
    );
    expect(screen.getByRole("tab", { name: "Grid" })).toBeDisabled();
  });
});

describe("Avatar", () => {
  it("makes initials from first and last words, including non-Latin names", () => {
    expect(initials("Ada Lovelace")).toBe("AL");
    expect(initials("  óscar  de la  ruíz ")).toBe("ÓR");
    expect(initials("Cher")).toBe("C");
    expect(initials("")).toBe("?");
    expect(initials("李 小龙")).toBe("李小");
  });

  it("is an image named after the person, with initials when there is no photo", async () => {
    await render(<Avatar name="Ada Lovelace" size="lg" />);
    const avatar = screen.getByRole("image", { name: "Ada Lovelace" });
    expect(flat(avatar)).toMatchObject({ width: 56, height: 56, borderRadius: 28 });
    expect(screen.getByText("AL")).toBeOnTheScreen();
  });

  it("falls back to initials when the photo fails to load", async () => {
    await render(<Avatar name="Grace Hopper" source={{ uri: "https://example.com/x.png" }} testID="av" />);
    expect(screen.queryByText("GH")).toBeNull();
    await fireEvent(screen.getByTestId("av-image"), "error");
    expect(screen.getByText("GH")).toBeOnTheScreen();
  });

  it("is hidden from screen readers when decorative", async () => {
    await render(<Avatar name="Ada" decorative />);
    expect(screen.queryByRole("image")).toBeNull();
  });
});

describe("Divider", () => {
  it("is a hidden hairline in the line color", async () => {
    await render(<Divider testID="d" inset={4} />);
    const d = screen.getByTestId("d", { includeHiddenElements: true });
    expect(flat(d)).toMatchObject({ height: StyleSheet.hairlineWidth, backgroundColor: light.line, marginStart: 16 });
    expect(screen.queryByTestId("d")).toBeNull();
  });
});

describe("Dialog", () => {
  it("shows a titled modal dialog with actions", async () => {
    await render(
      <Dialog visible onClose={() => {}} title="Delete build?" testID="dlg" actions={<Button>Delete</Button>}>
        This can't be undone.
      </Dialog>
    );
    expect(screen.getByRole("header", { name: "Delete build?" })).toBeOnTheScreen();
    expect(screen.getByText("This can't be undone.")).toBeOnTheScreen();
    expect(screen.getByTestId("dlg").props.accessibilityViewIsModal).toBe(true);
    expect(screen.getByRole("button", { name: "Delete" })).toBeOnTheScreen();
  });

  it("closes from the backdrop, back button and escape gesture", async () => {
    const onClose = jest.fn();
    await render(<Dialog visible onClose={onClose} title="Hi" testID="dlg" />);
    await fireEvent.press(screen.getByTestId("dlg-backdrop", { includeHiddenElements: true }));
    await fireEvent(screen.getByTestId("dlg"), "accessibilityEscape");
    await act(async () => screen.getByTestId("dlg-modal").props.onRequestClose());
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it("only closes from its actions when not dismissable", async () => {
    const onClose = jest.fn();
    await render(<Dialog visible dismissable={false} onClose={onClose} title="Pick one" testID="dlg" />);
    await fireEvent.press(screen.getByTestId("dlg-backdrop", { includeHiddenElements: true }));
    await fireEvent(screen.getByTestId("dlg"), "accessibilityEscape");
    expect(onClose).not.toHaveBeenCalled();
  });

  it("renders nothing when hidden", async () => {
    await render(<Dialog visible={false} onClose={() => {}} title="Hidden" />);
    expect(screen.queryByText("Hidden")).toBeNull();
  });
});

describe("BottomSheet", () => {
  it("is a modal sheet whose handle is a close button for screen readers", async () => {
    const onClose = jest.fn();
    await render(
      <BottomSheet visible onClose={onClose} title="Sort by" testID="sheet">
        <RNText>Price</RNText>
      </BottomSheet>
    );
    expect(screen.getByRole("header", { name: "Sort by" })).toBeOnTheScreen();
    expect(screen.getByTestId("sheet").props.accessibilityViewIsModal).toBe(true);
    await fireEvent.press(screen.getByRole("button", { name: "Close" }));
    await fireEvent.press(screen.getByTestId("sheet-backdrop", { includeHiddenElements: true }));
    await fireEvent(screen.getByTestId("sheet"), "accessibilityEscape");
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it("unmounts after closing", async () => {
    const { rerender } = await render(
      <BottomSheet visible onClose={() => {}}>
        <RNText>Options</RNText>
      </BottomSheet>
    );
    expect(screen.getByText("Options")).toBeOnTheScreen();
    await rerender(
      <BottomSheet visible={false} onClose={() => {}}>
        <RNText>Options</RNText>
      </BottomSheet>
    );
    await waitFor(() => expect(screen.queryByText("Options")).toBeNull());
  });

  it("stays open when reopened before the close animation ends", async () => {
    const sheet = (visible: boolean) => (
      <BottomSheet visible={visible} onClose={() => {}}>
        <RNText>Options</RNText>
      </BottomSheet>
    );
    // starting closed runs a slide-out; opening right away stops it
    const { rerender } = await render(sheet(false));
    await rerender(sheet(true));
    expect(await screen.findByText("Options")).toBeOnTheScreen();
  });
});

describe("right-to-left", () => {
  it("flips sideways motion (Switch thumb, indeterminate bar)", async () => {
    const original = I18nManager.isRTL;
    Object.defineProperty(I18nManager, "isRTL", { value: true, configurable: true });
    try {
      const { dirSign } = require("../src/a11y");
      expect(dirSign()).toBe(-1);
    } finally {
      Object.defineProperty(I18nManager, "isRTL", { value: original, configurable: true });
    }
  });
});
