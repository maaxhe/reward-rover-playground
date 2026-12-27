import { describe, it, expect, afterEach, beforeEach } from "vitest";
import { render, screen, fireEvent, cleanup, act, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import Landing from "./Landing";
import Impressum from "./Impressum";
import Datenschutz from "./Datenschutz";
import { DEMO_WORLD } from "@/components/landing/LiveRover";
import { shortestPathLength } from "@/lib/levelObjectives";
import { worldToState } from "@/lib/competition/world";

afterEach(cleanup);
beforeEach(() => localStorage.setItem("rr-intro-seen", "true"));

const Where = () => {
  const loc = useLocation();
  return <div data-testid="where">{loc.pathname + loc.search}</div>;
};

const renderLanding = () =>
  render(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>,
  );

describe("landing page", () => {
  it("states what the game is and offers the three ways in", () => {
    renderLanding();
    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/Rover.*lernt/);
    expect(screen.getByText("Level")).toBeTruthy();
    expect(screen.getByText("Freies Spiel")).toBeTruthy();
    expect(screen.getByText("Klassen-Challenge", { selector: "h3" })).toBeTruthy();
  });

  it("lists the activities for the chosen year, with the class and alone", () => {
    renderLanding();
    // Die Überschrift ist ein Kopfbahnhof der Linie, ihre Einträge sind die Halte bis zur nächsten Überschrift.
    const list = (name: string) => {
      const links: HTMLElement[] = [];
      let li = screen.getByRole("heading", { level: 2, name }).closest("li")?.nextElementSibling;
      for (; li?.matches("li:not(.kat)"); li = li.nextElementSibling) links.push(within(li as HTMLElement).getByRole("link"));
      return links;
    };
    const hrefs = (name: string) => list(name).map((a) => a.getAttribute("href"));
    fireEvent.click(screen.getByText("5 und 6"));
    expect(hrefs("Mit der ganzen Klasse")).toEqual(["https://handzeichen.com/d/rover-5-6-start", "#stufen-titel", "https://handzeichen.com/d/rover-5-6-schluss"]);
    fireEvent.click(screen.getByText("Oberstufe"));
    expect(hrefs("Mit der ganzen Klasse")).toEqual(["https://handzeichen.com/d/rover-ober-start", "/klasse", "https://handzeichen.com/d/rover-ober-schluss"]);
    expect(hrefs("Allein oder zu zweit")).toEqual(["#stufen-titel", "/spiel"]);
    expect(screen.getByRole("heading", { level: 3, name: "Wie neugierig soll er sein?" })).toBeTruthy();
  });

  it("joins a classroom with the typed code", () => {
    renderLanding();
    fireEvent.change(screen.getByLabelText("Raum-Code"), { target: { value: "12a34" } });
    fireEvent.click(screen.getByText("Beitreten"));
    expect(screen.getByTestId("where").textContent).toBe("/klasse?code=1234");
  });

  it("switches to English", () => {
    renderLanding();
    fireEvent.click(screen.getByLabelText("Switch to English"));
    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/learns by trying/);
  });

  it("links the imprint from the footer", () => {
    renderLanding();
    expect(screen.getByText("Impressum").getAttribute("href")).toBe("/impressum");
  });

  it("lets you program the mower first, and keeps it folded for class links", () => {
    renderLanding();
    expect(screen.getByRole("heading", { name: "Erst programmierst du selbst" })).toBeTruthy();
    fireEvent.click(screen.getByText("Fahr vor"));
    fireEvent.click(screen.getByText("Dreh dich rechts"));
    expect(screen.getByLabelText("2. Dreh dich rechts")).toBeTruthy();
    fireEvent.click(screen.getByText("Letzten Block weg"));
    expect(screen.queryByLabelText("2. Dreh dich rechts")).toBeNull();
    cleanup();
    window.coxStufe = "unter";
    renderLanding();
    expect(screen.queryByText("Fahr vor")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Mähwin programmieren" }));
    expect(screen.getByText("Fahr vor")).toBeTruthy();
    delete window.coxStufe;
  });

  it("runs a live rover that starts learning", async () => {
    renderLanding();
    await act(async () => { await new Promise((r) => setTimeout(r, 600)); });
    expect(screen.getByLabelText(/Spielfeld, auf dem ein Rover live lernt/)).toBeTruthy();
    expect(screen.getByText("Pause")).toBeTruthy();
  });

  it("uses a demo world that is solvable", () => {
    const len = shortestPathLength(worldToState(DEMO_WORLD).grid, DEMO_WORLD.agent, DEMO_WORLD.goal);
    expect(Number.isFinite(len)).toBe(true);
    expect(len).toBe(10);
  });
});

describe("first visit", () => {
  beforeEach(() => localStorage.clear());

  it("asks for the year group, then opens its examples and lets you on only after playing", () => {
    renderLanding();
    expect(screen.queryByText(/Beispiel 1/)).toBeNull();
    fireEvent.click(within(screen.getByRole("dialog")).getByText("Klasse 7 bis 10"));
    expect(screen.getByText(/Beispiel 1 von 4/)).toBeTruthy();
    expect((screen.getByText("Nächstes Beispiel") as HTMLButtonElement).disabled).toBe(true);
  });

  it("shows years 5 and 6 two examples without Greek letters", () => {
    renderLanding();
    fireEvent.click(within(screen.getByRole("dialog")).getByText("Klasse 5 und 6"));
    expect(screen.getByText(/Beispiel 1 von 2/)).toBeTruthy();
    expect(screen.getByRole("dialog").textContent).not.toMatch(/[αγε]|Q-Tabelle/);
    cleanup();
    localStorage.setItem("rr:guide:done", "1");
    renderLanding();
    expect(screen.getByText(/Beispiel 2 von 2/)).toBeTruthy();
    expect(screen.getByRole("dialog").textContent).not.toMatch(/[αγε]|Epsilon/);
  });

  it("does not ask again when the link names the year group, and remembers it", () => {
    window.history.replaceState(null, "", "/?stufe=ober");
    renderLanding();
    expect(screen.getByText(/Beispiel 1 von 4/)).toBeTruthy();
    window.history.replaceState(null, "", "/");
    expect(localStorage.getItem("coxilab-stufe")).toBe("ober");
  });

  it("goes on where you stopped and ends with the start button, for the sixth form after the rule", () => {
    localStorage.setItem("coxilab-stufe", "mittel");
    localStorage.setItem("rr:guide:done", "3");
    renderLanding();
    expect(screen.getByText(/Beispiel 4 von 4/)).toBeTruthy();
    expect((screen.getByText("Jetzt anfangen") as HTMLButtonElement).disabled).toBe(true);
    cleanup();
    localStorage.setItem("coxilab-stufe", "ober");
    localStorage.setItem("rr:guide:done", "4");
    renderLanding();
    fireEvent.click(screen.getByText("Weiter"));
    expect(screen.getByText(/die Regel dahinter/)).toBeTruthy();
    expect((screen.getByText("Jetzt anfangen") as HTMLButtonElement).disabled).toBe(false);
  });

  it("can be skipped and stays away afterwards", () => {
    localStorage.setItem("coxilab-stufe", "mittel");
    renderLanding();
    fireEvent.click(within(screen.getByRole("dialog")).getByText("Überspringen"));
    expect(screen.queryByText(/Beispiel 1 von 4/)).toBeNull();
    cleanup();
    renderLanding();
    expect(screen.queryByText(/Beispiel 1 von 4/)).toBeNull();
  });

  it("does not bother people who already played", () => {
    localStorage.setItem("rr-max-unlocked-level", "3");
    renderLanding();
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("imprint", () => {
  it("names the provider and a contact", () => {
    render(<MemoryRouter><Impressum /></MemoryRouter>);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Impressum");
    expect(screen.getByText(/§ 5 DDG/)).toBeTruthy();
    expect(screen.getByText("Maximilian E. Herrmann", { selector: "strong" })).toBeTruthy();
    expect(screen.getByText("contact@maximilianherrmann.com").getAttribute("href")).toBe("mailto:contact@maximilianherrmann.com");
  });
});

describe("privacy notice", () => {
  it("is linked from the landing footer and covers accounts, rooms and the no-tracking promise", () => {
    renderLanding();
    expect(screen.getByText("Datenschutz").getAttribute("href")).toBe("/datenschutz");
    cleanup();
    render(<MemoryRouter><Datenschutz /></MemoryRouter>);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Datenschutzerklärung");
    for (const h of [/Account/, /Klassen-Challenge/, /Kein Tracking/, /Deine Rechte/]) {
      expect(screen.getByRole("heading", { level: 2, name: h })).toBeTruthy();
    }
  });
});
