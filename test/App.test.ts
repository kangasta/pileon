import "@testing-library/jest-dom/vitest";
import { render, screen, waitFor, within } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import * as focusTrap from "focus-trap";

import App from "../src/App.svelte";
import { settings } from "../src/stores";

import {
  checkDeckHasAceOfSpades,
  createFocusTrapMock,
  waitShuffleAnimation,
} from "./utils";

vi.mock("focus-trap", { spy: true });
vi.mocked(focusTrap.createFocusTrap).mockImplementation(createFocusTrapMock);

beforeEach(() => {
  history.replaceState(null, "", "/");
  settings.set({
    colors: "default",
    size: "default",
    design: "rank",
    shortcuts: "on",
  });
});

it("displays shuffle and undo buttons", async () => {
  const { container } = render(App);

  const cards = container.getElementsByClassName("card");
  expect(cards).toHaveLength(54); // 52 Cards + 2 Empty cards

  await screen.findByLabelText("Shuffle");
  await screen.findByLabelText("Undo");
});

it("has an help dialog for pileon", async () => {
  render(App);

  const helpButton = await screen.findByLabelText("Help");

  const helpTitle = "How to play?";
  expect(screen.queryByText(helpTitle)).not.toBeInTheDocument();

  await userEvent.click(helpButton);
  await screen.findByText(helpTitle);

  // Check dialog role and label
  expect(await screen.findByRole("dialog")).toHaveAccessibleName(helpTitle);
});

it("has a credits dialog with a link to the font license", async () => {
  render(App);

  await userEvent.click(await screen.findByRole("button", { name: "Credits" }));

  const dialog = await screen.findByRole("dialog");
  expect(dialog).toHaveAccessibleName("Credits");
  expect(
    within(dialog).getByRole("link", { name: /SIL Open Font License/ }),
  ).toHaveAttribute("href", "/licenses/big-shoulders-OFL.txt");
});

it("clears selected cards on undo in pileon", async () => {
  render(App);

  // Move card(s) from stack 1 to stack 14
  const stack1 = await screen.findByLabelText(/Stack 1:.*/);
  await userEvent.click(stack1);
  await screen.findByLabelText(/Stack 1:.*[1-4] cards selected.*/);
  const stack14 = await screen.findByLabelText(/Stack 14:.*/);
  await userEvent.click(stack14);
  expect(
    screen.queryByLabelText(/Stack 1.*cards selected.*/),
  ).not.toBeInTheDocument();

  // Select cards from stack 2
  const stack2 = await screen.findByLabelText(/Stack 2:.*/);
  await userEvent.click(stack2);
  await screen.findByLabelText(/Stack 2:.*[1-4] cards selected.*/);

  // Undo first move
  const undoButton = await screen.findByLabelText("Undo");
  await userEvent.click(undoButton);
  await screen.findByLabelText(/Stack 14: empty.*/);

  // No cards should be selected
  expect(screen.queryByLabelText(/.*cards selected.*/)).not.toBeInTheDocument();
});

it("clears selected cards on shuffle in pileon", async () => {
  render(App);

  // Select card(s) from stack 1
  const stack1 = await screen.findByLabelText(/Stack 1:.*/);
  await userEvent.click(stack1);
  await screen.findByLabelText(/Stack 1:.*[1-4] cards selected.*/);

  // Shuffle the cards
  const shuffleButton = await screen.findByLabelText("Shuffle");
  await userEvent.click(shuffleButton);

  // No cards should be selected
  expect(screen.queryByLabelText(/.*cards selected.*/)).not.toBeInTheDocument();
});

it("has the name of the selected game as the main heading", async () => {
  render(App);
  const heading = screen.getByRole("heading", { level: 1 });
  expect(heading).toHaveTextContent(/^Pileon$/);

  await userEvent.click(await screen.findByLabelText("Menu"));
  await userEvent.click(
    await screen.findByRole("link", { name: "Deck of cards" }),
  );
  expect(heading).toHaveTextContent(/^Deck$/);
});

it("allows shuffling the deck", async () => {
  render(App);

  // Change game to deck
  await userEvent.click(await screen.findByLabelText("Menu"));
  await userEvent.click(
    await screen.findByRole("link", { name: "Deck of cards" }),
  );
  await userEvent.click(await screen.findByLabelText("Close"));

  const deck = await waitShuffleAnimation();

  for (let i = 0; i < 10; i++) {
    await userEvent.click(deck);
  }

  await screen.findByLabelText("Draw a card");
  expect(screen.queryByText("Shuffle the deck")).not.toBeInTheDocument();

  const shuffleButton = await screen.findByLabelText("Shuffle");
  await userEvent.click(shuffleButton);
  await waitShuffleAnimation();

  await checkDeckHasAceOfSpades(deck);
  await screen.findByLabelText("Shuffle the deck");
}, 10e3);

it("keeps default small card size when changing colors in pileon", async () => {
  const { container } = render(App);

  const cards = container.getElementsByClassName("card");
  expect(cards).toHaveLength(54);
  expect(cards[0]).toHaveClass("small");
  expect(cards[0]).not.toHaveClass("bridge");
  expect(cards[0]).not.toHaveClass("fourColor");

  await userEvent.click(await screen.findByLabelText("Menu"));
  await userEvent.click(await screen.findByText("four-color"));

  expect(cards[0]).toHaveClass("fourColor");
  expect(cards[0]).toHaveClass("small");
  expect(cards[0]).not.toHaveClass("bridge");

  await userEvent.click(await screen.findByText("standard"));

  expect(cards[0]).not.toHaveClass("fourColor");
  expect(cards[0]).toHaveClass("small");
  expect(cards[0]).not.toHaveClass("bridge");

  await userEvent.click(await screen.findByText("poker"));
  expect(cards[0]).not.toHaveClass("small");
  expect(cards[0]).not.toHaveClass("bridge");

  const sizeGroup = screen.getByRole("group", { name: "Size" });
  await userEvent.click(within(sizeGroup).getByText("default"));

  expect(cards[0]).toHaveClass("small");
  expect(cards[0]).not.toHaveClass("bridge");
});

it("allows changing the design of the face cards", async () => {
  const { container } = render(App);

  expect(container.querySelectorAll(".face")).toHaveLength(12);
  expect(container.querySelectorAll(".face svg")).toHaveLength(12);

  await userEvent.click(await screen.findByLabelText("Menu"));
  const designGroup = screen.getByRole("group", { name: "Face cards" });
  await userEvent.click(within(designGroup).getByText("plain"));

  expect(container.querySelectorAll(".face")).toHaveLength(12);
  expect(container.querySelectorAll(".face svg")).toHaveLength(0);

  await userEvent.click(within(designGroup).getByText("rank"));
  expect(container.querySelectorAll(".face svg")).toHaveLength(12);
});

it("displays the game based on the path", async () => {
  history.replaceState(null, "", "/deck");
  render(App);

  const heading = screen.getByRole("heading", { level: 1 });
  expect(heading).toHaveTextContent(/^Deck$/);
  expect(document.title).toBe("Deck of cards");

  await userEvent.click(await screen.findByLabelText("Menu"));
  const deckLink = screen.getByRole("link", { name: "Deck of cards" });
  const pileonLink = screen.getByRole("link", { name: "Pileon solitaire" });
  expect(deckLink).toHaveAttribute("href", "/deck");
  expect(deckLink).toHaveAttribute("aria-current", "page");
  expect(pileonLink).toHaveAttribute("href", "/");
  expect(pileonLink).not.toHaveAttribute("aria-current");

  await userEvent.click(pileonLink);
  expect(location.pathname).toBe("/");
  expect(heading).toHaveTextContent(/^Pileon$/);
  expect(document.title).toBe("Pileon solitaire");
  expect(pileonLink).toHaveAttribute("aria-current", "page");

  // Back button should return to the previous game
  history.back();
  await waitFor(() => expect(heading).toHaveTextContent(/^Deck$/));
  expect(location.pathname).toBe("/deck");
});

it("displays pileon if the path is unknown", async () => {
  history.replaceState(null, "", "/index.html");
  render(App);

  expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
    /^Pileon$/,
  );
});
