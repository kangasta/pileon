import {
  getKeyboardLayout,
  getKeyLabel,
  getStackShortcuts,
} from "../../src/utils/shortcuts";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getStackShortcuts", () => {
  it.each([
    [5, 3, "QWERTASDFGZXCVB"],
    [4, 4, "1234QWERASDFZXC"],
    [3, 5, ""],
  ])("returns keys for %d x %d layout", (columns, rows, expected) => {
    const labels = getStackShortcuts(columns, rows).map((i) => getKeyLabel(i));
    expect(labels.join("")).toEqual(expected);
  });
});

describe("getKeyLabel", () => {
  it.each([
    ["QWERTZ", { KeyY: "z", KeyZ: "y" }, "KeyZ", "Y"],
    ["AZERTY", { KeyQ: "a", KeyA: "q" }, "KeyQ", "A"],
    ["AZERTY", { Digit1: "&" }, "Digit1", "1"],
    ["incomplete", {}, "KeyQ", "Q"],
  ])("uses the %s layout", (_, layout, code, expected) => {
    expect(getKeyLabel(code, new Map(Object.entries(layout)))).toEqual(
      expected,
    );
  });
});

describe("getKeyboardLayout", () => {
  it("returns the layout", async () => {
    const layout = new Map([["KeyZ", "y"]]);
    vi.stubGlobal("navigator", {
      keyboard: { getLayoutMap: () => Promise.resolve(layout) },
    });
    expect(await getKeyboardLayout()).toBe(layout);
  });

  it.each([
    ["is not supported", {}],
    [
      "is blocked",
      { keyboard: { getLayoutMap: () => Promise.reject(new Error()) } },
    ],
  ])("returns undefined if detecting layout %s", async (_, navigator) => {
    vi.stubGlobal("navigator", navigator);
    expect(await getKeyboardLayout()).toBeUndefined();
  });
});
