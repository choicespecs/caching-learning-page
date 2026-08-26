export const CATEGORIES = [
  { id: "fundamentals", title: "Fundamentals" },
  { id: "eviction-and-invalidation", title: "Eviction & Invalidation" },
  { id: "architecture-and-patterns", title: "Architecture & Patterns" },
  { id: "scaling-and-operations", title: "Scaling & Operations" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export function categoryMeta(id: CategoryId) {
  return CATEGORIES.find((c) => c.id === id)!;
}
