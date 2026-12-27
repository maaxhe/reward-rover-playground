// @vitest-environment jsdom
// The language is fixed when lib/sprache.ts loads, so every test loads the pages afresh with ?lang=en in the address.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { ANIMALS_EN } from "@/lib/competition/animals";
import { TIERNAMEN } from "../../server/lib/tiernamen.js";

const open = async (address: string) => {
  vi.resetModules();
  window.history.replaceState(null, "", address);
  const { MemoryRouter } = await import("react-router-dom");
  const { default: Landing } = await import("./Landing");
  const { CoxilabLeiste } = await import("@/components/CoxilabLeiste");
  render(<MemoryRouter><CoxilabLeiste /><Landing /></MemoryRouter>);
};

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener() {}, removeEventListener() {} }));
  localStorage.setItem("rr-intro-seen", "true");
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.removeAttribute("data-schueler");
  vi.unstubAllGlobals();
});

describe("English", () => {
  it("follows the address and remembers the choice", async () => {
    await open("/?lang=en");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/learns by trying/);
    expect(document.documentElement.lang).toBe("en");
    cleanup();
    await open("/");
    expect(screen.getByLabelText("Auf Deutsch lesen")).toBeTruthy();
  });

  it("keeps class links German, whatever was chosen on the device before", async () => {
    localStorage.setItem("coxilab-sprache", "en");
    document.documentElement.setAttribute("data-schueler", "");
    await open("/?k=w");
    expect(screen.getByLabelText("Read in English")).toBeTruthy();
  });

  it("has an English name for every animal", () => {
    expect(TIERNAMEN.filter((t: string) => !ANIMALS_EN[t])).toEqual([]);
  });
});
