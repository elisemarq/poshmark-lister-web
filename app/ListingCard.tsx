"use client";

import { useEffect, useMemo, useState } from "react";
import type { ItemGroup, ListingResult, Photo } from "@/lib/types";

const TITLE_LIMIT = 50;

// Poshmark's listing form only has a real NWT toggle; the rest are for your
// own tracking and feed condition_notes/description, where the real detail lives.
const CONDITIONS: { value: string; label: string }[] = [
  { value: "NWT", label: "New with tags (NWT)" },
  { value: "EXCELLENT", label: "Pre-owned · Excellent" },
  { value: "VERY_GOOD", label: "Pre-owned · Very good" },
  { value: "GOOD", label: "Pre-owned · Good" },
  { value: "FAIR", label: "Pre-owned · Fair" },
];

function formatPrice(value: ListingResult["suggested_price"]): string {
  const n = typeof value === "string" ? parseFloat(value) : value;
  if (n === undefined || Number.isNaN(n)) return "$0.00";
  return `$${n.toFixed(2)}`;
}

function priceToInput(value: ListingResult["suggested_price"]): string {
  const n = typeof value === "string" ? parseFloat(value) : value;
  return n === undefined || Number.isNaN(n) ? "" : String(n);
}

// One paste-ready block covering everything Poshmark's "Sell" form asks for,
// since there's no API to fill those fields automatically.
function buildPoshmarkBlurb(listing: ListingResult): string {
  const lines: string[] = [];
  lines.push(listing.title ?? "");
  lines.push("");
  lines.push(listing.description ?? "");
  const meta: string[] = [];
  if (listing.brand) meta.push(`Brand: ${listing.brand}`);
  if (listing.size) meta.push(`Size: ${listing.size}`);
  if (listing.color) {
    meta.push(`Color: ${Array.isArray(listing.color) ? listing.color.join(", ") : listing.color}`);
  }
  if (listing.material) meta.push(`Material: ${listing.material}`);
  if (listing.category_hint) meta.push(`Category: ${listing.category_hint}`);
  if (meta.length > 0) {
    lines.push("");
    lines.push(meta.join(" · "));
  }
  return lines.join("\n").trim();
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);
  return (
    <button
      type="button"
      className="btn-ghost"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
        } catch {
          /* clipboard blocked */
        }
      }}
    >
      {copied ? "✓ Copied" : `📋 Copy ${label}`}
    </button>
  );
}

interface ListingCardProps {
  group: ItemGroup;
  photoById: (id: string) => Photo | undefined;
  onEdit: (groupId: string, patch: Partial<ListingResult>) => void;
  onRetry: (groupId: string) => void;
  onToggleListed: (groupId: string) => void;
}

export function ListingCard({
  group,
  photoById,
  onEdit,
  onRetry,
  onToggleListed,
}: ListingCardProps) {
  const [open, setOpen] = useState(true);
  const listing = group.listing;
  const cover = photoById(group.photoIds[0]);

  const specifics = useMemo(() => {
    const entries = Object.entries(listing?.item_specifics ?? {});
    return entries.filter(([k, v]) => v && v.trim() !== "" && !k.startsWith("---"));
  }, [listing?.item_specifics]);

  const titleLen = listing?.title?.length ?? 0;

  return (
    <article className={`listing-card status-${group.status}`}>
      <header className="listing-card-head" onClick={() => setOpen((o) => !o)}>
        {cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="listing-cover" src={cover.previewUrl} alt="" />
        )}
        <div className="listing-card-title">
          <strong>
            {group.sku && <span className="sku-tag">{group.sku}</span>}
            {listing?.title || group.name}
          </strong>
          <span className="listing-card-sub">
            {group.status === "writing" && (
              <>
                <span className="spinner small" aria-hidden="true" /> Writing…
              </>
            )}
            {group.status === "done" && (
              <>
                ✅ {formatPrice(listing?.suggested_price)} ·{" "}
                {group.markedListed ? "listed on Poshmark" : "ready"}
              </>
            )}
            {group.status === "error" && (
              <span style={{ color: "var(--color-danger)" }}>
                ⚠️ {group.error || "Failed"}
              </span>
            )}
            {group.status === "idle" && "Waiting…"}
          </span>
        </div>
        {group.status === "error" ? (
          <button
            type="button"
            className="btn-ghost"
            onClick={(e) => {
              e.stopPropagation();
              onRetry(group.id);
            }}
          >
            ↻ Retry
          </button>
        ) : (
          <span className="chevron" aria-hidden="true">
            {open ? "▾" : "▸"}
          </span>
        )}
      </header>

      {open && listing && group.status === "done" && (
        <div className="listing-card-body">
          <div className="result-field">
            <label>
              Title
              <span className={`count${titleLen > TITLE_LIMIT ? " over" : ""}`}>
                {titleLen}/{TITLE_LIMIT}
              </span>
            </label>
            <input
              type="text"
              className="title-input"
              value={listing.title}
              onChange={(e) => onEdit(group.id, { title: e.target.value })}
            />
            <div className="copy-row">
              <CopyButton text={listing.title} label="title" />
            </div>
          </div>

          <div className="meta-row">
            <div className="stat editable">
              <label className="k" htmlFor={`price-${group.id}`}>
                Price
              </label>
              <div className="price-input">
                <span aria-hidden="true">$</span>
                <input
                  id={`price-${group.id}`}
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  value={priceToInput(listing.suggested_price)}
                  onChange={(e) =>
                    onEdit(group.id, {
                      suggested_price:
                        e.target.value === "" ? "" : Number(e.target.value),
                    })
                  }
                />
              </div>
            </div>
            <div className="stat editable">
              <label className="k" htmlFor={`cond-${group.id}`}>
                Condition
              </label>
              <select
                id={`cond-${group.id}`}
                value={listing.condition ?? "GOOD"}
                onChange={(e) => onEdit(group.id, { condition: e.target.value })}
              >
                {/* Keep an unexpected model value selectable rather than losing it. */}
                {listing.condition &&
                  !CONDITIONS.some((c) => c.value === listing.condition) && (
                    <option value={listing.condition}>
                      {listing.condition.replace(/_/g, " ")}
                    </option>
                  )}
                {CONDITIONS.map((c) => (
                  <option key={c.value} value={c.value}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            {listing.brand && (
              <div className="stat">
                <div className="k">Brand</div>
                <div className="v">{listing.brand}</div>
              </div>
            )}
            {listing.size && (
              <div className="stat">
                <div className="k">Size</div>
                <div className="v">{listing.size}</div>
              </div>
            )}
          </div>

          <div className="result-field">
            <label>Description</label>
            <textarea
              value={listing.description}
              onChange={(e) => onEdit(group.id, { description: e.target.value })}
              rows={8}
            />
            <div className="copy-row">
              <CopyButton text={listing.description} label="description" />
            </div>
          </div>

          {specifics.length > 0 && (
            <details className="specifics-details">
              <summary>{specifics.length} item specifics</summary>
              <div className="specifics">
                {specifics.map(([k, v]) => (
                  <div className="row" key={k}>
                    <span className="k">{k}</span>
                    <span>{v}</span>
                  </div>
                ))}
              </div>
            </details>
          )}

          {/* Poshmark has no listing API, so this is a copy helper + a manual checkbox */}
          <div className="post-row">
            <div className="copy-row">
              <CopyButton text={buildPoshmarkBlurb(listing)} label="everything for Poshmark" />
            </div>
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                marginTop: "0.5rem",
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={Boolean(group.markedListed)}
                onChange={() => onToggleListed(group.id)}
              />
              {group.markedListed ? "✅ Listed on Poshmark" : "Mark as listed on Poshmark"}
            </label>
            <p className="post-hint" style={{ marginTop: "0.4rem" }}>
              Poshmark doesn&rsquo;t offer a listing API, so paste this into the
              Poshmark app or site yourself: tap <strong>Sell</strong>, add these
              photos, paste the copied block into Title/Description, then set
              size, brand, and category using the details above.
            </p>
          </div>
        </div>
      )}
    </article>
  );
}
