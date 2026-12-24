import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { ErrorScreen } from "@/app/ErrorScreen";
import { NavProvider, useNav } from "@/app/nav";
import type { Screen } from "@/app/nav";
import { SaveNotice } from "@/components/SaveNotice";
import { WordCard } from "@/features/learn/WordCard";
import { emptyData } from "@/services/storage";
import { createProfile } from "@/store/actions";
import { resetStore } from "@/store/appStore";

const ava = { name: "Ava", avatar: "🦊", color: "#2EB872" };
const warning = /isn’t letting Word Quest save/;

beforeEach(() => resetStore(emptyData()));
afterEach(() => vi.restoreAllMocks());

describe("SaveNotice", () => {
  const show = (at: Screen) =>
    render(
      <NavProvider initial={{ screen: at }}>
        <SaveNotice />
      </NavProvider>,
    );
  const refuseToSave = () => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    return vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
  };

  it("shows when the device refuses to save, and goes once a save works", async () => {
    const refused = refuseToSave();
    show("home");
    expect(screen.queryByText(warning)).toBeNull();
    createProfile(ava);
    expect(await screen.findByText(warning)).toBeVisible();
    refused.mockRestore();
    createProfile(ava);
    await vi.waitFor(() => expect(screen.queryByText(warning)).toBeNull());
  });

  it("stays off the game boards", () => {
    refuseToSave();
    createProfile(ava);
    show("worm");
    expect(screen.queryByText(warning)).toBeNull();
  });
});

describe("ErrorScreen", () => {
  it("replaces a broken screen with a way back", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const Broken = () => {
      throw new Error("Failed to fetch dynamically imported module");
    };
    render(
      <ErrorScreen>
        <Broken />
      </ErrorScreen>,
    );
    expect(screen.getByRole("heading", { name: "That page didn’t open" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Open it again" })).toBeVisible();
  });
});

describe("WordCard", () => {
  function Card() {
    const { openCard, closeCard } = useNav();
    return (
      <>
        <button onClick={() => openCard("quokka")}>open</button>
        <button onClick={closeCard}>close</button>
        <WordCard />
      </>
    );
  }

  it("says when it couldn't look a word up, and tries again the next time", async () => {
    const fetcher = vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));
    render(
      <NavProvider>
        <Card />
      </NavProvider>,
    );
    const press = (name: string) => userEvent.click(screen.getByText(name));
    await press("open");
    expect(await screen.findByText(/Couldn’t look this word up/)).toBeInTheDocument();
    await press("close");
    let answer: (res: Response) => void = () => undefined;
    fetcher.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    await press("open");
    expect(await screen.findByText("Looking it up…")).toBeInTheDocument();
    answer(new Response("{}", { status: 404 }));
    expect(await screen.findByText(/no meaning saved for this word yet/)).toBeInTheDocument();
  });
});
