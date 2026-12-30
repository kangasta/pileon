import "@testing-library/jest-dom/vitest";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import * as focusTrap from "focus-trap";
import { Cards } from "two-to-seven-triple-draw";

import App from "../../src/App.svelte";
import { settings } from "../../src/stores";
import * as pileon from "../../src/utils/pileon";
import { createFocusTrapMock } from "../utils";

vi.mock("focus-trap", { spy: true });
vi.mocked(focusTrap.createFocusTrap).mockImplementation(createFocusTrapMock);

vi.mock("../../src/utils/pileon", { spy: true });

const ranks = ["2", "3", "4", "5", "6", "7", "8", "9", "T", "J", "Q", "K"];

/** Piles where the game is completed by moving the ace from stack 2 to stack 1. */
const almostCompletedPiles = (): pileon.Piles => [
  [...new Cards("A♠ A♥ A♦")],
  [...new Cards("A♣")],
  ...ranks.map((rank) => [
    ...new Cards(["♠", "♥", "♦", "♣"].map((suit) => rank + suit).join(" ")),
  ]),
  [],
];

const getStack = (n: number) =>
  screen.getByLabelText(new RegExp(`^Stack ${n}:`));

const getStatistic = (dialog: HTMLElement, label: string) =>
  within(dialog).getByText(label).closest("tr")?.querySelector("td");

beforeEach(() => {
  settings.update((prev) => ({ ...prev, shortcuts: "on" }));
  vi.mocked(pileon.deal).mockReturnValueOnce(almostCompletedPiles());
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.mocked(focusTrap.createFocusTrap).mockImplementation(createFocusTrapMock);
});

it("displays statistics when the game is completed", async () => {
  const now = vi.spyOn(Date, "now").mockReturnValue(1000);
  render(App);
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

  now.mockReturnValue(6000);
  await userEvent.click(getStack(2));
  await userEvent.click(getStack(1));

  const dialog = await screen.findByRole("dialog", { name: "Completed" });
  expect(getStatistic(dialog, "Elapsed time:")).toHaveTextContent("5 s");
  expect(getStatistic(dialog, "Total moves:")).toHaveTextContent("1");

  // Elapsed time should not increase after the game has been completed
  now.mockReturnValue(60000);
  await userEvent.click(within(dialog).getByRole("button", { name: "Close" }));
  await waitFor(() =>
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
  );
  await userEvent.click(screen.getByRole("button", { name: "Completed" }));
  const reopened = await screen.findByRole("dialog", { name: "Completed" });
  expect(getStatistic(reopened, "Elapsed time:")).toHaveTextContent("5 s");
});

it("counts undone moves", async () => {
  render(App);

  await userEvent.click(getStack(2));
  await userEvent.click(getStack(1));
  await screen.findByRole("dialog", { name: "Completed" });

  await userEvent.click(screen.getByRole("button", { name: "Undo" }));
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(getStack(2)).toHaveAccessibleName(/ace of clubs/);

  await userEvent.click(getStack(2));
  await userEvent.click(getStack(1));
  const dialog = await screen.findByRole("dialog", { name: "Completed" });
  expect(getStatistic(dialog, "Significant moves:")).toHaveTextContent("1");
  expect(getStatistic(dialog, "Total moves:")).toHaveTextContent("3");
  expect(getStatistic(dialog, "Undone moves:")).toHaveTextContent("1");
});

it("allows starting a new game from the completed dialog", async () => {
  render(App);

  await userEvent.click(getStack(2));
  await userEvent.click(getStack(1));
  const dialog = await screen.findByRole("dialog", { name: "Completed" });

  await userEvent.click(
    within(dialog).getByRole("button", { name: "Shuffle" }),
  );
  await waitFor(() => expect(dialog).not.toBeInTheDocument());
  expect(getStack(14)).toHaveAccessibleName(/empty/);
  expect(getStack(15)).toHaveAccessibleName(/empty/);
});

it("moves cards automatically on double-click", async () => {
  render(App);

  await fireEvent.dblClick(getStack(2));

  await waitFor(() =>
    expect(getStack(1)).toHaveAccessibleName("Stack 1: closed, aces."),
  );
  expect(getStack(2)).toHaveAccessibleName("Stack 2: empty.");
});

it.each([
  ["Shift+Enter", "{Shift>}{Enter}{/Shift}"],
  ["Shift+Space", "{Shift>} {/Shift}"],
])("moves cards automatically on %s", async (_, keys) => {
  render(App);

  getStack(2).focus();
  await userEvent.keyboard(keys);

  expect(getStack(1)).toHaveAccessibleName("Stack 1: closed, aces.");
  expect(getStack(2)).toHaveAccessibleName("Stack 2: empty.");
  expect(getStack(2)).toHaveFocus();
});

it("moves cards with drag-and-drop", async () => {
  render(App);

  const data: Record<string, string> = {};
  const dataTransfer = {
    setData: (type: string, value: string) => (data[type] = value),
    getData: (type: string) => data[type],
  };
  const source = getStack(2);
  expect(source).toHaveAttribute("draggable", "true");

  await fireEvent.dragStart(source, { dataTransfer });
  // fireEvent returns false when preventDefault was called, i.e. drop is allowed
  expect(await fireEvent.dragOver(getStack(1), { dataTransfer })).toBe(false);
  await fireEvent.drop(getStack(1), { dataTransfer });

  await waitFor(() =>
    expect(getStack(1)).toHaveAccessibleName("Stack 1: closed, aces."),
  );
  expect(getStack(2)).toHaveAccessibleName("Stack 2: empty.");
});

it("allows moving cards and undoing the move with keyboard", async () => {
  render(App);

  getStack(2).focus();
  await userEvent.keyboard("{Enter}");
  expect(getStack(2)).toHaveAccessibleName(/1 cards selected/);

  getStack(15).focus();
  await userEvent.keyboard(" ");
  expect(getStack(2)).toHaveAccessibleName("Stack 2: empty.");
  expect(getStack(15)).toHaveAccessibleName(/ace of clubs/);

  await userEvent.keyboard("{Control>}z{/Control}");
  expect(getStack(2)).toHaveAccessibleName(/ace of clubs/);
  expect(getStack(15)).toHaveAccessibleName("Stack 15: empty.");
});

it("reserves one history entry and undoes one move per Back", async () => {
  const push = vi.spyOn(window.history, "pushState");
  render(App);
  expect(push).not.toHaveBeenCalled();
  await userEvent.click(getStack(2));
  await userEvent.click(getStack(15));
  await userEvent.click(getStack(15));
  await userEvent.click(getStack(2));
  expect(push).toHaveBeenCalledTimes(1);

  window.history.back();
  await waitFor(() =>
    expect(getStack(15)).toHaveAccessibleName(/ace of clubs/),
  );
  expect(push).toHaveBeenCalledTimes(2);
  window.history.back();
  await waitFor(() => expect(getStack(2)).toHaveAccessibleName(/ace of clubs/));
  expect(push).toHaveBeenCalledTimes(2);
  expect(window.history.state?.pileonUndo).toBeFalsy();
});

it("clears the Back entry on manual undo and shuffle", async () => {
  render(App);
  await fireEvent.dblClick(getStack(2));
  expect(window.history.state?.pileonUndo).toBe(true);
  await userEvent.click(screen.getByRole("button", { name: "Undo" }));
  await waitFor(() => expect(window.history.state?.pileonUndo).toBeFalsy());
  await fireEvent.dblClick(getStack(2));
  const dialog = await screen.findByRole("dialog", { name: "Completed" });
  await userEvent.click(
    within(dialog).getByRole("button", { name: "Shuffle" }),
  );
  await waitFor(() => expect(window.history.state?.pileonUndo).toBeFalsy());
});

it("moves focus to a stack with keyboard shortcuts", async () => {
  render(App);
  const indicator = screen.getByText("Q", { selector: "kbd" });
  expect(indicator).not.toHaveClass("visible");

  await userEvent.keyboard("w");
  expect(getStack(2)).toHaveFocus();
  expect(getStack(2)).toHaveAttribute(
    "aria-keyshortcuts",
    "W Shift+Enter Shift+Space",
  );
  expect(getStack(1)).toContainElement(indicator);
  expect(indicator).toHaveClass("visible");

  await userEvent.keyboard("{Enter}q{Enter}");
  expect(getStack(1)).toHaveAccessibleName("Stack 1: closed, aces.");
});

it("displays keyboard shortcuts only when navigating with keyboard", async () => {
  render(App);

  const indicator = screen.getByText("B", { selector: "kbd" });
  expect(getStack(15)).toContainElement(indicator);

  await userEvent.tab();
  expect(indicator).toHaveClass("visible");

  await userEvent.click(getStack(2));
  expect(indicator).not.toHaveClass("visible");
});

it("ignores keyboard shortcuts with modifiers and open dialogs", async () => {
  render(App);

  await userEvent.keyboard(
    "w{Control>}q{/Control}{Meta>}q{/Meta}{Alt>}q{/Alt}",
  );
  expect(getStack(2)).toHaveFocus();

  await userEvent.click(screen.getByRole("button", { name: "Help" }));
  await screen.findByRole("dialog");
  await userEvent.keyboard("q");
  expect(getStack(1)).not.toHaveFocus();
});

it("allows disabling keyboard shortcuts from the menu", async () => {
  render(App);

  await userEvent.keyboard("w");
  expect(getStack(2)).toHaveFocus();

  await userEvent.click(screen.getByRole("button", { name: "Menu" }));
  const menu = await screen.findByRole("dialog", { name: "Menu" });
  await userEvent.click(within(menu).getByRole("button", { name: "off" }));
  await userEvent.click(within(menu).getByRole("button", { name: "Close" }));
  await waitFor(() => expect(menu).not.toBeInTheDocument());

  getStack(2).focus();
  await userEvent.keyboard("q");
  expect(getStack(2)).toHaveFocus();
  expect(getStack(2)).toHaveAttribute(
    "aria-keyshortcuts",
    "Shift+Enter Shift+Space",
  );

  await userEvent.tab();
  expect(getStack(3)).toHaveFocus();
  expect(screen.queryByText("Q", { selector: "kbd" })).not.toBeInTheDocument();
});
