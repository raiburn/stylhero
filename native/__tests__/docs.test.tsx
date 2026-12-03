// The docs site shows docs/examples.tsx as code (React Native doesn't render in the
// browser), so this is where the examples are proven to work: every exported
// component has one, and each renders without errors.
import type { ComponentType } from "react";
import { render, screen } from "@testing-library/react-native";
import * as examples from "../docs/examples";
import * as pkg from "../src";
import { ThemeProvider, ToastProvider } from "../src";

// components are the exported functions named like one; hooks, helpers and tokens aren't
const components = Object.entries(pkg)
  .filter(([name, value]) => /^[A-Z][a-z]/.test(name) && typeof value === "function")
  .map(([name]) => name);
const byName = examples as Record<string, ComponentType>;

it("has an example for every component", () => {
  expect(components.length).toBeGreaterThanOrEqual(32);
  expect(components.filter((name) => !byName[`${name}Example`])).toEqual([]);
  expect(Object.keys(byName).filter((e) => !components.includes(e.replace(/Example$/, "")))).toEqual([]);
});

describe.each(components)("%s example", (name) => {
  it("renders", async () => {
    const Example = byName[`${name}Example`];
    await render(
      <ThemeProvider>
        <ToastProvider>
          <Example />
        </ToastProvider>
      </ThemeProvider>
    );
    expect(screen.toJSON()).not.toBeNull();
  });
});
