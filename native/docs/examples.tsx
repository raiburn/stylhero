// One `<Name>Example` per component, shown as code on its docs page
// (https://raiburn.github.io/stylhero/native/). Each page shows the function plus
// the helpers and imports it uses, so keep examples self-contained and realistic.
// They're type-checked (npm run typecheck) and rendered by __tests__/docs.test.tsx.
import { useState } from "react";
import { View } from "react-native";
import {
  Accordion,
  Alert,
  Avatar,
  Badge,
  BottomSheet,
  Button,
  Card,
  Checkbox,
  Chip,
  DatePicker,
  Dialog,
  Divider,
  EmptyState,
  IconButton,
  ListItem,
  NumberInput,
  ProgressBar,
  RadioGroup,
  SegmentedControl,
  Select,
  Skeleton,
  Slider,
  Spinner,
  Stack,
  Stepper,
  Switch,
  Tabs,
  Text,
  TextField,
  Textarea,
  ThemeProvider,
  ToastProvider,
  useTheme,
  useToast,
} from "@stylhero/native";

const noop = () => {};

export function ThemeProviderExample() {
  return (
    <ThemeProvider colorScheme="system">
      <Text variant="h3">Follows the device's light or dark setting</Text>
    </ThemeProvider>
  );
}

export function TextExample() {
  return (
    <Stack gap={2}>
      <Text variant="h2">Your builds</Text>
      <Text>8 parts, about 140 FPS at 1440p.</Text>
      <Text variant="small" tone="muted">Prices checked 2 hours ago</Text>
    </Stack>
  );
}

export function StackExample() {
  return (
    <Stack direction="row" gap={3} align="center" justify="space-between" padding={4}>
      <Text variant="strong">Total</Text>
      <Text>$1,480</Text>
    </Stack>
  );
}

export function ButtonExample() {
  const [saving, setSaving] = useState(false);
  return (
    <Stack gap={3}>
      <Button loading={saving} onPress={() => setSaving(true)}>Save build</Button>
      <Button variant="secondary" onPress={noop}>Compare</Button>
      <Button variant="danger" size="sm" onPress={noop}>Delete build</Button>
    </Stack>
  );
}

export function IconButtonExample() {
  return (
    <IconButton accessibilityLabel="Close" onPress={noop}>
      <Text>✕</Text>
    </IconButton>
  );
}

export function BadgeExample() {
  return (
    <Stack direction="row" gap={2} wrap>
      <Badge tone="success">Compatible</Badge>
      <Badge tone="danger">Out of stock</Badge>
      <Badge>Draft</Badge>
    </Stack>
  );
}

export function CardExample() {
  return (
    <Card
      title="Budget 1440p build"
      subtitle="$1,500"
      action={<Badge tone="success">Compatible</Badge>}
      footer={<Button size="sm" onPress={noop}>Open</Button>}
    >
      <Text>8 parts, about 140 FPS in Cyberpunk 2077</Text>
    </Card>
  );
}

export function ListItemExample() {
  return (
    <View>
      <ListItem title="RTX 4070 Super" subtitle="$589 at Newegg" chevron onPress={noop} />
      <ListItem title="Ryzen 7 7800X3D" subtitle="$399 at Amazon" chevron onPress={noop} />
    </View>
  );
}

export function AvatarExample() {
  return (
    <Stack direction="row" gap={3}>
      <Avatar name="Ana López" size="sm" />
      <Avatar name="Sam Lee" />
      <Avatar name="Kim Park" size="lg" />
    </Stack>
  );
}

export function DividerExample() {
  return (
    <View>
      <Text>Parts</Text>
      <Divider spacing={3} />
      <Text>Benchmarks</Text>
    </View>
  );
}

export function SpinnerExample() {
  return <Spinner label="Loading prices" showLabel />;
}

export function ProgressBarExample() {
  return (
    <Stack gap={4}>
      <ProgressBar label="Uploading" value={0.6} showValue />
      <ProgressBar label="Checking compatibility" />
    </Stack>
  );
}

export function SkeletonExample() {
  return (
    <Stack direction="row" gap={3} align="center">
      <Skeleton circle height={40} />
      <Stack gap={2} style={{ flex: 1 }}>
        <Skeleton width="60%" />
        <Skeleton width="40%" height={12} />
      </Stack>
    </Stack>
  );
}

export function AlertExample() {
  const [open, setOpen] = useState(true);
  return open ? (
    <Alert tone="warning" title="Price changed" onDismiss={() => setOpen(false)}>
      The RTX 4070 Super is $40 more than when you saved this build.
    </Alert>
  ) : null;
}

export function EmptyStateExample() {
  return (
    <EmptyState
      title="No saved builds yet"
      description="Builds you save show up here, with their prices kept up to date."
      action={<Button onPress={noop}>Start a build</Button>}
    />
  );
}

function SaveButton() {
  const toast = useToast();
  return (
    <Button onPress={() => toast.show({ message: "Build saved", tone: "success", action: { label: "Undo", onPress: noop } })}>
      Save build
    </Button>
  );
}

export function ToastProviderExample() {
  // once, near the root of the app; any screen inside can call useToast()
  return (
    <ToastProvider bottomOffset={72}>
      <SaveButton />
    </ToastProvider>
  );
}

export function TextFieldExample() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  return (
    <Stack gap={3}>
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        hint="We only email you about price drops."
        error={submitted && !email.includes("@") ? "Enter an email address, like name@example.com" : undefined}
      />
      <Button onPress={() => setSubmitted(true)}>Subscribe</Button>
    </Stack>
  );
}

export function TextareaExample() {
  const [notes, setNotes] = useState("");
  return <Textarea label="Notes" value={notes} onChangeText={setNotes} maxLength={200} rows={3} />;
}

export function NumberInputExample() {
  const [budget, setBudget] = useState<number | null>(1500);
  return (
    <NumberInput
      label="Budget"
      value={budget}
      onChange={setBudget}
      min={500}
      max={10000}
      step={100}
      prefix="$"
      hint="From $500 to $10,000"
    />
  );
}

export function SelectExample() {
  const [resolution, setResolution] = useState<"1080p" | "1440p" | "4k">();
  return (
    <Select
      label="Resolution"
      value={resolution}
      onChange={setResolution}
      options={[
        { value: "1080p", label: "1080p", description: "Most monitors" },
        { value: "1440p", label: "1440p" },
        { value: "4k", label: "4K", description: "Needs a high-end GPU" },
      ]}
    />
  );
}

export function DatePickerExample() {
  const [date, setDate] = useState<Date | null>(null);
  return (
    <DatePicker
      label="Remind me on"
      value={date}
      onChange={setDate}
      min={new Date()}
      hint="We'll check the price again that day."
    />
  );
}

export function SliderExample() {
  const [limit, setLimit] = useState(800);
  return (
    <Slider
      label="Price limit"
      value={limit}
      onChange={setLimit}
      min={100}
      max={2000}
      step={50}
      formatValue={(v) => `$${v}`}
    />
  );
}

export function SwitchExample() {
  const [alerts, setAlerts] = useState(true);
  return (
    <Switch
      label="Price alerts"
      description="Tell me when a part in a saved build gets cheaper."
      value={alerts}
      onValueChange={setAlerts}
    />
  );
}

export function CheckboxExample() {
  const [agree, setAgree] = useState(false);
  return <Checkbox label="Include used parts" description="From sellers rated 4 stars or more" checked={agree} onChange={setAgree} />;
}

export function RadioGroupExample() {
  const [use, setUse] = useState<"gaming" | "work">("gaming");
  return (
    <RadioGroup
      label="Main use"
      value={use}
      onChange={setUse}
      variant="card"
      options={[
        { value: "gaming", label: "Gaming", description: "Frame rate first" },
        { value: "work", label: "Work", description: "Cores and memory first" },
      ]}
    />
  );
}

export function ChipExample() {
  const [games, setGames] = useState<string[]>(["Fortnite"]);
  const toggle = (game: string) =>
    setGames((g) => (g.includes(game) ? g.filter((x) => x !== game) : [...g, game]));
  return (
    <Stack direction="row" gap={2} wrap>
      {["Fortnite", "Valorant", "Cyberpunk 2077"].map((game) => (
        <Chip key={game} selectionRole="checkbox" selected={games.includes(game)} onPress={() => toggle(game)}>
          {game}
        </Chip>
      ))}
    </Stack>
  );
}

export function SegmentedControlExample() {
  const [period, setPeriod] = useState("Week");
  return <SegmentedControl accessibilityLabel="Price history" options={["Week", "Month", "Year"]} value={period} onChange={setPeriod} />;
}

export function TabsExample() {
  const [tab, setTab] = useState<"parts" | "benchmarks">("parts");
  return (
    <Tabs
      accessibilityLabel="Build details"
      value={tab}
      onChange={setTab}
      tabs={[
        { value: "parts", label: "Parts", content: <Text>8 parts</Text> },
        { value: "benchmarks", label: "Benchmarks", content: <Text>About 140 FPS at 1440p</Text> },
      ]}
    />
  );
}

export function AccordionExample() {
  return (
    <Accordion
      defaultExpanded={["cpu"]}
      items={[
        { value: "cpu", title: "Processor", subtitle: "Ryzen 7 7800X3D", content: <Text>8 cores, 16 threads, AM5</Text> },
        { value: "gpu", title: "Graphics card", subtitle: "RTX 4070 Super", content: <Text>12 GB, 220 W</Text> },
      ]}
    />
  );
}

export function StepperExample() {
  const [step, setStep] = useState(1);
  return (
    <Stack gap={4}>
      <Stepper steps={["Budget", "Games", "Resolution", "Review"]} current={step} onStepPress={setStep} />
      <Button onPress={() => setStep((s) => Math.min(s + 1, 3))}>Next</Button>
    </Stack>
  );
}

export function DialogExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="danger" onPress={() => setOpen(true)}>Delete build</Button>
      <Dialog
        visible={open}
        onClose={() => setOpen(false)}
        title="Delete this build?"
        actions={
          <>
            <Button variant="secondary" onPress={() => setOpen(false)}>Cancel</Button>
            <Button variant="danger" onPress={() => setOpen(false)}>Delete</Button>
          </>
        }
      >
        <Text>Its price alerts are deleted too.</Text>
      </Dialog>
    </>
  );
}

export function BottomSheetExample() {
  const [open, setOpen] = useState(false);
  const theme = useTheme();
  return (
    <>
      <Button variant="secondary" onPress={() => setOpen(true)}>Sort</Button>
      <BottomSheet visible={open} onClose={() => setOpen(false)} title="Sort by">
        <View style={{ gap: theme.spacing[2] }}>
          <ListItem title="Price, low to high" onPress={() => setOpen(false)} />
          <ListItem title="Newest" onPress={() => setOpen(false)} />
        </View>
      </BottomSheet>
    </>
  );
}
