// Every form field wired to react-hook-form: `register` for native fields,
// `Controller` for value-based ones. test.mjs drives it through window.rhf.
import { Controller, useForm } from "react-hook-form";
import * as S from "../src/index";

type Values = {
  city: string | null;
  email: string;
  notes: string;
  plan: string;
  terms: boolean;
  size: string;
  alerts: boolean;
  guests: number;
  volume: number;
  visit: Date | null;
  stay: S.DateRange;
  pickup: string | null;
  appointment: Date | null;
  reward: string;
  channels: string[];
  view: string;
  stars: number;
};

const required = "Required";

export function Forms() {
  const form = useForm<Values>({
    defaultValues: {
      city: null, email: "", notes: "", plan: "", terms: false, size: "", alerts: false, guests: 0, volume: 50,
      visit: null, stay: [null, null], pickup: null, appointment: null, reward: "", channels: [], view: "", stars: 0,
    },
  });
  const { register, control, handleSubmit, formState: { errors, touchedFields } } = form;
  (window as any).rhf = form;
  (window as any).rhfTouched = Object.keys(touchedFields);
  const err = (name: keyof Values) => errors[name]?.message as string | undefined;

  return (
    <S.Container size="xl" style={{ paddingBlock: 24 }} id="forms">
      <S.Stack gap={6}>
        <S.Stack gap={1}>
          <S.Text variant="h1">Forms with react-hook-form</S.Text>
          <S.Text tone="muted">
            Native fields use <code>register</code>; value-based fields use <code>Controller</code>. Submit it empty: focus moves to the first invalid field.
          </S.Text>
        </S.Stack>
        <form
          id="rhf-form"
          noValidate
          onSubmit={handleSubmit((v) => { (window as any).rhfSubmitted = v; })}
        >
          <S.Grid minChildWidth={300} gap={6}>
            <S.Card title="Registered">
              <S.Stack gap={4}>
                <div data-rhf="city">
                  <Controller name="city" control={control} rules={{ required }} render={({ field }) => (
                    <S.Combobox ref={field.ref} name={field.name} value={field.value} onValueChange={field.onChange} onBlur={field.onBlur}
                      label="City" placeholder="Pick a city" error={err("city")}
                      options={[{ value: "hmo", label: "Hermosillo" }, { value: "nog", label: "Nogales" }, { value: "gym", label: "Guaymas" }]} />
                  )} />
                </div>
                <div data-rhf="email"><S.Input label="Email" type="email" error={err("email")} {...register("email", { required })} /></div>
                <div data-rhf="notes"><S.Textarea label="Notes" error={err("notes")} {...register("notes", { required })} /></div>
                <div data-rhf="size">
                  <S.Select label="Size" error={err("size")} {...register("size", { required })}>
                    <option value="">Choose…</option><option value="s">Small</option><option value="l">Large</option>
                  </S.Select>
                </div>
                <div data-rhf="plan">
                  <S.FieldSet legend="Plan" row error={err("plan")}>
                    <S.Radio label="Basic" value="basic" {...register("plan", { required })} />
                    <S.Radio label="Pro" value="pro" {...register("plan", { required })} />
                  </S.FieldSet>
                </div>
                <div data-rhf="terms"><S.Checkbox label="I accept the terms" {...register("terms", { required })} /></div>
                <div data-rhf="alerts"><S.Switch label="Price alerts" {...register("alerts")} /></div>
              </S.Stack>
            </S.Card>
            <S.Card title="Controlled">
              <S.Stack gap={4}>
                <div data-rhf="guests">
                  <Controller name="guests" control={control} rules={{ min: { value: 1, message: "At least 1" } }} render={({ field }) => (
                    <S.NumberInput ref={field.ref} name={field.name} value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} label="Guests" min={0} error={err("guests")} />
                  )} />
                </div>
                <div data-rhf="volume">
                  <Controller name="volume" control={control} render={({ field }) => (
                    <S.Slider ref={field.ref} name={field.name} value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} label="Volume" showValue />
                  )} />
                </div>
                <div data-rhf="visit">
                  <Controller name="visit" control={control} rules={{ required }} render={({ field }) => (
                    <S.DatePicker ref={field.ref} name={field.name} value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} label="Visit date" error={err("visit")} />
                  )} />
                </div>
                <div data-rhf="stay">
                  <Controller name="stay" control={control} render={({ field }) => (
                    <S.DateRangePicker ref={field.ref} name={field.name} value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} label="Stay" />
                  )} />
                </div>
                <div data-rhf="pickup">
                  <Controller name="pickup" control={control} rules={{ required }} render={({ field }) => (
                    <S.TimePicker ref={field.ref} name={field.name} value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} label="Pickup time" error={err("pickup")} />
                  )} />
                </div>
                <div data-rhf="appointment">
                  <Controller name="appointment" control={control} render={({ field }) => (
                    <S.DateTimePicker ref={field.ref} value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} label="Appointment" />
                  )} />
                </div>
              </S.Stack>
            </S.Card>
            <S.Card title="Groups">
              <S.Stack gap={4}>
                <div data-rhf="reward">
                  <Controller name="reward" control={control} rules={{ required }} render={({ field }) => (
                    <S.RadioGroup ref={field.ref} name={field.name} value={field.value} onValueChange={field.onChange} onBlur={field.onBlur}
                      legend="Reward" error={err("reward")} options={["Coffee", "Pastry", { value: "off", label: "10% off", disabled: true }]} />
                  )} />
                </div>
                <div data-rhf="channels">
                  <Controller name="channels" control={control} rules={{ validate: (v) => v.length > 0 || required }} render={({ field }) => (
                    <S.CheckboxGroup ref={field.ref} name={field.name} value={field.value} onValueChange={field.onChange} onBlur={field.onBlur}
                      legend="Notify by" error={err("channels")} options={["SMS", "Email"]} />
                  )} />
                </div>
                <div data-rhf="view">
                  <Controller name="view" control={control} render={({ field }) => (
                    <S.ToggleGroup ref={field.ref} value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} label="Layout"
                      options={[{ value: "list", label: "List" }, { value: "grid", label: "Grid" }]} />
                  )} />
                </div>
                <div data-rhf="stars">
                  <Controller name="stars" control={control} render={({ field }) => (
                    <S.Rating ref={field.ref} name={field.name} value={field.value} onValueChange={field.onChange} onBlur={field.onBlur} label="Rate your visit" />
                  )} />
                </div>
              </S.Stack>
            </S.Card>
          </S.Grid>
          <S.Stack direction="row" gap={2} style={{ marginTop: 24 }}>
            <S.Button type="submit" id="rhf-submit">Submit</S.Button>
            <S.Button type="button" variant="secondary" onClick={() => form.reset()}>Reset</S.Button>
          </S.Stack>
        </form>
      </S.Stack>
    </S.Container>
  );
}
