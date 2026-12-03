/** Product lines sent with a Westford Foods card payment. Invalid lines are rejected. */
export function readShopItems(value: unknown): { id: string; quantity: number }[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > 40) return null;
  const items: { id: string; quantity: number }[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") return null;
    const record = item as Record<string, unknown>;
    const id = typeof record.id === "string" ? record.id : "";
    const quantity = record.quantity;
    if (!/^[a-z0-9-]{1,40}$/.test(id)) return null;
    if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) return null;
    items.push({ id, quantity });
  }
  return items;
}
