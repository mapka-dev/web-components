import { debounce } from "es-toolkit";

const medianWidth = 10;
const mobileColumns = "100% 0px 100%";
const desktopColumns = `1fr ${medianWidth}px 1fr`;

export const renderShadow = (el: HTMLElement, html: string, css?: string) => {
  if (el.shadowRoot) {
    return;
  }
  const shadow = el.attachShadow({ mode: "open" });
  shadow.innerHTML = css ? `<style>${css}</style>${html}` : html;
};

export class SplitPanel extends HTMLElement {
  #isResizing = false;
  public isMobileView: boolean | null = null;
  public visiblePanel: "map" | "content" = "map";

  public rec: DOMRect | null = null;
  public median!: HTMLDivElement;
  public mapPanel!: HTMLDivElement;
  public contentPanel!: HTMLDivElement;

  public set isResizing(value) {
    this.#isResizing = value;
    if (value) {
      this.setAttribute("resizing", "");
    }
    else {
      this.style.userSelect = "";
      this.style.cursor = "";
      this.removeAttribute("resizing");
    }
  }

  public get isResizing() {
    return this.#isResizing;
  }

  public cacheDom = () => {
    if (!this.shadowRoot) {
      return;
    }
    this.median = this.shadowRoot.querySelector("#median") as HTMLDivElement;
    this.mapPanel = this.querySelector("[slot=\"map-panel\"]") as HTMLDivElement;
    this.contentPanel = this.querySelector("[slot=\"content-panel\"]") as HTMLDivElement;
  };

  public updateRec = () => {
    this.rec = this.getBoundingClientRect();
  };

  public switchToMobile = () => {
    this.isMobileView = true;
    this.style.gridTemplateColumns = mobileColumns;
    this.style.overflowX = "hidden";
  };

  public switchDesktop = () => {
    this.isMobileView = false;
    this.style.gridTemplateColumns = desktopColumns;
    this.style.overflowX = "auto";
    this.mapPanel.style.transform = "none";
    this.contentPanel.style.transform = "none";
  };

  public handleResolution = () => {
    if (window.innerWidth < 1024 && this.style.gridTemplateColumns !== mobileColumns) {
      this.switchToMobile();
    }
    if (window.innerWidth > 1024 && this.style.gridTemplateColumns !== desktopColumns) {
      this.switchDesktop();
    }
  };

  public handleWindowResize = debounce(() => {
    this.updateRec();
    this.handleResolution();
  }, 500);

  public handlePointerdown = (event: PointerEvent) => {
    event.stopPropagation();
    this.isResizing = true;
    this.addEventListener("pointermove", this.handleResizeDrag);
    this.addEventListener("pointerup", this.handlePointerup);
  };

  public handlePointerup = (event: PointerEvent) => {
    event.stopPropagation();
    this.isResizing = false;
    this.removeEventListener("pointermove", this.handleResizeDrag);
    this.removeEventListener("pointerup", this.handlePointerup);
  };

  public handleResizeDrag = (e: PointerEvent) => {
    e.stopPropagation();
    if (this.rec) {
      const newMedianLeft = e.clientX - this.rec.left;
      this.style.gridTemplateColumns = `calc(${newMedianLeft}px - ${medianWidth / 2}px) ${medianWidth}px 1fr`;
    }
  };

  public attachLocalEvents = () => {
    this.median.addEventListener("pointerdown", this.handlePointerdown);
  };

  public attachEvents = () => {
    window.addEventListener("resize", this.handleWindowResize);
    window.addEventListener("loaded", this.handleResolution);
  };

  public disconnectEvents = () => {
    window.removeEventListener("resize", this.handleWindowResize);
    window.removeEventListener("loaded", this.handleResolution);
  };

  public connectedCallback() {
    this.render();
    this.cacheDom();
    this.attachEvents();
    this.attachLocalEvents();
    this.updateRec();
    this.handleResolution();
  }

  public disconnectedCallback(): void {
    this.disconnectEvents();
  }

  public static styles = ` 
    :host { 
      display: grid;
      min-height: 100%;
      max-height: 100%;
      min-width: 100%;
      max-width: 100%;
    }
    :host([resizing]){ 
      user-select: none; 
    }
    :host([resizing]){ 
      cursor: col-resize; 
    }
    :host { 
      grid-template-columns: ${desktopColumns};
      grid-template-rows: 1fr;
    }
    :host #median {
      inline-size: ${medianWidth}px;
      grid-column: 2 / 3; 
    }
    :host #median:hover { 
      cursor: col-resize; 
    }
    slot[name="map-panel"] { 
      grid-column: 1 / 2; 
      grid-row: 1 / 1;
    }
    slot[name="content-panel"] { 
      grid-column: 3 / 4; 
      grid-row: 1 / 1; 
    }
    :host([resizing][direction=col]){ cursor: row-resize; }

    #median { 
      background: #ccc; 
      width: ${medianWidth}px;
      background: grey;
    }
    ::slotted(*) { overflow: auto; }
  `;

  public static html = `
    <slot id="map-panel" name="map-panel"></slot>
    <div id="median" part="median"></div>
    <slot id="content-panel" name="content-panel"></slot>
  `;

  public render() {
    renderShadow(this, SplitPanel.html, SplitPanel.styles);
  }
}
