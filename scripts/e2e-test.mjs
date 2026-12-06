// End-to-end test of the catalogue + admin API against a running server and a real database.
// Usage: BASE_URL=http://localhost:3000 ADMIN_EMAIL=... ADMIN_PASSWORD=... [SERVER_LOG=path] npm run test:e2e
// Creates its own test category/products and removes them at the end.
import sharp from "sharp";
import { readFileSync, existsSync } from "fs";

const BASE = process.env.BASE_URL || "http://localhost:3000";
const EMAIL = process.env.ADMIN_EMAIL || "admin@example.com";
const PASSWORD = process.env.ADMIN_PASSWORD || "ChangeMe@123";
const LOG = process.env.SERVER_LOG;

let cookie = "";
let passed = 0;
const failures = [];

function check(name, cond, detail = "") {
  if (cond) { passed++; console.log(`  ✓ ${name}`); }
  else { failures.push(name); console.log(`  ✗ ${name} ${detail}`); }
}

async function req(path, { method = "GET", json, form, auth = true, headers = {}, redirect = "manual" } = {}) {
  const h = { ...headers };
  if (auth && cookie) h.cookie = cookie;
  let body;
  if (json !== undefined) { body = JSON.stringify(json); h["content-type"] = "application/json"; }
  if (form) body = form;
  const res = await fetch(BASE + path, { method, headers: h, body, redirect });
  const set = res.headers.getSetCookie?.() ?? [];
  for (const c of set) if (c.startsWith("admin_session=")) cookie = c.split(";")[0];
  const text = await res.text();
  let data = null;
  try { data = JSON.parse(text); } catch {}
  return { status: res.status, text, data, headers: res.headers, setCookie: set };
}

async function png(color, w = 800, h = 600) {
  return sharp({ create: { width: w, height: h, channels: 3, background: color } }).png().toBuffer();
}
const file = (buf, name, type = "image/png") => new File([buf], name, { type });

function productForm(fields, files = {}) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  if (files.image) fd.set("image", files.image);
  for (const f of files.additional ?? []) fd.append("additionalImages", f);
  return fd;
}

const stamp = Date.now().toString(36);
const CAT_NAME = `E2E Test Category ${stamp}`;
const PROD_NAME = `E2E Test Milking Bucket ${stamp}`;

async function main() {
  console.log(`\nTesting ${BASE}\n`);

  console.log("Public catalogue");
  let r = await req("/", { auth: false });
  check("homepage loads", r.status === 200);
  check("homepage shows ₹ prices or “Contact for Price”", /₹[1-9]/.test(r.text) || r.text.includes("Contact for Price"));
  check("no ₹0 prices shown", !r.text.includes("₹0<") && !r.text.includes("₹0.00"));
  r = await req("/products/ai-gun-steel", { auth: false });
  check("seeded product detail page loads", r.status === 200 && r.text.includes("AI Gun Steel"));
  r = await req("/categories/artificial-insemination-equipment", { auth: false });
  check("category page loads", r.status === 200 && r.text.includes("AI Sheath"));
  r = await req("/sitemap.xml", { auth: false });
  check("sitemap lists products", r.status === 200 && r.text.includes("/products/ai-sheath"));

  console.log("\nHindi website");
  r = await req("/hi", { auth: false });
  check("Hindi homepage loads with <html lang=\"hi\">", r.status === 200 && r.text.includes('<html lang="hi"'));
  check("Hindi UI text shown", r.text.includes("सभी उत्पाद") && (/₹[1-9]/.test(r.text) || r.text.includes("कीमत के लिए संपर्क करें")));
  check("Hindi product & category names shown", r.text.includes("एआई गन स्टील") && r.text.includes("कृत्रिम गर्भाधान (AI) उपकरण"));
  check("Hindi links stay in Hindi site", r.text.includes('href="/hi/products/ai-gun-steel"'));
  check("language switch to English present", r.text.includes(">English<"));
  r = await req("/", { auth: false });
  check("English homepage has <html lang=\"en\"> and switch to हिंदी", r.text.includes('<html lang="en"') && r.text.includes("हिंदी"));
  r = await req("/hi/products/ai-gun-steel", { auth: false });
  check("Hindi product page: Hindi name + description + English name", r.status === 200 && r.text.includes("एआई गन स्टील") && r.text.includes("स्टेनलेस स्टील की कृत्रिम गर्भाधान गन") && r.text.includes("AI Gun Steel"));
  check("Hindi bulk order section", r.text.includes("थोक ऑर्डर के लिए संपर्क करें"));
  check("hreflang alternates on product page", r.text.includes('hrefLang="en"') || r.text.includes('hreflang="en"'));
  r = await req("/hi/categories/veterinary-surgical-equipment", { auth: false });
  check("Hindi category page", r.status === 200 && r.text.includes("पशु चिकित्सा सर्जिकल उपकरण") && r.text.includes("टांका सुई 8 SS"));
  r = await req("/hi/contact", { auth: false });
  check("Hindi contact page", r.status === 200 && r.text.includes("संपर्क करें"));
  r = await req("/hi/products/does-not-exist", { auth: false });
  check("Hindi 404 page", r.status === 404 && r.text.includes("पेज नहीं मिला"));
  r = await req("/sitemap.xml", { auth: false });
  check("sitemap includes Hindi URLs", r.text.includes("/hi/products/ai-sheath"));

  console.log("\nAccess control");
  r = await req("/admin", { auth: false });
  check("admin dashboard redirects anonymous users to login", r.status === 307 && (r.headers.get("location") || "").includes("/admin/login"));
  r = await req("/admin/products", { auth: false });
  check("admin products page is protected", r.status === 307);
  r = await req("/api/admin/products", { method: "POST", form: new FormData(), auth: false });
  check("admin API rejects anonymous requests (401)", r.status === 401);
  r = await req("/api/auth/login", { method: "POST", json: { email: EMAIL, password: "wrong-password-1" }, auth: false });
  check("login with wrong password is rejected", r.status === 401 && !cookie);
  r = await req("/api/auth/login", { method: "POST", json: { email: "not-an-email", password: "x" }, auth: false });
  check("login validates email format", r.status === 422 && !!r.data?.fieldErrors?.email);

  console.log("\nLogin & session");
  r = await req("/api/auth/login", { method: "POST", json: { email: EMAIL, password: PASSWORD } });
  check("admin can log in", r.status === 200 && cookie.startsWith("admin_session="));
  const sc = r.setCookie.find((c) => c.startsWith("admin_session=")) || "";
  check("session cookie is HttpOnly + SameSite=Lax", /HttpOnly/i.test(sc) && /SameSite=lax/i.test(sc));
  check("session cookie has inactivity Max-Age", /Max-Age=\d+/i.test(sc));
  r = await req("/admin");
  check("dashboard accessible after login", r.status === 200 && r.text.includes("Products Without Prices"));
  r = await req("/admin/login");
  check("visiting login while logged in redirects to dashboard", r.status === 307);
  r = await req("/api/admin/categories", { method: "POST", json: { name: "Evil" }, headers: { origin: "https://evil.example.com" } });
  check("cross-site admin request is blocked (403)", r.status === 403);
  r = await req("/api/admin/products", { method: "POST", form: new FormData(), headers: { cookie: "admin_session=forged.token.value" }, auth: false });
  check("forged session cookie is rejected", r.status === 401);

  const original = (await req("/api/admin/settings")).data.settings;

  console.log("\nCategories");
  r = await req("/api/admin/categories", { method: "POST", json: { name: CAT_NAME, description: "Temporary" } });
  check("create category", r.status === 201);
  const catId = r.data?.category?.id;
  let catSlug = r.data?.category?.slug;
  r = await req("/api/admin/categories", { method: "POST", json: { name: CAT_NAME.toUpperCase() } });
  check("duplicate category name rejected", r.status === 409);
  r = await req("/api/admin/categories", { method: "POST", json: { name: "" } });
  check("empty category name rejected with field error", r.status === 422 && !!r.data?.fieldErrors?.name);
  r = await req(`/api/admin/categories/${catId}`, { method: "PUT", json: { name: CAT_NAME + " Renamed", description: "Updated", nameHi: "परीक्षण श्रेणी" } });
  check("edit category", r.status === 200 && r.data.category.name.endsWith("Renamed"));
  check("category slug follows new name", r.data?.category?.slug !== catSlug);
  catSlug = r.data?.category?.slug;
  check("category Hindi name saved", r.data?.category?.nameHi === "परीक्षण श्रेणी");

  console.log("\nAdd product");
  r = await req("/api/admin/products", { method: "POST", form: productForm({ name: "", price: "0", categoryId: "", stockStatus: "IN_STOCK", status: "ACTIVE" }) });
  check("validation: missing name/category, ₹0 price rejected", r.status === 422 && r.data.fieldErrors?.name && r.data.fieldErrors?.price && r.data.fieldErrors?.categoryId);
  r = await req("/api/admin/products", {
    method: "POST",
    form: productForm({ name: "Bad image", categoryId: catId, stockStatus: "IN_STOCK", status: "ACTIVE" }, { image: file(Buffer.from("not an image"), "x.png") }),
  });
  check("non-image upload rejected", r.status === 422 && !!r.data?.fieldErrors?.image);

  const mainImg = file(await png("#2e7d32"), "main.png");
  const extra1 = file(await png("#1565c0", 400, 400), "extra1.png");
  const extra2 = file(await sharp(await png("#c62828")).jpeg().toBuffer(), "extra2.jpg", "image/jpeg");
  r = await req("/api/admin/products", {
    method: "POST",
    form: productForm(
      { name: PROD_NAME, description: "Stainless steel bucket.\nTest line 2.", price: "1250.50", categoryId: catId, stockStatus: "IN_STOCK", quantity: "12", status: "ACTIVE" },
      { image: mainImg, additional: [extra1, extra2] }
    ),
  });
  check("create product with main + 2 additional images", r.status === 201, JSON.stringify(r.data));
  const id = r.data?.product?.id;
  let slug = r.data?.product?.slug;

  r = await req("/api/admin/settings", {
    method: "PUT",
    form: (() => { const f = new FormData(); f.set("businessName", `E2E Business ${stamp}`); f.set("whatsappNumber", "+91 98765 43210"); f.set("contactPhone", "+91 98765 43210"); f.set("contactEmail", "sales@example.com"); f.set("address", "Test Address"); return f; })(),
  });
  check("update business settings (name, WhatsApp)", r.status === 200 && r.data.settings.whatsappNumber === "+919876543210");
  r = await req("/api/admin/settings", { method: "PUT", form: (() => { const f = new FormData(); f.set("businessName", "Shop"); f.set("whatsappNumber", "123"); return f; })() });
  check("invalid WhatsApp number rejected", r.status === 422 && !!r.data?.fieldErrors?.whatsappNumber);

  r = await req(`/products/${slug}`, { auth: false });
  check("new product appears on public site", r.status === 200 && r.text.includes(PROD_NAME));
  check("price shown in ₹ (Indian format)", r.text.includes("₹1,250.5"));
  check("shows In Stock", r.text.includes("In Stock"));
  const waMsg = encodeURIComponent(`Hello, I am interested in ${PROD_NAME}. Please share more details and availability.`);
  check("WhatsApp enquiry link with configured number + pre-filled message", r.text.includes(`https://wa.me/919876543210?text=${waMsg}`.replace(/&/g, "&amp;")) || r.text.includes(`https://wa.me/919876543210?text=${waMsg}`));
  check("bulk order option with pre-filled WhatsApp message", r.text.includes("Contact us for bulk order") && r.text.includes(encodeURIComponent(`Hello, I would like to place a bulk order for ${PROD_NAME}.`)));
  check("price panel shown upfront on PDP", r.text.includes("Price in Indian Rupees (₹)"));
  check("description and category shown", r.text.includes("Stainless steel bucket.") && r.text.includes(CAT_NAME));
  const imgUrls = [...r.text.matchAll(/\/uploads\/products\/[\w-]+\.webp/g)].map((m) => m[0]);
  const uniq = [...new Set(imgUrls)];
  check("main + additional images rendered", uniq.length === 3, `found ${uniq.length}`);
  const imgRes = await fetch(BASE + uniq[0]);
  check("uploaded image is served as webp", imgRes.status === 200 && imgRes.headers.get("content-type") === "image/webp");
  const meta = await sharp(Buffer.from(await imgRes.arrayBuffer())).metadata();
  check("uploaded image was processed (webp, ≤1600px)", meta.format === "webp" && meta.width <= 1600);
  r = await req("/", { auth: false });
  check("business name setting reflected on homepage", r.text.includes(`E2E Business ${stamp}`));
  check("new product on homepage grid", r.text.includes(PROD_NAME));
  r = await req(`/categories/${catSlug}`, { auth: false });
  check("product appears under its category", r.text.includes(PROD_NAME));
  r = await req(`/hi/products/${slug}`, { auth: false });
  check("Hindi page falls back to English name when no Hindi name", r.status === 200 && r.text.includes(PROD_NAME));
  check("Hindi WhatsApp enquiry message", r.text.includes(encodeURIComponent(`नमस्ते, मुझे ${PROD_NAME} में रुचि है।`)));

  console.log("\nStock management");
  r = await req(`/api/admin/products/${id}`, { method: "PATCH", json: { stockStatus: "OUT_OF_STOCK" } });
  check("toggle to Out of Stock", r.status === 200 && r.data.product.stockStatus === "OUT_OF_STOCK");
  r = await req(`/products/${slug}`, { auth: false });
  check("public page shows Out of Stock & stays visible", r.status === 200 && r.text.includes("currently Out of Stock"));
  r = await req(`/categories/${catSlug}`, { auth: false });
  check("product card shows Out of Stock badge", r.text.includes("Out of Stock") && r.text.includes(PROD_NAME));
  r = await req(`/api/admin/products/${id}`, { method: "PATCH", json: { stockStatus: "IN_STOCK", quantity: 5 } });
  check("back to In Stock with quantity 5", r.data?.product?.stockStatus === "IN_STOCK" && r.data.product.quantity === 5);
  r = await req(`/api/admin/products/${id}`, { method: "PATCH", json: { quantity: 0 } });
  check("quantity 0 automatically marks Out of Stock", r.data?.product?.stockStatus === "OUT_OF_STOCK" && r.data.product.quantity === 0);
  r = await req(`/api/admin/products/${id}`, { method: "PATCH", json: { quantity: -3 } });
  check("negative quantity rejected", r.status === 422);
  r = await req(`/admin/products?stock=OUT_OF_STOCK&q=${encodeURIComponent(PROD_NAME)}`);
  check("admin table filters by stock status + search", r.status === 200 && r.text.includes(`/admin/products/${id}/edit`));
  r = await req(`/admin/products?stock=IN_STOCK&q=${encodeURIComponent(PROD_NAME)}`);
  check("admin filter excludes non-matching stock status", r.status === 200 && !r.text.includes(`/admin/products/${id}/edit`));

  r = await req(`/api/admin/products/${id}`, { method: "PATCH", json: { price: "1499" } });
  check("inline price update", r.status === 200 && r.data.product.price === "1499");
  r = await req(`/categories/${catSlug}`, { auth: false });
  check("updated price shown upfront on listing card", r.text.includes("₹1,499"));
  r = await req(`/api/admin/products/${id}`, { method: "PATCH", json: { price: "0" } });
  check("inline ₹0 price rejected", r.status === 422);

  console.log("\nEdit product");
  const fd = productForm(
    { name: PROD_NAME + " Pro", nameHi: "परीक्षण बाल्टी प्रो", descriptionHi: "हिंदी विवरण", description: "Updated description", price: "999", categoryId: catId, stockStatus: "IN_STOCK", quantity: "", status: "ACTIVE" },
    { image: file(await png("#ff9800"), "new-main.png") }
  );
  fd.set("keepAdditional", JSON.stringify([uniq[1]]));
  r = await req(`/api/admin/products/${id}`, { method: "PUT", form: fd });
  check("edit name, price, description, image, stock, quantity", r.status === 200, JSON.stringify(r.data));
  const oldSlug = slug;
  slug = r.data?.product?.slug;
  r = await req(`/products/${slug}`, { auth: false });
  check("edited details reflected publicly", r.text.includes(PROD_NAME + " Pro") && r.text.includes("₹999") && r.text.includes("Updated description"));
  r = await req(`/hi/products/${slug}`, { auth: false });
  check("Hindi name & description from admin shown on Hindi site", r.text.includes("परीक्षण बाल्टी प्रो") && r.text.includes("हिंदी विवरण"));
  check("Hindi WhatsApp message includes Hindi + English name", r.text.includes(encodeURIComponent(`परीक्षण बाल्टी प्रो (${PROD_NAME} Pro)`)));
  r = await req(`/products/${slug}`, { auth: false });
  const newImgs = [...new Set([...r.text.matchAll(/\/uploads\/products\/[\w-]+\.webp/g)].map((m) => m[0]))];
  check("image replaced, one extra removed", newImgs.length === 2 && !newImgs.includes(uniq[0]) && newImgs.includes(uniq[1]));
  check("replaced image file deleted from storage", (await fetch(BASE + uniq[0])).status === 404);
  check("removed additional image deleted from storage", (await fetch(BASE + uniq[2])).status === 404);
  check("old URL no longer resolves after rename", (await req(`/products/${oldSlug}`, { auth: false })).status === 404);
  const fd2 = productForm({ name: PROD_NAME + " Pro", description: "", price: "", categoryId: catId, stockStatus: "IN_STOCK", status: "ACTIVE" });
  fd2.set("keepAdditional", JSON.stringify([uniq[1]]));
  r = await req(`/api/admin/products/${id}`, { method: "PUT", form: fd2 });
  r = await req(`/products/${slug}`, { auth: false });
  check("clearing price shows “Contact for Price”", r.text.includes("Contact for Price") && !r.text.includes("₹999"));

  console.log("\nProduct status");
  r = await req(`/api/admin/products/${id}`, { method: "PATCH", json: { status: "INACTIVE" } });
  check("set Inactive", r.data?.product?.status === "INACTIVE");
  check("inactive product hidden from public", (await req(`/products/${slug}`, { auth: false })).status === 404);
  r = await req(`/categories/${catSlug}`, { auth: false });
  check("inactive product not in public listing", !r.text.includes(PROD_NAME));
  await req(`/api/admin/products/${id}`, { method: "PATCH", json: { status: "ACTIVE" } });

  console.log("\nDelete");
  r = await req(`/api/admin/categories/${catId}`, { method: "DELETE" });
  check("category with products cannot be deleted", r.status === 409);
  r = await req(`/api/admin/products/${id}`, { method: "DELETE" });
  check("delete product", r.status === 200);
  check("deleted product gone from public site", (await req(`/products/${slug}`, { auth: false })).status === 404);
  check("deleted product images removed", (await fetch(BASE + uniq[1])).status === 404);
  r = await req(`/api/admin/products/${id}`, { method: "DELETE" });
  check("deleting again returns 404", r.status === 404);
  r = await req(`/api/admin/categories/${catId}`, { method: "DELETE" });
  check("empty category can be deleted", r.status === 200);

  console.log("\nAdmin login details (name & email)");
  r = await req("/api/admin/account/profile", { method: "PUT", json: { name: "Shop Owner", email: "owner.test@gmail.com", currentPassword: "wrong" } });
  check("email change requires correct current password", r.status === 422);
  r = await req("/api/admin/account/profile", { method: "PUT", json: { name: "Shop Owner", email: "not-an-email", currentPassword: PASSWORD } });
  check("invalid email rejected", r.status === 422);
  r = await req("/api/admin/account/profile", { method: "PUT", json: { name: "Shop Owner", email: "Owner.Test@Gmail.com", currentPassword: PASSWORD } });
  check("admin can change own email (stored lowercase)", r.status === 200 && r.data?.email === "owner.test@gmail.com");
  r = await req("/api/admin/ping", { method: "POST" });
  check("session stays valid after email change", r.status === 200);
  const saved = cookie; cookie = "";
  r = await req("/api/auth/login", { method: "POST", json: { email: "owner.test@gmail.com", password: PASSWORD }, auth: false });
  check("can log in with the new email", r.status === 200);
  r = await req("/api/auth/login", { method: "POST", json: { email: EMAIL, password: PASSWORD }, auth: false });
  check("old email no longer works", r.status === 401);
  cookie = saved;
  r = await req("/api/admin/account/profile", { method: "PUT", json: { name: "Administrator", email: EMAIL, currentPassword: PASSWORD } });
  check("email restored", r.status === 200 && r.data?.email === EMAIL);

  console.log("\nPassword change & reset");
  r = await req("/api/admin/account/password", { method: "PUT", json: { currentPassword: "nope", newPassword: "Another123" } });
  check("password change requires correct current password", r.status === 422);
  r = await req("/api/admin/account/password", { method: "PUT", json: { currentPassword: PASSWORD, newPassword: "short" } });
  check("weak password rejected", r.status === 422);
  if (LOG && existsSync(LOG)) {
    r = await req("/api/auth/forgot-password", { method: "POST", json: { email: EMAIL }, auth: false });
    check("forgot password returns generic message", r.status === 200 && /If an admin account exists/.test(r.data.message));
    r = await req("/api/auth/forgot-password", { method: "POST", json: { email: "nobody@example.com" }, auth: false });
    check("forgot password does not reveal unknown emails", r.status === 200);
    await new Promise((res) => setTimeout(res, 300));
    const links = [...readFileSync(LOG, "utf8").matchAll(/reset-password\?token=([\w-]+)/g)];
    const token = links.at(-1)?.[1];
    check("reset link generated", !!token);
    const before = cookie;
    r = await req("/api/auth/reset-password", { method: "POST", json: { token, password: "TempReset123" }, auth: false });
    check("reset password with token", r.status === 200);
    r = await req("/api/auth/reset-password", { method: "POST", json: { token, password: "TempReset456" }, auth: false });
    check("reset token cannot be reused", r.status === 400);
    cookie = before;
    r = await req("/api/admin/ping", { method: "POST" });
    check("existing sessions are invalidated after reset", r.status === 401);
    cookie = "";
    r = await req("/api/auth/login", { method: "POST", json: { email: EMAIL, password: "TempReset123" } });
    check("login with new password", r.status === 200);
    r = await req("/api/admin/account/password", { method: "PUT", json: { currentPassword: "TempReset123", newPassword: PASSWORD } });
    check("change password back (session kept)", r.status === 200);
    r = await req("/api/admin/ping", { method: "POST" });
    check("current session still valid after own password change", r.status === 200);
  } else {
    console.log("  (skipped reset flow – set SERVER_LOG to the server's log file)");
  }

  const restore = new FormData();
  for (const k of ["businessName", "tagline", "taglineHi", "whatsappNumber", "contactPhone", "contactEmail", "address", "addressHi", "businessHours", "businessHoursHi"]) restore.set(k, original[k] ?? "");
  r = await req("/api/admin/settings", { method: "PUT", form: restore });
  check("original settings restored", r.status === 200);

  console.log("\nLogout");
  await req("/api/auth/logout", { method: "POST" });
  r = await req("/api/admin/ping", { method: "POST" });
  check("after logout admin API is denied", r.status === 401);

  console.log(`\n${passed} passed, ${failures.length} failed`);
  if (failures.length) { console.log("Failed:", failures); process.exit(1); }
}

main().catch((e) => { console.error(e); process.exit(1); });
