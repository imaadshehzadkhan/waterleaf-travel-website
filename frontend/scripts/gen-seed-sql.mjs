// Generates backend/database/seed.sql from src/data/seed.json so the website
// fallback content and the database start out identical.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const seed = JSON.parse(readFileSync(resolve(here, "../src/data/seed.json"), "utf8"));
// Invented sample reviews: imported hidden (is_published = 0), for the owner to replace with real ones.
const samples = JSON.parse(readFileSync(resolve(here, "sample-testimonials.json"), "utf8"));
const out = resolve(here, "../../backend/database/seed.sql");

const q = (v) => {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "number") return String(v);
  if (typeof v === "boolean") return v ? "1" : "0";
  if (typeof v === "object") v = JSON.stringify(v);
  return "'" + String(v).replace(/\\/g, "\\\\").replace(/'/g, "''") + "'";
};
const insert = (table, rows, cols) =>
  rows.length
    ? `INSERT INTO ${table} (${cols.join(", ")}) VALUES\n` +
      rows.map((r) => "  (" + cols.map((c) => q(r[c])).join(", ") + ")").join(",\n") +
      ";\n\n"
    : "";

let sql = "-- WaterLeaf Travel Company — starter content (generated from seed.json)\nSET NAMES utf8mb4;\n\n";
sql += insert(
  "settings",
  Object.entries(seed.settings).map(([skey, svalue]) => ({ skey, svalue })),
  ["skey", "svalue"],
);
sql += insert("packages", seed.packages, [
  "id", "title", "slug", "destination", "category", "duration", "price", "old_price", "image", "gallery",
  "summary", "highlights", "inclusions", "exclusions", "itinerary", "is_featured", "is_seasonal", "status", "sort_order",
]);
sql += insert(
  "forms",
  seed.forms.map((f) => ({ ...f })),
  ["id", "slug", "name", "fields", "confirmation_message", "notify_email", "is_active"],
);
sql += insert(
  "gallery",
  seed.gallery.map((g, i) => ({ ...g, sort_order: i + 1 })),
  ["id", "image", "caption", "category", "sort_order"],
);
sql += insert(
  "testimonials",
  samples.map((t, i) => ({ ...t, is_published: 0, sort_order: i + 1 })),
  ["id", "name", "location", "rating", "trip", "text", "is_published", "sort_order"],
);
sql += insert(
  "faqs",
  seed.faqs.map((f, i) => ({ ...f, sort_order: i + 1 })),
  ["id", "question", "answer", "sort_order"],
);
writeFileSync(out, sql);
console.log("wrote", out);
