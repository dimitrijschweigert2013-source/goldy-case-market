import { SKINS, type Skin } from "@/lib/skins";

export type CaseDef = {
  id: string;
  name: string;
  tier: Skin["tier"];
  image: string;
  price: number;
  /** Drop pool with chances that sum to 1, most expensive first. */
  drops: { skin: Skin; chance: number }[];
};

const images = import.meta.glob<string>("../assets/cases/*.webp", { eager: true, import: "default" });
const caseImg = (id: string) => images[`../assets/cases/${id}.webp`] ?? "";

/** The house keeps this share: base price = expected value / RETURN_RATE. */
export const RETURN_RATE = 0.9;
/** Every case costs this much more than its base price (+20%). */
export const PRICE_MARKUP = 1.2;

export function buildDrops(pool: Skin[]) {
  const weights = pool.map((s) => 1 / Math.pow(s.value, 1.3));
  const total = weights.reduce((a, b) => a + b, 0);
  return pool
    .map((skin, i) => ({ skin, chance: (weights[i] ?? 0) / total }))
    .sort((a, b) => b.skin.value - a.skin.value);
}

export function casePrice(drops: { skin: Skin; chance: number }[]) {
  const ev = drops.reduce((sum, d) => sum + d.skin.value * d.chance, 0);
  return Math.ceil((ev / RETURN_RATE) * PRICE_MARKUP / 5) * 5;
}

/** Picks a drop for a roll in [0, 1). */
export function rollDrop(drops: { skin: Skin; chance: number }[], roll: number): Skin {
  let acc = 0;
  for (const d of drops) {
    acc += d.chance;
    if (roll < acc) return d.skin;
  }
  return drops[drops.length - 1]!.skin;
}

const def = (id: string, name: string, tier: Skin["tier"], filter: (s: Skin) => boolean): CaseDef => {
  const drops = buildDrops(SKINS.filter(filter));
  return { id, name, tier, image: caseImg(id), drops, price: casePrice(drops) };
};

/** Case pools are picked by rank (a frozen price snapshot), so they stay stable when market prices move. */
const WINTER = /ice|snow|xmas|ginger|pepper|ever|sweater|winter|bauble|candy|sugar|lugercane|icicle|turkey|christmas|santa|reindeer/;
const HALLOWEEN = /hallow|pump|bat|vampire|candle|spider|harvester|ghost|blood|corrupt|night|bone|death|logchopper|elderwood|witch|skeleton|jack-o-lantern|zombie/;

/** All paid cases, cheapest first. */
export const CASES: CaseDef[] = [
  def("penny-case", "Монетный кейс", "common", (s) => s.rank <= 30),
  def("bronze-case", "Бронзовый кейс", "uncommon", (s) => s.rank >= 20 && s.rank <= 80),
  def("starter-case", "Стартовый кейс", "rare", (s) => s.rank <= 150),
  def("winter-case", "Зимний кейс", "uncommon", (s) => WINTER.test(s.name.toLowerCase()) && s.rank <= 3000),
  def("halloween-case", "Хэллоуин", "vintage", (s) => HALLOWEEN.test(s.name.toLowerCase()) && s.rank >= 25),
  def("vintage-case", "Винтажный кейс", "vintage", (s) => s.rank >= 50 && s.rank <= 300),
  def("gun-case", "Кейс мутаций", "rare", (s) => s.variant !== "base" && s.rank >= 50),
  def("knife-case", "Кейс брейнротов", "godly", (s) => s.variant === "base" && s.rank >= 100 && s.rank <= 3000),
  def("godly-case", "Божественный кейс", "godly", (s) => s.tier === "godly"),
  def("chroma-case", "Хрома кейс", "chroma", (s) => s.tier === "chroma" || (s.tier === "godly" && s.rank >= 1000)),
  def("unique-case", "Уникальный кейс", "unique", (s) => s.rank >= 500),
  def("ancient-case", "Древний кейс", "ancient", (s) => s.tier === "ancient" || s.tier === "unique"),
].sort((a, b) => a.price - b.price);
