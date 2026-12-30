import { writable } from "svelte/store";

export type IGame = "deck" | "pileon";

// The base URL might be a full URL. Thus, parse the path from it.
const basePath = new URL(import.meta.env.BASE_URL, location.href).pathname;

const paths: Record<IGame, string> = {
  pileon: basePath,
  deck: `${basePath}deck`,
};

export const getGamePath = (target: IGame): string => paths[target];

// Use pileon as the default for unknown paths, e.g. /index.html.
const getCurrentGame = (): IGame =>
  location.pathname.replace(/\/$/, "") === paths.deck ? "deck" : "pileon";

const { subscribe, set } = writable<IGame>(getCurrentGame(), (set) => {
  const update = () => set(getCurrentGame());
  update();

  // Update the game when navigating with back and forward buttons
  window.addEventListener("popstate", update);
  return () => window.removeEventListener("popstate", update);
});

/** The game selected by the current path. */
export const game = { subscribe };

export const navigate = (target: IGame) => {
  if (getCurrentGame() !== target) {
    history.pushState(null, "", getGamePath(target));
    set(target);
  }
};
