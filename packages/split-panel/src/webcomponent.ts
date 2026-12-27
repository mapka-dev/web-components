import { SplitPanel } from "./web-components/SplitPanel.js";

if (!customElements.get("mapka-split-panel")) {
  customElements.define("mapka-split-panel", SplitPanel);
}

declare global {
  // oxlint-disable-next-line typescript/no-namespace -- JSX elements are declared by merging into this namespace
  namespace JSX {
    interface IntrinsicElements {
      "split-panel": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement>;
    }
  }
}
