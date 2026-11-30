// Live examples for the component pages, one `<Name>Example` per component.
// Each page renders its example and shows this function's source under it,
// so what you read is exactly what runs. Typechecked by `npm run typecheck`.
import { useState, type ReactNode } from "react";
import {
  Accordion, Alert, AppBar, Avatar, AvatarGroup, Backdrop, Badge, BarChart, BottomNav, Box, Breadcrumbs, Button, ButtonGroup,
  Calendar, Card, Checkbox, CheckboxGroup, Chip, ChoiceCard, ClickAwayListener, Collapse, Combobox, Container, CountBadge, DataGrid,
  DatePicker, DateRangePicker, DateTimePicker, Dialog, Divider, Drawer, EmptyState, Fab, Fade, FieldSet, Gauge, Grid, Grow, IconButton,
  ImageList, Input, LineChart, Link, LinkProvider, List, ListItem, Masonry, Menu, MobileStepper, Modal, NoSsr, NumberInput, Pagination,
  Paper, PieChart, Popover, Portal, Progress, ProgressCircle, Radio, RadioGroup, Rating, ScatterChart, Select, SideNav, Skeleton,
  SkipLink, Slide, Slider, Snackbar, Sparkline, SpeedDial, Spinner, Spotlight, Stack, Stat, Stepper, Switch, Table, TableOfContents,
  Tabs, Text, Textarea, TimePicker, Timeline, ToastProvider, ToggleGroup, Tooltip, TransferList, Transition, TreeView, Zoom, useToast,
  type DateRange, type GridColumn,
  CheckCircleIcon, InfoIcon, MailIcon, PlusIcon, SearchIcon, StarIcon, TrendUpIcon,
} from "@stylhero/ui";

// ---------- Core ----------

export function ButtonExample() {
  return (
    <Stack direction="row" gap={2} wrap align="center">
      <Button>Save</Button>
      <Button variant="secondary">Cancel</Button>
      <Button variant="ghost">Skip</Button>
      <Button variant="danger">Delete</Button>
      <Button loading>Saving</Button>
      <Button href="#props" variant="secondary" size="sm">Read the props</Button>
    </Stack>
  );
}

export function BadgeExample() {
  return (
    <Stack direction="row" gap={2} wrap>
      <Badge>Draft</Badge>
      <Badge tone="primary">New</Badge>
      <Badge tone="success">Paid</Badge>
      <Badge tone="warning">Low stock</Badge>
      <Badge tone="danger">Overdue</Badge>
    </Stack>
  );
}

export function CountBadgeExample() {
  return (
    <Stack direction="row" gap={6} align="center">
      <CountBadge count={3} label="3 unread messages">
        <IconButton label="Messages" variant="secondary"><MailIcon /></IconButton>
      </CountBadge>
      <CountBadge count={120} max={99} label="120 notifications">
        <IconButton label="Notifications" variant="secondary"><InfoIcon /></IconButton>
      </CountBadge>
      <CountBadge dot tone="success" label="Online">
        <Avatar name="Ana López" />
      </CountBadge>
    </Stack>
  );
}

export function CardExample() {
  return (
    <Grid minChildWidth={220} gap={4}>
      <Card title="Starter build" subtitle="1080p gaming" action={<Badge tone="success">In stock</Badge>}
        footer={<Button size="sm">View parts</Button>}>
        Ryzen 5, RTX 4060, 32 GB of RAM.
      </Card>
      <Card variant="outlined" title="Outlined">A border instead of a shadow.</Card>
      <Card variant="ghost" title="Ghost">No border or shadow until hover.</Card>
    </Grid>
  );
}

export function ChoiceCardExample() {
  return (
    <Stack gap={3}>
      <ChoiceCard name="plan" value="basic" label="Basic" description="One project, community support" defaultChecked />
      <ChoiceCard name="plan" value="pro" label="Pro" description="Unlimited projects, email support" />
      <ChoiceCard type="checkbox" label="Yearly billing" description="Two months free" icon={<StarIcon />} />
    </Stack>
  );
}

export function InputExample() {
  return (
    <Stack gap={4}>
      <Input label="Email" type="email" placeholder="you@example.com" hint="We never share it." />
      <Input label="Search" start={<SearchIcon />} placeholder="Parts, builds…" />
      <Input label="Weight" type="number" end="kg" error="Enter a number above 0." defaultValue={0} />
    </Stack>
  );
}

export function TextareaExample() {
  return <Textarea label="Notes" hint="Grows as you type, up to 6 lines." autoResize maxRows={6} />;
}

export function SelectExample() {
  return (
    <Select label="Country" defaultValue="mx">
      <option value="mx">Mexico</option>
      <option value="us">United States</option>
      <option value="ca">Canada</option>
    </Select>
  );
}

export function CheckboxExample() {
  return (
    <Stack gap={2}>
      <Checkbox label="Email me about price drops" defaultChecked />
      <Checkbox label="Some parts selected" indeterminate />
      <Checkbox label="Unavailable" disabled />
    </Stack>
  );
}

export function RadioExample() {
  return (
    <Stack gap={2}>
      <Radio name="ship" value="standard" label="Standard" hint="3 to 5 days" defaultChecked />
      <Radio name="ship" value="express" label="Express" hint="Next day" />
    </Stack>
  );
}

export function FieldSetExample() {
  return (
    <FieldSet legend="Notifications" hint="Choose how we contact you.">
      <Switch label="Email" defaultChecked />
      <Switch label="Text message" />
    </FieldSet>
  );
}

export function RadioGroupExample() {
  const [size, setSize] = useState("m");
  return (
    <RadioGroup legend="Size" row value={size} onValueChange={setSize}
      options={[{ value: "s", label: "Small" }, { value: "m", label: "Medium" }, { value: "l", label: "Large" }, { value: "xl", label: "XL", disabled: true }]} />
  );
}

export function CheckboxGroupExample() {
  return (
    <CheckboxGroup legend="Toppings" selectAll="All toppings" defaultValue={["cheese"]}
      options={["cheese", "mushrooms", "peppers", "olives"]} />
  );
}

export function SwitchExample() {
  return <Switch label="Dark mode" />;
}

export function AlertExample() {
  return (
    <Stack gap={3}>
      <Alert title="Saved">Your build is saved to your account.</Alert>
      <Alert tone="success" variant="outlined">Payment received.</Alert>
      <Alert tone="warning" title="Price changed" action={<Button size="sm" variant="secondary">Review</Button>}>
        The GPU is $40 more than when you added it.
      </Alert>
      <Alert tone="danger" variant="filled" onClose={() => {}}>Couldn't reach the store.</Alert>
    </Stack>
  );
}

export function SpinnerExample() {
  return (
    <Stack direction="row" gap={4} align="center">
      <Spinner size="sm" />
      <Spinner />
      <Spinner size="lg" label="Loading prices" />
    </Stack>
  );
}

export function AvatarExample() {
  return (
    <Stack direction="row" gap={3} align="center">
      <Avatar name="Ana López" size="sm" />
      <Avatar name="Ben Ortiz" />
      <Avatar name="Acme Hardware" shape="rounded" size="lg" />
    </Stack>
  );
}

export function AvatarGroupExample() {
  return (
    <AvatarGroup max={3}>
      {["Ana López", "Ben Ortiz", "Cy Park", "Dee Moss", "Eli Fox"].map((n) => <Avatar key={n} name={n} />)}
    </AvatarGroup>
  );
}

export function TableExample() {
  return (
    <Table>
      <thead><tr><th>Part</th><th className="sh-num">Price</th></tr></thead>
      <tbody>
        <tr><td>Ryzen 5 7600</td><td className="sh-num">$199</td></tr>
        <tr><td>RTX 4060</td><td className="sh-num">$299</td></tr>
      </tbody>
    </Table>
  );
}

export function TabsExample() {
  return (
    <Tabs label="Build details" items={[
      { id: "parts", label: "Parts", content: <Text>CPU, GPU, memory and storage.</Text> },
      { id: "price", label: "Price history", content: <Text>Prices over the last 30 days.</Text> },
      { id: "reviews", label: "Reviews", content: null, disabled: true },
    ]} />
  );
}

export function DialogExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Delete build</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Delete this build?"
        footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button variant="danger" onClick={() => setOpen(false)}>Delete</Button></>}>
        It's removed from your account. This can't be undone.
      </Dialog>
    </>
  );
}

function ToastButtons() {
  const toast = useToast();
  return (
    <Stack direction="row" gap={2} wrap>
      <Button onClick={() => toast("Saved")}>Show a toast</Button>
      <Button variant="secondary" onClick={() => toast({ message: "Build deleted", action: { label: "Undo", onClick: () => toast("Restored") } })}>
        With an action
      </Button>
    </Stack>
  );
}

export function ToastProviderExample() {
  // put ToastProvider once near the root of your app
  return (
    <ToastProvider position="bottom-center">
      <ToastButtons />
    </ToastProvider>
  );
}

export function SnackbarExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Copy link</Button>
      <Snackbar open={open} onClose={() => setOpen(false)} message="Link copied" tone="success" />
    </>
  );
}

export function EmptyStateExample() {
  return (
    <EmptyState icon={<SearchIcon />} title="No builds yet" action={<Button>Start a build</Button>}>
      Builds you save show up here.
    </EmptyState>
  );
}

// ---------- Layout and type ----------

const tile = (label: string) => <Paper key={label} padding={3} outlined>{label}</Paper>;

export function StackExample() {
  return (
    <Stack gap={4}>
      <Stack direction="row" gap={2}>{["One", "Two", "Three"].map(tile)}</Stack>
      <Stack gap={2}>{["Column", "of", "items"].map(tile)}</Stack>
    </Stack>
  );
}

export function ContainerExample() {
  return (
    <Container size="sm">
      <Paper padding={4} tone="sunken">A centered column, at most the `sm` width, with page gutters.</Paper>
    </Container>
  );
}

export function GridExample() {
  return (
    <Stack gap={4}>
      <Grid columns={3} gap={3}>{["1", "2", "3", "4", "5", "6"].map(tile)}</Grid>
      <Grid minChildWidth={140} gap={3}>{["Fits", "as", "many", "as", "it", "can"].map((l, i) => tile(l + i))}</Grid>
    </Stack>
  );
}

export function DividerExample() {
  return (
    <Stack gap={4}>
      <Text>Above</Text>
      <Divider />
      <Divider label="or" />
      <Stack direction="row" gap={3} align="center"><Text>Left</Text><Divider orientation="vertical" /><Text>Right</Text></Stack>
    </Stack>
  );
}

export function PaperExample() {
  return (
    <Stack direction="row" gap={3} wrap>
      <Paper padding={4}>Raised</Paper>
      <Paper padding={4} elevation={2}>Elevation 2</Paper>
      <Paper padding={4} outlined tone="sunken">Sunken, outlined</Paper>
    </Stack>
  );
}

export function BoxExample() {
  return <Box p={4} radius="md" border bg="var(--surface-sunken)">A div with spacing, border and background props.</Box>;
}

const photos = ["1500530855697-b586d89ba3ee", "1470071459604-3b5ec3a7fe05", "1441974231531-c6227db76b6e", "1501785888041-af3ef285b470"];
const photo = (id: string) => `https://images.unsplash.com/photo-${id}?w=400&h=300&fit=crop&auto=format`;

export function ImageListExample() {
  return (
    <ImageList columns={2} rowHeight={140} gap={2}
      items={photos.map((id, i) => ({ src: photo(id), alt: `Landscape ${i + 1}`, title: `Landscape ${i + 1}` }))} />
  );
}

export function MasonryExample() {
  return (
    <Masonry columns={3} gap={3}>
      {[80, 140, 100, 60, 120, 90].map((h, i) => <Paper key={i} outlined style={{ height: h }} padding={3}>{i + 1}</Paper>)}
    </Masonry>
  );
}

export function TextExample() {
  return (
    <Stack gap={2}>
      <Text variant="h2">Heading 2</Text>
      <Text variant="lead">A lead paragraph, a little larger.</Text>
      <Text>Body text.</Text>
      <Text variant="small" tone="muted">Small, muted text.</Text>
      <Text variant="mono">npm i @stylhero/ui</Text>
    </Stack>
  );
}

export function LinkExample() {
  return (
    <Stack gap={2}>
      <Link href="#props">Props table</Link>
      <Link href="https://github.com/raiburn/stylhero" external>Stylhero on GitHub</Link>
      <Link href="#props" tone="ink" muted>A quieter link</Link>
    </Stack>
  );
}

export function LinkProviderExample() {
  // In Next.js: <LinkProvider component={NextLink}> in your root layout.
  // Every Stylhero link (Button href, Link, menus, navs) then uses it.
  const [pushed, setPushed] = useState<string | null>(null);
  const RouterLink = ({ href, ...props }: { href: string; children?: ReactNode; className?: string }) => (
    <a href={href} {...props} onClick={(e) => { e.preventDefault(); setPushed(href); }} />
  );
  return (
    <Stack gap={2} align="flex-start">
      <LinkProvider component={RouterLink}>
        <Button href="/builds">Goes through your router</Button>
      </LinkProvider>
      <Text variant="small" tone="muted">{pushed ? `router.push("${pushed}")` : "Click the button"}</Text>
    </Stack>
  );
}

// ---------- Inputs ----------

export function IconButtonExample() {
  return (
    <Stack direction="row" gap={2}>
      <IconButton label="Add"><PlusIcon /></IconButton>
      <IconButton label="Search" variant="secondary"><SearchIcon /></IconButton>
      <IconButton label="Favorite" variant="primary"><StarIcon /></IconButton>
    </Stack>
  );
}

export function ButtonGroupExample() {
  return (
    <ButtonGroup aria-label="Text alignment">
      <Button variant="secondary">Left</Button>
      <Button variant="secondary">Center</Button>
      <Button variant="secondary">Right</Button>
    </ButtonGroup>
  );
}

export function ToggleGroupExample() {
  const [view, setView] = useState("grid");
  return (
    <ToggleGroup label="View" value={view} onValueChange={setView}
      options={[{ value: "grid", label: "Grid" }, { value: "list", label: "List" }, { value: "map", label: "Map" }]} />
  );
}

export function ChipExample() {
  const [tags, setTags] = useState(["AMD", "Quiet", "Small"]);
  const [picked, setPicked] = useState(false);
  return (
    <Stack direction="row" gap={2} wrap>
      <Chip selected={picked} onClick={() => setPicked(!picked)}>Under $1,000</Chip>
      {tags.map((t) => <Chip key={t} onRemove={() => setTags(tags.filter((x) => x !== t))}>{t}</Chip>)}
    </Stack>
  );
}

export function SliderExample() {
  return <Slider label="Budget" min={500} max={3000} step={50} defaultValue={1200} showValue={(v) => `$${v}`} />;
}

export function RatingExample() {
  return (
    <Stack gap={3}>
      <Rating label="Rate this build" defaultValue={3} />
      <Rating label="Average" value={4} readOnly size="sm" />
    </Stack>
  );
}

// Stands in for a request to your API; aborting cancels it.
const sonoraCities = ["Hermosillo", "Nogales", "Ciudad Obregón", "Guaymas", "Navojoa", "Caborca", "Agua Prieta", "Puerto Peñasco"];
const searchCities = (query: string, signal: AbortSignal) =>
  new Promise<string[]>((resolve) => {
    const timer = setTimeout(() => resolve(sonoraCities.filter((c) => c.toLowerCase().includes(query.toLowerCase()))), 400);
    signal.addEventListener("abort", () => clearTimeout(timer));
  });

export function ComboboxExample() {
  const [city, setCity] = useState<string | null>(null);
  const [parts, setParts] = useState<string[]>(["gpu"]);
  const [remote, setRemote] = useState<string | null>(null);
  const cities = [{ value: "her", label: "Hermosillo" }, { value: "nog", label: "Nogales" }, { value: "obr", label: "Ciudad Obregón" }, { value: "gym", label: "Guaymas" }];
  return (
    <Stack gap={4}>
      <Combobox label="City" placeholder="Pick a city" options={cities} value={city} onValueChange={setCity} />
      <Combobox multiple label="Parts to upgrade" options={[{ value: "cpu", label: "CPU" }, { value: "gpu", label: "GPU" }, { value: "ram", label: "Memory" }]}
        value={parts} onValueChange={setParts} />
      <Combobox label="City (from a server)" placeholder="Type to search" loadOptions={searchCities} value={remote} onValueChange={setRemote} />
    </Stack>
  );
}

export function NumberInputExample() {
  return <NumberInput label="Quantity" defaultValue={1} min={1} max={10} />;
}

export function TransferListExample() {
  return (
    <TransferList titles={["Available", "In your build"]} defaultValue={["ssd"]}
      items={[{ value: "cpu", label: "CPU" }, { value: "gpu", label: "GPU" }, { value: "ssd", label: "SSD" }, { value: "psu", label: "Power supply" }]} />
  );
}

export function FabExample() {
  return (
    <Stack direction="row" gap={3} align="center">
      <Fab label="Add"><PlusIcon /></Fab>
      <Fab label="New build" extended tone="accent"><PlusIcon /></Fab>
      <Fab label="Search" size="sm" tone="surface"><SearchIcon /></Fab>
    </Stack>
  );
}

export function SpeedDialExample() {
  return (
    <Box p={4} style={{ minHeight: 220, display: "flex", alignItems: "flex-end" }}>
      <SpeedDial label="Quick actions" actions={[
        { label: "New build", icon: <PlusIcon />, onClick: () => {} },
        { label: "Search parts", icon: <SearchIcon />, onClick: () => {} },
        { label: "Email", icon: <MailIcon />, onClick: () => {} },
      ]} />
    </Box>
  );
}

export function CalendarExample() {
  const [day, setDay] = useState<Date | null>(new Date());
  return <Calendar value={day} onValueChange={setDay} isDateDisabled={(d) => d.getDay() === 0} />;
}

export function DatePickerExample() {
  return <DatePicker label="Delivery date" hint="Closed on Sundays." min={new Date()} isDateDisabled={(d) => d.getDay() === 0} clearable />;
}

export function DateRangePickerExample() {
  const [range, setRange] = useState<DateRange>([null, null]);
  return <DateRangePicker label="Trip" value={range} onValueChange={setRange} />;
}

export function TimePickerExample() {
  return <TimePicker label="Pickup time" min="09:00" max="18:00" step={30} />;
}

export function DateTimePickerExample() {
  return <DateTimePicker label="Appointment" minTime="09:00" maxTime="17:00" step={30} />;
}

// ---------- Overlays ----------

export function TooltipExample() {
  return (
    <Tooltip content="Prices update every hour">
      <IconButton label="About prices" variant="secondary"><InfoIcon /></IconButton>
    </Tooltip>
  );
}

export function PopoverExample() {
  return (
    <Popover title="Share this build" trigger={<Button variant="secondary">Share</Button>}>
      <Stack gap={3}>
        <Input label="Link" defaultValue="https://example.com/b/42" readOnly />
        <Button size="sm">Copy link</Button>
      </Stack>
    </Popover>
  );
}

export function MenuExample() {
  return (
    <Menu trigger={<Button variant="secondary">Actions</Button>} items={[
      { label: "Rename", onSelect: () => {} },
      { label: "Duplicate", shortcut: "Ctrl+D", onSelect: () => {} },
      { label: "Open on GitHub", href: "https://github.com/raiburn/stylhero" },
      "separator",
      { label: "Delete", danger: true, onSelect: () => {} },
    ]} />
  );
}

export function DrawerExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Filters</Button>
      <Drawer open={open} onClose={() => setOpen(false)} title="Filters" footer={<Button fullWidth onClick={() => setOpen(false)}>Show results</Button>}>
        <CheckboxGroup legend="Brand" options={["AMD", "Intel", "NVIDIA"]} />
      </Drawer>
    </>
  );
}

export function BackdropExample() {
  const [saving, setSaving] = useState(false);
  const save = () => { setSaving(true); setTimeout(() => setSaving(false), 1500); };
  return (
    <>
      <Button onClick={save}>Save (1.5 s)</Button>
      <Backdrop open={saving} label="Saving"><Spinner size="lg" label="Saving" /></Backdrop>
    </>
  );
}

export function ModalExample() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open a custom panel</Button>
      <Modal open={open} onClose={() => setOpen(false)} label="Custom panel">
        <Paper padding={6} style={{ maxWidth: 360 }}>
          <Stack gap={3}><Text variant="h3">Your own layout</Text><Button onClick={() => setOpen(false)}>Close</Button></Stack>
        </Paper>
      </Modal>
    </>
  );
}

// ---------- Navigation ----------

export function AppBarExample() {
  return (
    <AppBar logo={<Text variant="strong">Stylhero</Text>} logoHref="#"
      links={[{ label: "Docs", href: "#", active: true }, { label: "Components", href: "#" }, { label: "Themes", href: "#" }]}
      actions={<Button size="sm">Install</Button>} />
  );
}

export function SideNavExample() {
  return (
    <div style={{ height: 320, display: "flex" }}>
      <SideNav header={<Text variant="strong">Stylhero</Text>} sections={[
        { items: [{ label: "Overview", href: "#", active: true }, { label: "Builds", href: "#", badge: <Badge tone="primary">3</Badge> }] },
        { title: "Settings", items: [{ label: "Account", href: "#" }, { label: "Billing", href: "#" }] },
      ]} />
    </div>
  );
}

export function BreadcrumbsExample() {
  return <Breadcrumbs items={[{ label: "Home", href: "#" }, { label: "Builds", href: "#" }, { label: "Starter build" }]} />;
}

export function PaginationExample() {
  const [page, setPage] = useState(3);
  return <Pagination page={page} count={12} onPageChange={setPage} />;
}

export function StepperExample() {
  const [active, setActive] = useState(1);
  return (
    <Stack gap={4}>
      <Stepper active={active} onStepClick={setActive} steps={[{ label: "Budget" }, { label: "Parts", description: "Pick or let AI choose" }, { label: "Review" }]} />
      <Stack direction="row" gap={2}>
        <Button variant="secondary" size="sm" disabled={active === 0} onClick={() => setActive(active - 1)}>Back</Button>
        <Button size="sm" disabled={active === 2} onClick={() => setActive(active + 1)}>Next</Button>
      </Stack>
    </Stack>
  );
}

export function MobileStepperExample() {
  const [step, setStep] = useState(0);
  return (
    <MobileStepper steps={5} active={step}
      back={<Button size="sm" variant="ghost" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Button>}
      next={<Button size="sm" variant="ghost" disabled={step === 4} onClick={() => setStep(step + 1)}>Next</Button>} />
  );
}

export function BottomNavExample() {
  const [tab, setTab] = useState("home");
  const item = (id: string, label: string, icon: ReactNode, badge?: number) => ({ label, icon, badge, active: tab === id, onClick: () => setTab(id) });
  return <BottomNav label="Main" items={[item("home", "Home", <StarIcon />), item("search", "Search", <SearchIcon />), item("inbox", "Inbox", <MailIcon />, 2)]} />;
}

export function TableOfContentsExample() {
  return <TableOfContents label="On this page" items={[{ id: "example", label: "Example" }, { id: "props", label: "Props" }, { id: "keyboard", label: "Keyboard" }]} />;
}

export function SkipLinkExample() {
  return (
    <Stack gap={2}>
      <Text variant="small" tone="muted">Press Tab in this box to see it.</Text>
      <div style={{ position: "relative", minHeight: 48 }}><SkipLink href="#props" /></div>
    </Stack>
  );
}

// ---------- Data display ----------

export function AccordionExample() {
  return (
    <Accordion single defaultOpen={["ship"]} items={[
      { id: "ship", title: "How long is shipping?", content: "3 to 5 business days." },
      { id: "returns", title: "Can I return parts?", content: "Within 30 days, unopened." },
      { id: "warranty", title: "Is there a warranty?", content: "The manufacturer's, usually 1 to 3 years." },
    ]} />
  );
}

export function ListExample() {
  return (
    <List subheader="Recent builds">
      <ListItem title="Starter build" description="$899 · 1080p" leading={<Avatar name="Starter" size="sm" />} trailing={<Badge tone="success">Saved</Badge>} />
      <ListItem title="Creator build" description="$1,890 · 4K editing" leading={<Avatar name="Creator" size="sm" />} onClick={() => {}} />
      <ListItem title="Archived" description="Not editable" disabled onClick={() => {}} />
    </List>
  );
}

export function ListItemExample() {
  return (
    <List>
      <ListItem title="Link row" description="Has href" href="#props" selected />
      <ListItem title="Button row" description="Has onClick" onClick={() => {}} trailing={<CheckCircleIcon />} />
    </List>
  );
}

export function StatExample() {
  return (
    <Grid minChildWidth={180} gap={4}>
      <Stat label="Builds this week" value="1,284" change="+12%" trend="up" />
      <Stat label="Average price" value="$1,140" change="-3%" trend="down" hint="vs. last week" />
      <Stat label="Returns" value="0.8%" change="+0.2%" trend="up" invert />
    </Grid>
  );
}

export function SkeletonExample() {
  return (
    <Stack direction="row" gap={3} align="center">
      <Skeleton variant="circle" width={48} height={48} />
      <div style={{ flex: 1 }}><Skeleton lines={3} /></div>
    </Stack>
  );
}

export function ProgressExample() {
  return (
    <Stack gap={4}>
      <Progress label="Uploading" value={64} valueText />
      <Progress label="Checking prices" tone="accent" />
    </Stack>
  );
}

export function ProgressCircleExample() {
  return (
    <Stack direction="row" gap={6}>
      <ProgressCircle value={72} label="Profile complete">72%</ProgressCircle>
      <ProgressCircle value={3} max={5} tone="success" label="Steps done">3/5</ProgressCircle>
    </Stack>
  );
}

export function TimelineExample() {
  return (
    <Timeline events={[
      { title: "Order placed", time: "9:02", tone: "primary" },
      { title: "Parts shipped", description: "Two boxes", time: "Tue" },
      { title: "Delivered", time: "Thu", tone: "success", icon: <CheckCircleIcon /> },
    ]} />
  );
}

export function TreeViewExample() {
  return (
    <TreeView label="Files" defaultExpanded={["src"]} items={[
      { id: "src", label: "src", children: [{ id: "index", label: "index.ts" }, { id: "button", label: "Button.tsx" }] },
      { id: "docs", label: "docs", children: [{ id: "readme", label: "README.md" }] },
      { id: "pkg", label: "package.json" },
    ]} />
  );
}

type Part = { id: string; name: string; kind: string; price: number };
const parts: Part[] = [
  { id: "1", name: "Ryzen 5 7600", kind: "CPU", price: 199 },
  { id: "2", name: "RTX 4060", kind: "GPU", price: 299 },
  { id: "3", name: "32 GB DDR5", kind: "Memory", price: 94 },
  { id: "4", name: "1 TB NVMe", kind: "Storage", price: 69 },
  { id: "5", name: "650 W Gold", kind: "Power", price: 85 },
];
const columns: GridColumn<Part>[] = [
  { field: "name", header: "Part" },
  { field: "kind", header: "Type", render: (r) => <Badge>{r.kind}</Badge> },
  { field: "price", header: "Price", numeric: true, format: (v) => `$${v}` },
];

type Order = { id: string; order: string; items: number; total: number };
const orders: Order[] = Array.from({ length: 5000 }, (_, i) => ({ id: String(i + 1), order: `#${10001 + i}`, items: 1 + (i % 7), total: 20 + ((i * 37) % 900) }));

export function DataGridExample() {
  return (
    <Stack gap={6}>
      <DataGrid label="Parts" rows={parts} columns={columns} search checkboxSelection pageSize={0} exportFileName="parts" />
      <DataGrid<Order>
        label="Orders (5,000 rows, virtualized)"
        rows={orders}
        virtualize
        maxHeight={320}
        search="Search orders"
        columns={[
          { field: "order", header: "Order" },
          { field: "items", header: "Items", numeric: true },
          { field: "total", header: "Total", numeric: true, format: (v) => `$${v}` },
        ]}
      />
    </Stack>
  );
}

// ---------- Charts ----------

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

export function BarChartExample() {
  return <BarChart title="Builds per month" labels={months} description="Builds rose from 40 in January to 95 in June."
    series={[{ name: "Gaming", data: [30, 42, 50, 61, 70, 72] }, { name: "Work", data: [10, 12, 15, 18, 20, 23] }]} stacked />;
}

export function LineChartExample() {
  return <LineChart title="Average price" labels={months} valueFormat={(v) => `$${v}`} curved area
    series={[{ name: "Average", data: [1180, 1150, 1120, 1135, 1100, 1090] }]} />;
}

export function ScatterChartExample() {
  return <ScatterChart title="Price vs. frames per second" xLabel="Price ($)" yLabel="FPS"
    series={[{ name: "Builds", data: [{ x: 800, y: 70 }, { x: 1100, y: 95 }, { x: 1500, y: 120 }, { x: 2200, y: 150, label: "Creator" }] }]} />;
}

export function PieChartExample() {
  return <PieChart title="Budget split" centerLabel="$1,140"
    data={[{ label: "GPU", value: 420 }, { label: "CPU", value: 260 }, { label: "Memory", value: 140 }, { label: "Other", value: 320 }]} />;
}

export function SparklineExample() {
  return (
    <Stack direction="row" gap={3} align="center">
      <Text>Sales</Text>
      <Sparkline label="Sales, last 7 days: rising" data={[3, 5, 4, 6, 8, 7, 10]} />
      <TrendUpIcon />
    </Stack>
  );
}

export function GaugeExample() {
  return <Gauge value={68} label="Build score" valueText="68 / 100" />;
}

// ---------- Transitions and utilities ----------

function Toggle({ children }: { children: (show: boolean) => ReactNode }) {
  const [show, setShow] = useState(true);
  return (
    <Stack gap={3} align="flex-start">
      <Button size="sm" variant="secondary" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</Button>
      {children(show)}
    </Stack>
  );
}
const panel = <Paper padding={4} outlined>Animated content</Paper>;

export function TransitionExample() {
  return <Toggle>{(show) => <Transition in={show} effect="slide" direction="up">{panel}</Transition>}</Toggle>;
}
export function FadeExample() {
  return <Toggle>{(show) => <Fade in={show}>{panel}</Fade>}</Toggle>;
}
export function GrowExample() {
  return <Toggle>{(show) => <Grow in={show}>{panel}</Grow>}</Toggle>;
}
export function ZoomExample() {
  return <Toggle>{(show) => <Zoom in={show}>{panel}</Zoom>}</Toggle>;
}
export function SlideExample() {
  return <Toggle>{(show) => <Slide in={show} direction="left">{panel}</Slide>}</Toggle>;
}
export function CollapseExample() {
  return <Toggle>{(show) => <Collapse in={show}><Text>Collapse animates the height, so content below moves smoothly.</Text></Collapse>}</Toggle>;
}

export function PortalExample() {
  // renders into document.body, outside this box's overflow
  return (
    <Box p={3} border radius="md" style={{ overflow: "hidden", height: 60 }}>
      Inside a clipped box.
      <Portal><Text variant="small" tone="muted" style={{ position: "fixed", bottom: 8, left: 8 }}>Rendered in document.body</Text></Portal>
    </Box>
  );
}

export function NoSsrExample() {
  return <NoSsr fallback={<Skeleton width={180} />}><Text>Local time: {new Date().toLocaleTimeString()}</Text></NoSsr>;
}

export function ClickAwayListenerExample() {
  const [open, setOpen] = useState(false);
  return (
    <ClickAwayListener onClickAway={() => setOpen(false)}>
      <div style={{ display: "inline-block" }}>
        <Button variant="secondary" onClick={() => setOpen(true)}>{open ? "Click outside to close" : "Open"}</Button>
      </div>
    </ClickAwayListener>
  );
}

export function SpotlightExample() {
  return <Text variant="small" tone="muted">Spotlight is page-wide: it's on this page now. Move the pointer on a wide screen.<Spotlight /></Text>;
}

