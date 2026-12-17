import { Burgs } from "@/model/political/burgs-generator";
import { convertTemperature, getHeight } from "@/model/units";
import { t } from "@/utils/i18n";
import { addStyle } from "@/utils/node-utils";
import { si } from "@/utils/number-utils";
import { escapeHtml } from "@/utils/string-utils";

// details of a burg whose map was generated, by the pointer
addStyle(
  "burgHoverCard",
  /* css */ `
  #burgHoverCard {
    position: fixed;
    z-index: 99999;
    display: none;
    min-width: 13em;
    max-width: 20em;
    padding: 0.5em 0.7em;
    border: 1px solid #00000026;
    border-radius: 3px;
    background: var(--bg-dialogs, #fafafa);
    box-shadow: 0 2px 6px #0003;
    color: #333;
    font-family: var(--sans-serif);
    font-size: 0.85em;
    line-height: 1.35;
    pointer-events: none;
  }
  #burgHoverCard b { font-size: 1.15em }
  #burgHoverCard .where { margin-bottom: 0.3em; color: #666; font-style: italic }
  #burgHoverCard dl { display: grid; grid-template-columns: auto 1fr; gap: 0 0.7em; margin: 0 }
  #burgHoverCard dt { color: #777 }
  #burgHoverCard dd { margin: 0 }
`
);

const OFFSET = 16; // px from the pointer
let shownId: number | null = null;

function element(): HTMLElement {
  let card = document.getElementById("burgHoverCard");
  if (!card) {
    card = document.createElement("div");
    card.id = "burgHoverCard";
    document.body.append(card);
  }
  return card;
}

function render(burgId: number): string | null {
  const burg = pack.burgs[burgId];
  if (!burg || burg.removed || !burg.previewGenerated || burg.link) return null;

  const province = pack.cells.province[burg.cell];
  const state = pack.states[burg.state ?? 0];
  const where = [province ? pack.provinces[province]?.fullName : "", state?.i ? state.fullName || state.name : ""]
    .filter(Boolean)
    .join(", ");
  const { scale, urbanization } = options.map.units.population;
  const population = si((burg.population || 0) * scale * urbanization.rate);
  const features = (
    [
      ["capital", t("capital")],
      ["port", t("port")],
      ["citadel", t("citadel")],
      ["walls", t("walls")],
      ["plaza", t("plaza")],
      ["temple", t("temple")],
      ["shanty", t("shanty town")]
    ] as const
  )
    .filter(([key]) => burg[key])
    .map(([, name]) => name);

  const rows: [string, string][] = [
    [t("Group"), burg.group || ""],
    [t("Type"), burg.type || "Generic"],
    [t("Culture"), pack.cultures[burg.culture ?? 0]?.name || ""],
    [t("Population"), population],
    [t("Temperature"), convertTemperature(grid.cells.temp[pack.cells.g[burg.cell]])],
    [t("Elevation"), getHeight(pack.cells.h[burg.cell])],
    [t("Features"), features.join(", ") || "—"],
    [t("Map"), t(Burgs.previewKind(burg))]
  ];

  return `<b>${escapeHtml(burg.name || "")}</b>
    ${where ? `<div class="where">${escapeHtml(where)}</div>` : ""}
    <dl>${rows.map(([k, v]) => `<dt>${k}</dt><dd>${escapeHtml(v)}</dd>`).join("")}</dl>`;
}

function place(card: HTMLElement, x: number, y: number): void {
  const { width, height } = card.getBoundingClientRect();
  const left = x + OFFSET + width > innerWidth ? x - OFFSET - width : x + OFFSET;
  const top = y + OFFSET + height > innerHeight ? y - OFFSET - height : y + OFFSET;
  card.style.left = `${Math.max(4, left)}px`;
  card.style.top = `${Math.max(4, top)}px`;
}

function hide(): void {
  shownId = null;
  const card = document.getElementById("burgHoverCard");
  if (card) card.style.display = "none";
}

/** Show the card by a screen point for a burg whose map was generated; false if there is nothing to show */
function show(burgId: number, x: number, y: number): boolean {
  const html = render(burgId);
  if (!html) {
    hide();
    return false;
  }
  const card = element();
  if (shownId !== burgId) {
    card.innerHTML = html;
    shownId = burgId;
  }
  card.style.display = "block";
  place(card, x, y);
  return true;
}

/** Show the card while the pointer is on a burg icon or label whose map was generated */
function update(event: MouseEvent | TouchEvent): void {
  const target = event.target instanceof Element ? event.target : null;
  const burgEl = target?.closest<SVGElement>("[data-label-type='burg'][data-id], [data-layer=burgIcons] [data-id]");
  const point = "touches" in event ? event.touches[0] : event;
  if (!burgEl || !point) {
    hide();
    return;
  }
  show(Number(burgEl.dataset.id), point.clientX, point.clientY);
}

export const BurgHoverCard = { update, show, hide };
