import { get } from "svelte/store";

beforeEach(() => {
  vi.resetModules();
  localStorage.clear();
});

describe("settings", () => {
  it("uses default settings if there are no stored settings", async () => {
    const { settings } = await import("../src/stores");
    expect(get(settings)).toEqual({
      colors: "default",
      size: "default",
      design: "rank",
      shortcuts: "on",
    });
  });

  it("uses default values for settings missing from the stored settings", async () => {
    localStorage.setItem(
      "settings",
      JSON.stringify({ colors: "four-color", size: "poker" }),
    );

    const { settings } = await import("../src/stores");
    expect(get(settings)).toEqual({
      colors: "four-color",
      size: "poker",
      design: "rank",
      shortcuts: "on",
    });
  });
});
