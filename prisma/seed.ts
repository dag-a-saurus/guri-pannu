/**
 * Seeds the initial categories, the 27 initial products, business settings and the first admin.
 * Safe to run repeatedly: existing records are never overwritten, so admin edits are preserved.
 *
 * Product photos: put the supplied reference photos in ./seed-images named after the product
 * slug (e.g. "ai-sheath-imp.jpg", "rumen-puncher-ss.png"). Run `npm run db:seed` again and any
 * product that still has no image will pick up its photo. Run `node scripts/list-image-names.mjs`
 * to print every expected file name.
 */
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { existsSync, readFileSync } from "fs";
import path from "path";
import { keyFromUrl, saveImage } from "../lib/storage";
import { slugify } from "../lib/slug";
import { CATALOGUE } from "./catalogue-data";

const prisma = new PrismaClient();

function findSeedImage(slug: string): string | null {
  for (const ext of ["jpg", "jpeg", "png", "webp", "JPG", "JPEG", "PNG", "WEBP"]) {
    const p = path.join(process.cwd(), "seed-images", `${slug}.${ext}`);
    if (existsSync(p)) return p;
  }
  return null;
}

async function main() {
  // Business settings (single row)
  await prisma.businessSettings.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      businessName: process.env.BUSINESS_NAME || "Guri Pannu Store",
      tagline: "Dairy farming, veterinary & artificial insemination equipment",
      taglineHi: "डेयरी फार्मिंग, पशु चिकित्सा और कृत्रिम गर्भाधान उपकरण",
    },
  });
  // Fill Hindi tagline once for databases created before Hindi support
  await prisma.businessSettings.updateMany({
    where: { id: 1, taglineHi: null, tagline: "Dairy farming, veterinary & artificial insemination equipment" },
    data: { taglineHi: "डेयरी फार्मिंग, पशु चिकित्सा और कृत्रिम गर्भाधान उपकरण" },
  });

  // Admin user
  const email = (process.env.ADMIN_EMAIL || "admin@example.com").toLowerCase().trim();
  const existingAdmin = await prisma.adminUser.findUnique({ where: { email } });
  if (!existingAdmin) {
    const password = process.env.ADMIN_PASSWORD;
    if (!password || password.length < 8) throw new Error("Set ADMIN_PASSWORD (min 8 chars) in .env before seeding");
    await prisma.adminUser.create({
      data: { name: process.env.ADMIN_NAME || "Administrator", email, passwordHash: await bcrypt.hash(password, 12), role: "OWNER" },
    });
    console.log(`✔ Created admin ${email}`);
  }

  let created = 0;
  let imaged = 0;
  for (const [i, cat] of CATALOGUE.entries()) {
    const category = await prisma.category.upsert({
      where: { name: cat.name },
      update: {},
      create: { name: cat.name, nameHi: cat.nameHi, slug: slugify(cat.name), description: cat.description, descriptionHi: cat.descriptionHi, sortOrder: i },
    });
    // Add Hindi text where missing (never overwrites admin edits)
    if (!category.nameHi) await prisma.category.update({ where: { id: category.id }, data: { nameHi: cat.nameHi } });
    if (!category.descriptionHi) await prisma.category.update({ where: { id: category.id }, data: { descriptionHi: cat.descriptionHi } });

    for (const item of cat.products) {
      const slug = slugify(item.name);
      let product = await prisma.product.findUnique({ where: { slug } });
      if (!product) {
        product = await prisma.product.create({
          data: {
            name: item.name,
            nameHi: item.nameHi,
            slug,
            description: item.description,
            descriptionHi: item.descriptionHi,
            price: null, // prices intentionally blank -> "Contact for Price"
            categoryId: category.id,
            stockStatus: "IN_STOCK",
            status: "ACTIVE",
          },
        });
        created++;
      }
      if (!product.nameHi && product.name === item.name) await prisma.product.update({ where: { id: product.id }, data: { nameHi: item.nameHi } });
      if (!product.descriptionHi && product.name === item.name) await prisma.product.update({ where: { id: product.id }, data: { descriptionHi: item.descriptionHi } });
      if (!product.image) {
        const file = findSeedImage(slug);
        if (file) {
          const url = await saveImage(readFileSync(file), "products");
          await prisma.product.update({ where: { id: product.id }, data: { image: url } });
          imaged++;
        }
      }
    }
  }
  // Older versions kept uploads on disk (./storage/uploads). Copy any image that is still
  // referenced but missing from the database, so moving to a new host keeps every photo.
  const uploadRoot = path.resolve(process.env.UPLOAD_DIR || "./storage/uploads");
  const settingsRow = await prisma.businessSettings.findUnique({ where: { id: 1 } });
  const products = await prisma.product.findMany({ select: { image: true, additionalImages: true } });
  const urls = [settingsRow?.businessLogo, ...products.flatMap((p) => [p.image, ...p.additionalImages])];
  let imported = 0;
  for (const key of new Set(urls.map(keyFromUrl).filter((k): k is string => !!k))) {
    if (await prisma.storedImage.findUnique({ where: { key }, select: { key: true } })) continue;
    const file = path.join(uploadRoot, key);
    if (!existsSync(file)) continue;
    await prisma.storedImage.create({ data: { key, mimeType: "image/webp", data: new Uint8Array(readFileSync(file)) } });
    imported++;
  }
  if (imported) console.log(`✔ Copied ${imported} uploaded image(s) from disk into the database.`);

  console.log(`✔ Seed complete: ${created} products created, ${imaged} product images attached.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
