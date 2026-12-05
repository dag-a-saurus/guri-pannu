// Prints the file name each product photo should have inside ./seed-images
import { readFileSync } from "fs";
const src = readFileSync(new URL("../prisma/catalogue-data.ts", import.meta.url), "utf8");
const slug = (s) => s.toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
for (const m of src.matchAll(/\{ name: "([^"]+)", nameHi: "[^"]+", description/g)) {
  if (src.includes(`name: "${m[1]}",\n    description`)) continue; // skip category names
  console.log(`${m[1].padEnd(40)} -> seed-images/${slug(m[1])}.jpg`);
}
