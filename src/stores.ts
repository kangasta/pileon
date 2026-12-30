import { writable } from "svelte/store";

const settingsKey = "settings";

export interface ISettings {
  game: "deck" | "pileon";
  colors: "default" | "standard" | "four-color";
  size: "default" | "bridge" | "poker" | "small";
  design: "plain" | "rank";
  shortcuts: "on" | "off";
}

const defaultSettings: ISettings = {
  game: "pileon",
  colors: "default",
  size: "default",
  design: "rank",
  shortcuts: "on",
};

const userSettings = JSON.parse(
  localStorage.getItem(settingsKey) ?? "null",
) as Partial<ISettings> | null;

// The stored settings might not include all settings, if those were stored by an earlier version.
export const settings = writable<ISettings>({
  ...defaultSettings,
  ...userSettings,
});

settings.subscribe((value) =>
  localStorage.setItem(settingsKey, JSON.stringify(value)),
);

export interface IActions {
  help?: (e: KeyboardEvent | MouseEvent) => void;
  shuffle?: (e: KeyboardEvent | MouseEvent) => void;
  undo?: (e: KeyboardEvent | MouseEvent) => void;
}

const defaultActions: IActions = {};

export const actions = writable(defaultActions);
