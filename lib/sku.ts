// SKU helpers — bin reference codes (e.g. "K75-A") so items stay findable by
// the physical bin you stored them in.

export function sanitizeSku(value: string): string {
  let sku = String(value ?? "")
    .trim()
    .replace(/[^A-Za-z0-9._-]+/g, "-");
  sku = sku.replace(/-+/g, "-").replace(/^[-._]+|[-._]+$/g, "");
  return sku.slice(0, 50);
}

// Bijective base-26: 0→A, 25→Z, 26→AA, 27→AB, … (matches _next_suffix).
export function nextSuffix(index: number): string {
  const letters: string[] = [];
  let current = index;
  for (;;) {
    const remainder = current % 26;
    current = Math.floor(current / 26);
    letters.push(String.fromCharCode(65 + remainder));
    if (current === 0) break;
    current -= 1;
  }
  return letters.reverse().join("");
}

// Build the full item SKU for the Nth item in a bin. With no prefix, fall back
// to a plain letter so items still have a stable, unique reference.
export function buildSku(prefix: string, index: number): string {
  const clean = sanitizeSku(prefix);
  const suffix = nextSuffix(index);
  return clean ? `${clean}-${suffix}` : suffix;
}
