// Customer-facing translations (English + Hindi). The admin dashboard is English only.
export type Lang = "en" | "hi";
export const LANGS: Lang[] = ["en", "hi"];

/** Prefixes a site path with the language: lp("hi", "/products") -> "/hi/products" */
export function lp(lang: Lang, path: string): string {
  if (lang === "en") return path;
  return path === "/" ? "/hi" : `/hi${path}`;
}

/** Converts the current URL path to the other language. */
export function switchLangPath(pathname: string, to: Lang): string {
  const base = pathname === "/hi" ? "/" : pathname.startsWith("/hi/") ? pathname.slice(3) : pathname;
  return lp(to, base);
}

/** Hindi text when available, otherwise English. */
export function loc(lang: Lang, en: string, hi?: string | null): string;
export function loc(lang: Lang, en: string | null, hi?: string | null): string | null;
export function loc(lang: Lang, en: string | null, hi?: string | null) {
  return lang === "hi" && hi && hi.trim() ? hi : en;
}

const en = {
  langName: "English",
  switchTo: "हिंदी",
  switchLabel: "हिंदी में देखें",
  nav: { home: "Home", all: "All Products", categories: "Product Categories", contact: "Contact Us", admin: "Admin", adminLogin: "Admin Login", viewAllCats: "View all categories →" },
  search: { placeholder: "Search products…", byName: "Search by product name…" },
  menu: { open: "Open menu", close: "Close menu" },
  stock: { in: "In Stock", out: "Out of Stock" },
  price: { contact: "Contact for Price", label: "Price", inr: "Price in Indian Rupees (₹)", ask: "Message us for the latest price" },
  card: { view: "View Details" },
  img: { soon: "Image coming soon" },
  catalogue: {
    allCats: "All categories", allAvail: "All availability", allProducts: "All products",
    sort: { featured: "Featured", "price-asc": "Price: Low to High", "price-desc": "Price: High to Low", "name-asc": "Name: A to Z", "name-desc": "Name: Z to A" },
    showing: (n: number, total: number) => <>Showing <b className="font-semibold text-ink">{n}</b> of {total} products</>,
    clear: "Clear filters", reset: "Reset filters", none: "No products found", noneHint: "Try a different search term or remove some filters.",
    filterCat: "Filter by category", filterAvail: "Filter by availability", sortLabel: "Sort products",
  },
  home: {
    badge: (n: number, s: number) => `${n} products · ${s} in stock`,
    h1a: "Dairy, Veterinary & ", h1b: "AI Equipment", h1c: " you can rely on",
    intro: "Check prices and live availability, then enquire instantly on WhatsApp.",
    browse: "Browse all products", waCta: "Enquire on WhatsApp", contact: "Contact us",
    features: [
      ["Quality instruments", "Trusted equipment for farms & vets"],
      ["Live availability", "Stock status updated by our team"],
      ["Quick enquiries", "Get details & prices on WhatsApp"],
    ],
    shopByCat: "Shop by category", shopByCatSub: "Find the right equipment faster.", allCats: "All categories →",
    ourProducts: "Our products", ourProductsSub: "Search, filter and sort the complete catalogue.",
    waGeneral: "Hello, I would like to enquire about your products.",
  },
  products: { title: "All Products", sub: "Prices in Indian Rupees (₹). Enquire on WhatsApp for bulk orders and availability.", metaDesc: "Browse all dairy farming, veterinary and artificial insemination equipment with prices and availability." },
  cats: { title: "Product Categories", sub: "Choose a category to see all its products.", none: "No categories yet.", count: (n: number) => `${n} product${n === 1 ? "" : "s"}`, metaDesc: "Browse dairy farm, veterinary surgical and artificial insemination equipment by category." },
  pdp: {
    breadcrumbProducts: "Products", oosTitle: "This product is currently Out of Stock",
    oosText: "It is not available right now. Send us an enquiry to know when it will be back in stock.",
    enquire: "Enquire on WhatsApp", askAvail: "Ask about availability", call: "Call", email: "Email",
    descTitle: "Product description", noDesc: "Contact us for complete specifications of this product.",
    category: "Category", availability: "Availability", trust: "Genuine products · Prices and availability confirmed on enquiry",
    moreIn: (c: string) => `More in ${c}`, viewAll: "View all →",
    bulkTitle: "Buying in bulk?", bulkText: "Dealers, dairy farms and veterinary clinics get special pricing on bulk quantities. Contact us for a bulk order quote.",
    bulkBtn: "Contact us for bulk order",
    waMsg: (name: string) => `Hello, I am interested in ${name}. Please share more details and availability.`,
    bulkMsg: (name: string) => `Hello, I would like to place a bulk order for ${name}. Please share bulk pricing and availability.\nQuantity required: `,
    bulkSubject: (name: string) => `Bulk order enquiry: ${name}`,
    image: (i: number, n: number) => `Show image ${i} of ${n}`,
  },
  contact: {
    title: "Contact Us", sub: "Have a question about a product, price, availability or a bulk order? We are happy to help.",
    bulkSub: (name: React.ReactNode) => <>Bulk order enquiry for <b className="text-ink">{name}</b>. Tell us the quantity you need and we will share bulk pricing and availability.</>,
    waTitle: "Fastest response on WhatsApp", waText: "Message us for product details, prices and current stock.", waBtn: "Chat on WhatsApp",
    phone: "Phone", email: "Email", address: "Address", hours: "Business hours", soon: "Contact details will be available soon.",
    metaDesc: "Get in touch for product details, prices and availability.",
  },
  footer: { categories: "Categories", contact: "Contact", contactUs: "Contact us →", rights: "All rights reserved.", note: "Prices in Indian Rupees (₹). Availability subject to change." },
  notFound: { title: "Page not found", text: "The product or page you are looking for may have been moved or is no longer available.", cta: "Browse all products" },
  meta: { titleSuffix: "Dairy, Veterinary & AI Equipment", defaultDesc: "Dairy farming equipment, veterinary instruments and artificial insemination equipment." },
};

export type Dict = typeof en;

const hi: Dict = {
  langName: "हिंदी",
  switchTo: "English",
  switchLabel: "View in English",
  nav: { home: "होम", all: "सभी उत्पाद", categories: "उत्पाद श्रेणियाँ", contact: "संपर्क करें", admin: "एडमिन", adminLogin: "एडमिन लॉगिन", viewAllCats: "सभी श्रेणियाँ देखें →" },
  search: { placeholder: "उत्पाद खोजें…", byName: "उत्पाद का नाम खोजें…" },
  menu: { open: "मेनू खोलें", close: "मेनू बंद करें" },
  stock: { in: "स्टॉक में है", out: "स्टॉक में नहीं" },
  price: { contact: "कीमत के लिए संपर्क करें", label: "कीमत", inr: "कीमत भारतीय रुपये (₹) में", ask: "ताज़ा कीमत के लिए हमें मैसेज करें" },
  card: { view: "विवरण देखें" },
  img: { soon: "फ़ोटो जल्द आ रही है" },
  catalogue: {
    allCats: "सभी श्रेणियाँ", allAvail: "सभी उपलब्धता", allProducts: "सभी उत्पाद",
    sort: { featured: "चुनिंदा", "price-asc": "कीमत: कम से ज़्यादा", "price-desc": "कीमत: ज़्यादा से कम", "name-asc": "नाम: अ से ज्ञ", "name-desc": "नाम: ज्ञ से अ" },
    showing: (n: number, total: number) => <>{total} में से <b className="font-semibold text-ink">{n}</b> उत्पाद दिखाए जा रहे हैं</>,
    clear: "फ़िल्टर हटाएँ", reset: "फ़िल्टर रीसेट करें", none: "कोई उत्पाद नहीं मिला", noneHint: "कोई दूसरा शब्द खोजें या कुछ फ़िल्टर हटाएँ।",
    filterCat: "श्रेणी से फ़िल्टर करें", filterAvail: "उपलब्धता से फ़िल्टर करें", sortLabel: "उत्पाद क्रम",
  },
  home: {
    badge: (n: number, s: number) => `${n} उत्पाद · ${s} स्टॉक में`,
    h1a: "भरोसेमंद डेयरी, पशु चिकित्सा और ", h1b: "एआई उपकरण", h1c: "",
    intro: "कीमत और ताज़ा उपलब्धता देखें, फिर तुरंत WhatsApp पर पूछताछ करें।",
    browse: "सभी उत्पाद देखें", waCta: "WhatsApp पर पूछें", contact: "संपर्क करें",
    features: [
      ["गुणवत्ता वाले उपकरण", "फार्म और पशु चिकित्सकों के भरोसेमंद उपकरण"],
      ["ताज़ा उपलब्धता", "हमारी टीम द्वारा अपडेट किया गया स्टॉक"],
      ["तुरंत पूछताछ", "WhatsApp पर जानकारी और कीमत पाएँ"],
    ],
    shopByCat: "श्रेणी के अनुसार खरीदें", shopByCatSub: "सही उपकरण जल्दी खोजें।", allCats: "सभी श्रेणियाँ →",
    ourProducts: "हमारे उत्पाद", ourProductsSub: "पूरी सूची में खोजें, फ़िल्टर करें और क्रम बदलें।",
    waGeneral: "नमस्ते, मैं आपके उत्पादों के बारे में जानकारी चाहता/चाहती हूँ।",
  },
  products: { title: "सभी उत्पाद", sub: "कीमतें भारतीय रुपये (₹) में। थोक ऑर्डर और उपलब्धता के लिए WhatsApp पर पूछें।", metaDesc: "डेयरी फार्मिंग, पशु चिकित्सा और कृत्रिम गर्भाधान के सभी उपकरण — कीमत और उपलब्धता के साथ।" },
  cats: { title: "उत्पाद श्रेणियाँ", sub: "किसी श्रेणी को चुनें और उसके सभी उत्पाद देखें।", none: "अभी कोई श्रेणी नहीं है।", count: (n: number) => `${n} उत्पाद`, metaDesc: "डेयरी फार्म, पशु चिकित्सा सर्जिकल और कृत्रिम गर्भाधान उपकरण श्रेणी के अनुसार देखें।" },
  pdp: {
    breadcrumbProducts: "उत्पाद", oosTitle: "यह उत्पाद अभी स्टॉक में नहीं है",
    oosText: "यह अभी उपलब्ध नहीं है। दोबारा स्टॉक में कब आएगा, यह जानने के लिए हमसे पूछें।",
    enquire: "WhatsApp पर पूछें", askAvail: "उपलब्धता के बारे में पूछें", call: "कॉल करें", email: "ईमेल",
    descTitle: "उत्पाद विवरण", noDesc: "इस उत्पाद की पूरी जानकारी के लिए हमसे संपर्क करें।",
    category: "श्रेणी", availability: "उपलब्धता", trust: "असली उत्पाद · कीमत और उपलब्धता पूछताछ पर पक्की की जाती है",
    moreIn: (c: string) => `${c} में और उत्पाद`, viewAll: "सभी देखें →",
    bulkTitle: "थोक में खरीदना है?", bulkText: "डीलरों, डेयरी फार्मों और पशु क्लीनिकों के लिए थोक मात्रा पर विशेष कीमत। थोक ऑर्डर कोटेशन के लिए हमसे संपर्क करें।",
    bulkBtn: "थोक ऑर्डर के लिए संपर्क करें",
    waMsg: (name: string) => `नमस्ते, मुझे ${name} में रुचि है। कृपया अधिक जानकारी और उपलब्धता बताएँ।`,
    bulkMsg: (name: string) => `नमस्ते, मैं ${name} का थोक ऑर्डर देना चाहता/चाहती हूँ। कृपया थोक कीमत और उपलब्धता बताएँ।\nज़रूरी मात्रा: `,
    bulkSubject: (name: string) => `थोक ऑर्डर पूछताछ: ${name}`,
    image: (i: number, n: number) => `फ़ोटो ${i} / ${n} देखें`,
  },
  contact: {
    title: "संपर्क करें", sub: "किसी उत्पाद, कीमत, उपलब्धता या थोक ऑर्डर के बारे में सवाल है? हम मदद के लिए तैयार हैं।",
    bulkSub: (name: React.ReactNode) => <><b className="text-ink">{name}</b> के थोक ऑर्डर के लिए पूछताछ। अपनी ज़रूरी मात्रा बताएँ, हम थोक कीमत और उपलब्धता बताएँगे।</>,
    waTitle: "WhatsApp पर सबसे तेज़ जवाब", waText: "उत्पाद की जानकारी, कीमत और मौजूदा स्टॉक के लिए हमें मैसेज करें।", waBtn: "WhatsApp पर चैट करें",
    phone: "फ़ोन", email: "ईमेल", address: "पता", hours: "कामकाज का समय", soon: "संपर्क जानकारी जल्द उपलब्ध होगी।",
    metaDesc: "उत्पाद की जानकारी, कीमत और उपलब्धता के लिए हमसे संपर्क करें।",
  },
  footer: { categories: "श्रेणियाँ", contact: "संपर्क", contactUs: "संपर्क करें →", rights: "सर्वाधिकार सुरक्षित।", note: "कीमतें भारतीय रुपये (₹) में। उपलब्धता बदल सकती है।" },
  notFound: { title: "पेज नहीं मिला", text: "आप जो उत्पाद या पेज ढूँढ रहे हैं, वह हटाया जा चुका है या अब उपलब्ध नहीं है।", cta: "सभी उत्पाद देखें" },
  meta: { titleSuffix: "डेयरी, पशु चिकित्सा और एआई उपकरण", defaultDesc: "डेयरी फार्मिंग उपकरण, पशु चिकित्सा उपकरण और कृत्रिम गर्भाधान उपकरण।" },
};

export const DICTS: Record<Lang, Dict> = { en, hi };
export const t = (lang: Lang): Dict => DICTS[lang];
