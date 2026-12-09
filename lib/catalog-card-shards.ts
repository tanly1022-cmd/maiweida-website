import type { PublicCard } from "./catalog-public";

// A per-shard string table removes repeated category/name/image strings without
// compressing into a binary blob or shipping detail fields. Decoding is lossless.
const textFields = ["id", "model", "name", "category", "categoryId", "categoryParent", "categoryParentId", "image", "insertFamily", "insertSeries", "cardKind"] as const;
type PackedCard = { text: (number | null)[]; reference?: true; models?: number[]; endMill?: PublicCard["endMill"]; miningTool?: PublicCard["miningTool"] };
export type CardShard = { strings: string[]; cards: PackedCard[] };
export type CatalogDelivery = {
  totalProducts: number; totalGroups: number;
  shards: { url: string; start: number; count: number; categoryIds: string[] }[];
  pages: { rows: number[]; shards: number[] }[];
};

export function encodeCardShard(cards: PublicCard[]): CardShard {
  const strings: string[] = [], indices = new Map<string, number>();
  function intern(value: string): number {
    const found = indices.get(value);
    if (found !== undefined) return found;
    const index = strings.length; strings.push(value); indices.set(value, index); return index;
  }
  return { strings, cards: cards.map(card => ({
    text: textFields.map(field => card[field] === undefined ? null : intern(card[field]!)),
    ...(card.isFamilyReference ? { reference: true as const } : {}),
    ...(card.models ? { models: card.models.map(intern) } : {}),
    ...(card.endMill ? { endMill: card.endMill } : {}),
    ...(card.miningTool ? { miningTool: card.miningTool } : {}),
  })) };
}

export function decodeCardShard(shard: CardShard): PublicCard[] {
  if (!Array.isArray(shard.strings) || !shard.strings.every(s => typeof s === "string") || !Array.isArray(shard.cards)) throw new Error("Invalid catalog shard.");
  function text(index: number): string {
    if (!Number.isInteger(index) || typeof shard.strings[index] !== "string") throw new Error("Invalid catalog string index.");
    return shard.strings[index];
  }
  return shard.cards.map(row => {
    if (!Array.isArray(row.text) || row.text.length !== textFields.length) throw new Error("Invalid catalog card.");
    const fields = Object.fromEntries(textFields.map((field, index) => [field, row.text[index] === null ? undefined : text(row.text[index]!)]));
    if (!fields.id || !fields.model || !["standard", "insert", "end-mill", "mining"].includes(fields.cardKind!)) throw new Error("Invalid catalog identity.");
    return { ...fields, isFamilyReference: row.reference === true,
      ...(row.models ? { models: row.models.map(text) } : {}),
      ...(row.endMill ? { endMill: row.endMill } : {}),
      ...(row.miningTool ? { miningTool: row.miningTool } : {}),
    } as PublicCard;
  });
}
