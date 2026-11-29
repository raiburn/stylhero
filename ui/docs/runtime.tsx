// Browser side of the component pages: renders the page's live example
// (from docs/examples.tsx) into #example, or the icon gallery on the Icons page.
import { Component, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import * as S from "@stylhero/ui";
import * as examples from "./examples";

class Boundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) { return { error }; }
  render() {
    if (this.state.error) return <S.Alert tone="danger" title="This example failed">{String(this.state.error.message)}</S.Alert>;
    return this.props.children;
  }
}

function Icons() {
  const icons = Object.entries(S).filter(([name]) => name.endsWith("Icon")) as Array<[string, () => ReactNode]>;
  return (
    <ul className="docs-icons">
      {icons.map(([name, Icon]) => (
        <li key={name}><Icon /><code>{name}</code></li>
      ))}
    </ul>
  );
}

const mount = document.getElementById("example-root");
if (mount) {
  const name = mount.dataset.example!;
  const Example = name === "Icons" ? Icons : (examples as Record<string, () => ReactNode>)[`${name}Example`];
  createRoot(mount).render(
    <S.ToastProvider>
      <Boundary>{Example ? <Example /> : <S.Alert tone="warning">No example for {name}.</S.Alert>}</Boundary>
    </S.ToastProvider>,
  );
  mount.dataset.ready = "true";
}
