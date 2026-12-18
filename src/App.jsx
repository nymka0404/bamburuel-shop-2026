import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ShoppingCart, Search, Minus, Plus, Globe, Truck, Star, QrCode, Landmark, Copy, Check, X,
  Trash2, Edit3, Package, ClipboardList, Settings, Lock, LogOut, RotateCcw, PlusCircle,
  CheckCircle2, Clock, TrendingUp, Layers, Sparkles, User, ChevronLeft, ChevronRight,
} from "lucide-react";
function getProductImages(product) {
  if (!product) return [];
  if (Array.isArray(product.images) && product.images.length > 0) {
    return product.images.map((u) => String(u || "").trim()).filter(Boolean);
  }
  if (product.image) {
    return [String(product.image).trim()].filter(Boolean);
  }
  return [];
}
const STORAGE_KEYS = {
  cart: "bamburuel_dual_cart_v1",
  productsBySite: "bamburuel_dual_products_v1",
  orders: "bamburuel_dual_orders_v1",
  settings: "bamburuel_dual_settings_v2",
  activeSite: "bamburuel_dual_active_site_v1",
  customerProfile: "bamburuel_customer_profile_v1",
};

const DEFAULT_PIN = "1234";
const EMPTY_PROFILE = { name: "", phone: "", address: "", notes: "" };

const DEFAULT_SETTINGS = {
  adminPin: DEFAULT_PIN,
  freeShippingThreshold: 50000,
  shippingFee: 3500,
  bankNameMn: "Хаан Банк",
  bankNameEn: "Khan Bank",
  accountNumber: "5012 3456 78",
  accountHolderMn: "АВТОМАТ ТОГЛООМЫН ХУДАЛДАА ХХК",
  accountHolderEn: "AUTOMATED TOY SHOP LLC",
  sites: {
    site1: {
      id: "site1",
      shortMn: "Автомат Тоглоом",
      shortEn: "Automated Toys",
      brandMn: "Автомат Тоглоомын Худалдаа",
      brandEn: "Automated Toy Shop",
      taglineMn: "Хөөрхөн тоглоом — бяцхан зүрхэнд баяр!",
      taglineEn: "Cute toys for big smiles!",
      heroTitleMn: "Автомат Тоглоомын Худалдаа — хөгжилтэй тоглоом бүхэн энд!",
      heroTitleEn: "Automated Toy Shop — fun toys all in one place!",
      heroSubtitleMn:
        "Хүүхдийн гарт эвтэйхэн, налж тэврээд тоглох дур булаам хэлбэр. Өнгө: цагаан, цэнхэр, улбар шар.",
      heroSubtitleEn:
        "Designed to be hugged and held comfortably—playtime feels extra cute. Colors: white, blue, orange.",
      heroImageUrl: "",
      badgeMn: "1-р Салбар • Автомат Тоглоомын Худалдаа",
      badgeEn: "Site 1 • Automated Toy Shop",
    },
    site2: {
      id: "site2",
      shortMn: "Бяцхан Салбар",
      shortEn: "Play & Gift Lounge",
      brandMn: "Бяцхан Салбар",
      brandEn: "Kids Play & Gift Lounge",
      taglineMn: "Зөөлөн тэврэлт, мэдрэхүйн тоглоом, бэлгийн багцууд",
      taglineEn: "Plush companions, sensory play mats & gift boxes",
      heroTitleMn: "Бяцхан Салбар — зөөлөн найзууд ба бэлгийн ертөнц!",
      heroTitleEn: "Kids Play & Gift Lounge — soft friends & gift boxes!",
      heroSubtitleMn:
        "Төрсөн өдөр, нялхсын бэлэг, гэрийн тоглоомын булан болон тоглоомын цагийн багцуудыг эндээс сонгоорой.",
      heroSubtitleEn:
        "Explore birthday gifts, sensory mats, plush companions, and play-lounge gift bundles.",
      heroImageUrl: "",
      badgeMn: "2-р Салбар • Бяцхан Салбар & Бэлэг",
      badgeEn: "Site 2 • Play & Gift Lounge",
    },
  },
};

const DEFAULT_PRODUCTS_BY_SITE = {
  site1: [
    { id: "s1-p1", nameMn: "Бамбарууш Уналтгүй Машин (Цэнхэр)", nameEn: "Bamburuel Drop-Resistant Car (Blue)", category: "машин", price: 29900, rating: 4.8, stock: 15, tags: ["bamburuel", "цэнхэр", "уналтгүй"], descriptionMn: "Хүүхэд амар атгаж, налж тэврээд тоглоход эвтэйхэн. Уналтад тэсвэртэй.", descriptionEn: "Easy to hold and hug. Drop-resistant and super fun for little hands.", accent: "blue", imageUrl: "" },
    { id: "s1-p2", nameMn: "Улбар Шар Тоглоомын Бамбарууш (Жолоо барих)", nameEn: "Orange Bamburuel Toy (Steering Fun)", category: "bamburush", price: 34900, rating: 4.7, stock: 8, tags: ["bamburuel", "улбар шар", "шинэ"], descriptionMn: "Гараар түлхэж, эргэлт хийлгээд тоглоход зориулагдсан хөгжилтэй загвар.", descriptionEn: "Made for pushing, turning, and endless giggles.", accent: "orange", imageUrl: "" },
    { id: "s1-p3", nameMn: "Цагаан Пастел Машин (Зөөлөн мэдрэмж)", nameEn: "White Pastel Car (Soft Feel)", category: "машин", price: 25900, rating: 4.6, stock: 12, tags: ["цагаан", "пастел", "зөөлөн"], descriptionMn: "Гөлгөр ирмэгтэй, гартаа эвтэйхэн. Өдөр бүрийн тоглоомд тохирно.", descriptionEn: "Smooth edges, comfortable in hands—perfect for everyday play.", accent: "yellow", imageUrl: "" },
    { id: "s1-p4", nameMn: "Аксессуар багц: Жижиг Дугуй & Чимэг (3 ш)", nameEn: "Accessory Set: Small Wheels & Decor (3 pcs)", category: "аксессуар", price: 12900, rating: 4.5, stock: 25, tags: ["аксессуар", "чимэг", "багц"], descriptionMn: "Машинаа гоёчилж, тоглоомын дүр төрхийг шинэчилнэ.", descriptionEn: "Upgrade your car’s look and refresh playtime.", accent: "blue", imageUrl: "" },
    { id: "s1-p5", nameMn: "Бамбарууш Мини Машин (Халаасны хэмжээ)", nameEn: "Bamburuel Mini Car (Pocket Size)", category: "машин", price: 18900, rating: 4.4, stock: 20, tags: ["мини", "аялал", "хөнгөн"], descriptionMn: "Аялалд авч явахад тохиромжтой хүүхдийн дуртай мини тоглоом.", descriptionEn: "Great for travel—your kid’s favorite pocket toy.", accent: "orange", imageUrl: "" },
    { id: "s1-p6", nameMn: "Бамбарууш Тоглоомын Машины Сэт (2 ш)", nameEn: "Bamburuel Car Set (2 pcs)", category: "bamburush", price: 52900, rating: 4.9, stock: 6, tags: ["багц", "2 ширхэг", "бэлэг"], descriptionMn: "Хосоор нь тоглох хөгжил. Нэгийг нь найздаа өгч болно.", descriptionEn: "Play together with a friend—perfect 2-car joy pack.", accent: "yellow", imageUrl: "" },
  ],
  site2: [
    { id: "s2-p1", nameMn: "Зөөлөн Тэврэлт Бамбарууш Баавгай", nameEn: "Soft Hug Bamburuel Plush Bear", category: "plush", price: 38900, rating: 4.9, stock: 14, tags: ["зөөлөн", "тэврэлт", "утаагүй"], descriptionMn: "Унтах болон тоглох үед тэврэхэд хамгийн тухтай зөөлөн найз.", descriptionEn: "Ultra-soft plush companion built for naptime hugs and cozy play.", accent: "orange", imageUrl: "" },
    { id: "s2-p2", nameMn: "Мэдрэхүйн Тоглоомын Хивс (Өнгөлөг зам)", nameEn: "Sensory Play Mat (Color Road)", category: "sensory", price: 64900, rating: 4.8, stock: 9, tags: ["мэдрэхүй", "хивс", "хөгжил"], descriptionMn: "Хүүхдийн хөл, гарын мэдрэхүйг хөгжүүлэх олон бүтэцтэй тоглоомын дэвсгэр.", descriptionEn: "Textured sensory play mat supporting tactile exploration and active play.", accent: "blue", imageUrl: "" },
    { id: "s2-p3", nameMn: "Бяцхан Төрсөн Өдрийн Бэлгийн Хайрцаг", nameEn: "Little Birthday Gift Box", category: "gift", price: 59900, rating: 4.9, stock: 11, tags: ["бэлэг", "хайрцаг", "төрсөн өдөр"], descriptionMn: "Гоёмсог бэлгийн хайрцаг, мэндчилгээний карт болон бяцхан тоглоомын багц.", descriptionEn: "Curated gift box with greeting card and kid-friendly surprise toys.", accent: "yellow", imageUrl: "" },
    { id: "s2-p4", nameMn: "Бяцхан Салбарын Тоглоомын Цагийн Эрх (1 цаг)", nameEn: "Kids Lounge Play Session Pass (1 hr)", category: "gift", price: 22000, rating: 4.7, stock: 30, tags: ["салбар", "тоглоомын цаг", "эрх"], descriptionMn: "Бөмбөрүүл Бяцхан Салбарт 1 цаг хөгжилтэй тоглох ваучер/эрх.", descriptionEn: "1-hour supervised play-lounge pass at Bamburuel Kids Branch.", accent: "blue", imageUrl: "" },
    { id: "s2-p5", nameMn: "Шар Нарны Мэдрэхүйн Бөмбөгнүүд (4 ш)", nameEn: "Sunny Sensory Squeeze Balls (4 pcs)", category: "sensory", price: 24900, rating: 4.6, stock: 18, tags: ["бөмбөг", "мэдрэхүй", "4 ширхэг"], descriptionMn: "Базаж тоглоход зөөлөн, гарын булчин хөгжүүлэх хөгжилтэй бөмбөгнүүд.", descriptionEn: "Squishy tactile balls that strengthen little hands during play.", accent: "yellow", imageUrl: "" },
  ],
};

const currency = (n) => {
  try {
    return new Intl.NumberFormat("mn-MN").format(Number(n) || 0) + " ₮";
  } catch {
    return `${n} ₮`;
  }
};

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

const loadJson = (key, fallback) => {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
};

// FIX: хуучин хадгалагдсан тохиргоонд шинэ талбар дутвал үндсэн утгаар нөхнө
const loadSettings = () => {
  const saved = loadJson(STORAGE_KEYS.settings, null);
  if (!saved || typeof saved !== "object") return DEFAULT_SETTINGS;
  return {
    ...DEFAULT_SETTINGS,
    ...saved,
    sites: {
      site1: { ...DEFAULT_SETTINGS.sites.site1, ...(saved.sites?.site1 || {}) },
      site2: { ...DEFAULT_SETTINGS.sites.site2, ...(saved.sites?.site2 || {}) },
    },
  };
};

const loadProducts = () => {
  const saved = loadJson(STORAGE_KEYS.productsBySite, null);
  if (!saved || typeof saved !== "object") return DEFAULT_PRODUCTS_BY_SITE;
  return {
    site1: Array.isArray(saved.site1) ? saved.site1 : DEFAULT_PRODUCTS_BY_SITE.site1,
    site2: Array.isArray(saved.site2) ? saved.site2 : DEFAULT_PRODUCTS_BY_SITE.site2,
  };
};

const loadArray = (key) => {
  const v = loadJson(key, []);
  return Array.isArray(v) ? v : [];
};

const saveJson = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full / unavailable */
  }
};

const productAccentToSwatch = (accent) => {
  if (accent === "blue") return { bg: "bg-sky-50", ring: "ring-sky-200", border: "border-sky-100" };
  if (accent === "orange") return { bg: "bg-orange-50", ring: "ring-orange-200", border: "border-orange-100" };
  return { bg: "bg-amber-50", ring: "ring-amber-200", border: "border-amber-100" };
};

const STATUS_META = {
  pending: { mn: "Хүлээгдэж буй", en: "Pending", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  confirmed: { mn: "Баталгаажсан", en: "Confirmed", cls: "bg-sky-50 text-sky-700 border-sky-200" },
  delivered: { mn: "Хүргэгдсэн", en: "Delivered", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  cancelled: { mn: "Цуцлагдсан", en: "Cancelled", cls: "bg-rose-50 text-rose-700 border-rose-200" },
};

const translations = {
  mn: {
    dualSwitcher: "Давхар дэлгүүр", home: "Нүүр", shop: "Дэлгүүр", orders: "Захиалгууд", settings: "Тохиргоо",
    admin: "Админ", cart: "Сагс", checkout: "Төлбөр төлөх", searchPlaceholder: "Энэ салбараас хайх...",
    addToCart: "Сагсанд нэмэх", inCart: "Сагсанд", outOfStock: "Дууссан", emptyCart: "Таны сагс хоосон байна.",
    continueShopping: "Дэлгүүр хэсэх", subtotal: "Дэд дүн", shipping: "Хүргэлт", free: "Үнэгүй", total: "Нийт дүн",
    placeOrder: "Захиалга баталгаажуулах", qpayConfirm: "Төлбөр төлсөн",
    orderSuccess: "Захиалга амжилттай бүртгэгдлээ!",
    demoNotice: "Давхар дэлгүүрийн сайт: өгөгдөл localStorage-д хадгалагдана.",
    name: "Хүлээн авагчийн нэр", phone: "Утасны дугаар", address: "Хүргэх хаяг", notes: "Нэмэлт тайлбар",
    cancel: "Болих", close: "Хаах", categoryAll: "Бүгд", freeShippingOver: "Хүргэлт: {amount}-аас дээш үнэгүй",
    heroCtaPrimary: "Дэлгүүр хэсэх", heroCtaSecondary: "Нөгөө салбарыг үзэх", stockLabel: "Үлдэгдэл",
    paymentMethod: "Төлбөрийн хэлбэр", payByQpay: "QPay-ээр төлөх", payByBank: "Дансаар шилжүүлэх",
    bankLabel: "Банк", accountHolder: "Хүлээн авагч", accountNumber: "Дансны дугаар", transferRef: "Гүйлгээний утга",
    copy: "Хуулах", copied: "Хуулсан", noOrders: "Захиалгын түүх хоосон байна.",
    adminLoginTitle: "Админ нэвтрэх",
    adminLoginHint: "Нууц код (PIN): **** (Тохиргоо хэсгээс өөрчилж болно)",
    login: "Нэвтрэх", logout: "Гарах", wrongPin: "Нууц код буруу байна!",
    tabProducts: "Бараанууд", tabOrders: "Захиалгууд", tabSettings: "Тохиргоо & PIN",
    addProduct: "Шинэ бараа нэмэх", editProduct: "Бараа засах", save: "Хадгалах", delete: "Устгах",
    resetDemo: "Демо өгөгдөл сэргээх", resetDone: "Демо өгөгдөл сэргээгдлээ!",
    statRevenue: "Нийт орлого", statOrders: "Нийт захиалга", statProducts: "Нийт бараа", statPending: "Хүлээгдэж буй",
    allSites: "Бүх салбар", siteBadge: "Салбар", customerSettingsTitle: "Миний захиалгын мэдээлэл",
    customerSettingsDesc: "Нэр, утасны дугаар болон хүргэх хаягаа энд нэг удаа хадгалбал захиалга өгөх үед автоматаар бөглөгдөнө.",
    customerSaved: "Таны мэдээлэл амжилттай хадгалагдлаа!", adminAccessCardTitle: "Админ удирдлага",
    adminAccessCardDesc: "Дэлгүүрийн нэр, бараа, захиалга болон хүргэлтийн тохиргоог админ эрхээр засах.",
    openAdmin: "Админ цэс рүү орох", qrHint: "Бодит орчинд банкны апп-аараа уншуулна уу, эсвэл доорх товчийг дарж захиалга бүртгүүлнэ үү.",
    stockLimit: "Үлдэгдлээс илүү нэмэх боломжгүй!", stockShort: "Дараах барааны үлдэгдэл хүрэлцэхгүй байна: ",
  },
  en: {
    dualSwitcher: "Dual Storefront", home: "Home", shop: "Shop", orders: "Orders", settings: "Settings",
    admin: "Admin", cart: "Cart", checkout: "Checkout", searchPlaceholder: "Search in this store...",
    addToCart: "Add to cart", inCart: "In cart", outOfStock: "Out of stock", emptyCart: "Your cart is empty.",
    continueShopping: "Continue shopping", subtotal: "Subtotal", shipping: "Shipping", free: "Free", total: "Total",
    placeOrder: "Place order", qpayConfirm: "I have paid (demo confirm)", orderSuccess: "Order placed successfully!",
    demoNotice: "Dual-storefront demo: data persists in localStorage.",
    name: "Full Name", phone: "Phone Number", address: "Delivery Address", notes: "Order Notes",
    cancel: "Cancel", close: "Close", categoryAll: "All", freeShippingOver: "Free shipping over {amount}",
    heroCtaPrimary: "Shop now", heroCtaSecondary: "Switch sister site", stockLabel: "Stock",
    paymentMethod: "Payment method", payByQpay: "Pay with QPay", payByBank: "Bank transfer",
    bankLabel: "Bank", accountHolder: "Recipient", accountNumber: "Account number", transferRef: "Reference",
    copy: "Copy", copied: "Copied", noOrders: "No orders recorded yet.", adminLoginTitle: "Admin Login",
    adminLoginHint: "Default PIN: 1234 (Editable in Settings)", login: "Sign in", logout: "Sign out",
    wrongPin: "Incorrect PIN!", tabProducts: "Products", tabOrders: "Orders", tabSettings: "Settings & PIN",
    addProduct: "Add Product", editProduct: "Edit Product", save: "Save", delete: "Delete",
    resetDemo: "Reset demo data", resetDone: "Demo data restored!", statRevenue: "Total Revenue",
    statOrders: "Total Orders", statProducts: "Total Products", statPending: "Pending Orders",
    allSites: "All Storefronts", siteBadge: "Storefront", customerSettingsTitle: "My Delivery Info",
    customerSettingsDesc: "Save your name, phone number, and delivery address once to auto-fill during checkout.",
    customerSaved: "Your profile has been saved!", adminAccessCardTitle: "Admin Panel",
    adminAccessCardDesc: "Manage store names, products, orders, and shipping settings with admin access.",
    openAdmin: "Open Admin Panel", qrHint: "Scan with your banking app in production, or click confirm below to record a demo order.",
    stockLimit: "Cannot add more than the available stock!", stockShort: "Not enough stock for: ",
  },
};

const CATEGORY_LABELS = {
  site1: {
    машин: { mn: "Машин", en: "Cars" },
    bamburush: { mn: "Бамбарууш", en: "TEDY" },
    Бусад: { mn: "Бусад", en: "Бусад" },
  },
  site2: {
    plush: { mn: "Зөөлөн тоглоом", en: "Plush" },
    sensory: { mn: "Мэдрэхүйн", en: "Sensory" },
    gift: { mn: "Бэлэг & Эрх", en: "Gifts & Passes" },
  },
};

const SITE_FIELDS = [
  ["brandMn", "Нэр (MN)", "input"],
  ["brandEn", "Name (EN)", "input"],
  ["shortMn", "Богино нэр (MN)", "input"],
  ["shortEn", "Short name (EN)", "input"],
  ["taglineMn", "Уриа (MN)", "input"],
  ["taglineEn", "Tagline (EN)", "input"],
];

const HERO_FIELDS = [
  ["badgeMn", "Тэмдэг (MN)", "input"],
  ["badgeEn", "Badge (EN)", "input"],
  ["heroTitleMn", "Нүүр хуудасны гарчиг (MN)", "input"],
  ["heroTitleEn", "Hero Title (EN)", "input"],
  ["heroSubtitleMn", "Танилцуулга тайлбар (MN)", "textarea"],
  ["heroSubtitleEn", "Hero Subtitle (EN)", "textarea"],
];

function DemoQpayQr({ totalAmount, hint }) {
  const pattern = [
    1, 1, 1, 0, 1, 1, 1,
    1, 0, 1, 0, 1, 0, 1,
    1, 1, 1, 1, 1, 1, 1,
    0, 1, 0, 1, 0, 1, 0,
    1, 1, 0, 1, 1, 0, 1,
    1, 0, 1, 0, 1, 0, 1,
    1, 1, 1, 0, 1, 1, 1,
  ];

  return (
    <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 flex flex-col sm:flex-row items-center gap-4">
      <div className="w-28 h-28 rounded-2xl bg-white p-2.5 border border-sky-100 shadow-sm shrink-0 grid grid-cols-7 gap-1">
        {pattern.map((cell, idx) => (
          <div key={idx} className={`rounded-[2px] ${cell ? "bg-slate-900" : "bg-transparent"}`} />
        ))}
      </div>
      <div className="text-center sm:text-left space-y-1">
        <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-sky-700">
          <QrCode className="w-4 h-4" />
          <span>QPay Demo QR</span>
        </div>
        <div className="text-lg font-black text-slate-900">{currency(totalAmount)}</div>
        <p className="text-xs text-slate-600">{hint}</p>
      </div>
    </div>
  );
}

function ToyCarIllustration({ accent = "blue", className = "w-full h-44" }) {
  const uid = useId();
  const g1Id = `${uid}-g1`;
  const g2Id = `${uid}-g2`;
  const shadowId = `${uid}-shadow`;

  const colors =
    accent === "blue"
      ? { a: "#60a5fa", b: "#1d4ed8", c: "#bae6fd", o: "#fb923c" }
      : accent === "orange"
      ? { a: "#fdba74", b: "#ea580c", c: "#ffedd5", o: "#38bdf8" }
      : { a: "#fde68a", b: "#d97706", c: "#fef9c3", o: "#60a5fa" };

  return (
    <svg viewBox="0 0 520 300" className={className} role="img" aria-label="Toy car illustration">
      <defs>
        <linearGradient id={g1Id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={colors.c} />
          <stop offset="1" stopColor={colors.a} />
        </linearGradient>
        <linearGradient id={g2Id} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={colors.o} />
          <stop offset="1" stopColor={colors.b} />
        </linearGradient>
        <filter id={shadowId} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#0f172a" floodOpacity="0.14" />
        </filter>
      </defs>
      <ellipse cx="260" cy="252" rx="165" ry="22" fill="rgba(15, 23, 42, 0.06)" />
      <g filter={`url(#${shadowId})`}>
        <path
          d="M126 196c7-34 33-68 74-78 35-9 92-9 127 0 41 10 67 44 74 78 2 9-5 18-14 18H140c-9 0-16-9-14-18z"
          fill={`url(#${g1Id})`}
          stroke="rgba(15, 23, 42, 0.08)"
          strokeWidth="2"
        />
        <path d="M176 142c18-18 40-28 64-31 36-4 79 9 106 34-29-10-70-15-106-7-22 5-38 13-64 4z" fill={`url(#${g2Id})`} opacity="0.25" />
        <circle cx="170" cy="223" r="32" fill="#0f172a" />
        <circle cx="170" cy="223" r="22" fill="#334155" />
        <circle cx="170" cy="223" r="8" fill={colors.b} />
        <circle cx="350" cy="223" r="32" fill="#0f172a" />
        <circle cx="350" cy="223" r="22" fill="#334155" />
        <circle cx="350" cy="223" r="8" fill={colors.b} />
        <rect x="230" y="110" width="60" height="42" rx="18" fill="rgba(255,255,255,0.65)" stroke="rgba(15, 23, 42, 0.08)" />
        <circle cx="250" cy="130" r="5" fill={colors.b} />
        <circle cx="270" cy="130" r="5" fill={colors.b} />
        <path d="M250 142c8 7 16 7 24 0" fill="none" stroke={colors.b} strokeWidth="3.5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

function PlayLoungeIllustration({ accent = "orange", className = "w-full h-44" }) {
  const uid = useId();
  const bgGradId = `${uid}-bg`;
  const palette =
    accent === "orange"
      ? { main: "#fb923c", soft: "#ffedd5", accentDot: "#38bdf8" }
      : accent === "blue"
      ? { main: "#38bdf8", soft: "#e0f2fe", accentDot: "#fb923c" }
      : { main: "#f59e0b", soft: "#fef3c7", accentDot: "#10b981" };

  return (
    <svg viewBox="0 0 520 300" className={className} role="img" aria-label="Kids play and gift illustration">
      <defs>
        <linearGradient id={bgGradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={palette.soft} />
          <stop offset="1" stopColor="#ffffff" />
        </linearGradient>
      </defs>
      <rect x="40" y="32" width="440" height="236" rx="36" fill={`url(#${bgGradId})`} />
      <rect x="135" y="135" width="100" height="90" rx="18" fill={palette.main} />
      <rect x="125" y="118" width="120" height="24" rx="10" fill={palette.accentDot} />
      <rect x="178" y="118" width="14" height="107" fill="#ffffff" opacity="0.8" />
      <circle cx="335" cy="165" r="55" fill="#ffffff" stroke={palette.main} strokeWidth="6" />
      <circle cx="295" cy="118" r="20" fill={palette.main} />
      <circle cx="375" cy="118" r="20" fill={palette.main} />
      <circle cx="318" cy="160" r="6" fill="#0f172a" />
      <circle cx="352" cy="160" r="6" fill="#0f172a" />
      <path d="M322 178c9 10 17 10 26 0" fill="none" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

function ProductVisual({ product, siteId, className = "w-full h-44" }) {
 const getProductImages = (product) => {
  if (!product) return [];
  const list = [];
  if (product.imageUrl && product.imageUrl.trim() !== "") {
    list.push(product.imageUrl.trim());
  }
  if (Array.isArray(product.images)) {
    product.images.forEach((url) => {
      const clean = String(url || "").trim();
      if (clean && !list.includes(clean)) list.push(clean);
    });
  }
  return list;
};

function ProductVisual({ product, siteId, className = "w-full h-44", imageSrc }) {
  const [imgError, setImgError] = useState(false);
  const activeUrl = imageSrc !== undefined ? imageSrc : getProductImages(product)[0] || "";

  useEffect(() => {
    setImgError(false);
  }, [activeUrl]);

  if (activeUrl && !imgError) {
    return (
      <img
        src={activeUrl}
        alt={product.nameMn}
        className={`${className} object-cover rounded-2xl`}
        onError={() => setImgError(true)}
      />
    );
  }
  if (siteId === "site2") return <PlayLoungeIllustration accent={product.accent} className={className} />;
  return <ToyCarIllustration accent={product.accent} className={className} />;
}
  const [imgError, setImgError] = useState(false);

  // FIX: зургийн линк солигдоход алдааны төлвийг дахин шалгана
  useEffect(() => {
    setImgError(false);
  }, [product.imageUrl]);

  if (product.imageUrl && product.imageUrl.trim() !== "" && !imgError) {
    return (
      <img
        src={product.imageUrl}
        alt={product.nameMn}
        className={`${className} object-cover rounded-2xl`}
        onError={() => setImgError(true)}
      />
    );
  }
  if (siteId === "site2") return <PlayLoungeIllustration accent={product.accent} className={className} />;
  return <ToyCarIllustration accent={product.accent} className={className} />;
}

function HeroBannerVisual({ imageUrl, siteId, altText }) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [imageUrl]);

  if (imageUrl && imageUrl.trim() !== "" && !imgError) {
    return (
      <img
        src={imageUrl}
        alt={altText}
        className="w-full h-72 sm:h-80 lg:h-96 object-cover rounded-2xl shadow-md"
        onError={() => setImgError(true)}
      />
    );
  }

  return siteId === "site1" ? (
    <ToyCarIllustration accent="blue" className="w-full h-72 sm:h-80 lg:h-96" />
  ) : (
    <PlayLoungeIllustration accent="orange" className="w-full h-72 sm:h-80 lg:h-96" />
  );
}

// Салбар бүрийн тохиргооны маягт (давхардсан кодыг нэгтгэсэн)
function SiteSettingsEditor({ siteKey, title, colorCls, boxCls, btnCls, draft, onField, onUpload, onResetImage, lang }) {
  const site = draft.sites[siteKey];
  const inputCls = "mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 bg-white";

  const renderField = ([field, label, kind]) => (
    <label key={field} className="block">
      <span className="font-semibold text-slate-700">{label}</span>
      {kind === "textarea" ? (
        <textarea rows={2} value={site[field] || ""} onChange={(e) => onField(siteKey, field, e.target.value)} className={inputCls} />
      ) : (
        <input value={site[field] || ""} onChange={(e) => onField(siteKey, field, e.target.value)} className={inputCls} />
      )}
    </label>
  );

  return (
    <div className="space-y-3">
      <h3 className={`font-extrabold text-base ${colorCls}`}>{title}</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">{SITE_FIELDS.map(renderField)}</div>

      <div className={`mt-3 p-4 rounded-2xl border space-y-3 text-sm ${boxCls}`}>
        <div className="font-bold text-slate-900">
          {lang === "mn" ? "Нүүр / Танилцуулга (Hero)" : "Hero / Intro Section"}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{HERO_FIELDS.map(renderField)}</div>

        <div className="space-y-2">
          <span className="font-semibold text-slate-700 block">
            Том зураг (Hero Banner Image — URL эсвэл Файл хуулах)
          </span>
          <input
            placeholder="https://... зургийн линк хуулах"
            value={site.heroImageUrl && site.heroImageUrl.startsWith("data:") ? "" : site.heroImageUrl || ""}
            onChange={(e) => onField(siteKey, "heroImageUrl", e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
          />
          <div className="flex flex-wrap items-center gap-3">
            <label className={`cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-white text-xs font-bold ${btnCls}`}>
              <span>{lang === "mn" ? "Төхөөрөмжөөс зураг сонгох" : "Upload Image"}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files && e.target.files[0];
                  if (file) onUpload(siteKey, file);
                  e.target.value = "";
                }}
              />
            </label>
            {site.heroImageUrl && (
              <button
                type="button"
                onClick={() => onResetImage(siteKey)}
                className="px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold"
              >
                {lang === "mn" ? "Зураг устгах / Анхных руу буцаах" : "Reset to default"}
              </button>
            )}
          </div>
          {site.heroImageUrl && (
            <div className="mt-2 w-48 h-28 rounded-xl overflow-hidden border border-slate-200 bg-white">
              <img src={site.heroImageUrl} alt={`${siteKey} hero preview`} className="w-full h-full object-cover" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [lang, setLang] = useState("mn");
  const [ghConfig, setGhConfig] = useState(() => {
  try {
    const saved = sessionStorage.getItem("bamburuel_gh_sync");
    return saved
      ? JSON.parse(saved)
      : { owner: "", repo: "", branch: "main", token: "" };
  } catch {
    return { owner: "", repo: "", branch: "main", token: "" };
  }
});
const [ghSaving, setGhSaving] = useState(false);

useEffect(() => {
  try {
    sessionStorage.setItem("bamburuel_gh_sync", JSON.stringify(ghConfig));
  } catch {
    // ignore
  }
}, [ghConfig]);
useEffect(() => {
  let cancelled = false;
  fetch("/store-data.json", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((remote) => {
      if (cancelled || !remote) return;
      if (remote.productsBySite) {
        setProductsBySite((prev) => ({
          site1: Array.isArray(remote.productsBySite.site1) ? remote.productsBySite.site1 : prev.site1,
          site2: Array.isArray(remote.productsBySite.site2) ? remote.productsBySite.site2 : prev.site2,
        }));
      }
      if (remote.settings) {
        setSettings((prev) => ({
          ...prev,
          ...remote.settings,
          sites: {
            site1: { ...prev.sites.site1, ...(remote.settings.sites?.site1 || {}) },
            site2: { ...prev.sites.site2, ...(remote.settings.sites?.site2 || {}) },
          },
        }));
      }
    })
    .catch(() => {});
  return () => {
    cancelled = true;
  };
}, []);

const handlePublishToGitHub = async () => {
  if (!ghConfig.owner.trim() || !ghConfig.repo.trim() || !ghConfig.token.trim()) {
    showToast(
      lang === "mn"
        ? "GitHub Owner, Repo болон Token-ийг бөглөнө үү."
        : "Please fill GitHub Owner, Repo, and Token."
    );
    return;
  }

  const { adminPin, ...publicSettings } = settings;
  const payload = {
    settings: publicSettings,
    productsBySite,
  };

  setGhSaving(true);
  try {
    await commitStoreDataToGitHub({
      owner: ghConfig.owner.trim(),
      repo: ghConfig.repo.trim(),
      branch: (ghConfig.branch || "main").trim(),
      token: ghConfig.token.trim(),
      payload,
      message: `admin: update store (${new Date().toISOString().slice(0, 16)})`,
    });
    showToast(
      lang === "mn"
        ? "GitHub руу амжилттай хадгалагдлаа! Deploy дуусахад бүх төхөөрөмж дээр шинэчлэгдэнэ."
        : "Committed to GitHub! Changes will appear on all devices after deploy."
    );
  } catch (err) {
    showToast(err.message || "GitHub commit failed");
  } finally {
    setGhSaving(false);
  }
};
  useEffect(() => {
  let cancelled = false;
  fetch("/store-data.json", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : null))
    .then((remote) => {
      if (cancelled || !remote) return;
      if (remote.productsBySite) {
        setProductsBySite((prev) => ({
          site1: remote.productsBySite.site1 ?? prev.site1,
          site2: remote.productsBySite.site2 ?? prev.site2,
        }));
      }
      if (remote.settings) {
        setSettings((prev) => ({
          ...prev,
          ...remote.settings,
          sites: {
            site1: { ...prev.sites.site1, ...(remote.settings.sites?.site1 || {}) },
            site2: { ...prev.sites.site2, ...(remote.settings.sites?.site2 || {}) },
          },
        }));
      }
    })
    .catch(() => {});
  return () => {
    cancelled = true;
  };
}, []);
  const T = translations[lang];

  const [settings, setSettings] = useState(loadSettings);
  const [productsBySite, setProductsBySite] = useState(loadProducts);
  const [orders, setOrders] = useState(() => loadArray(STORAGE_KEYS.orders));
  const [cart, setCart] = useState(() => loadArray(STORAGE_KEYS.cart));
  const [customerProfile, setCustomerProfile] = useState(() => ({
    ...EMPTY_PROFILE,
    ...loadJson(STORAGE_KEYS.customerProfile, {}),
  }));
  const [activeSite, setActiveSite] = useState(() => {
    const saved = loadJson(STORAGE_KEYS.activeSite, "site1");
    return saved === "site2" ? "site2" : "site1";
  });

  const [activePage, setActivePage] = useState("home"); // home | shop | orders | settings | admin
  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState("all");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [previewProduct, setPreviewProduct] = useState(null); // { product, siteId }
  const [previewImgIdx, setPreviewImgIdx] = useState(0);
  const openProductPreview = (product, siteId) => { setPreviewProduct({ product, siteId });      setPreviewImgIdx(0);
  };
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const [paymentMethod, setPaymentMethod] = useState("qpay");
  const [copiedField, setCopiedField] = useState(null);
  const [orderForm, setOrderForm] = useState(customerProfile);

  const [isAdminAuthed, setIsAdminAuthed] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState(false);
  const [adminTab, setAdminTab] = useState("products");
  const [adminTargetSite, setAdminTargetSite] = useState("site1");
  const [orderFilterSite, setOrderFilterSite] = useState("all");
  const [editingProduct, setEditingProduct] = useState(null);
  const [settingsDraft, setSettingsDraft] = useState(settings);

  useEffect(() => saveJson(STORAGE_KEYS.cart, cart), [cart]);
  useEffect(() => saveJson(STORAGE_KEYS.productsBySite, productsBySite), [productsBySite]);
  useEffect(() => saveJson(STORAGE_KEYS.orders, orders), [orders]);
  useEffect(() => saveJson(STORAGE_KEYS.settings, settings), [settings]);
  useEffect(() => saveJson(STORAGE_KEYS.activeSite, activeSite), [activeSite]);
  useEffect(() => saveJson(STORAGE_KEYS.customerProfile, customerProfile), [customerProfile]);

  // FIX: toast-ын таймерыг цэвэрлэж, давхцахаас сэргийлнэ
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);
  const showToast = useCallback((msg) => {
    setToast(msg);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3500);
  }, []);

  // FIX: устсан / үлдэгдэл нь багассан барааны мөрийг сагснаас цэвэрлэж, тоог үлдэгдэлд тааруулна
  useEffect(() => {
    setCart((prev) => {
      let changed = false;
      const next = [];
      prev.forEach((line) => {
        const p = (productsBySite[line.siteId] || []).find((x) => x.id === line.productId);
        if (!p) {
          changed = true;
          return;
        }
        const maxQty = Math.max(0, Number(p.stock) || 0);
        if (maxQty === 0) {
          changed = true;
          return;
        }
        if (line.qty > maxQty) {
          changed = true;
          next.push({ ...line, qty: maxQty });
        } else {
          next.push(line);
        }
      });
      return changed ? next : prev;
    });
  }, [productsBySite]);

  const switchSite = (targetSite) => {
    setActiveSite(targetSite);
    setActiveCat("all");
    setQuery("");
    if (activePage === "admin") setActivePage("home");
  };

  const currentSiteConfig = settings.sites[activeSite] || settings.sites.site1;
  const currentProducts = useMemo(() => productsBySite[activeSite] || [], [productsBySite, activeSite]);

  const currentCategories = useMemo(() => {
    const siteCats = CATEGORY_LABELS[activeSite] || {};
    return Object.entries(siteCats).map(([key, labels]) => ({
      key,
      label: lang === "mn" ? labels.mn : labels.en,
    }));
  }, [activeSite, lang]);

  const findProduct = useCallback(
    (siteId, productId) => (productsBySite[siteId] || []).find((p) => p.id === productId),
    [productsBySite]
  );

  const siteShortName = (siteId) =>
    settings.sites[siteId] ? settings.sites[siteId][lang === "mn" ? "shortMn" : "shortEn"] : T.allSites;

  const subtotal = useMemo(
    () =>
      cart.reduce((sum, line) => {
        const p = findProduct(line.siteId, line.productId);
        return sum + (p ? Number(p.price) * line.qty : 0);
      }, 0),
    [cart, findProduct]
  );

  const shippingCost = useMemo(() => {
    if (subtotal === 0) return 0;
    return subtotal >= Number(settings.freeShippingThreshold) ? 0 : Number(settings.shippingFee);
  }, [subtotal, settings]);

  const total = subtotal + shippingCost;
  const cartCount = useMemo(() => cart.reduce((sum, l) => sum + l.qty, 0), [cart]);

  const transferRef = useMemo(() => {
    const cleanPhone = (orderForm.phone || "").replace(/\D/g, "").slice(-4) || "0000";
    const cleanName = (orderForm.name || "").trim().split(/\s+/)[0] || "TOY";
    return `${cleanName.toUpperCase()}-${cleanPhone}`;
  }, [orderForm.name, orderForm.phone]);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return currentProducts.filter((p) => {
      const matchCat = activeCat === "all" || p.category === activeCat;
      const hay = `${p.nameMn} ${p.nameEn} ${p.descriptionMn} ${p.descriptionEn} ${(p.tags || []).join(" ")}`.toLowerCase();
      return matchCat && (!q || hay.includes(q));
    });
  }, [currentProducts, query, activeCat]);

  // FIX: үлдэгдлээс хэтрүүлж сагсанд нэмэхгүй
  const addToCart = (siteId, productId) => {
    const p = findProduct(siteId, productId);
    if (!p) return;
    const stock = Math.max(0, Number(p.stock) || 0);
    const existing = cart.find((x) => x.siteId === siteId && x.productId === productId);
    if ((existing?.qty || 0) >= stock) {
      showToast(T.stockLimit);
      return;
    }
    setCart((prev) => {
      const idx = prev.findIndex((x) => x.siteId === siteId && x.productId === productId);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [...prev, { siteId, productId, qty: 1 }];
    });
  };

  const setLineQty = (siteId, productId, qty) => {
    const p = findProduct(siteId, productId);
    const stock = p ? Math.max(0, Number(p.stock) || 0) : 0;
    if (qty > stock) showToast(T.stockLimit);
    const nextQty = clamp(qty, 0, Math.min(99, stock));
    setCart((prev) => {
      if (nextQty === 0) return prev.filter((x) => !(x.siteId === siteId && x.productId === productId));
      return prev.map((x) => (x.siteId === siteId && x.productId === productId ? { ...x, qty: nextQty } : x));
    });
  };

  const handleCopy = async (val, field) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  const openCheckout = () => {
    setOrderForm({ ...customerProfile });
    setIsCheckoutOpen(true);
  };

  const handleSaveCustomerProfile = (e) => {
    e.preventDefault();
    setOrderForm({ ...customerProfile });
    showToast(T.customerSaved);
  };

  const handlePlaceOrder = () => {
    const items = cart
      .map((line) => {
        const p = findProduct(line.siteId, line.productId);
        if (!p) return null;
        return {
          siteId: line.siteId,
          productId: p.id,
          nameMn: p.nameMn,
          nameEn: p.nameEn,
          price: p.price,
          qty: line.qty,
          stock: Number(p.stock) || 0,
        };
      })
      .filter(Boolean);

    if (items.length === 0) return;

    // FIX: захиалга өгөхөөс өмнө үлдэгдлийг дахин шалгана
    const short = items.filter((it) => it.qty > it.stock);
    if (short.length > 0) {
      showToast(T.stockShort + short.map((it) => (lang === "mn" ? it.nameMn : it.nameEn)).join(", "));
      return;
    }

    const orderItems = items.map(({ stock, ...rest }) => rest);
    const uniqueSites = Array.from(new Set(orderItems.map((i) => i.siteId)));
    const orderSiteTag = uniqueSites.length === 1 ? uniqueSites[0] : "dual";

    const orderSubtotal = orderItems.reduce((s, i) => s + Number(i.price) * i.qty, 0);
    const orderShipping =
      orderSubtotal >= Number(settings.freeShippingThreshold) ? 0 : Number(settings.shippingFee);

    const newOrder = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
      siteId: orderSiteTag,
      customer: { ...orderForm },
      paymentMethod,
      transferRef: paymentMethod === "bank" ? transferRef : "",
      items: orderItems,
      subtotal: orderSubtotal,
      shipping: orderShipping,
      total: orderSubtotal + orderShipping,
      status: "pending",
    };

    setCustomerProfile({ ...orderForm });

    setProductsBySite((prev) => {
      const next = { ...prev };
      orderItems.forEach((it) => {
        if (!next[it.siteId]) return;
        next[it.siteId] = next[it.siteId].map((p) =>
          p.id === it.productId ? { ...p, stock: Math.max(0, Number(p.stock) - it.qty) } : p
        );
      });
      return next;
    });

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    setIsCheckoutOpen(false);
    setIsCartOpen(false);
    setActivePage("orders");
    showToast(`${T.orderSuccess} (#${newOrder.id})`);
  };

  const handleAdminLogin = (e) => {
    e.preventDefault();
    const validPin = String(settings.adminPin || DEFAULT_PIN).trim();
    if (pinInput.trim() === validPin) {
      setIsAdminAuthed(true);
      setPinError(false);
      setPinInput("");
      setSettingsDraft(settings);
    } else {
      setPinError(true);
    }
  };

  const openNewProductForm = (targetSite = adminTargetSite) => {
    const defaultCat = targetSite === "site1" ? "машин" : "plush";
    setEditingProduct({
      siteId: targetSite,
      id: "",
      nameMn: "",
      nameEn: "",
      category: defaultCat,
      price: 29900,
      rating: 4.8,
      stock: 10,
      tags: "шинэ",
      descriptionMn: "",
      descriptionEn: "",
      accent: targetSite === "site1" ? "blue" : "orange",
      imageUrl: "",
      images: Array.isArray(p.images) ? p.images.join("\n") : p.images || "",
    });
  };

  const openEditProductForm = (targetSite, p) => {
    setEditingProduct({
      ...p,
      siteId: targetSite,
      tags: Array.isArray(p.tags) ? p.tags.join(", ") : p.tags || "",
      // Хэрэв `editingProduct` state-ээс авч байгаа бол:
images: Array.isArray(editingProduct?.images)
  ? editingProduct.images.join("\n")
  : editingProduct?.images || "",
    });
  };

  const saveProductForm = (e) => {
    e.preventDefault();
    const targetSite = editingProduct.siteId || adminTargetSite;
    const rawRating = Number(editingProduct.rating);
    const cleaned = {
      id: editingProduct.id || `${targetSite}-${Date.now()}`,
      nameMn: editingProduct.nameMn,
      nameEn: editingProduct.nameEn,
      category: editingProduct.category,
      price: Math.max(0, Number(editingProduct.price) || 0),
      rating: clamp(Number.isFinite(rawRating) ? rawRating : 5, 0, 5), // FIX: 0 үнэлгээг 5 болгож хувиргахаа больсон
      stock: Math.max(0, Math.floor(Number(editingProduct.stock) || 0)),
      tags: String(editingProduct.tags || "").split(",").map((t) => t.trim()).filter(Boolean),
      descriptionMn: editingProduct.descriptionMn,
      descriptionEn: editingProduct.descriptionEn,
      accent: editingProduct.accent,
      imageUrl: editingProduct.imageUrl || "",
      images: Array.isArray(product?.images) ? product.images.join("\n") : product?.images || "",
      images: String(editingProduct.images || "")
       .split(/[\n,]+/)
       .map((u) => u.trim())
      .filter(Boolean),
      
    };

    setProductsBySite((prev) => {
      const list = prev[targetSite] || [];
      const exists = list.some((x) => x.id === cleaned.id);
      const nextList = exists ? list.map((x) => (x.id === cleaned.id ? cleaned : x)) : [cleaned, ...list];
      return { ...prev, [targetSite]: nextList };
    });
    setEditingProduct(null);
    showToast(lang === "mn" ? "Бараа амжилттай хадгалагдлаа!" : "Product saved!");
  };

  const deleteProduct = (targetSite, id) => {
    setProductsBySite((prev) => ({
      ...prev,
      [targetSite]: (prev[targetSite] || []).filter((x) => x.id !== id),
    }));
    setCart((prev) => prev.filter((x) => !(x.siteId === targetSite && x.productId === id)));
    showToast(lang === "mn" ? "Бараа устгагдлаа." : "Product deleted.");
  };

  const updateOrderStatus = (orderId, status) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    if (!targetOrder || targetOrder.status === status) return;

    const wasCancelled = targetOrder.status === "cancelled";
    const isNowCancelled = status === "cancelled";

    if (wasCancelled !== isNowCancelled) {
      setProductsBySite((prev) => {
        const next = { ...prev };
        targetOrder.items.forEach((it) => {
          if (!next[it.siteId]) return;
          next[it.siteId] = next[it.siteId].map((p) => {
            if (p.id !== it.productId) return p;
            const delta = isNowCancelled ? it.qty : -it.qty;
            return { ...p, stock: Math.max(0, Number(p.stock) + delta) };
          });
        });
        return next;
      });
    }

    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
  };

  const deleteOrder = (orderId) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
  };

  const saveSettings = (e) => {
    e.preventDefault();
    const nextPin = String(settingsDraft.adminPin || "").trim() || DEFAULT_PIN;
    setSettings({
      ...settingsDraft,
      adminPin: nextPin,
      freeShippingThreshold: Math.max(0, Number(settingsDraft.freeShippingThreshold) || 0),
      shippingFee: Math.max(0, Number(settingsDraft.shippingFee) || 0),
    });
    showToast(lang === "mn" ? "Тохиргоо хадгалагдлаа!" : "Settings saved!");
  };

  const updateSiteDraft = (siteKey, field, value) =>
    setSettingsDraft((prev) => ({
      ...prev,
      sites: { ...prev.sites, [siteKey]: { ...prev.sites[siteKey], [field]: value } },
    }));

  const handleHeroImageUpload = (siteKey, file) => {
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      showToast(lang === "mn" ? "Зургийн хэмжээ 2.5MB-аас бага байх ёстой!" : "Image size must be under 2.5MB!");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      updateSiteDraft(siteKey, "heroImageUrl", dataUrl);
      showToast(
        lang === "mn"
          ? "Зураг ачаалагдлаа! 'Хадгалах' дарж баталгаажуулна уу."
          : "Image loaded! Click 'Save' to apply."
          
      );
    };
    reader.onerror = () => showToast(lang === "mn" ? "Зургийг уншиж чадсангүй." : "Could not read the image.");
    reader.readAsDataURL(file);
  };

  const resetHeroImage = (siteKey) => updateSiteDraft(siteKey, "heroImageUrl", "");

  const resetDemoData = () => {
    setProductsBySite(DEFAULT_PRODUCTS_BY_SITE);
    setSettings(DEFAULT_SETTINGS);
    setSettingsDraft(DEFAULT_SETTINGS);
    setOrders([]);
    setCart([]);
    showToast(T.resetDone);
  };

  const totalProductsCount = useMemo(
    () => (productsBySite.site1?.length || 0) + (productsBySite.site2?.length || 0),
    [productsBySite]
  );

  const adminStats = useMemo(() => {
    const revenue = orders.filter((o) => o.status !== "cancelled").reduce((s, o) => s + Number(o.total || 0), 0);
    const pendingCount = orders.filter((o) => o.status === "pending").length;
    return { revenue, orderCount: orders.length, productCount: totalProductsCount, pendingCount };
  }, [orders, totalProductsCount]);

  const filteredAdminOrders = useMemo(() => {
    if (orderFilterSite === "all") return orders;
    return orders.filter((o) => o.siteId === orderFilterSite);
  }, [orders, orderFilterSite]);

  const brandName = lang === "mn" ? currentSiteConfig.brandMn : currentSiteConfig.brandEn;
  const brandTagline = lang === "mn" ? currentSiteConfig.taglineMn : currentSiteConfig.taglineEn;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Dual Storefront Switcher Bar */}
      <div className="bg-slate-900 text-white border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-semibold text-slate-300">
            <Layers className="w-3.5 h-3.5 text-sky-400" />
            <span>{T.dualSwitcher}:</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => switchSite("site1")}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold transition-colors ${
                activeSite === "site1" && activePage !== "admin" ? "bg-sky-500 text-white shadow-sm" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              <span>🚗</span>
              <span>{siteShortName("site1")}</span>
            </button>
            <button
              onClick={() => switchSite("site2")}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-bold transition-colors ${
                activeSite === "site2" && activePage !== "admin" ? "bg-orange-500 text-white shadow-sm" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              <span>🎁</span>
              <span>{siteShortName("site2")}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <button onClick={() => setActivePage("home")} className="flex items-center gap-3 text-left min-w-0">
            <div
              className={`w-10 h-10 rounded-2xl shadow-sm flex items-center justify-center text-white font-black text-lg shrink-0 ${
                activeSite === "site1" ? "bg-gradient-to-br from-sky-500 to-blue-600" : "bg-gradient-to-br from-orange-400 to-amber-500"
              }`}
            >
              {activeSite === "site1" ? "🚗" : "🧸"}
            </div>
            <div className="leading-tight truncate">
              <div className="font-extrabold text-slate-900 text-sm md:text-base truncate">{brandName}</div>
              <div className="text-xs text-slate-500 truncate hidden sm:block">{brandTagline}</div>
            </div>
          </button>

          <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto">
            {[
              { id: "home", label: T.home },
              { id: "shop", label: T.shop },
              { id: "orders", label: T.orders },
              { id: "settings", label: T.settings },
              { id: "admin", label: T.admin },
            ].map((nav) => (
              <button
                key={nav.id}
                onClick={() => setActivePage(nav.id)}
                className={`px-2.5 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                  activePage === nav.id ? "bg-sky-50 text-sky-700 ring-1 ring-sky-200" : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {nav.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setLang((l) => (l === "mn" ? "en" : "mn"))}
              className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700"
              title="Switch language"
            >
              <Globe className="w-4 h-4 text-slate-500" />
              <span>{lang === "mn" ? "MN" : "EN"}</span>
            </button>

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold"
              aria-label="Open cart"
            >
              <ShoppingCart className="w-4 h-4" />
              <span className="hidden sm:inline">{T.cart}</span>
              {cartCount > 0 && (
                <span className="ml-0.5 inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-orange-500 text-white text-[11px] font-bold">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-[60] flex items-center gap-2.5 bg-emerald-600 text-white px-4 py-3 rounded-2xl shadow-lg text-sm font-semibold max-w-sm">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">
        {activePage === "home" && (
          <section className="max-w-6xl mx-auto px-4 pt-8 pb-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border ${
                      activeSite === "site1" ? "bg-sky-50 border-sky-200 text-sky-700" : "bg-orange-50 border-orange-200 text-orange-700"
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{lang === "mn" ? currentSiteConfig.badgeMn : currentSiteConfig.badgeEn}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 bg-white border border-slate-200 text-slate-600 text-xs font-semibold">
                    <Truck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{T.freeShippingOver.replace("{amount}", currency(settings.freeShippingThreshold))}</span>
                  </span>
                </div>

                <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 leading-tight">
                  {lang === "mn" ? currentSiteConfig.heroTitleMn : currentSiteConfig.heroTitleEn}
                </h1>
                <p className="mt-3 text-slate-600 text-base leading-relaxed">
                  {lang === "mn" ? currentSiteConfig.heroSubtitleMn : currentSiteConfig.heroSubtitleEn}
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <button
                    onClick={() => setActivePage("shop")}
                    className={`px-6 py-3 rounded-2xl text-white font-bold shadow-sm transition-colors ${
                      activeSite === "site1" ? "bg-sky-600 hover:bg-sky-700" : "bg-orange-500 hover:bg-orange-600"
                    }`}
                  >
                    {T.heroCtaPrimary}
                  </button>
                  <button
                    onClick={() => switchSite(activeSite === "site1" ? "site2" : "site1")}
                    className="px-6 py-3 rounded-2xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 font-bold transition-colors"
                  >
                    {T.heroCtaSecondary}
                  </button>
                </div>
              </div>

              <div
                className={`border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-md overflow-hidden ${
                  activeSite === "site1" ? "bg-gradient-to-br from-sky-50 via-white to-orange-50" : "bg-gradient-to-br from-orange-50 via-white to-amber-50"
                }`}
              >
                <HeroBannerVisual imageUrl={currentSiteConfig.heroImageUrl} siteId={activeSite} altText={brandName} />
                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  <div className="p-2.5 rounded-2xl bg-white/85 border border-slate-100">
                    <div className="text-xs font-bold text-sky-700">QPay</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{lang === "mn" ? "Шууд төлбөр" : "Instant"}</div>
                  </div>
                  <div className="p-2.5 rounded-2xl bg-white/85 border border-slate-100">
                    <div className="text-xs font-bold text-orange-600">{lang === "mn" ? "Данс" : "Bank"}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{lang === "mn" ? "Шилжүүлэг" : "Transfer"}</div>
                  </div>
                  <div className="p-2.5 rounded-2xl bg-white/85 border border-slate-100">
                    <div className="text-xs font-bold text-emerald-600">{lang === "mn" ? "Хүргэлт" : "Delivery"}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{lang === "mn" ? "Хурдан" : "Fast"}</div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {(activePage === "home" || activePage === "shop") && (
          <section className="max-w-6xl mx-auto px-4 py-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900">
                  {brandName} — {T.shop}
                </h2>
                <p className="text-sm text-slate-500 mt-1">{T.demoNotice}</p>
              </div>

              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={T.searchPlaceholder}
                  className="w-full pl-9 pr-3 py-2.5 rounded-2xl border border-slate-200 bg-white text-sm outline-none focus:ring-2 focus:ring-sky-200"
                />
              </div>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
              {[{ key: "all", label: T.categoryAll }, ...currentCategories].map((cat) => (
                <button
                  key={cat.key}
                  onClick={() => setActiveCat(cat.key)}
                  className={`px-4 py-2 rounded-2xl text-sm font-semibold whitespace-nowrap border transition-colors ${
                    activeCat === cat.key ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-slate-500 font-semibold">
                {lang === "mn" ? "Илэрц олдсонгүй." : "No products found."}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredProducts.map((p) => {
                const sw = productAccentToSwatch(p.accent);
                const qtyInCart = cart.find((x) => x.siteId === activeSite && x.productId === p.id)?.qty || 0;
                const isOut = Number(p.stock) <= 0;
                const catLabel = CATEGORY_LABELS[activeSite]?.[p.category]?.[lang] || p.category;

                return (
                  <div key={p.id} className="rounded-3xl border border-slate-200 bg-white overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                    <div className={`p-4 ${sw.bg} border-b ${sw.border}`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="px-2.5 py-1 rounded-full bg-white/85 border border-slate-200 text-[11px] font-bold text-slate-700">{catLabel}</span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/85 text-xs font-bold text-slate-800">
                          <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                          {Number(p.rating).toFixed(1)}
                        </span>
                      </div>
                      <button
  type="button"
  disabled={isOut || !previewProduct?.product?.id}
  onClick={() => addToCart(pSite, previewProduct.product.id)}
  className={`px-5 py-2.5 rounded-2xl text-sm font-bold text-white transition-colors ${
    isOut ? "bg-slate-300 cursor-not-allowed" : "bg-orange-500 hover:bg-orange-600"
  }`}
>
  <ProductVisual product={p} siteId={activeSite} />
  {getProductImages(p).length > 1 && (
    <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-slate-900/75 text-white text-[11px] font-bold">
      1 / {getProductImages(p).length}
    </span>
  )}
</button>
                    </div>

                    <div className="p-5 flex-1 flex flex-col">
                      <h3 className="font-extrabold text-slate-900 text-base leading-snug">{lang === "mn" ? p.nameMn : p.nameEn}</h3>
                      <p className="mt-1.5 text-sm text-slate-500 line-clamp-2">{lang === "mn" ? p.descriptionMn : p.descriptionEn}</p>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {(p.tags || []).slice(0, 3).map((tag) => (
                          <span key={tag} className="px-2 py-0.5 rounded-lg bg-slate-100 text-slate-600 text-[11px] font-semibold">
                            #{tag}
                          </span>
                        ))}
                      </div>

                      <div className="mt-auto pt-4 flex items-center justify-between">
                        <div>
                          <div className="text-xl font-black text-sky-700">{currency(p.price)}</div>
                          <div className={`text-[11px] font-semibold ${isOut ? "text-rose-600" : "text-emerald-600"}`}>
                            {isOut ? T.outOfStock : `${T.stockLabel}: ${p.stock}`}
                          </div>
                        </div>

                        {qtyInCart > 0 ? (
                          <div className="flex items-center gap-2 bg-slate-100 p-1 rounded-2xl">
                            <button
                              onClick={() => setLineQty(activeSite, previewProduct.id, qtyInCart - 1)}
                              className="w-8 h-8 rounded-xl bg-white shadow-sm flex items-center justify-center hover:bg-slate-50"
                              aria-label="Decrease"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <span className="w-6 text-center text-sm font-bold">{qtyInCart}</span>
                            <button
                              onClick={() => setLineQty(activeSite, previewProduct.id , qtyInCart + 1)}
                              className="w-8 h-8 rounded-xl bg-white shadow-sm flex items-center justify-center hover:bg-slate-50"
                              aria-label="Increase"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            disabled={isOut}
                            onClick={() => addToCart(activeSite, previewProduct.id)}
                            className={`px-4 py-2.5 rounded-2xl text-sm font-bold text-white transition-colors ${
                              isOut ? "bg-slate-300 cursor-not-allowed" : "bg-orange-500 hover:bg-orange-600"
                            }`}
                          >
                            {isOut ? T.outOfStock : T.addToCart}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {activePage === "orders" && (
          <section className="max-w-4xl mx-auto px-4 py-8">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="text-2xl font-extrabold text-slate-900">{T.orders}</h2>
                <p className="text-sm text-slate-500 mt-1">{T.demoNotice}</p>
              </div>
              <button onClick={() => setActivePage("shop")} className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold">
                {T.continueShopping}
              </button>
            </div>

            {orders.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center">
                <ClipboardList className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <div className="font-bold text-slate-800">{T.noOrders}</div>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const st = STATUS_META[order.status] || STATUS_META.pending;
                  return (
                    <div key={order.id} className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm">
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono font-extrabold text-slate-900">{order.id}</span>
                          <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">{siteShortName(order.siteId)}</span>
                          <span className="text-xs text-slate-500">{new Date(order.createdAt).toLocaleString()}</span>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${st.cls}`}>{lang === "mn" ? st.mn : st.en}</span>
                      </div>

                      <div className="py-3 space-y-1.5 text-sm">
                        {order.items.map((it, idx) => (
                          <div key={idx} className="flex justify-between gap-3 text-slate-700">
                            <span>
                              {lang === "mn" ? it.nameMn : it.nameEn} × <strong>{it.qty}</strong>
                            </span>
                            <span className="font-semibold whitespace-nowrap">{currency(it.price * it.qty)}</span>
                          </div>
                        ))}
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-sm">
                        <div className="text-slate-500">
                          {order.paymentMethod === "qpay" ? "QPay" : T.payByBank}
                          {order.transferRef ? ` • ${order.transferRef}` : ""}
                        </div>
                        <div className="text-lg font-black text-sky-700">{currency(order.total)}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* CUSTOMER SETTINGS PAGE */}
        {activePage === "settings" && (
          <section className="max-w-3xl mx-auto px-4 py-8 space-y-6">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">{T.settings}</h2>
              <p className="text-sm text-slate-500 mt-1">{T.customerSettingsDesc}</p>
            </div>

            <form onSubmit={handleSaveCustomerProfile} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                <div className="w-11 h-11 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">{T.customerSettingsTitle}</h3>
                  <p className="text-xs text-slate-500">
                    {lang === "mn" ? "Дараагийн захиалгад автоматаар бөглөгдөнө" : "Auto-filled on your next checkout"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <label className="block">
                  <span className="font-semibold text-slate-700">{T.name}</span>
                  <input
                    value={customerProfile.name}
                    onChange={(e) => setCustomerProfile({ ...customerProfile, name: e.target.value })}
                    placeholder={lang === "mn" ? "Жишээ: Бат-Эрдэнэ" : "e.g. John Doe"}
                    className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-sky-200"
                  />
                </label>
                <label className="block">
                  <span className="font-semibold text-slate-700">{T.phone}</span>
                  <input
                    value={customerProfile.phone}
                    onChange={(e) => setCustomerProfile({ ...customerProfile, phone: e.target.value })}
                    placeholder="9911-XXXX"
                    className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              </div>

              <label className="block text-sm">
                <span className="font-semibold text-slate-700">{T.address}</span>
                <input
                  value={customerProfile.address}
                  onChange={(e) => setCustomerProfile({ ...customerProfile, address: e.target.value })}
                  placeholder={lang === "mn" ? "Дүүрэг, хороо, байр, тоот..." : "District, apartment, unit..."}
                  className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-sky-200"
                />
              </label>

              <label className="block text-sm">
                <span className="font-semibold text-slate-700">{T.notes}</span>
                <textarea
                  rows={2}
                  value={customerProfile.notes}
                  onChange={(e) => setCustomerProfile({ ...customerProfile, notes: e.target.value })}
                  placeholder={lang === "mn" ? "Орцны код, хүргэх цаг гэх мэт..." : "Gate code, preferred time..."}
                  className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-sky-200"
                />
              </label>

              <div className="pt-2 flex justify-end">
                <button type="submit" className="px-6 py-2.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm">
                  {T.save}
                </button>
              </div>
            </form>

            <div className="bg-slate-900 text-white rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-2xl bg-slate-800 text-sky-400 flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base">{T.adminAccessCardTitle}</h3>
                  <p className="text-xs text-slate-300 mt-1">{T.adminAccessCardDesc}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setSettingsDraft(settings); // FIX: хуучирсан draft-аар нээгдэхээс сэргийлнэ
                  setAdminTab("settings");
                  setActivePage("admin");
                }}
                className="px-5 py-2.5 rounded-2xl bg-sky-500 hover:bg-sky-400 text-white font-bold text-sm whitespace-nowrap shrink-0"
              >
                {T.openAdmin}
              </button>
            </div>
          </section>
        )}

        {/* ADMIN PANEL */}
        {activePage === "admin" && (
          <section className="max-w-6xl mx-auto px-4 py-8">
            {!isAdminAuthed ? (
              <div className="max-w-md mx-auto bg-white rounded-3xl border border-slate-200 p-8 shadow-sm text-center">
                <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white flex items-center justify-center mx-auto mb-4">
                  <Lock className="w-7 h-7" />
                </div>
                <h2 className="text-xl font-extrabold text-slate-900">{T.adminLoginTitle}</h2>
                <p className="text-sm text-slate-500 mt-1">{T.adminLoginHint}</p>

                <form onSubmit={handleAdminLogin} className="mt-6 space-y-3">
                  <input
                    type="password"
                    value={pinInput}
                    onChange={(e) => setPinInput(e.target.value)}
                    placeholder="PIN"
                    className="w-full text-center tracking-widest text-lg font-bold px-4 py-3 rounded-2xl border border-slate-200 outline-none focus:ring-2 focus:ring-sky-300"
                  />
                  {pinError && <div className="text-xs font-bold text-rose-600">{T.wrongPin}</div>}
                  <button type="submit" className="w-full py-3 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-bold">
                    {T.login}
                  </button>
                </form>
              </div>
            ) : (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-2xl font-extrabold text-slate-900">{T.admin} Dashboard</h2>
                    <p className="text-sm text-slate-500">{T.demoNotice}</p>
                  </div>
                  <button
                    onClick={() => setIsAdminAuthed(false)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-bold text-slate-700"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{T.logout}</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  {[
                    { label: T.statRevenue, value: currency(adminStats.revenue), icon: TrendingUp, color: "text-emerald-600 bg-emerald-50" },
                    { label: T.statOrders, value: adminStats.orderCount, icon: ClipboardList, color: "text-sky-600 bg-sky-50" },
                    { label: T.statProducts, value: adminStats.productCount, icon: Package, color: "text-orange-600 bg-orange-50" },
                    { label: T.statPending, value: adminStats.pendingCount, icon: Clock, color: "text-amber-600 bg-amber-50" },
                  ].map((s) => (
                    <div key={s.label} className="bg-white rounded-3xl border border-slate-200 p-4 flex items-center gap-3.5">
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${s.color}`}>
                        <s.icon className="w-6 h-6" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-500">{s.label}</div>
                        <div className="text-lg sm:text-xl font-black text-slate-900">{s.value}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 mb-6 border-b border-slate-200 pb-3 overflow-x-auto">
                  {[
                    { id: "products", label: T.tabProducts, icon: Package },
                    { id: "orders", label: T.tabOrders, icon: ClipboardList },
                    { id: "settings", label: T.tabSettings, icon: Settings },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => {
                        setAdminTab(tab.id);
                        if (tab.id === "settings") setSettingsDraft(settings);
                      }}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-bold whitespace-nowrap ${
                        adminTab === tab.id ? "bg-slate-900 text-white" : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      <tab.icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </div>

                {adminTab === "products" && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 bg-white p-1 rounded-2xl border border-slate-200">
                        <button
                          onClick={() => setAdminTargetSite("site1")}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${adminTargetSite === "site1" ? "bg-sky-600 text-white" : "text-slate-700 hover:bg-slate-100"}`}
                        >
                          🚗 {siteShortName("site1")} ({(productsBySite.site1 || []).length})
                        </button>
                        <button
                          onClick={() => setAdminTargetSite("site2")}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold ${adminTargetSite === "site2" ? "bg-orange-500 text-white" : "text-slate-700 hover:bg-slate-100"}`}
                        >
                          🎁 {siteShortName("site2")} ({(productsBySite.site2 || []).length})
                        </button>
                      </div>

                      <button
                        onClick={() => openNewProductForm(adminTargetSite)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold"
                      >
                        <PlusCircle className="w-4 h-4" />
                        <span>{T.addProduct}</span>
                      </button>
                    </div>

                    <div className="bg-white rounded-3xl border border-slate-200 overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                          <tr>
                            <th className="px-4 py-3">{lang === "mn" ? "Бараа" : "Product"}</th>
                            <th className="px-4 py-3">{lang === "mn" ? "Ангилал" : "Category"}</th>
                            <th className="px-4 py-3">{lang === "mn" ? "Үнэ" : "Price"}</th>
                            <th className="px-4 py-3">{T.stockLabel}</th>
                            <th className="px-4 py-3 text-right">{lang === "mn" ? "Үйлдэл" : "Actions"}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {(productsBySite[adminTargetSite] || []).map((p) => (
                            <tr key={p.id} className="hover:bg-slate-50/60">
                              <td className="px-4 py-3 font-bold text-slate-900">{lang === "mn" ? p.nameMn : p.nameEn}</td>
                              <td className="px-4 py-3 text-slate-600">{CATEGORY_LABELS[adminTargetSite]?.[p.category]?.[lang] || p.category}</td>
                              <td className="px-4 py-3 font-semibold text-sky-700">{currency(p.price)}</td>
                              <td className="px-4 py-3 font-semibold">{p.stock}</td>
                              <td className="px-4 py-3 text-right whitespace-nowrap">
                                <button
                                  onClick={() => openEditProductForm(adminTargetSite, p)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold mr-2"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                  <span>{lang === "mn" ? "Засах" : "Edit"}</span>
                                </button>
                                <button
                                  onClick={() => deleteProduct(adminTargetSite, previewProductp.id)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>{T.delete}</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {adminTab === "orders" && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-2">
                      {[
                        { key: "all", label: T.allSites },
                        { key: "site1", label: siteShortName("site1") },
                        { key: "site2", label: siteShortName("site2") },
                      ].map((f) => (
                        <button
                          key={f.key}
                          onClick={() => setOrderFilterSite(f.key)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border ${
                            orderFilterSite === f.key ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>

                    {filteredAdminOrders.length === 0 ? (
                      <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center text-slate-500 font-semibold">{T.noOrders}</div>
                    ) : (
                      filteredAdminOrders.map((order) => (
                        <div key={order.id} className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <span className="font-mono font-extrabold">{order.id}</span>
                              <span className="ml-2 px-2 py-0.5 rounded-full bg-slate-100 text-[11px] font-bold text-slate-700">{siteShortName(order.siteId)}</span>
                              <span className="ml-2 text-xs text-slate-500">
                                {order.customer.name} • {order.customer.phone}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <select
                                value={order.status}
                                onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold bg-slate-50 outline-none"
                              >
                                {Object.keys(STATUS_META).map((k) => (
                                  <option key={k} value={k}>
                                    {STATUS_META[k][lang]}
                                  </option>
                                ))}
                              </select>
                              <button onClick={() => deleteOrder(order.id)} className="p-1.5 rounded-xl text-rose-500 hover:bg-rose-50" title={T.delete}>
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <div className="text-xs text-slate-700 space-y-0.5">
                            {order.items.map((it, idx) => (
                              <div key={idx}>
                                {lang === "mn" ? it.nameMn : it.nameEn} × {it.qty}
                              </div>
                            ))}
                          </div>

                          <div className="text-xs text-slate-600">
                            {T.address}: {order.customer.address} {order.customer.notes ? `• (${order.customer.notes})` : ""}
                          </div>
                          <div className="text-sm font-bold text-sky-700 flex justify-between pt-2 border-t border-slate-100">
                            <span className="text-slate-500 font-normal">
                              {order.paymentMethod === "qpay" ? "QPay" : `${T.payByBank} (${order.transferRef})`}
                            </span>
                            <span>{currency(order.total)}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {adminTab === "settings" && (
                  <form onSubmit={saveSettings} className="bg-white rounded-3xl border border-slate-200 p-6 space-y-6 max-w-3xl">
                    <SiteSettingsEditor
                      siteKey="site1"
                      title={`1-р Салбар (${settings.sites.site1.shortMn})`}
                      colorCls="text-sky-700"
                      boxCls="bg-sky-50/60 border-sky-100"
                      btnCls="bg-sky-600 hover:bg-sky-700"
                      draft={settingsDraft}
                      onField={updateSiteDraft}
                      onUpload={handleHeroImageUpload}
                      onResetImage={resetHeroImage}
                      lang={lang}
                    />

                    <div className="pt-4 border-t border-slate-100">
                      <SiteSettingsEditor
                        siteKey="site2"
                        title={`2-р Салбар (${settings.sites.site2.shortMn})`}
                        colorCls="text-orange-600"
                        boxCls="bg-orange-50/60 border-orange-100"
                        btnCls="bg-orange-500 hover:bg-orange-600"
                        draft={settingsDraft}
                        onField={updateSiteDraft}
                        onUpload={handleHeroImageUpload}
                        onResetImage={resetHeroImage}
                        lang={lang}
                      />
                    </div>

                    <div className="space-y-3 pt-4 border-t border-slate-100">
                      <h3 className="font-extrabold text-base text-slate-900">
                        {lang === "mn" ? "Төлбөр, Хүргэлт & Админ PIN" : "Payment, Shipping & Admin PIN"}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                        {[
                          ["freeShippingThreshold", "Үнэгүй хүргэлтийн босго (₮)", "number", ""],
                          ["shippingFee", "Хүргэлтийн төлбөр (₮)", "number", ""],
                          ["bankNameMn", "Банкны нэр (MN)", "text", ""],
                          ["bankNameEn", "Bank name (EN)", "text", ""],
                          ["accountNumber", "Дансны дугаар", "text", "font-mono"],
                          ["adminPin", "Админ PIN код", "text", "font-mono"],
                          ["accountHolderMn", "Данс эзэмшигч (MN)", "text", ""],
                          ["accountHolderEn", "Account holder (EN)", "text", ""],
                        ].map(([field, label, type, extra]) => (
                          <label key={field} className="block">
                            <span className="font-semibold text-slate-700">{label}</span>
                            <input
                              type={type}
                              min={type === "number" ? 0 : undefined}
                              value={settingsDraft[field] ?? ""}
                              onChange={(e) => setSettingsDraft({ ...settingsDraft, [field]: e.target.value })}
                              className={`mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 ${extra}`}
                            />
                          </label>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-100">
                      <button type="submit" className="px-6 py-2.5 rounded-2xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm">
                        {T.save}
                      
                      </button>
                      <button
                        type="button"
                        onClick={resetDemoData}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold text-sm"
                      >
                        <RotateCcw className="w-4 h-4" />
                        <span>{T.resetDemo}</span>
                      </button>
                      <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3">
  <div className="flex items-center justify-between gap-2">
    <h3 className="font-extrabold text-base text-slate-900">
      {lang === "mn" ? "GitHub руу нийтлэх (Бүх төхөөрөмжид хадгалах)" : "Publish to GitHub"}
    </h3>
    <span className="text-xs font-semibold text-slate-500">public/store-data.json</span>
  </div>

  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
    <input
      placeholder="GitHub Username (Owner)"
      value={ghConfig.owner}
      onChange={(e) => setGhConfig({ ...ghConfig, owner: e.target.value })}
      className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
    />
    <input
      placeholder="Repository нэр (Repo)"
      value={ghConfig.repo}
      onChange={(e) => setGhConfig({ ...ghConfig, repo: e.target.value })}
      className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
    />
    <input
      placeholder="Branch (main)"
      value={ghConfig.branch}
      onChange={(e) => setGhConfig({ ...ghConfig, branch: e.target.value })}
      className="px-3 py-2 rounded-xl border border-slate-200 text-sm"
    />
  </div>

  <input
    type="password"
    placeholder="Fine-grained Token (github_pat_...)"
    value={ghConfig.token}
    onChange={(e) => setGhConfig({ ...ghConfig, token: e.target.value })}
    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
  />

  <button
    type="button"
    disabled={ghSaving}
    onClick={handlePublishToGitHub}
    className="px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white text-sm font-bold"
  >
    {ghSaving
      ? lang === "mn"
        ? "GitHub руу илгээж байна..."
        : "Publishing..."
      : lang === "mn"
      ? "GitHub руу шууд хадгалах (Commit)"
      : "Commit to GitHub"}
  </button>
</div>
                    </div>
                  </form>
                )}
              </div>
            )}
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} <strong>{brandName}</strong>. {brandTagline}
          </div>
          <div>{T.demoNotice}</div>
        </div>
      </footer>

      {/* Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setIsCartOpen(false)} />
          <div className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="font-extrabold text-lg text-slate-900">
                {T.cart} ({cartCount})
              </div>
              <button onClick={() => setIsCartOpen(false)} className="p-2 rounded-xl hover:bg-slate-100" aria-label={T.close}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.length === 0 ? (
                <div className="text-center py-14 text-slate-500">
                  <ShoppingCart className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                  <div className="font-bold text-slate-700">{T.emptyCart}</div>
                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      setActivePage("shop");
                    }}
                    className="mt-4 px-5 py-2.5 rounded-2xl bg-sky-600 text-white text-sm font-bold"
                  >
                    {T.continueShopping}
                  </button>
                </div>
              ) : (
                cart.map((line) => {
                  const p = findProduct(line.siteId, line.productId);
                  if (!p) return null;
                  return (
                    <div key={`${line.siteId}-${line.productId}`} className="flex gap-3 p-3 rounded-2xl border border-slate-200 bg-slate-50/50">
                      <div className="w-20 h-20 rounded-xl bg-white border border-slate-100 p-1 shrink-0 flex items-center justify-center">
                        <ProductVisual product={p} siteId={line.siteId} className="w-full h-full" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-sm text-slate-900 truncate">{lang === "mn" ? p.nameMn : p.nameEn}</div>
                        <div className="text-xs text-slate-500">{siteShortName(line.siteId)}</div>
                        <div className="text-sm font-extrabold text-sky-700 mt-0.5">{currency(p.price)}</div>
                        <div className="mt-2 flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => setLineQty(line.siteId, line.productId, line.qty - 1)}
                              className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center"
                              aria-label="Decrease"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-6 text-center text-sm font-bold">{line.qty}</span>
                            <button
                              onClick={() => setLineQty(line.siteId, line.productId, line.qty + 1)}
                              className="w-7 h-7 rounded-lg bg-white border border-slate-200 flex items-center justify-center"
                              aria-label="Increase"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <button
                            onClick={() => setLineQty(line.siteId, line.productId, 0)}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                            aria-label={T.delete}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-5 border-t border-slate-200 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>{T.subtotal}</span>
                  <span className="font-bold text-slate-900">{currency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>{T.shipping}</span>
                  <span className="font-bold text-emerald-600">{shippingCost === 0 ? T.free : currency(shippingCost)}</span>
                </div>
                <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t border-slate-100">
                  <span>{T.total}</span>
                  <span>{currency(total)}</span>
                </div>
                <button onClick={openCheckout} className="mt-3 w-full py-3.5 rounded-2xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-base shadow-sm">
                  {T.checkout}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setIsCheckoutOpen(false)} />
          <div className="relative z-10 w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="font-extrabold text-lg text-slate-900">{T.checkout}</div>
              <button onClick={() => setIsCheckoutOpen(false)} className="p-2 rounded-xl hover:bg-slate-100" aria-label={T.close}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  value={orderForm.name}
                  onChange={(e) => setOrderForm({ ...orderForm, name: e.target.value })}
                  placeholder={T.name}
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-sky-200"
                />
                <input
                  value={orderForm.phone}
                  onChange={(e) => setOrderForm({ ...orderForm, phone: e.target.value })}
                  placeholder={T.phone}
                  inputMode="tel"
                  className="px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-sky-200"
                />
              </div>
              <input
                value={orderForm.address}
                onChange={(e) => setOrderForm({ ...orderForm, address: e.target.value })}
                placeholder={T.address}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-sky-200"
              />
              <textarea
                value={orderForm.notes}
                onChange={(e) => setOrderForm({ ...orderForm, notes: e.target.value })}
                placeholder={T.notes}
                rows={2}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-sky-200"
              />

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("qpay")}
                  className={`flex items-center gap-2.5 p-3 rounded-2xl border text-left ${
                    paymentMethod === "qpay" ? "border-sky-500 bg-sky-50 ring-1 ring-sky-500" : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <QrCode className="w-5 h-5 text-sky-600 shrink-0" />
                  <span className="text-xs sm:text-sm font-bold">{T.payByQpay}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod("bank")}
                  className={`flex items-center gap-2.5 p-3 rounded-2xl border text-left ${
                    paymentMethod === "bank" ? "border-orange-500 bg-orange-50 ring-1 ring-orange-500" : "border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  <Landmark className="w-5 h-5 text-orange-500 shrink-0" />
                  <span className="text-xs sm:text-sm font-bold">{T.payByBank}</span>
                </button>
              </div>

              {paymentMethod === "qpay" ? (
                <DemoQpayQr totalAmount={total} hint={T.qrHint} />
              ) : (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">{T.bankLabel}:</span>
                    <span className="font-bold">{lang === "mn" ? settings.bankNameMn : settings.bankNameEn}</span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">{T.accountHolder}:</span>
                    <span className="font-bold text-right">{lang === "mn" ? settings.accountHolderMn : settings.accountHolderEn}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">{T.accountNumber}:</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold">{settings.accountNumber}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(String(settings.accountNumber).replace(/\s+/g, ""), "acc")}
                        className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold inline-flex items-center gap-1"
                      >
                        {copiedField === "acc" ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        {copiedField === "acc" ? T.copied : T.copy}
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">{T.transferRef}:</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sky-700">{transferRef}</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(transferRef, "ref")}
                        className="px-2 py-1 rounded-lg bg-white border border-slate-200 text-xs font-bold inline-flex items-center gap-1"
                      >
                        {copiedField === "ref" ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        {copiedField === "ref" ? T.copied : T.copy}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs text-slate-500">{T.total}</div>
                <div className="text-lg font-black text-slate-900">{currency(total)}</div>
              </div>
              <button
                disabled={!orderForm.name.trim() || !orderForm.phone.trim() || !orderForm.address.trim() || cart.length === 0}
                onClick={handlePlaceOrder}
                className="px-6 py-3 rounded-2xl bg-sky-600 hover:bg-sky-700 disabled:bg-slate-300 text-white font-bold text-sm"
              >
                {paymentMethod === "qpay" ? T.qpayConfirm : T.placeOrder}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Product Create/Edit Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-900/40" onClick={() => setEditingProduct(null)} />
          <form
            onSubmit={saveProductForm}
            className="relative z-10 w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 p-6 space-y-3 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-extrabold text-lg">
                {editingProduct.id ? T.editProduct : T.addProduct} ({editingProduct.siteId})
              </h3>
              <button type="button" onClick={() => setEditingProduct(null)} className="p-1.5 rounded-xl hover:bg-slate-100" aria-label={T.close}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <input
                required
                placeholder="Нэр (MN)"
                value={editingProduct.nameMn}
                onChange={(e) => setEditingProduct({ ...editingProduct, nameMn: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200"
              />
              <input
                required
                placeholder="Name (EN)"
                value={editingProduct.nameEn}
                onChange={(e) => setEditingProduct({ ...editingProduct, nameEn: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200"
              />
              <select
                value={editingProduct.category}
                onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white"
              >
                {Object.entries(CATEGORY_LABELS[editingProduct.siteId] || {}).map(([key, labels]) => (
                  <option key={key} value={key}>
                    {labels.mn} ({labels.en})
                  </option>
                ))}
              </select>
              <select
                value={editingProduct.accent}
                onChange={(e) => setEditingProduct({ ...editingProduct, accent: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200 bg-white"
              >
                <option value="blue">Цэнхэр (Blue)</option>
                <option value="orange">Улбар шар (Orange)</option>
                <option value="yellow">Шар (Yellow)</option>
              </select>
              <input
                required
                type="number"
                min="0"
                placeholder="Үнэ (₮)"
                value={editingProduct.price}
                onChange={(e) => setEditingProduct({ ...editingProduct, price: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200"
              />
              <input
                required
                type="number"
                min="0"
                placeholder="Үлдэгдэл"
                value={editingProduct.stock}
                onChange={(e) => setEditingProduct({ ...editingProduct, stock: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200"
              />
              <input
                type="number"
                min="0"
                max="5"
                step="0.1"
                placeholder="Үнэлгээ (0-5)"
                value={editingProduct.rating}
                onChange={(e) => setEditingProduct({ ...editingProduct, rating: e.target.value })}
                className="px-3 py-2 rounded-xl border border-slate-200"
              />
            </div>

            <input
              placeholder="Зургийн линк (optional URL)"
              value={editingProduct.imageUrl}
              onChange={(e) => setEditingProduct({ ...editingProduct, imageUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <textarea
             placeholder={
             lang === "mn"
             ? "Нэмэлт зургийн линкүүд (мөр бүрт 1 URL)"
             : "Additional image URLs (one per line)"
             }
             rows={2}
             value={editingProduct.images || ""}
             onChange={(e) => setEditingProduct({ ...editingProduct, images: e.target.value })}
             className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
           />
            <input
              placeholder="Түлхүүр үгс (таслалаар)"
              value={editingProduct.tags}
              onChange={(e) => setEditingProduct({ ...editingProduct, tags: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <textarea
              placeholder="Тайлбар (MN)"
              rows={2}
              value={editingProduct.descriptionMn}
              onChange={(e) => setEditingProduct({ ...editingProduct, descriptionMn: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <textarea
              placeholder="Description (EN)"
              rows={2}
              value={editingProduct.descriptionEn}
              onChange={(e) => setEditingProduct({ ...editingProduct, descriptionEn: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setEditingProduct(null)} className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-bold">
                {T.cancel}
              </button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold">
                {T.save}
              </button>
            </div>
          </form>
        </div>
      )}
      {/* Product Image Gallery Modal */}
{previewProduct && (() => {
  const { product: p, siteId: pSite } = previewProduct;
  const imgs = getProductImages(p);
  const hasMultiple = imgs.length > 1;
  const safeIdx = imgs.length > 0 ? previewImgIdx % imgs.length : 0;
  const activeSrc = imgs[safeIdx];
  const qtyInCart = cart.find((x) => x.siteId === pSite && x.productId === p.id)?.qty || 0;
  const isOut = Number(p.stock) <= 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/55 backdrop-blur-xs" onClick={() => setPreviewProduct(null)} />
      <div className="relative z-10 w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="font-extrabold text-base text-slate-900 truncate">
            {lang === "mn" ? p.nameMn : p.nameEn}
          </div>
          <button
            type="button"
            onClick={() => setPreviewProduct(null)}
            className="p-1.5 rounded-xl hover:bg-slate-100 shrink-0"
            aria-label={T.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="relative rounded-2xl bg-slate-50 border border-slate-200 p-3 flex items-center justify-center">
            <ProductVisual
              product={p}
              siteId={pSite}
              imageSrc={activeSrc}
              className="w-full h-64 sm:h-72"
            />

            {hasMultiple && (
              <>
                <button
                  type="button"
                  onClick={() => setPreviewImgIdx((i) => (i - 1 + imgs.length) % imgs.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white shadow-md border border-slate-200 flex items-center justify-center"
                  aria-label="Previous image"
                >
                  <ChevronLeft className="w-5 h-5 text-slate-800" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewImgIdx((i) => (i + 1) % imgs.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 hover:bg-white shadow-md border border-slate-200 flex items-center justify-center"
                  aria-label="Next image"
                >
                  <ChevronRight className="w-5 h-5 text-slate-800" />
                </button>
                <span className="absolute bottom-3 right-3 px-2.5 py-0.5 rounded-full bg-slate-900/75 text-white text-xs font-bold">
                  {safeIdx + 1} / {imgs.length}
                </span>
              </>
            )}
          </div>

          {hasMultiple && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {imgs.map((url, idx) => (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  onClick={() => setPreviewImgIdx(idx)}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                    idx === safeIdx ? "border-sky-600 scale-105" : "border-slate-200 opacity-70 hover:opacity-100"
                  }`}
                >
                  <img src={url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          <p className="text-sm text-slate-600">
            {lang === "mn" ? p.descriptionMn : p.descriptionEn}
          </p>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
            <div>
              <div className="text-xl font-black text-sky-700">{currency(p.price)}</div>
              <div className={`text-xs font-semibold ${isOut ? "text-rose-600" : "text-emerald-600"}`}>
                {isOut ? T.outOfStock : `${T.stockLabel}: ${p.stock}`}
              </div>
            </div>

           <button
  type="button"
  disabled={isOut}
  onClick={() => {
    const targetProduct =
      (typeof p !== "undefined" && p) ||
      (typeof product !== "undefined" && product) ||
      (typeof modalProduct !== "undefined" && modalProduct) ||
      (typeof selectedProduct !== "undefined" && selectedProduct) ||
      (typeof activeProduct !== "undefined" && activeProduct) ||
      null;

    if (!targetProduct?.id) return;
    addToCart(pSite, targetProduct.id);
  }}
  className={`px-5 py-2.5 rounded-2xl text-sm font-bold text-white transition-colors ${
    isOut ? "bg-slate-300 cursor-not-allowed" : "bg-orange-500 hover:bg-orange-600"
  }`}
>
  {isOut
    ? T.outOfStock
    : qtyInCart > 0
    ? `${T.addToCart} (${qtyInCart})`
    : T.addToCart}
</button>
          </div>
        </div>
      </div>
    </div>
  );
})()}
    </div>
  );
}
