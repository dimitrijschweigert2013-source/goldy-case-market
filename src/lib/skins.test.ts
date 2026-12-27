import { describe, expect, it } from "vitest";
import { SKINS, SKIN_BY_ID, STARTER_SKINS } from "./skins";

describe("Brainrot catalog", () => {
  it("keeps the source TOK prices unchanged", () => {
    expect(SKIN_BY_ID["br1"]?.value).toBe(42509);
    expect(SKIN_BY_ID["br2"]?.value).toBe(18739);
  });
  it("uses Brainrots and saved images, never MM2 weapons", () => {
    expect(SKINS).toHaveLength(901);
    expect(SKINS.every((s) => s.kind === "Brainrot" && s.image.startsWith("/__l5e/assets-v1/"))).toBe(true);
    expect(SKIN_BY_ID["default-knife"]).toBeUndefined();
  });
  it("provides six starter Brainrots from the catalog", () => {
    expect(STARTER_SKINS).toHaveLength(6);
    expect(STARTER_SKINS.every((id) => SKIN_BY_ID[id]?.variant === "base")).toBe(true);
  });
});