import { getContext, setContext } from "svelte";
import { derived, writable, type Readable } from "svelte/store";

import { settings as settingsStore, type ISettings } from "../stores";

const bridgeCardWidthEm = 4.5;
const pokerCardWidthEm = 5;
const smallCardWidthEm = 3;

const cardHeightEm = 7;
const smallCardHeightEm = 5;

export type ICardSize = "bridge" | "poker" | "small";

export const getCardDimensionsEm = (size: ICardSize) => {
  switch (size) {
    case "bridge":
      return { height: cardHeightEm, width: bridgeCardWidthEm };
    case "poker":
      return { height: cardHeightEm, width: pokerCardWidthEm };
    case "small":
      return { height: smallCardHeightEm, width: smallCardWidthEm };
  }
};

const cardAppearanceKey = "card-appearance";

export interface ICardAppearance {
  size: ICardSize;
  fourColor: boolean;
  design: ISettings["design"];
}

export type IAppearanceFn = (settings: ISettings) => ICardAppearance;
export const defaultAppearanceFn: IAppearanceFn = ({
  size,
  colors,
  design,
}) => ({
  size: size === "default" ? "poker" : size,
  fourColor: colors === "four-color",
  design,
});

export interface ICardAppearanceStore extends Readable<ICardAppearance> {
  setAppearanceFn: (appearanceFn: IAppearanceFn) => void;
}

export const createCardAppearance = (
  initialAppearanceFn: IAppearanceFn,
): ICardAppearanceStore => {
  const appearanceFnStore = writable<IAppearanceFn>(initialAppearanceFn);
  const { subscribe } = derived(
    [settingsStore, appearanceFnStore],
    ([$settings, $appearanceFn]) => $appearanceFn($settings),
  );
  const appearance: ICardAppearanceStore = {
    subscribe,
    setAppearanceFn: appearanceFnStore.set,
  };
  setContext<Readable<ICardAppearance>>(cardAppearanceKey, appearance);

  return appearance;
};

export const getCardAppearance = (): Readable<ICardAppearance> => {
  const appearance = getContext<Readable<ICardAppearance>>(cardAppearanceKey);
  return appearance;
};
