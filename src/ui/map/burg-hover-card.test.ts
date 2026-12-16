// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { Burgs } from "@/model/political/burgs-generator";
import { BurgHoverCard } from "./burg-hover-card";

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

function hoverBurg(previewGenerated: boolean): HTMLElement | null {
  document.body.innerHTML = '<svg><g data-layer="burgIcons"><circle data-id="1"></circle></g></svg>';
  vi.stubGlobal("grid", { cells: { temp: [12] } });
  vi.stubGlobal("pack", {
    burgs: [
      null,
      {
        i: 1,
        cell: 0,
        state: 1,
        culture: 1,
        name: "Edeltraudsdorf",
        group: "town",
        population: 4.527,
        walls: 1,
        previewGenerated
      }
    ],
    cells: { province: [0], g: [0], h: [30] },
    states: [
      { i: 0, name: "Neutrals" },
      { i: 1, name: "Hermannien", fullName: "Hermannien Theocracy" }
    ],
    provinces: [],
    cultures: [{ name: "Wildlands" }, { name: "Shwazen" }]
  });
  Object.assign(Burgs, { previewKind: () => "village" });
  const event = new MouseEvent("mousemove", { clientX: 50, clientY: 50 });
  Object.defineProperty(event, "target", { value: document.querySelector("circle") });
  BurgHoverCard.update(event);
  return document.getElementById("burgHoverCard");
}

it("shows the details of a burg whose map was generated", () => {
  const card = hoverBurg(true)!;
  expect(card.style.display).toBe("block");
  expect(card.textContent).toContain("Edeltraudsdorf");
  expect(card.textContent).toContain("Hermannien Theocracy");
  expect(card.textContent).toContain("Shwazen");
  expect(card.textContent).toContain("walls");
});

it("shows nothing for a burg whose map was not generated", () => {
  const card = hoverBurg(false);
  expect(card === null || card.style.display === "none").toBe(true);
});
