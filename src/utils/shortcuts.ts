/** Physical keys, i.e. `KeyboardEvent.code` values, for stacks in each layout.
 *
 * The codes describe the position of the key. Thus, the keys form a similar grid as the stacks regardless of the keyboard layout. */
const stackShortcuts: Record<string, string[]> = {
  "5x3": [
    ...["KeyQ", "KeyW", "KeyE", "KeyR", "KeyT"],
    ...["KeyA", "KeyS", "KeyD", "KeyF", "KeyG"],
    ...["KeyZ", "KeyX", "KeyC", "KeyV", "KeyB"],
  ],
  "4x4": [
    ...["Digit1", "Digit2", "Digit3", "Digit4"],
    ...["KeyQ", "KeyW", "KeyE", "KeyR"],
    ...["KeyA", "KeyS", "KeyD", "KeyF"],
    ...["KeyZ", "KeyX", "KeyC"],
  ],
};

/** Get key codes for the stacks. Returns an empty array, if the layout does not support shortcuts. */
export const getStackShortcuts = (columns: number, rows: number): string[] =>
  stackShortcuts[`${columns}x${rows}`] ?? [];

export type KeyboardLayout = ReadonlyMap<string, string>;

interface INavigatorKeyboard {
  keyboard?: { getLayoutMap?: () => Promise<KeyboardLayout> };
}

/** Get characters produced by the physical keys. Returns undefined, if the browser does not support detecting the layout. */
export const getKeyboardLayout = async (): Promise<
  KeyboardLayout | undefined
> => {
  try {
    return await (navigator as INavigatorKeyboard).keyboard?.getLayoutMap?.();
  } catch (_) {
    // Detecting the layout can be blocked, for example, by a permissions policy.
    return undefined;
  }
};

/** Get text to display for a key. Uses QWERTY layout, if the keyboard layout is not known. */
export const getKeyLabel = (code: string, layout?: KeyboardLayout): string => {
  // Some layouts, e.g. AZERTY, require shift for digits, but the digits are printed on the keys.
  if (code.startsWith("Digit")) {
    return code.slice("Digit".length);
  }
  return (layout?.get(code) ?? code.replace(/^Key/, "")).toUpperCase();
};
