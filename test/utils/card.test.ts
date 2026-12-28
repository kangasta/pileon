import { get } from "svelte/store";

import { settings, type ISettings } from "../../src/stores";
import {
  createCardAppearance,
  getCardAppearance,
  type ICardAppearance,
  type ICardSize,
} from "../../src/utils/card";

const context = new Map<unknown, unknown>();

vi.mock("svelte", () => ({
  setContext: (key: unknown, value: unknown) => {
    context.set(key, value);
    return value;
  },
  getContext: (key: unknown) => context.get(key),
}));

const makeAppearanceFn =
  (defaultSize: ICardSize) =>
  ({ size, colors }: ISettings): ICardAppearance => ({
    size: size === "default" ? defaultSize : size,
    fourColor: colors === "four-color",
  });

beforeEach(() => {
  context.clear();
  settings.set({
    game: "pileon",
    colors: "default",
    size: "default",
    shortcuts: "on",
  });
});

describe("createCardAppearance", () => {
  it("keeps updated appearanceFn when settings change", () => {
    const appearance = createCardAppearance(makeAppearanceFn("bridge"));
    expect(get(appearance)).toEqual({ size: "bridge", fourColor: false });

    appearance.setAppearanceFn(makeAppearanceFn("small"));
    expect(get(appearance)).toEqual({ size: "small", fourColor: false });

    settings.update((prev) => ({ ...prev, colors: "four-color" }));
    expect(get(appearance)).toEqual({ size: "small", fourColor: true });
    expect(get(getCardAppearance())).toEqual({
      size: "small",
      fourColor: true,
    });
  });

  it("preserves colors when appearanceFn updates after viewport changes", () => {
    const appearance = createCardAppearance(makeAppearanceFn("small"));
    settings.update((prev) => ({ ...prev, colors: "four-color" }));
    expect(get(appearance)).toEqual({ size: "small", fourColor: true });

    appearance.setAppearanceFn(makeAppearanceFn("bridge"));
    expect(get(appearance)).toEqual({ size: "bridge", fourColor: true });

    settings.update((prev) => ({ ...prev, size: "poker" }));
    expect(get(appearance)).toEqual({ size: "poker", fourColor: true });
  });
});
