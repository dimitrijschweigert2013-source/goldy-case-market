import catalog from "./brainrots.json";

export type Tier = "common" | "uncommon" | "rare" | "vintage" | "godly" | "chroma" | "unique" | "ancient";
export type Skin = {
  id: string;
  name: string;
  tier: Tier;
  kind: "Brainrot";
  /** Exact source TOK value, with no conversion or markup. */
  value: number;
  /** Frozen TOK value used for case pools. */
  rank: number;
  image: string;
  variant: string;
};
export const TIER_LABEL: Record<Tier, string> = { common: "Обычный", uncommon: "Необычный", rare: "Редкий", vintage: "Винтажный", godly: "Божественный", chroma: "Хрома", unique: "Уникальный", ancient: "Древний" };
export const TIER_ORDER: Tier[] = ["common", "uncommon", "rare", "vintage", "godly", "chroma", "unique", "ancient"];
const images = import.meta.glob<{ url: string }>("../assets/brainrots/*.asset.json", { eager: true, import: "default" });
export const SKINS: Skin[] = catalog.map((row): Skin => ({
  ...row,
  tier: row.value >= 20000 ? "ancient" : row.value >= 10000 ? "unique" : row.variant !== "base" ? "chroma" : row.value >= 500 ? "godly" : row.value >= 100 ? "vintage" : row.value >= 30 ? "rare" : row.value >= 10 ? "uncommon" : "common",
  kind: "Brainrot",
  rank: row.value,
  image: images[`../assets/brainrots/${row.id}.webp.asset.json`]?.url ?? "",
})).sort((a, b) => a.value - b.value);
export const SKIN_BY_ID: Record<string, Skin> = Object.fromEntries(SKINS.map((s) => [s.id, s]));
export const STARTER_SKINS = SKINS.filter((s) => s.variant === "base").slice(0, 6).map((s) => s.id);
