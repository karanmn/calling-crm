"use client";
import React, { useState, useEffect, useMemo, useRef } from "react";
import { 
  Phone, MessageSquare, Lock, LogOut, RefreshCw, 
  X, BellRing, PlusCircle, CheckCircle2, ArrowRight,
  TrendingUp, Award, IndianRupee, CalendarCheck, Clock,
  Calendar, Edit3, History, Maximize2, Minimize2, Search, 
  Contact, Building2, Zap, BookOpen, ShieldAlert, 
  Users, Copy, Check, Sparkles, FlaskConical, BarChart3, 
  ChevronDown, ChevronUp, GitMerge, AlertTriangle,
  Package, Trash2, Send, Download, FileText, Boxes
} from "lucide-react";

const FOLLOWUP_FLOW = [
  { stage: "Day 1", days: 1, noteCol: "Day_1_Note" },
  { stage: "Day 3", days: 3, noteCol: "Day_3_Note" },
  { stage: "Day 5", days: 5, noteCol: "Day_5_Note" },
  { stage: "Day 7", days: 7, noteCol: "Day_7_Note" },
  { stage: "Day 11", days: 11, noteCol: "Day_11_Note" },
  { stage: "Day 15", days: 15, noteCol: "Day_15_Note" },
  { stage: "Day 21", days: 21, noteCol: "Day_21_Note" },
];

const CALLER_PROFILES = {
  piyush: {
    id: "piyush",
    name: "Piyush",
    role: "caller",
    whatsappLine: "WhatsApp SIM 1",
    dailyTargetRevenue: 15000,
    dailyTargetCalls: 60,
    dailyTargetOrders: 4,
    password: process.env.NEXT_PUBLIC_PIYUSH_PASS || "piyush123",
    sheetApiUrl: process.env.NEXT_PUBLIC_PIYUSH_SHEET_URL,
    formUrl: "https://forms.gle/RW2wP2eHhpZ8Zihh7",
  },
  garv: {
    id: "garv",
    name: "Garv",
    role: "caller",
    whatsappLine: "WhatsApp SIM 2",
    dailyTargetRevenue: 15000,
    dailyTargetCalls: 60,
    dailyTargetOrders: 4,
    password: process.env.NEXT_PUBLIC_GARV_PASS || "garv123",
    sheetApiUrl: process.env.NEXT_PUBLIC_GARV_SHEET_URL,
    formUrl: process.env.NEXT_PUBLIC_GARV_FORM_URL || "https://docs.google.com/forms",
  },
  admin: {
    id: "admin",
    name: "Admin (Trainer)",
    role: "admin",
    whatsappLine: "All Lines (Master View)",
    dailyTargetRevenue: 30000,
    dailyTargetCalls: 120,
    dailyTargetOrders: 8,
    monthlyTargetRevenue: 1000000,
    password: process.env.NEXT_PUBLIC_ADMIN_PASS || "admin123",
  }
};

// 🔥 CUSTOMER DATA API (Sales CRM — READ-ONLY for Autofill, loaded from Vercel Env Vars)
const CUSTOMER_FIREBASE_CONFIG = {
  apiKey: process.env.NEXT_PUBLIC_CUSTOMER_FIREBASE_API_KEY || "",
  authDomain: process.env.NEXT_PUBLIC_CUSTOMER_FIREBASE_AUTH_DOMAIN || "",
  projectId: process.env.NEXT_PUBLIC_CUSTOMER_FIREBASE_PROJECT_ID || "khushali-sales",
  storageBucket: process.env.NEXT_PUBLIC_CUSTOMER_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: process.env.NEXT_PUBLIC_CUSTOMER_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: process.env.NEXT_PUBLIC_CUSTOMER_FIREBASE_APP_ID || "",
};
const CUSTOMER_DB_URL = process.env.NEXT_PUBLIC_CUSTOMER_FIREBASE_DB_URL || "";
const CUSTOMER_COLLECTIONS = [
  process.env.NEXT_PUBLIC_CUSTOMER_COLLECTION,
  "sales_orders",
  "customers",
  "clients",
  "parties",
  "buyers",
  "orders",
  "quotations",
  "users"
].filter(Boolean);

// 🔥 LIVE STOCK API (READ-ONLY — Yahan se stock kabhi minus nahi hoga! Loaded from Vercel Env Vars)
const STOCK_FIREBASE_CONFIG = {
  apiKey: process.env.NEXT_PUBLIC_STOCK_FIREBASE_API_KEY || "",
  authDomain: process.env.NEXT_PUBLIC_STOCK_FIREBASE_AUTH_DOMAIN || "",
  projectId: process.env.NEXT_PUBLIC_STOCK_FIREBASE_PROJECT_ID || "khushali-a24f0",
  storageBucket: process.env.NEXT_PUBLIC_STOCK_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: process.env.NEXT_PUBLIC_STOCK_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: process.env.NEXT_PUBLIC_STOCK_FIREBASE_APP_ID || "",
};
const FIREBASE_PROJECT_ID = STOCK_FIREBASE_CONFIG.projectId;
const FIREBASE_DB_URL = process.env.NEXT_PUBLIC_STOCK_FIREBASE_DB_URL || process.env.NEXT_PUBLIC_FIREBASE_DB_URL || "";
const FIREBASE_STOCK_COLLECTIONS = [
  process.env.NEXT_PUBLIC_STOCK_COLLECTION || process.env.NEXT_PUBLIC_FIREBASE_STOCK_COLLECTION,
  "artifacts/khushali-chemicals-v1/public/data/products",
  "artifacts/khushali-chemicals-v1/public/data/inventory",
  "artifacts/khushali-chemicals-v1/public/data/stock",
  "stock",
  "inventory"
].filter(Boolean);

// 📚 OFFICIAL KHUSHALI CHEMICALS CATALOG & FORMULATION DATA (12 Unified SKUs + Flavours)
const PRODUCT_CATALOG = [
  {
    name: "White Phenyl Raw Material",
    flavours: ["Standard"],
    rates: { tier5: 255, tier25: 250, tier50: 245 },
    slabs: "5Kg: ₹255/kg | 25Kg: ₹250/kg | 50Kg: ₹245/kg",
    ratio: "1:30 (1 Kg Concentrate + 30 Kg Water)",
    instructions: "TDS 150-250 वाला पानी धीरे-धीरे डालें और अच्छी तरह मिलाएँ।"
  },
  {
    name: "Colour Phenyl Raw Material",
    flavours: ["Rose", "Lemon", "Mogra", "Lavender", "Citronella", "Lemongrass", "Sandal", "Neem"],
    rates: { tier5: 265, tier25: 260, tier50: 255 },
    slabs: "5Kg: ₹265/kg | 25Kg: ₹260/kg | 50Kg: ₹255/kg",
    ratio: "1:30 (1 Kg Concentrate + 30 Kg Water)",
    instructions: "TDS 150-250 वाला पानी धीरे-धीरे डालें और अच्छी तरह मिलाएँ।"
  },
  {
    name: "Black Phenyl Raw Material",
    flavours: ["Standard"],
    rates: { tier5: 175, tier25: 170, tier50: 165 },
    slabs: "5Kg: ₹175/kg | 25Kg: ₹170/kg | 50Kg: ₹165/kg",
    ratio: "1:6 से 1:9 (1 Kg Concentrate + 6-9 Kg Water)",
    instructions: "RO पानी (< 70 TDS) का उपयोग करें और अच्छी तरह मिक्स करें।"
  },
  {
    name: "Toilet Cleaner Raw Material",
    flavours: ["Standard Blue"],
    rates: { tier5: 125, tier25: 120, tier50: 115 },
    slabs: "5Kg: ₹125/kg | 25Kg: ₹120/kg | 50Kg: ₹115/kg",
    ratio: "1:7 (1 Kg Concentrate + 7 Kg Water)",
    instructions: "RO पानी (< 70 TDS) का उपयोग करें और अच्छी तरह मिक्स करें।"
  },
  {
    name: "Bathroom Cleaner Raw Material (R1)",
    flavours: ["Standard Red"],
    rates: { tier5: 145, tier25: 140, tier50: 135 },
    slabs: "5Kg: ₹145/kg | 25Kg: ₹140/kg | 50Kg: ₹135/kg",
    ratio: "1:4 से 1:8 (1 Kg Concentrate + 4-8 Kg Water)",
    instructions: "RO पानी (< 70 TDS) मिलाकर 2-3 घंटे छोड़ दें।"
  },
  {
    name: "Floor Cleaner Raw Material",
    flavours: ["Lemon", "Rose", "Lavender", "Jasmine", "Mogra", "Orange", "Green Apple", "Rajnigandha", "Bela"],
    rates: { tier5: 820, tier25: 810, tier50: 800 },
    slabs: "5Kg: ₹820/kg | 25Kg: ₹810/kg | 50Kg: ₹800/kg",
    ratio: "1:40 से 1:60 (1 Kg Concentrate + 40-60 Kg Water)",
    instructions: "कम लागत में हाई-क्वालिटी फ्लोर क्लीनर।"
  },
  {
    name: "Hand Wash Raw Material",
    flavours: ["Rose", "Lavender", "Dettol", "Lemon", "Green Apple", "Lifebuoy", "Tulsi", "Neem", "Jasmine", "Strawberry", "Sandal"],
    rates: { tier5: 350, tier25: 345, tier50: 340 },
    slabs: "5Kg: ₹350/kg | 25Kg: ₹345/kg | 50Kg: ₹340/kg",
    ratio: "1:9 (1 Kg Concentrate + 8.5 Kg Water + 500g Salt)",
    instructions: "पहले पानी में 500g नमक घोलें, फिर कंसन्ट्रेट डालें। 24 घंटे (1 दिन) स्थिर छोड़ दें ताकि झाग खत्म हो और पारदर्शी दिखे।"
  },
  {
    name: "Dishwash Raw Material",
    flavours: ["Lemon"],
    rates: { tier5: 350, tier25: 345, tier50: 340 },
    slabs: "5Kg: ₹350/kg | 25Kg: ₹345/kg | 50Kg: ₹340/kg",
    ratio: "1:9 (1 Kg Concentrate + 8.5 Kg Water + 500g Salt)",
    instructions: "पानी में 500g नमक और 500-1000g पॉवर बूस्टर मिलाएँ। 1 दिन (24 घंटे) रखें।"
  },
  {
    name: "Fabric Wash Raw Material",
    flavours: ["Standard"],
    rates: { tier5: 350, tier25: 345, tier50: 340 },
    slabs: "5Kg: ₹350/kg | 25Kg: ₹345/kg | 50Kg: ₹340/kg",
    ratio: "1:9 (1 Kg Concentrate + 8.5 Kg Water + 500g Salt)",
    instructions: "पहले पानी में 500g नमक घोलें। मिक्स करके 1 दिन के लिए रख दें।"
  },
  {
    name: "Glass Cleaner Raw Material",
    flavours: ["Standard Blue"],
    rates: { tier5: 160, tier25: 155, tier50: 150 },
    slabs: "5Kg: ₹160/kg | 25Kg: ₹155/kg | 50Kg: ₹150/kg",
    ratio: "1:80 से 1:100 (1 Kg Concentrate + 80-100 Kg Water)",
    instructions: "सादा RO पानी न लें। हमेशा 0 TDS (Battery/DM Water) ही उपयोग करें ताकि कांच पर निशान न पड़ें।"
  },
  {
    name: "Car Wash Raw Material",
    flavours: ["Standard"],
    rates: { tier5: 350, tier25: 345, tier50: 340 },
    slabs: "5Kg: ₹350/kg | 25Kg: ₹345/kg | 50Kg: ₹340/kg",
    ratio: "1:9 (1 Kg Concentrate + 8.5 Kg Water + 500g Salt)",
    instructions: "पहले पानी में 500g नमक मिलाएँ, फिर कंसन्ट्रेट मिक्स करें।"
  },
  {
    name: "Room Freshener Raw Material",
    flavours: ["Lavender", "Seven Wonder", "London Love", "Rose", "Mogra", "Chandan", "Jasmine", "Aroglobal", "Punch"],
    rates: { tier5: 1220, tier25: 1210, tier50: 1210 },
    slabs: "5Kg: ₹1220/kg | 10Kg: ₹1210/kg",
    ratio: "1:20 (1 Kg Concentrate + 15 Kg Water)",
    instructions: "RO पानी (< 70 TDS) में मिलाएं और बोतल में चेक करें।"
  }
];

// 🧴 BOTTLES, CANS, PUMPS & CAPS CATALOG (18% GST INCLUDED)
const BOTTLE_CATALOG = [
  { name: "500ml Floor Cleaner Bottle", rate: 15, moq: 100, unit: "pcs" },
  { name: "500ml Dishwash Bottle", rate: 12, moq: 100, unit: "pcs" },
  { name: "500ml Handwash Bottle", rate: 18, moq: 100, unit: "pcs" },
  { name: "500ml Toilet Cleaner Bottle (60 gm)", rate: 15, moq: 300, unit: "pcs" },
  { name: "1000ml Toilet Cleaner Bottle (60 gm)", rate: 22, moq: 150, unit: "pcs" },
  { name: "5L HDPE Can (170 gm)", rate: 48, moq: 12, unit: "pcs" },
  { name: "500ml Glass Cleaner Bottle", rate: 22.5, moq: 100, unit: "pcs" },
  { name: "500ml Red Bottle", rate: 12.8, moq: 100, unit: "pcs" },
  { name: "Glass Cleaner Pump", rate: 10, moq: 100, unit: "pcs" },
  { name: "Push Pull Cap", rate: 2.5, moq: 10, unit: "pcs" },
  { name: "Handwash Pump", rate: 8, moq: 10, unit: "pcs" }
];

// 🎁 BUSINESS STARTER KITS CATALOG (12 Starter Kits + Optional Bottle Stickers)
const STARTER_KITS_CATALOG = [
  { name: "Hand Wash Starter Kit (Dettol)", kitRate: 3500, withStickersRate: 3740, hasStickersOption: true },
  { name: "Hand Wash Starter Kit (Rose)", kitRate: 3500, withStickersRate: 3740, hasStickersOption: true },
  { name: "Hand Wash Starter Kit (Lavender)", kitRate: 3500, withStickersRate: 3740, hasStickersOption: true },
  { name: "Dishwash Starter Kit", kitRate: 2899, withStickersRate: 3139, hasStickersOption: true },
  { name: "Glass Cleaner Starter Kit", kitRate: 2999, withStickersRate: 3419, hasStickersOption: true },
  { name: "Fabric Wash Starter Kit", kitRate: 3149, withStickersRate: 3539, hasStickersOption: true },
  { name: "Bathroom Cleaner Starter Kit", kitRate: 2299, withStickersRate: 2539, hasStickersOption: true },
  { name: "Toilet Cleaner Starter Kit (500 ml)", kitRate: 3500, withStickersRate: 4040, hasStickersOption: true },
  { name: "Toilet Cleaner Starter Kit 2.0 (1 Ltr)", kitRate: 2900, withStickersRate: 3320, hasStickersOption: true },
  { name: "Floor Cleaner Kit (Lemonade)", kitRate: 1999, withStickersRate: 2209, hasStickersOption: true },
  { name: "Floor Cleaner Kit (Rose)", kitRate: 1999, withStickersRate: 2209, hasStickersOption: true },
  { name: "Phenyl Starter Kit (3 Flavours)", kitRate: 3799, withStickersRate: 3799, hasStickersOption: false }
];

// 🧪 RAW MATERIAL SAMPLE KITS CATALOG (100ml Each)
const SAMPLE_KITS_CATALOG = [
  { name: "5 Samples Kit (100ml Each)", rate: 699, sampleLimit: 5, nextOrderOff: "₹300/- OFF on Next Order (Min ₹5,000)" },
  { name: "10 Samples Kit (100ml Each)", rate: 1199, sampleLimit: 10, nextOrderOff: "₹500/- OFF on Next Order (Min ₹5,000)" },
  { name: "All Samples Kit (100ml Each)", rate: 1499, sampleLimit: 0, nextOrderOff: "₹700/- OFF on Next Order (Min ₹5,000)" }
];

const SAMPLE_KIT_OPTIONS = [
  "White Phenyl",
  "Colour Phenyl (Rose)",
  "Colour Phenyl (Lemon)",
  "Black Phenyl",
  "Toilet Cleaner",
  "Bathroom Cleaner (R1)",
  "Floor Cleaner (Lemon)",
  "Floor Cleaner (Rose)",
  "Hand Wash (Rose)",
  "Hand Wash (Dettol)",
  "Hand Wash (Lavender)",
  "Dishwash (Lemon)",
  "Fabric Wash",
  "Glass Cleaner",
  "Car Wash",
  "Room Freshener (Lavender)",
  "Room Freshener (Rose)"
];

// 🛡️ OFFICIAL 12 OBJECTION HANDLING SCRIPTS
const OBJECTION_SCRIPTS = [
  {
    id: 1,
    title: "1. Price बहुत ज्यादा है",
    customer: "भाई, आपका price बहुत ज्यादा है।",
    reply: "सर, मैं आपकी बात समझ सकता हूँ। अगर मैं आपकी जगह होता तो मैं भी सबसे पहले price compare करता। लेकिन एक बात पूछूँ? क्या आप सबसे सस्ता solution चाहते हैं... या ऐसा solution जो बार-बार पैसा खर्च होने से बचाए? हमारा focus सिर्फ product बेचना नहीं, result देना है। इसी वजह से हमारे existing customers आज भी हमारे साथ जुड़े हुए हैं।"
  },
  {
    id: 2,
    title: "2. सोचकर बताऊँगा",
    customer: "मैं सोचकर बताऊँगा।",
    reply: "बिलकुल सर, सोचना चाहिए। लेकिन अगर आप allow करें तो सिर्फ एक सवाल पूछूँ? आपको किस बात पर सबसे ज़्यादा doubt है? Price? Quality? Trust? या Timing? ताकि मैं वही clear कर दूँ।"
  },
  {
    id: 3,
    title: "3. Budget नहीं है",
    customer: "अभी budget नहीं है।",
    reply: "समझ सकता हूँ सर। लेकिन क्या issue budget का है... या अभी investment करने का confidence नहीं बन रहा? अगर सिर्फ budget की बात है, तो हम उसके हिसाब से छोटा Trial / Sample Kit option भी discuss कर सकते हैं।"
  },
  {
    id: 4,
    title: "4. दूसरी Company सस्ता दे रही है",
    customer: "दूसरी company इससे सस्ता दे रही है।",
    reply: "हो सकता है सर। लेकिन क्या मैं पूछ सकता हूँ... क्या आपने सिर्फ price compare किया है... या dilution ratio, quality और after-sales support भी? क्योंकि सस्ता खरीदना आसान है... लेकिन बाद में batch खराब होने पर regret करना महंगा पड़ता है।"
  },
  {
    id: 5,
    title: "5. Online Trust नहीं है",
    customer: "मुझे online भरोसा नहीं है।",
    reply: "सर, आजकल trust होना बहुत जरूरी है। इसीलिए हम पहले सारी details share करते हैं — GST (08PBDPS5444B1ZD), Jaipur Factory/Office Details, Founder @rohitsam.0 की 20+ states की dispatch journey और Previous Client Proof, उसके बाद ही आगे बढ़ते हैं। हम चाहते हैं कि decision trust से हो, pressure से नहीं।"
  },
  {
    id: 6,
    title: "6. Partner से पूछना पड़ेगा",
    customer: "Partner से पूछना पड़ेगा।",
    reply: "बिलकुल सर। Final decision हमेशा discuss करके लेना चाहिए। बस एक request है... जब आप उनसे बात करें, तो अगर चाहें मैं दोनों को एक साथ conference call पर सारी formulation और margin details समझा देता हूँ ताकि कोई confusion न रहे।"
  },
  {
    id: 7,
    title: "7. अभी जरूरत नहीं है",
    customer: "अभी जरूरत नहीं है।",
    reply: "समझ सकता हूँ सर। बस एक सवाल... अगर आज जरूरत नहीं है, तो आपको कब लगेगा कि सही time आ गया है? मैं इसलिए पूछ रहा हूँ ताकि सही समय पर ही आपको contact करूँ।"
  },
  {
    id: 8,
    title: "8. अभी Busy हूँ",
    customer: "अभी busy हूँ।",
    reply: "कोई बात नहीं सर। मैं आपका सिर्फ 20 second लूँगा। अगर लगे useful नहीं है, मैं खुद call disconnect कर दूँगा।"
  },
  {
    id: 9,
    title: "9. WhatsApp कर दो",
    customer: "WhatsApp कर दो।",
    reply: "ज़रूर सर। लेकिन एक experience share करूँ? अधिकतर लोग message save करके भूल जाते हैं। मैं अभी catalog और sample details भेज देता हूँ। क्या मैं शाम को सिर्फ 2 minute follow-up call कर सकता हूँ?"
  },
  {
    id: 10,
    title: "10. मुझे जल्दी नहीं है / पहले सोचूँगा",
    customer: "मुझे जल्दी नहीं है।",
    reply: "बिलकुल सर। Decision बिना समझे नहीं लेना चाहिए। बस मैं ये जानना चाहता हूँ... अगर आपको आज decision नहीं लेना, तो उसकी सबसे बड़ी वजह क्या है?"
  },
  {
    id: 11,
    title: "11. Guarantee क्या है?",
    customer: "अगर result नहीं मिला तो?",
    reply: "बहुत अच्छा सवाल है। कोई भी genuine customer यही पूछता है। हम कभी हवा में बात नहीं करते—हम ready-to-mix compound देते हैं जिसमें 4-5 अलग केमिकल्स का झंझट ही नहीं है, साथ में पूरा mixing chart और video guidance देते हैं जिससे हर बार सेम गाढ़ापन और रिजल्ट आता है।"
  },
  {
    id: 12,
    title: "12. पहले किसी ने Fraud किया है",
    customer: "पहले मेरे साथ fraud हो चुका है।",
    reply: "सर, इसलिए आपका doubt बिल्कुल genuine है। इसी वजह से हम पहले Live Video Call, GST Verification (08PBDPS5444B1ZD), Client Bilty Proofs देते हैं, या आप सीधा हमारे जयपुर ऑफिस आकर भी माल ले सकते हैं। Trust कमाया जाता है, मांगा नहीं जाता।"
  }
];

const GOLDEN_CLOSING_LINES = [
  "सर, Decision आपका होगा, मेरा काम सिर्फ सही जानकारी देना है।",
  "अगर आपको लगे कि value नहीं है, तो बिल्कुल मत लीजिए।",
  "हम sale से पहले relationship बनाना पसंद करते हैं।",
  "मैं pressure नहीं डालूँगा, बस confusion दूर करना चाहता हूँ।",
  "हम product नहीं, customer का trust जीतने आए हैं।"
];

// Gentle Audio Chime for Scheduled Call Alarms
const playNotificationChime = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(587.33, ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  } catch (e) {}
};

// IST Safe Date Helper (YYYY-MM-DD)
const getISTTodayDate = () => {
  try {
    return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  } catch (e) {
    return new Date().toISOString().split("T")[0];
  }
};

// Normalize Indian phone numbers to last 10 digits
const normalizePhone10 = (raw) => {
  const digits = String(raw || "").replace(/[^0-9]/g, "");
  return digits.length >= 10 ? digits.slice(-10) : digits;
};

// Normalize Google Sheet dates (ISO UTC -> IST YYYY-MM-DD, DD/MM/YYYY, DD-MM-YYYY)
const normalizeSheetDate = (raw) => {
  if (!raw) return "";
  const s = String(raw).trim();
  if (!s || s === "CLOSED") return s;
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  if (s.includes("T")) {
    const d = new Date(s);
    if (!isNaN(d.getTime())) {
      try {
        return d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
      } catch (e) {
        return s.split("T")[0];
      }
    }
    return s.split("T")[0];
  }
  const dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/);
  if (dmy) {
    const [, dd, mm, yyyy] = dmy;
    return `${yyyy}-${mm.padStart(2, "0")}-${dd.padStart(2, "0")}`;
  }
  return s;
};

// Safe WhatsApp URL Builder (Prevents 9191 double country code)
const buildWhatsAppUrl = (rawPhone, text = "") => {
  const digits = String(rawPhone || "").replace(/[^0-9]/g, "");
  if (!digits) return `https://wa.me/?text=${encodeURIComponent(text)}`;
  const formatted = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${formatted}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
};

// Format YYYY-MM to readable Month Year
const formatMonthLabel = (ym) => {
  if (!ym || ym.length < 7) return ym;
  const [y, m] = ym.split("-");
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const mIdx = parseInt(m, 10) - 1;
  return `${months[mIdx] || m} ${y}`;
};

// Convert Firestore REST field value to plain JS value
const parseFirestoreValue = (valObj) => {
  if (!valObj || typeof valObj !== "object") return valObj;
  if ("stringValue" in valObj) return valObj.stringValue;
  if ("integerValue" in valObj) return Number(valObj.integerValue);
  if ("doubleValue" in valObj) return Number(valObj.doubleValue);
  if ("booleanValue" in valObj) return valObj.booleanValue;
  if ("nullValue" in valObj) return null;
  if ("timestampValue" in valObj) return valObj.timestampValue;
  if ("arrayValue" in valObj) {
    return (valObj.arrayValue.values || []).map(parseFirestoreValue);
  }
  if ("mapValue" in valObj) {
    const out = {};
    const fields = valObj.mapValue.fields || {};
    Object.keys(fields).forEach((k) => {
      out[k] = parseFirestoreValue(fields[k]);
    });
    return out;
  }
  return valObj;
};

// Normalize any stock document/record into { key, name, qty, unit, minAlert, category }
const normalizeStockRecord = (raw, fallbackKey = "") => {
  if (!raw || typeof raw !== "object") return null;
  const name = String(
    raw.name || raw.itemName || raw.productName || raw.title || raw.item || raw.product || fallbackKey || ""
  ).trim();
  if (!name) return null;
  const qtyRaw = raw.stockKg ?? raw.stock ?? raw.quantity ?? raw.qty ?? raw.currentStock ?? raw.availableStock ?? raw.availableQty ?? raw.inStock ?? raw.available ?? raw.balance ?? raw.weight ?? raw.closingStock ?? raw.count;
  const qty = qtyRaw !== undefined && qtyRaw !== null && qtyRaw !== "" ? Number(qtyRaw) : NaN;
  if (isNaN(qty)) return null;
  const unit = String(raw.unit || raw.uom || (name.toLowerCase().includes("bottle") || name.toLowerCase().includes("can") || name.toLowerCase().includes("pump") || name.toLowerCase().includes("cap") ? "pcs" : "kg")).trim();
  const minAlert = Number(raw.minThresholdKg ?? raw.minStock ?? raw.lowStockThreshold ?? raw.reorderLevel ?? raw.minAlert ?? (unit === "pcs" ? 50 : 10));
  const category = String(raw.category || raw.type || (unit === "pcs" ? "Packaging" : "Raw Material")).trim();
  return {
    id: String(raw.id || fallbackKey || name),
    name,
    qty: Math.round(qty * 100) / 100,
    unit,
    minAlert: isNaN(minAlert) ? 10 : minAlert,
    category,
    updatedAt: raw.updatedAt || raw.lastUpdated || ""
  };
};

// Flexible stock lookup matching product name & optional flavour
const matchStockItem = (stockItems, productName, flavour = "") => {
  if (!Array.isArray(stockItems) || stockItems.length === 0 || !productName) return null;
  const clean = (s) => String(s || "").toLowerCase().replace(/raw material|standard|concentrate|\(|\)/g, " ").replace(/\s+/g, " ").trim();
  const pClean = clean(productName);
  const fClean = flavour && !String(flavour).startsWith("Standard") ? clean(flavour) : "";
  const fullClean = fClean ? `${pClean} ${fClean}`.trim() : pClean;

  // 1. Exact full match
  let found = stockItems.find((s) => clean(s.name) === fullClean);
  if (found) return found;

  // 2. Contains both product & flavour keywords
  if (fClean) {
    found = stockItems.find((s) => {
      const sClean = clean(s.name);
      return sClean.includes(fClean) && pClean.split(" ").some((w) => w.length > 3 && sClean.includes(w));
    });
    if (found) return found;
  }

  // 3. Exact base product match
  found = stockItems.find((s) => clean(s.name) === pClean);
  if (found) return found;

  // 4. Strong substring match
  found = stockItems.find((s) => {
    const sClean = clean(s.name);
    return (sClean.length >= 4 && pClean.includes(sClean)) || (pClean.length >= 4 && sClean.includes(pClean));
  });
  return found || null;
};

// 📲 WHATSAPP TEMPLATE GENERATOR (5 HIGH-CONVERTING TEMPLATES)
const buildWhatsAppTemplate = (type, lead, callerName) => {
  const name = lead?.["Name"] || "Sir";
  const reqChem = lead?.["आपको कौन कौनसे chemical चाहिए?"] || "Cleaning Raw Materials";
  const nextDate = normalizeSheetDate(lead?.["Next_Call_Date"]) || "जल्द";
  const nextTime = lead?.["Next_Call_Time"] || "";

  if (type === "sample_kit") {
    return `नमस्ते ${name} जी! 🙏\n*Khushali Chemicals (Jaipur)* से ${callerName} बात कर रहा हूँ।\n\nअगर आप बड़ा ऑर्डर करने से पहले हमारी *Quality, Thickness और Fragrance* खुद टेस्ट करना चाहते हैं, तो आप हमारा *Business Starter Sample / Trial Kit* मंगवा सकते हैं:\n\n🧪 *Trial Kit के फायदे:*\n✅ *Ready-to-Mix Formula:* 4-5 अलग केमिकल्स मिलाने की झंझट खत्म, सिर्फ पानी मिलाएं और प्रोडक्ट तैयार!\n✅ *High Dilution Ratio:*\n• White/Rose Phenyl (1:30)\n• Handwash / Dishwash / Car Wash (1:9)\n• Toilet Cleaner (1:7)\n• Glass Cleaner (1:100)\n✅ *Complete Mixing Guide:* हर प्रोडक्ट की सटीक रेसिपी और वीडियो सपोर्ट साथ मिलेगा।\n\n📦 आज शाम की गाड़ी में आपका ट्रायल पैक या 5Kg कैन डिस्पैच करवा दें? कृपया अपना Pincode भेजें! 🚚`;
  }

  if (type === "price_list") {
    const catalogLines = PRODUCT_CATALOG.map(p => {
      const ratioShort = (p.ratio || "").split(" ")[0];
      return `🔹 *${p.name} (${ratioShort}):* ${p.slabs}`;
    }).join("\n");
    return `नमस्ते ${name} जी! 🙏\n*KHUSHALI CHEMICALS (Jaipur)*\n*(All Rates Per Kg - Including 18% GST)*\n\n${catalogLines}\n\n📋 *GST:* 08PBDPS5444B1ZD\n🌐 *Web:* khushalichemical.com\n\nबताइए सर, इसमें से कौन-कौन से आइटम का कोटेशन या सैंपल पैक फाइनल करें?`;
  }

  if (type === "office_visit") {
    return `नमस्ते ${name} जी! 🙏\n*Khushali Chemicals (Jaipur)* के ऑफिस विजिट के लिए आपका स्वागत है।\n\n📅 *Scheduled Visit:* ${nextDate}${nextTime ? " को " + nextTime + " बजे" : ""}\n📍 *Location:* Jaipur, Rajasthan\n🏢 *GST:* 08PBDPS5444B1ZD\n📞 *Contact:* 8905878950\n\nआप यहाँ आकर हमारे सभी Raw Material Compounds की लाइव मिक्सिंग और क्वालिटी चेक कर सकते हैं। जयपुर पहुँचने से पहले एक बार कॉल ज़रूर कीजियेगा!`;
  }

  if (type === "trust_proof") {
    return `नमस्ते ${name} जी! 🙏\n*Khushali Chemicals (Jaipur)* भारत के 20+ राज्यों में क्लीनिंग रॉ मटेरियल सप्लाई कर रहा है।\n\n✨ *हमारी पहचान:*\n• *Founder:* Rohit Sambhawani (@rohitsam.0 on Instagram)\n• *Registered GST:* 08PBDPS5444B1ZD\n• *Website:* khushalichemicals.com\n• *1-Compound Technology:* बिना किसी कॉम्प्लेक्स प्रोसेस के सीधे पानी मिलाकर मार्केट-रेडी प्रोडक्ट बनाएं।\n\nहम प्रोडक्ट बेचने से पहले कस्टमर का भरोसा जीतने में विश्वास रखते हैं। आपकी *${reqChem}* की रिक्वायरमेंट के लिए कॉल पर बात करें?`;
  }

  return `नमस्ते ${name} जी! 🙏 Khushali Chemicals (Jaipur) से ${callerName} बात कर रहा हूँ। आपकी *${reqChem}* की रिक्वायरमेंट के रिगार्डिंग हमने कोटेशन शेयर किया था। कृपया बताएं ट्रायल पैक या ऑर्डर कब डिस्पैच करवाएं?`;
};

// Convert number to Indian Rupees words (for Quotation & Tax Invoice PDF)
const numberToIndianWords = (num) => {
  const n = Math.round(Number(num) || 0);
  if (n === 0) return "Zero Rupees only";
  const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
    "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const twoDigits = (x) => (x < 20 ? ones[x] : tens[Math.floor(x / 10)] + (x % 10 ? " " + ones[x % 10] : ""));
  const threeDigits = (x) => {
    if (x === 0) return "";
    const h = Math.floor(x / 100);
    const r = x % 100;
    return (h ? ones[h] + " Hundred" + (r ? " " : "") : "") + (r ? twoDigits(r) : "");
  };
  let res = "";
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const rest = n % 1000;
  if (crore) res += twoDigits(crore) + " Crore ";
  if (lakh) res += twoDigits(lakh) + " Lakh ";
  if (thousand) res += twoDigits(thousand) + " Thousand ";
  if (rest) res += threeDigits(rest);
  return res.trim() + " Rupees only";
};

// Check Rajasthan address reliably with word boundaries
const isRajasthanAddress = (addr) =>
  /rajasthan|jaipur|chaksu|sikar|kota|jodhpur|udaipur|ajmer|alwar|bikaner|bhilwara|bharatpur|nagaur|jhunjhunu|tonk|pali|churu|barmer|jaisalmer|hanumangarh|ganganagar|bundi|baran|jhalawar|dausa|karauli|sawai|dholpur|chittorgarh|banswara|dungarpur|pratapgarh|sirohi|jalore|rajsamand|beawar|kishangarh|bhiwadi|neem ka thana|didwana|ratangarh|niwai|\brj\b|\b08\b/i.test(String(addr || ""));

export default function KhushaliCallerCRM() {
  const todayDate = getISTTodayDate();

  const [selectedProfile, setSelectedProfile] = useState("piyush");
  const [password, setPassword] = useState("");
  const [loggedInCaller, setLoggedInCaller] = useState(null);
  const [loginError, setLoginError] = useState("");

  const [leads, setLeads] = useState([]);
  const [allTeamLeads, setAllTeamLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [merging, setMerging] = useState(false);
  const [activeFilter, setActiveFilter] = useState("today");
  const [adminCallerFilter, setAdminCallerFilter] = useState("all");
  const [selectedMonth, setSelectedMonth] = useState(todayDate.slice(0, 7));
  const [showDailyBreakdown, setShowDailyBreakdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // 🔥 Live Firebase Stock State
  const [stockItems, setStockItems] = useState([]);
  const [stockLoading, setStockLoading] = useState(false);
  const [stockSourceInfo, setStockSourceInfo] = useState("");
  const [stockError, setStockError] = useState("");
  const [stockModalOpen, setStockModalOpen] = useState(false);
  const [stockSearchQuery, setStockSearchQuery] = useState("");

  // Customer local profiles cache + Sales CRM Firebase customers (READ-ONLY autofill)
  const [customerProfilesCache, setCustomerProfilesCache] = useState([]);
  const [salesCrmCustomers, setSalesCrmCustomers] = useState([]);
  const [customerSyncStatus, setCustomerSyncStatus] = useState("");
  const lastAutoSyncRef = useRef(0);

  // Confirmed Orders local cache (guarantees instant Daily Orders visibility across refreshes)
  const [confirmedOrdersCache, setConfirmedOrdersCache] = useState([]);

  // Power Auto-Dialer State
  const [autoDialerActive, setAutoDialerActive] = useState(false);

  // Popups & Modals State
  const [smartPopupLead, setSmartPopupLead] = useState(null);
  const [showSmartPopup, setShowSmartPopup] = useState(false);
  const [isPopupMinimized, setIsPopupMinimized] = useState(false);
  const [popupDismissed, setPopupDismissed] = useState(false);
  const [snoozedKeys, setSnoozedKeys] = useState([]);
  const [activeLeadModal, setActiveLeadModal] = useState(null);
  const [historyModalLead, setHistoryModalLead] = useState(null);
  const [newCustomerModalOpen, setNewCustomerModalOpen] = useState(false);
  const [editCustomerModalOpen, setEditCustomerModalOpen] = useState(false);
  const [showNewAltNumber, setShowNewAltNumber] = useState(false);
  const [showEditAltNumber, setShowEditAltNumber] = useState(false);
  const [knowledgeModalTab, setKnowledgeModalTab] = useState(null);
  const [waTemplateModalLead, setWaTemplateModalLead] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  // 💬 WHATSAPP QUOTATION MAKER MODAL STATE (Chemicals + Bottles + Editable Rate + Edit Mode + Autofill)
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [editingQuoteNo, setEditingQuoteNo] = useState(null);
  const [editingQuoteCreatedAt, setEditingQuoteCreatedAt] = useState(null);
  const [quoteCustomerName, setQuoteCustomerName] = useState("");
  const [quoteBusinessName, setQuoteBusinessName] = useState("");
  const [quoteCustomerPhone, setQuoteCustomerPhone] = useState("");
  const [quoteAltPhone, setQuoteAltPhone] = useState("");
  const [quoteCustomerCity, setQuoteCustomerCity] = useState("");
  const [quoteIdType, setQuoteIdType] = useState("GST");
  const [quoteIdNumber, setQuoteIdNumber] = useState("");
  const [quoteTaxMode, setQuoteTaxMode] = useState("AUTO");
  const [quotePackagingCharges, setQuotePackagingCharges] = useState("");
  const [quoteCourierCharges, setQuoteCourierCharges] = useState("");
  const [showQuoteAutofill, setShowQuoteAutofill] = useState(false);
  const [quoteAutofillField, setQuoteAutofillField] = useState("name");
  const [savedQuotations, setSavedQuotations] = useState([]);
  const [loadingQuotes, setLoadingQuotes] = useState(false);
  const [showSavedQuotesPanel, setShowSavedQuotesPanel] = useState(true);
  const [quoteSearchQuery, setQuoteSearchQuery] = useState("");
  const [lastSavedQuoteSig, setLastSavedQuoteSig] = useState("");
  const [quoteSavedMsg, setQuoteSavedMsg] = useState("");
  const [taxInvoiceModalQuote, setTaxInvoiceModalQuote] = useState(null);
  const [taxInvoiceNumber, setTaxInvoiceNumber] = useState("");
  const [taxInvoiceDate, setTaxInvoiceDate] = useState(todayDate);
  const [taxInvoiceDiscount, setTaxInvoiceDiscount] = useState("");
  const [taxInvoiceCashback, setTaxInvoiceCashback] = useState("");
  const [taxInvoicePaymentMode, setTaxInvoicePaymentMode] = useState("Cash / UPI");
  const [taxInvoiceTaxMode, setTaxInvoiceTaxMode] = useState("AUTO");
  const [downloadingTaxPdf, setDownloadingTaxPdf] = useState(false);
  const [confirmingOrder, setConfirmingOrder] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  // Default 5kg rate & BLANK quantity
  const [quoteItems, setQuoteItems] = useState([
    { id: 1, itemType: "CHEMICAL", productName: PRODUCT_CATALOG[3].name, flavour: PRODUCT_CATALOG[3].flavours[0], tier: "tier5", qty: "", unit: "kg", customPrice: PRODUCT_CATALOG[3].rates.tier5 },
    { id: 2, itemType: "CHEMICAL", productName: PRODUCT_CATALOG[0].name, flavour: PRODUCT_CATALOG[0].flavours[0], tier: "tier5", qty: "", unit: "kg", customPrice: PRODUCT_CATALOG[0].rates.tier5 }
  ]);
  
  // Call Update Inputs
  const [callStatusInput, setCallStatusInput] = useState("Interested");
  const [orderAmountInput, setOrderAmountInput] = useState("");
  const [orderDetailsInput, setOrderDetailsInput] = useState("");
  const [visitDateInput, setVisitDateInput] = useState("");
  const [visitTimeInput, setVisitTimeInput] = useState("11:00");
  const [callNoteInput, setCallNoteInput] = useState("");
  const [customDateTimeEnabled, setCustomDateTimeEnabled] = useState(false);
  const [customDateInput, setCustomDateInput] = useState("");
  const [customTimeInput, setCustomTimeInput] = useState("");
  const [modalHelperTab, setModalHelperTab] = useState("history");
  const [saving, setSaving] = useState(false);

  // New Customer Form State (with Business Name optional + Alternate Number optional)
  const [newLeadForm, setNewLeadForm] = useState({
    name: "",
    businessName: "",
    number: "",
    altNumber: "",
    city: "",
    idType: "GST",
    idNumber: "",
    note: "",
    targetCaller: "piyush"
  });

  // Edit Customer Form State
  const [editLeadForm, setEditLeadForm] = useState({
    rowIndex: null,
    _uniqueKey: "",
    _sheetUrl: "",
    name: "",
    businessName: "",
    number: "",
    altNumber: "",
    city: "",
    idType: "GST",
    idNumber: ""
  });

  // Load persisted caches on mount
  useEffect(() => {
    const saved = sessionStorage.getItem("khushali_active_caller");
    if (saved && CALLER_PROFILES[saved]) {
      setLoggedInCaller(CALLER_PROFILES[saved]);
    }
    try {
      const cachedProfiles = JSON.parse(localStorage.getItem("khushali_customer_profiles") || "[]");
      if (Array.isArray(cachedProfiles)) setCustomerProfilesCache(cachedProfiles);
    } catch (e) {}
    try {
      const cachedOrders = JSON.parse(localStorage.getItem("khushali_confirmed_orders") || "[]");
      if (Array.isArray(cachedOrders)) setConfirmedOrdersCache(cachedOrders);
    } catch (e) {}
  }, []);

  // Helper to persist enriched customer profile (Name, Business Name, Phone, Alt Phone, Address, GST/Aadhar)
  const upsertCustomerProfileCache = (profileObj) => {
    const phoneNorm = normalizePhone10(profileObj.phone || profileObj.number);
    const nameClean = String(profileObj.name || "").trim();
    if (!phoneNorm && !nameClean) return;
    setCustomerProfilesCache((prev) => {
      const idx = prev.findIndex((p) =>
        (phoneNorm && normalizePhone10(p.phone) === phoneNorm) ||
        (!phoneNorm && String(p.name || "").toLowerCase() === nameClean.toLowerCase())
      );
      const merged = idx >= 0
        ? {
            ...prev[idx],
            name: nameClean || prev[idx].name,
            businessName: String(profileObj.businessName ?? "").trim() || prev[idx].businessName || "",
            phone: String(profileObj.phone || profileObj.number || prev[idx].phone || "").trim(),
            altPhone: String(profileObj.altPhone ?? profileObj.altNumber ?? "").trim() || prev[idx].altPhone || "",
            address: String(profileObj.address ?? profileObj.city ?? "").trim() || prev[idx].address || "",
            idType: profileObj.idType || prev[idx].idType || "GST",
            idNumber: String(profileObj.idNumber ?? "").trim() || prev[idx].idNumber || "",
          }
        : {
            name: nameClean,
            businessName: String(profileObj.businessName || "").trim(),
            phone: String(profileObj.phone || profileObj.number || "").trim(),
            altPhone: String(profileObj.altPhone || profileObj.altNumber || "").trim(),
            address: String(profileObj.address || profileObj.city || "").trim(),
            idType: profileObj.idType || "GST",
            idNumber: String(profileObj.idNumber || "").trim(),
          };
      const next = idx >= 0 ? prev.map((it, i) => (i === idx ? merged : it)) : [merged, ...prev];
      try { localStorage.setItem("khushali_customer_profiles", JSON.stringify(next.slice(0, 500))); } catch (e) {}
      return next.slice(0, 500);
    });
  };

  // 🔥 FETCH LIVE STOCK FROM FIREBASE (Supports Firestore REST API & Realtime Database)
    const fetchLiveStockFromFirebase = async () => {
    setStockLoading(true);
    setStockError("");
    try {
      const keyParam = STOCK_FIREBASE_CONFIG.apiKey
        ? `key=${encodeURIComponent(STOCK_FIREBASE_CONFIG.apiKey)}&`
        : "";
      const baseDocUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(STOCK_FIREBASE_CONFIG.projectId)}/databases/(default)/documents`;

      const LEGACY_SKU_MIGRATION = {
        "KHU-007": { targetProductId: "KHU-006", targetVariantId: "ROSE" },
        "KHU-009": { targetProductId: "KHU-008", targetVariantId: "DETTOL" },
        "KHU-015": { targetProductId: "KHU-014", targetVariantId: "LAVENDER" }
      };

      const CANONICAL_META = {
        "KHU-001": { name: "White Phenyl Raw Material", minAlert: 50, category: "Disinfectant", defaultVar: "STD" },
        "KHU-002": { name: "Colour Phenyl Raw Material", minAlert: 40, category: "Disinfectant", defaultVar: "ROSE" },
        "KHU-003": { name: "Black Phenyl Raw Material", minAlert: 35, category: "Disinfectant", defaultVar: "STD" },
        "KHU-004": { name: "Toilet Cleaner Raw Material", minAlert: 30, category: "Acidic & Bathroom", defaultVar: "STD" },
        "KHU-005": { name: "Bathroom Cleaner Raw Material (R1)", minAlert: 25, category: "Acidic & Bathroom", defaultVar: "STD" },
        "KHU-006": { name: "Floor Cleaner Raw Material", minAlert: 40, category: "Surface Cleaners", defaultVar: "LEMON" },
        "KHU-008": { name: "Hand Wash Raw Material", minAlert: 30, category: "Personal Care", defaultVar: "ROSE" },
        "KHU-010": { name: "Dishwash Raw Material", minAlert: 35, category: "Kitchen Care", defaultVar: "LEMON" },
        "KHU-011": { name: "Fabric Wash Raw Material", minAlert: 25, category: "Laundry Care", defaultVar: "STD" },
        "KHU-012": { name: "Glass Cleaner Raw Material", minAlert: 20, category: "Surface Cleaners", defaultVar: "STD" },
        "KHU-013": { name: "Car Wash Raw Material", minAlert: 25, category: "Auto Care", defaultVar: "STD" },
        "KHU-014": { name: "Room Freshener Raw Material", minAlert: 10, category: "Fragrance & Air", defaultVar: "LAVENDER" }
      };

      // 1. Read ALL pages of `transactions` (READ-ONLY GET)
      const allTx = [];
      let pageToken = "";
      for (let page = 0; page < 20; page++) {
        const tokenParam = pageToken ? `&pageToken=${encodeURIComponent(pageToken)}` : "";
        const res = await fetch(`${baseDocUrl}/transactions?${keyParam}pageSize=300${tokenParam}`, { method: "GET" });
        if (!res.ok) {
          throw new Error(
            res.status === 403
              ? 'HTTP 403: "transactions" par Firestore read permission denied hai.'
              : `HTTP ${res.status} on "transactions"`
          );
        }
        const data = await res.json();
        const docs = Array.isArray(data.documents) ? data.documents : [];
        docs.forEach((doc) => {
          const tx = {};
          Object.entries(doc.fields || {}).forEach(([fk, fv]) => {
            tx[fk] = parseFirestoreValue(fv);
          });
          allTx.push(tx);
        });
        if (!data.nextPageToken || docs.length === 0) break;
        pageToken = data.nextPageToken;
      }

      // 2. Exact same chronological sort & reset logic as khushali-app
      allTx.sort((a, b) => (Number(a.timestamp) || 0) - (Number(b.timestamp) || 0));

      const stockLedgerMap = {};
      const skuNameMap = {};
      allTx.forEach((tx) => {
        if (tx.type === "PRODUCT_RESET") {
          Object.keys(stockLedgerMap).forEach((pid) => { stockLedgerMap[pid] = {}; });
          return;
        }
        if (!tx.productId || tx.qty === undefined) return;

        let pid = String(tx.productId).trim();
        let vid = tx.variantId ? String(tx.variantId).trim() : "";

        if (LEGACY_SKU_MIGRATION[pid]) {
          vid = vid || LEGACY_SKU_MIGRATION[pid].targetVariantId;
          pid = LEGACY_SKU_MIGRATION[pid].targetProductId;
        }

        if (!stockLedgerMap[pid]) stockLedgerMap[pid] = {};
        const defaultVar = CANONICAL_META[pid]?.defaultVar || "STD";
        const finalVid = vid || defaultVar;
        if (!stockLedgerMap[pid][finalVid]) stockLedgerMap[pid][finalVid] = 0;

        const qty = Number(tx.qty) || 0;
        if (tx.type === "INWARD") {
          stockLedgerMap[pid][finalVid] += qty;
        } else if (tx.type === "DISPATCH" || tx.type === "PRODUCTION_DILUTION") {
          stockLedgerMap[pid][finalVid] -= qty;
        }

        if (tx.productName && !CANONICAL_META[pid]) {
          skuNameMap[pid] = String(tx.productName).trim();
        }
      });

      // 3. Clamp each flavour to >= 0, then sum to SKU total (exact match to khushali-app!)
      const parsed = Object.keys(stockLedgerMap).map((pid) => {
        const varMap = stockLedgerMap[pid];
        const totalStockKg = Object.values(varMap).reduce(
          (sum, vQty) => sum + Math.max(0, Number(vQty.toFixed(2))),
          0
        );
        const meta = CANONICAL_META[pid];
        return {
          id: pid,
          name: meta?.name || skuNameMap[pid] || pid,
          qty: Number(totalStockKg.toFixed(2)),
          unit: "kg",
          minAlert: meta?.minAlert ?? 20,
          category: meta?.category || "Raw Material",
          updatedAt: ""
        };
      }).sort((a, b) => a.name.localeCompare(b.name));

      if (parsed.length > 0) {
        setStockItems(parsed);
        setStockSourceInfo(`Firestore /transactions (${allTx.length} entries → ${parsed.length} SKUs)`);
        try { localStorage.setItem("khushali_live_stock_cache", JSON.stringify(parsed)); } catch (e) {}
      } else {
        setStockError(`"transactions" me ${allTx.length} docs mile, par stock calculate nahi ho paya.`);
      }
    } catch (err) {
      const cachedStock = JSON.parse(localStorage.getItem("khushali_live_stock_cache") || "[]");
      if (Array.isArray(cachedStock) && cachedStock.length > 0) {
        setStockItems(cachedStock);
        setStockSourceInfo(`Cached Stock (${cachedStock.length} items)`);
      }
      setStockError("Stock sync error: " + (err.message || "Unknown"));
    } finally {
      setStockLoading(false);
    }
  };

  // 🔥 FETCH CUSTOMERS FROM SALES CRM FIREBASE (`khushali-sales` — STRICTLY READ-ONLY GET for Autofill)
  const fetchSalesCrmCustomers = async () => {
    try {
      const collected = [];
      const seen = new Set();

      const addCustomerDoc = (obj, fallbackId = "") => {
        if (!obj || typeof obj !== "object") return;
        const name = String(obj.customerName || obj.name || obj.clientName || obj.partyName || obj.buyerName || "").trim();
        const businessName = String(obj.businessName || obj.firmName || obj.companyName || obj.shopName || "").trim();
        const phone = String(obj.customerPhone || obj.phone || obj.mobile || obj.contactNumber || obj.number || obj.whatsapp || "").replace(/[^0-9]/g, "");
        const altPhone = String(obj.altPhone || obj.alternateNumber || obj.altNumber || obj.phone2 || "").replace(/[^0-9]/g, "");
        const address = String(obj.customerAddress || obj.address || obj.fullAddress || obj.city || "").trim();
        const idNumber = String(obj.idNumber || obj.gst || obj.gstin || obj.GSTIN || obj.aadhar || obj.aadhaar || "").trim();
        const idType = (obj.idType === "AADHAR" || (obj.aadhar && !obj.gst && !obj.gstin)) ? "AADHAR" : "GST";
        if (!name && !businessName && phone.length < 8) return;
        const key = phone.length >= 8 ? `ph_${normalizePhone10(phone)}` : `nm_${(businessName || name).toLowerCase()}`;
        if (seen.has(key)) return;
        seen.add(key);
        collected.push({
          id: fallbackId || key,
          name: name || businessName,
          businessName,
          phone,
          altPhone,
          address,
          idType,
          idNumber
        });
      };

      // Support Realtime DB URL if provided
      if (CUSTOMER_DB_URL) {
        try {
          const rtRes = await fetch(`${CUSTOMER_DB_URL.replace(/\/$/, "")}.json`);
          if (rtRes.ok) {
            const rtData = await rtRes.json();
            const walk = (node) => {
              if (!node || typeof node !== "object") return;
              Object.entries(node).forEach(([k, v]) => {
                if (v && typeof v === "object") {
                  addCustomerDoc(v, k);
                  if (["customers", "clients", "parties", "buyers", "orders", "quotations", "users"].includes(k.toLowerCase())) walk(v);
                }
              });
            };
            walk(rtData);
          }
        } catch (e) {}
      }

      let lastCustErr = "";
      for (const colName of CUSTOMER_COLLECTIONS) {
        try {
          const keyParam = CUSTOMER_FIREBASE_CONFIG.apiKey ? `key=${encodeURIComponent(CUSTOMER_FIREBASE_CONFIG.apiKey)}&` : "";
          const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(CUSTOMER_FIREBASE_CONFIG.projectId)}/databases/(default)/documents/${encodeURIComponent(colName)}?${keyParam}pageSize=300`;
          const res = await fetch(url, { method: "GET" });
          if (!res.ok) {
            if (res.status === 403) lastCustErr = `HTTP 403 on "${colName}" (Firestore Rules me read allow karein)`;
            continue;
          }
          const data = await res.json();
          if (Array.isArray(data.documents) && data.documents.length > 0) {
            data.documents.forEach((doc) => {
              const docId = String(doc.name || "").split("/").pop() || "";
              const fieldsObj = {};
              Object.entries(doc.fields || {}).forEach(([fk, fv]) => {
                fieldsObj[fk] = parseFirestoreValue(fv);
              });
              addCustomerDoc(fieldsObj, docId);
            });
          }
        } catch (err) {}
      }

      if (collected.length > 0) {
        setSalesCrmCustomers(collected);
        setCustomerSyncStatus(`Sales DB synced: ${collected.length} customers`);
        try { localStorage.setItem("khushali_sales_crm_customers", JSON.stringify(collected.slice(0, 1000))); } catch (e) {}
      } else {
        const cached = JSON.parse(localStorage.getItem("khushali_sales_crm_customers") || "[]");
        if (Array.isArray(cached) && cached.length > 0) {
          setSalesCrmCustomers(cached);
          setCustomerSyncStatus(`Cached: ${cached.length} customers`);
        } else {
          setCustomerSyncStatus(lastCustErr || `No customers found in "${CUSTOMER_FIREBASE_CONFIG.projectId}" (set NEXT_PUBLIC_CUSTOMER_COLLECTION)`);
        }
      }
    } catch (err) {
      console.warn("Sales CRM customer fetch skipped:", err);
    }
  };

  // Throttled auto-sync whenever caller clicks/focuses any input field (15s cooldown to avoid spam)
  const triggerAutoSyncOnInput = () => {
    if (!loggedInCaller) return;
    const now = Date.now();
    if (now - lastAutoSyncRef.current < 15000) return;
    lastAutoSyncRef.current = now;
    fetchCallerSheet(true);
    fetchSavedQuotations();
    fetchSalesCrmCustomers();
    fetchLiveStockFromFirebase();
  };

  const handleLogin = (e) => {
    e.preventDefault();
    const profile = CALLER_PROFILES[selectedProfile];
    if (profile && password === profile.password) {
      setLoggedInCaller(profile);
      setLoginError("");
      setPassword("");
      setPopupDismissed(false);
      setSnoozedKeys([]);
      sessionStorage.setItem("khushali_active_caller", profile.id);
    } else {
      setLoginError("Password galat hai! Sahi password dalein.");
    }
  };

  const handleLogout = () => {
    setLoggedInCaller(null);
    setLeads([]);
    setSmartPopupLead(null);
    setShowSmartPopup(false);
    setIsPopupMinimized(false);
    setPopupDismissed(false);
    setSnoozedKeys([]);
    setAutoDialerActive(false);
    sessionStorage.removeItem("khushali_active_caller");
  };

  const getLeadRemarksList = (lead) => {
    if (!lead) return [];
    const list = [];
    FOLLOWUP_FLOW.forEach((f) => {
      if (lead[f.noteCol] && String(lead[f.noteCol]).trim() !== "") {
        list.push({
          stage: f.stage,
          note: String(lead[f.noteCol]).trim()
        });
      }
    });
    return list;
  };

  const getLeadCallDates = (lead) => {
    const uniqueDates = new Set();
    const allNotes = FOLLOWUP_FLOW.map(f => String(lead[f.noteCol] || "")).join(" ");
    const matches = allNotes.match(/\[(\d{4}-\d{2}-\d{2})/g);
    if (matches && matches.length > 0) {
      matches.forEach((m) => uniqueDates.add(m.replace("[", "")));
    }
    const lastCall = normalizeSheetDate(lead["Last_Call_Date"]);
    if (lastCall && /^\d{4}-\d{2}-\d{2}$/.test(lastCall)) {
      uniqueDates.add(lastCall);
    }
    return Array.from(uniqueDates);
  };

  // Extract locked Order Date from Order_Date or [ORDER: ₹...] note so orders always show in Daily Orders accurately
  const getLeadOrderDate = (lead) => {
    if (lead["Order_Date"]) {
      const nd = normalizeSheetDate(lead["Order_Date"]);
      if (/^\d{4}-\d{2}-\d{2}$/.test(nd)) return nd;
    }
    const allNotes = FOLLOWUP_FLOW.map((f) => String(lead[f.noteCol] || "")).join(" | ");
    const m = allNotes.match(/\[(\d{4}-\d{2}-\d{2})[^\]]*\]\s*(?:\[[^\]]+\]\s*)?\[ORDER:/);
    if (m && m[1]) return m[1];
    return normalizeSheetDate(lead["Last_Call_Date"]) || normalizeSheetDate(lead["Day_1_Date"]) || normalizeSheetDate(lead["Timestamp"]);
  };

  // Helper to select the next actionable due lead (respects scheduled times & snoozed queue)
  const findNextActionableLead = (leadList, currentSnoozed = [], excludeKey = null) => {
    const now = new Date();
    const currentTimeStr = now.toTimeString().slice(0, 5); // HH:MM

    const openLeads = leadList.filter((l) => {
      if (excludeKey && l._uniqueKey === excludeKey) return false;
      const status = l["Call_Status"] || "New";
      return status !== "Order Confirmed" && status !== "Not Interested";
    });

    const exactAlarm = openLeads.find((l) => {
      if (currentSnoozed.includes(l._uniqueKey)) return false;
      const nextDate = normalizeSheetDate(l["Next_Call_Date"]);
      const nextTime = l["Next_Call_Time"] ? String(l["Next_Call_Time"]).trim() : "";
      return nextDate === todayDate && nextTime && nextTime <= currentTimeStr;
    });
    if (exactAlarm) return { lead: exactAlarm, isAlarm: true };

    const dueLeads = openLeads.filter((l) => {
      const nextDate = normalizeSheetDate(l["Next_Call_Date"]);
      const nextTime = l["Next_Call_Time"] ? String(l["Next_Call_Time"]).trim() : "";
      if (!nextDate) return true;
      if (nextDate < todayDate) return true;
      if (nextDate === todayDate) {
        return !nextTime || nextTime <= currentTimeStr;
      }
      return false;
    });

    if (dueLeads.length === 0) return { lead: null, isAlarm: false };

    const freshDue = dueLeads.filter((l) => {
      const lc = normalizeSheetDate(l["Last_Call_Date"]);
      return lc !== todayDate && !currentSnoozed.includes(l._uniqueKey);
    });
    if (freshDue.length > 0) return { lead: freshDue[0], isAlarm: false };

    const nonSnoozed = dueLeads.filter((l) => !currentSnoozed.includes(l._uniqueKey));
    if (nonSnoozed.length > 0) return { lead: nonSnoozed[0], isAlarm: false };

    const sortedSnoozed = [...dueLeads].sort(
      (a, b) => currentSnoozed.indexOf(a._uniqueKey) - currentSnoozed.indexOf(b._uniqueKey)
    );
    return { lead: sortedSnoozed[0], isAlarm: false };
  };

  // Unified Customer Directory for live Quotation Autofill (merges Sheets leads + Saved Quotations + Local Cache)
  const unifiedCustomers = useMemo(() => {
    const map = new Map();

    const addOrMerge = (entry) => {
      const phoneNorm = normalizePhone10(entry.phone);
      const nameClean = String(entry.name || "").trim();
      const key = phoneNorm.length >= 8 ? `ph_${phoneNorm}` : `nm_${nameClean.toLowerCase()}`;
      if (!nameClean && phoneNorm.length < 8) return;
      const existing = map.get(key) || {
        name: "",
        businessName: "",
        phone: "",
        altPhone: "",
        address: "",
        idType: "GST",
        idNumber: ""
      };
      map.set(key, {
        name: existing.name || nameClean,
        businessName: existing.businessName || String(entry.businessName || "").trim(),
        phone: existing.phone || String(entry.phone || "").trim(),
        altPhone: existing.altPhone || String(entry.altPhone || "").trim(),
        address: (String(entry.address || "").trim().length > existing.address.length)
          ? String(entry.address || "").trim()
          : existing.address,
        idType: existing.idNumber ? existing.idType : (entry.idType || existing.idType || "GST"),
        idNumber: existing.idNumber || String(entry.idNumber || "").trim()
      });
    };

    // Priority 1: Sales CRM Firebase Database (`khushali-sales`)
    salesCrmCustomers.forEach((c) => addOrMerge(c));

    // Priority 2: Saved Quotations (richest GST/Aadhar & address data)
    savedQuotations.forEach((q) => addOrMerge({
      name: q.customerName,
      businessName: q.businessName,
      phone: q.customerPhone,
      altPhone: q.altPhone,
      address: q.customerAddress,
      idType: q.idType,
      idNumber: q.idNumber
    }));

    // Priority 2: Local enriched customer cache
    customerProfilesCache.forEach((p) => addOrMerge(p));

    // Priority 3: Team leads across Piyush & Garv
    allTeamLeads.forEach((l) => addOrMerge({
      name: l["Name"],
      businessName: l["Business_Name"] || l["Business Name"] || "",
      phone: l["Number"] || l["Contact Number"] || "",
      altPhone: l["Alternate_Number"] || l["Alt Number"] || "",
      address: l["City"] || l["Address"] || "",
      idType: l["ID_Type"] || "GST",
      idNumber: l["ID_Number"] || l["GSTIN"] || l["Aadhar"] || ""
    }));

    return Array.from(map.values());
  }, [salesCrmCustomers, savedQuotations, customerProfilesCache, allTeamLeads]);

  // Live autofill dropdown matches for Quotation Modal
  const quoteAutofillMatches = useMemo(() => {
    const query = quoteAutofillField === "phone"
      ? normalizePhone10(quoteCustomerPhone)
      : String(quoteCustomerName || "").toLowerCase().trim();
    if (!query || query.length < 2) return [];
    return unifiedCustomers
      .filter((c) => {
        if (quoteAutofillField === "phone") {
          return normalizePhone10(c.phone).includes(query) || normalizePhone10(c.altPhone).includes(query);
        }
        return (
          String(c.name || "").toLowerCase().includes(query) ||
          String(c.businessName || "").toLowerCase().includes(query) ||
          normalizePhone10(c.phone).includes(query.replace(/[^0-9]/g, "") || "__none__")
        );
      })
      .slice(0, 7);
  }, [unifiedCustomers, quoteCustomerName, quoteCustomerPhone, quoteAutofillField]);

  const handleSelectAutofillCustomer = (c) => {
    setQuoteCustomerName(c.name || "");
    setQuoteBusinessName(c.businessName || "");
    setQuoteCustomerPhone(String(c.phone || "").replace(/[^0-9]/g, ""));
    setQuoteAltPhone(String(c.altPhone || "").replace(/[^0-9]/g, ""));
    setQuoteCustomerCity(c.address || "");
    if (c.idNumber) {
      setQuoteIdType(c.idType === "AADHAR" ? "AADHAR" : "GST");
      setQuoteIdNumber(String(c.idNumber));
    }
    setShowQuoteAutofill(false);
  };

  // Live cross-caller duplicate detector (checks primary & alternate numbers across BOTH callers)
  const liveDuplicateLead = useMemo(() => {
    const typedNorm = normalizePhone10(newLeadForm.number);
    if (typedNorm.length < 8) return null;
    const pool = allTeamLeads.length > 0 ? allTeamLeads : leads;
    return pool.find((l) => {
      const existingNorm = normalizePhone10(l["Number"] || l["Contact Number"]);
      const existingAltNorm = normalizePhone10(l["Alternate_Number"] || l["Alt Number"]);
      return existingNorm === typedNorm || (existingAltNorm.length >= 8 && existingAltNorm === typedNorm);
    }) || null;
  }, [newLeadForm.number, allTeamLeads, leads]);

  // FETCH BOTH CALLERS FOR CROSS-CALLER DUPLICATE CHECK + SCOPE VIEW BY ROLE
  const fetchCallerSheet = async (silent = false) => {
    if (!loggedInCaller) return;
    if (!silent) setLoading(true);
    try {
      const urls = [
        { id: "piyush", name: "Piyush", url: CALLER_PROFILES.piyush.sheetApiUrl },
        { id: "garv", name: "Garv", url: CALLER_PROFILES.garv.sheetApiUrl }
      ];
      const combined = [];
      await Promise.all(
        urls.map(async (u) => {
          if (!u.url) return;
          try {
            const res = await fetch(u.url);
            const data = await res.json();
            if (data.status === "success" && Array.isArray(data.leads)) {
              data.leads.forEach((l) => {
                // Re-apply locally cached confirmed orders so daily orders stay visible even if sheet lags
                const normP = normalizePhone10(l["Number"] || l["Contact Number"]);
                const localOrder = confirmedOrdersCache.find((o) => normP && normalizePhone10(o.phone) === normP);
                const enriched = localOrder && l["Call_Status"] !== "Order Confirmed"
                  ? {
                      ...l,
                      Call_Status: "Order Confirmed",
                      Order_Amount: localOrder.amount,
                      Order_Date: localOrder.date,
                      Last_Call_Date: localOrder.date,
                      Current_Stage: "CLOSED",
                      Next_Call_Date: "CLOSED"
                    }
                  : l;

                combined.push({
                  ...enriched,
                  _callerId: u.id,
                  _callerName: u.name,
                  _sheetUrl: u.url,
                  _uniqueKey: `${u.id}_${l.rowIndex}`
                });
              });
            }
          } catch (e) {
            console.error(`Error fetching ${u.name}:`, e);
          }
        })
      );
      setAllTeamLeads(combined);
      if (loggedInCaller.role === "admin") {
        setLeads(combined);
      } else {
        setLeads(combined.filter((l) => l._callerId === loggedInCaller.id));
      }
    } catch (err) {
      console.error("Sheet fetch error:", err);
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const fetchSavedQuotations = async () => {
    setLoadingQuotes(true);
    try {
      const urls = [
        CALLER_PROFILES.piyush.sheetApiUrl,
        CALLER_PROFILES.garv.sheetApiUrl
      ].filter(Boolean);

      const allQuotes = [];
      const seenQuoteNos = new Set();

      await Promise.all(
        urls.map(async (baseUrl) => {
          try {
            const sep = baseUrl.includes("?") ? "&" : "?";
            const res = await fetch(`${baseUrl}${sep}action=get_quotations`);
            const data = await res.json();
            if (data && data.status === "success" && Array.isArray(data.quotations)) {
              data.quotations.forEach((q, idx) => {
                const quoteNoStr = String(q.quoteNo || `sheet-${idx}`);
                const dedupKey = `${quoteNoStr}`;
                if (seenQuoteNos.has(dedupKey)) return;
                seenQuoteNos.add(dedupKey);
                let parsedItems = [];
                try {
                  parsedItems = typeof q.itemsJson === "string" ? JSON.parse(q.itemsJson || "[]") : (Array.isArray(q.items) ? q.items : []);
                } catch (e) {}
                allQuotes.push({
                  id: quoteNoStr,
                  quoteNo: quoteNoStr,
                  createdAt: String(q.createdAt || ""),
                  date: (q.date && String(q.date).includes("T")) ? normalizeSheetDate(q.date) : String(q.date || ""),
                  callerId: String(q.callerId || ""),
                  callerName: String(q.callerName || ""),
                  customerName: String(q.customerName || "Valued Buyer"),
                  businessName: String(q.businessName || ""),
                  customerPhone: String(q.customerPhone || ""),
                  altPhone: String(q.altPhone || ""),
                  customerAddress: String(q.customerAddress || ""),
                  idType: String(q.idType || "GST"),
                  idNumber: String(q.idNumber || ""),
                  taxMode: String(q.taxMode || "AUTO"),
                  itemsSummary: String(q.itemsSummary || ""),
                  items: parsedItems,
                  packagingCharges: Number(q.packagingCharges) || 0,
                  courierCharges: Number(q.courierCharges) || 0,
                  totalAmount: Number(q.totalAmount) || 0,
                  status: String(q.status || "Pending"),
                });
              });
            }
          } catch (e) {
            console.warn("Sheet quotations fetch error:", e);
          }
        })
      );

      // Merge with localStorage cached quotes (keeps latest caller edits & Confirmed flags intact)
      let cached = [];
      try { cached = JSON.parse(localStorage.getItem("khushali_saved_quotations") || "[]"); } catch (e) {}

      if (allQuotes.length > 0) {
        const mergedMap = new Map();
        allQuotes.forEach((q) => mergedMap.set(q.quoteNo, q));
        cached.forEach((cq) => {
          const existing = mergedMap.get(cq.quoteNo);
          if (!existing) {
            mergedMap.set(cq.quoteNo, cq);
          } else if (String(cq.updatedAt || cq.createdAt || "") > String(existing.updatedAt || existing.createdAt || "")) {
            mergedMap.set(cq.quoteNo, { ...existing, ...cq });
          } else if (cq.status === "Confirmed" && existing.status !== "Confirmed") {
            mergedMap.set(cq.quoteNo, { ...existing, status: "Confirmed", invoiceNo: cq.invoiceNo });
          }
        });
        const mergedList = Array.from(mergedMap.values()).sort((a, b) =>
          String(b.updatedAt || b.createdAt || "").localeCompare(String(a.updatedAt || a.createdAt || ""))
        );
        setSavedQuotations(mergedList);
        try { localStorage.setItem("khushali_saved_quotations", JSON.stringify(mergedList)); } catch (e) {}
      } else if (cached.length > 0) {
        setSavedQuotations(cached);
      }
    } catch (err) {
      console.warn("Quotations fetch error:", err);
      try {
        const cached = JSON.parse(localStorage.getItem("khushali_saved_quotations") || "[]");
        if (cached.length > 0) setSavedQuotations(cached);
      } catch (e) {}
    } finally {
      setLoadingQuotes(false);
    }
  };

  useEffect(() => {
    if (loggedInCaller) {
      fetchCallerSheet();
      fetchSavedQuotations();
      fetchSalesCrmCustomers();
      fetchLiveStockFromFirebase();
    }
  }, [loggedInCaller]);

  // 🔄 SMART CLIENT-SIDE + GOOGLE SHEET DUPLICATE MERGER (FIXED!)
  const handleMergeDuplicatesNow = async () => {
    if (!loggedInCaller) return;
    setMerging(true);
    try {
      const mergeListByPhone = (sourceList) => {
        const phoneMap = new Map();
        const nonPhone = [];
        let mergedCount = 0;

        sourceList.forEach((lead) => {
          const norm = normalizePhone10(lead["Number"] || lead["Contact Number"]);
          if (!norm || norm.length < 8) {
            nonPhone.push(lead);
            return;
          }
          if (!phoneMap.has(norm)) {
            phoneMap.set(norm, { ...lead });
          } else {
            mergedCount += 1;
            const primary = phoneMap.get(norm);
            const combined = { ...primary };

            // Keep richest non-empty identity/profile fields
            if (!String(combined["Name"] || "").trim() && lead["Name"]) combined["Name"] = lead["Name"];
            if (!String(combined["Business_Name"] || "").trim() && lead["Business_Name"]) combined["Business_Name"] = lead["Business_Name"];
            if (!String(combined["Alternate_Number"] || "").trim() && lead["Alternate_Number"]) combined["Alternate_Number"] = lead["Alternate_Number"];
            if (String(lead["City"] || "").length > String(combined["City"] || "").length) combined["City"] = lead["City"];
            if (!String(combined["सर आपका बजट कितना है?"] || "").trim() && lead["सर आपका बजट कितना है?"]) {
              combined["सर आपका बजट कितना है?"] = lead["सर आपका बजट कितना है?"];
            }
            if (lead["आपको कौन कौनसे chemical चाहिए?"] && !String(combined["आपको कौन कौनसे chemical चाहिए?"] || "").includes(String(lead["आपको कौन कौनसे chemical चाहिए?"]))) {
              combined["आपको कौन कौनसे chemical चाहिए?"] = [combined["आपको कौन कौनसे chemical चाहिए?"], lead["आपको कौन कौनसे chemical चाहिए?"]].filter(Boolean).join(", ");
            }
            // Merge all Day 1..21 notes cleanly without duplicates
            FOLLOWUP_FLOW.forEach((f) => {
              const a = String(combined[f.noteCol] || "").trim();
              const b = String(lead[f.noteCol] || "").trim();
              if (b && !a.includes(b)) {
                combined[f.noteCol] = a ? `${a} | ${b}` : b;
              }
            });
            // Keep Order Confirmed status if either row has it
            if (lead["Call_Status"] === "Order Confirmed" && combined["Call_Status"] !== "Order Confirmed") {
              combined["Call_Status"] = "Order Confirmed";
              combined["Order_Amount"] = Math.max(Number(combined["Order_Amount"] || 0), Number(lead["Order_Amount"] || 0));
              combined["Order_Date"] = lead["Order_Date"] || combined["Order_Date"];
              combined["Current_Stage"] = "CLOSED";
              combined["Next_Call_Date"] = "CLOSED";
            }
            // Keep latest Last_Call_Date
            const lcA = normalizeSheetDate(combined["Last_Call_Date"]);
            const lcB = normalizeSheetDate(lead["Last_Call_Date"]);
            if (lcB && (!lcA || lcB > lcA)) combined["Last_Call_Date"] = lcB;

            phoneMap.set(norm, combined);
          }
        });

        return { merged: [...Array.from(phoneMap.values()), ...nonPhone], mergedCount };
      };

      const teamResult = mergeListByPhone(allTeamLeads);
      const visibleResult = loggedInCaller.role === "admin"
        ? teamResult
        : {
            merged: teamResult.merged.filter((l) => l._callerId === loggedInCaller.id),
            mergedCount: mergeListByPhone(leads).mergedCount
          };

      setAllTeamLeads(teamResult.merged);
      setLeads(visibleResult.merged);

      // Also trigger backend Apps Script merge in background if online
      if (typeof navigator === "undefined" || navigator.onLine) {
        const urlsToMerge = [
          CALLER_PROFILES.piyush.sheetApiUrl,
          CALLER_PROFILES.garv.sheetApiUrl
        ].filter(Boolean);

        await Promise.allSettled(
          urlsToMerge.map((url) =>
            fetch(url, {
              method: "POST",
              mode: "no-cors",
              headers: { "Content-Type": "text/plain;charset=utf-8" },
              body: JSON.stringify({ action: "merge_duplicates" }),
            })
          )
        );
      }

      if (teamResult.mergedCount > 0) {
        alert(`✅ ${teamResult.mergedCount} duplicate contact(s) safely merge ho gaye hain (saare Day 1-21 notes preserve hue hain) aur Google Sheets me bhi sync bhej diya gaya hai!`);
      } else {
        alert("✅ Abhi list me koi duplicate mobile number nahi mila! Google Sheet ko bhi merge signal bhej diya gaya hai.");
      }
    } catch (err) {
      alert("Merge karne me error aaya: " + err.message);
    } finally {
      setMerging(false);
    }
  };

  // 💬 WHATSAPP QUOTATION HELPERS
  const openQuotationModal = (lead = null) => {
    setEditingQuoteNo(null);
    setEditingQuoteCreatedAt(null);
    if (lead) {
      setQuoteCustomerName(String(lead["Name"] || ""));
      setQuoteBusinessName(String(lead["Business_Name"] || lead["Business Name"] || ""));
      setQuoteCustomerPhone(String(lead["Number"] || lead["Contact Number"] || "").replace(/[^0-9]/g, ""));
      setQuoteAltPhone(String(lead["Alternate_Number"] || lead["Alt Number"] || "").replace(/[^0-9]/g, ""));
      setQuoteCustomerCity(String(lead["City"] || ""));
      setQuoteIdType(lead["ID_Type"] === "AADHAR" ? "AADHAR" : "GST");
      setQuoteIdNumber(String(lead["ID_Number"] || lead["GSTIN"] || lead["Aadhar"] || ""));
    } else {
      setQuoteCustomerName("");
      setQuoteBusinessName("");
      setQuoteCustomerPhone("");
      setQuoteAltPhone("");
      setQuoteCustomerCity("");
      setQuoteIdType("GST");
      setQuoteIdNumber("");
    }
    setQuoteTaxMode("AUTO");
    setQuotePackagingCharges("");
    setQuoteCourierCharges("");
    setShowQuoteAutofill(false);
    setLastSavedQuoteSig("");
    setQuoteSavedMsg("");
    // Fresh blank quantity + 5kg rate by default for new quotations
    setQuoteItems([
      { id: Date.now() + 1, itemType: "CHEMICAL", productName: PRODUCT_CATALOG[3].name, flavour: PRODUCT_CATALOG[3].flavours[0], tier: "tier5", qty: "", unit: "kg", customPrice: PRODUCT_CATALOG[3].rates.tier5 },
      { id: Date.now() + 2, itemType: "CHEMICAL", productName: PRODUCT_CATALOG[0].name, flavour: PRODUCT_CATALOG[0].flavours[0], tier: "tier5", qty: "", unit: "kg", customPrice: PRODUCT_CATALOG[0].rates.tier5 }
    ]);
    setQuoteModalOpen(true);
  };

  const saveCurrentQuotationToCloud = async (customQuoteNo = null, forceUpdate = false) => {
    if (!loggedInCaller) return null;
    const activeQuoteNo = customQuoteNo || editingQuoteNo || ("QT-" + Date.now().toString().slice(-4));
    const isEditingExisting = Boolean(editingQuoteNo && activeQuoteNo === editingQuoteNo);

    const sig = JSON.stringify({
      qNo: activeQuoteNo,
      n: quoteCustomerName,
      bn: quoteBusinessName,
      p: quoteCustomerPhone,
      ap: quoteAltPhone,
      a: quoteCustomerCity,
      idT: quoteIdType,
      idN: quoteIdNumber,
      pkg: quoteSummary.packagingCharges,
      cur: quoteSummary.courierCharges,
      rows: quoteSummary.rows.map(r => [r.productName, r.flavour, r.qty, r.price])
    });
    if (!forceUpdate && sig === lastSavedQuoteSig) return activeQuoteNo;
    setLastSavedQuoteSig(sig);

    const nowObj = new Date();
    const nowIso = nowObj.toISOString();
    const dateStr = `${String(nowObj.getDate()).padStart(2, "0")}-${String(nowObj.getMonth() + 1).padStart(2, "0")}-${nowObj.getFullYear()}`;
    const itemsSummary = quoteSummary.rows
      .filter(r => r.productName || r.qty > 0)
      .map(r => {
        const flav = r.flavour && !String(r.flavour).startsWith("Standard") ? ` (${r.flavour})` : "";
        return `${r.qty || 0} ${r.unit} x ${r.productName}${flav}`;
      }).join(", ");

    // Keep autofill customer cache synced with GST/Aadhar/Business Name/Alt Phone/Address
    upsertCustomerProfileCache({
      name: quoteCustomerName,
      businessName: quoteBusinessName,
      phone: quoteCustomerPhone,
      altPhone: quoteAltPhone,
      address: quoteCustomerCity,
      idType: quoteIdType,
      idNumber: quoteIdNumber
    });

    const localObj = {
      id: activeQuoteNo,
      quoteNo: activeQuoteNo,
      createdAt: isEditingExisting ? (editingQuoteCreatedAt || nowIso) : nowIso,
      updatedAt: nowIso,
      date: dateStr,
      callerId: loggedInCaller.id,
      callerName: loggedInCaller.name,
      customerName: quoteCustomerName || "Valued Buyer",
      businessName: quoteBusinessName || "",
      customerPhone: quoteCustomerPhone || "",
      altPhone: quoteAltPhone || "",
      customerAddress: quoteCustomerCity || "",
      idType: quoteIdType,
      idNumber: quoteIdNumber.trim(),
      taxMode: quoteTaxMode,
      itemsSummary,
      items: quoteSummary.rows,
      packagingCharges: quoteSummary.packagingCharges,
      courierCharges: quoteSummary.courierCharges,
      totalAmount: quoteSummary.totalAmount,
      status: "Pending"
    };

    // Replace in-place when editing existing quoteNo, otherwise prepend new quote
    setSavedQuotations((prev) => {
      const exists = prev.some((q) => q.quoteNo === activeQuoteNo);
      const next = exists
        ? prev.map((q) => (q.quoteNo === activeQuoteNo ? { ...q, ...localObj, status: q.status === "Confirmed" ? "Confirmed" : "Pending" } : q))
        : [localObj, ...prev];
      try { localStorage.setItem("khushali_saved_quotations", JSON.stringify(next)); } catch (e) {}
      return next;
    });

    if (!isEditingExisting) {
      setEditingQuoteNo(activeQuoteNo);
      setEditingQuoteCreatedAt(localObj.createdAt);
    }

    try {
      const targetQuoteSheetUrl = loggedInCaller.sheetApiUrl || CALLER_PROFILES.piyush.sheetApiUrl;
      if (!targetQuoteSheetUrl) {
        setQuoteSavedMsg(`✅ Quotation ${activeQuoteNo} locally ${isEditingExisting ? "update" : "save"} ho gaya!`);
        setTimeout(() => setQuoteSavedMsg(""), 3500);
        return activeQuoteNo;
      }

      // If updating an existing quotation, delete old row first so Apps Script stays 100% duplicate-free even without update_quotation handler
      if (isEditingExisting) {
        await fetch(targetQuoteSheetUrl, {
          method: "POST",
          mode: "no-cors",
          headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: JSON.stringify({
            action: "delete_quotation",
            quoteNo: activeQuoteNo,
            createdAt: editingQuoteCreatedAt || ""
          })
        });
      }

      await fetch(targetQuoteSheetUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          action: "save_quotation",
          quoteNo: activeQuoteNo,
          createdAt: localObj.createdAt,
          updatedAt: nowIso,
          date: dateStr,
          callerId: localObj.callerId,
          callerName: localObj.callerName,
          customerName: localObj.customerName,
          businessName: localObj.businessName,
          customerPhone: localObj.customerPhone,
          altPhone: localObj.altPhone,
          customerAddress: localObj.customerAddress,
          idType: localObj.idType,
          idNumber: localObj.idNumber,
          taxMode: localObj.taxMode,
          itemsSummary,
          itemsJson: JSON.stringify(quoteSummary.rows),
          packagingCharges: quoteSummary.packagingCharges,
          courierCharges: quoteSummary.courierCharges,
          totalAmount: quoteSummary.totalAmount,
        })
      });

      setQuoteSavedMsg(`✅ Quotation ${activeQuoteNo} ${isEditingExisting ? "update" : "save"} ho gaya!`);
      setTimeout(() => setQuoteSavedMsg(""), 4000);
      setTimeout(() => { fetchSavedQuotations(); }, 1500);
    } catch (err) {
      console.warn("Google Sheet quotation save error:", err);
      setQuoteSavedMsg("⚠️ Sheet save error: " + err.message);
    }
    return activeQuoteNo;
  };

  const handleLoadSavedQuote = (q) => {
    setEditingQuoteNo(q.quoteNo || null);
    setEditingQuoteCreatedAt(q.createdAt || null);
    setQuoteCustomerName(String(q.customerName || ""));
    setQuoteBusinessName(String(q.businessName || ""));
    setQuoteCustomerPhone(String(q.customerPhone || ""));
    setQuoteAltPhone(String(q.altPhone || ""));
    setQuoteCustomerCity(String(q.customerAddress || ""));
    setQuoteIdType(q.idType === "AADHAR" ? "AADHAR" : "GST");
    setQuoteIdNumber(String(q.idNumber || ""));
    setQuoteTaxMode(q.taxMode || "AUTO");
    setQuotePackagingCharges(q.packagingCharges ? String(q.packagingCharges) : "");
    setQuoteCourierCharges(q.courierCharges ? String(q.courierCharges) : "");
    if (Array.isArray(q.items) && q.items.length > 0) {
      setQuoteItems(q.items.map((it, idx) => ({
        ...it,
        id: Date.now() + idx,
        qty: it.qty === 0 ? "" : (it.qty ?? ""),
        customPrice: it.customPrice ?? it.price ?? 0
      })));
    }
    setShowQuoteAutofill(false);
    setLastSavedQuoteSig("LOADED");
    setQuoteSavedMsg("");
    setQuoteModalOpen(true);
  };

  const handleDeleteQuotation = async (q) => {
    if (!window.confirm(`Kya aap quotation ${q.quoteNo} (${q.customerName}) ko delete karna chahte hain?`)) {
      return;
    }
    setSavedQuotations((prev) => {
      const next = prev.filter((item) => item.quoteNo !== q.quoteNo);
      try { localStorage.setItem("khushali_saved_quotations", JSON.stringify(next)); } catch (e) {}
      return next;
    });
    try {
      const urls = q.callerId && CALLER_PROFILES[q.callerId]?.sheetApiUrl
        ? [CALLER_PROFILES[q.callerId].sheetApiUrl]
        : [CALLER_PROFILES.piyush.sheetApiUrl, CALLER_PROFILES.garv.sheetApiUrl].filter(Boolean);

      await Promise.allSettled(
        urls.map((url) =>
          fetch(url, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({
              action: "delete_quotation",
              quoteNo: q.quoteNo,
              createdAt: q.createdAt
            })
          })
        )
      );
    } catch (err) {
      console.warn("Delete quotation error:", err);
    }
  };

  const handleOpenTaxInvoiceModal = (q) => {
    setTaxInvoiceModalQuote(q);
    setTaxInvoiceNumber(q.invoiceNo || String(Math.floor(100 + Math.random() * 900)));
    setTaxInvoiceDate(todayDate);
    setTaxInvoiceDiscount("");
    setTaxInvoiceCashback("");
    setTaxInvoicePaymentMode("Cash / UPI");
    setTaxInvoiceTaxMode(q.taxMode || "AUTO");
  };

  // Pre-GST item math + ZERO GST on packaging & delivery charges!
  const taxInvoiceSummary = useMemo(() => {
    if (!taxInvoiceModalQuote) {
      return {
        rows: [], itemsSubtotal: 0, itemsTaxableTotal: 0, itemsGstTotal: 0,
        packagingCharges: 0, courierCharges: 0, grossTotal: 0,
        discount: 0, cashback: 0, netPayable: 0, earnedPoints: 0
      };
    }
    const items = Array.isArray(taxInvoiceModalQuote.items) ? taxInvoiceModalQuote.items : [];
    let itemsSubtotal = 0;
    const rows = items.map((it) => {
      const qty = Number(it.qty) || 0;
      const price = Number(it.price ?? it.customPrice) || 0; // catalog rate incl. 18% GST
      const lineTotal = Math.round(qty * price * 100) / 100;
      const baseUnitPrice = price / 1.18;
      const rowTaxable = lineTotal / 1.18;
      const rowGst = lineTotal - rowTaxable;
      itemsSubtotal += lineTotal;
      return { ...it, qty, price, lineTotal, baseUnitPrice, rowTaxable, rowGst };
    });

    const packagingCharges = Number(taxInvoiceModalQuote.packagingCharges) || 0;
    const courierCharges = Number(taxInvoiceModalQuote.courierCharges) || 0;
    if (rows.length === 0 && Number(taxInvoiceModalQuote.totalAmount) > 0) {
      itemsSubtotal = Math.max(0, Number(taxInvoiceModalQuote.totalAmount) - packagingCharges - courierCharges);
    }

    // GST applies ONLY on items — NEVER on packaging or delivery/courier charges!
    const itemsTaxableTotal = itemsSubtotal / 1.18;
    const itemsGstTotal = itemsSubtotal - itemsTaxableTotal;
    const grossTotal = itemsSubtotal + packagingCharges + courierCharges;
    const discount = Math.max(0, Math.round(Number(taxInvoiceDiscount) || 0));
    const cashback = Math.max(0, Math.round(Number(taxInvoiceCashback) || 0));
    const netPayable = Math.max(0, Math.round(grossTotal - discount - cashback));
    const earnedPoints = Math.floor(netPayable * 0.01);

    return {
      rows, itemsSubtotal, itemsTaxableTotal, itemsGstTotal,
      packagingCharges, courierCharges, grossTotal,
      discount, cashback, netPayable, earnedPoints
    };
  }, [taxInvoiceModalQuote, taxInvoiceDiscount, taxInvoiceCashback]);

  // Mark quotation as Order Confirmed so it IMMEDIATELY shows in Daily Orders ("Aaj Ke Orders") + Scorecard!
  const handleConfirmOrderFromQuote = async (q, invNo, invDate, netAmount) => {
    if (!q) return;
    setConfirmingOrder(true);
    try {
      const targetDate = invDate || todayDate;
      const finalNet = Math.round(Number(netAmount) || 0);
      const phoneNorm = normalizePhone10(q.customerPhone);
      const nowTime = new Date().toTimeString().slice(0, 5);
      const orderNote = `[${targetDate} ${nowTime}] [ORDER: ₹${finalNet}] Ref Inv #${invNo} (${q.quoteNo}) | ${q.itemsSummary || ""}`;

      // 1. Update saved quotation badge to Confirmed
      setSavedQuotations((prev) => {
        const next = prev.map((item) =>
          item.quoteNo === q.quoteNo
            ? { ...item, status: "Confirmed", invoiceNo: invNo, confirmedDate: targetDate, confirmedAmount: finalNet }
            : item
        );
        try { localStorage.setItem("khushali_saved_quotations", JSON.stringify(next)); } catch (e) {}
        return next;
      });

      // 2. Persist in confirmed orders cache
      const orderCacheEntry = {
        quoteNo: q.quoteNo,
        invoiceNo: invNo,
        customerName: q.customerName,
        phone: q.customerPhone,
        callerId: q.callerId || "piyush",
        amount: finalNet,
        date: targetDate,
        itemsSummary: q.itemsSummary || ""
      };
      setConfirmedOrdersCache((prev) => {
        const filtered = prev.filter((o) => o.quoteNo !== q.quoteNo);
        const next = [orderCacheEntry, ...filtered];
        try { localStorage.setItem("khushali_confirmed_orders", JSON.stringify(next.slice(0, 200))); } catch (e) {}
        return next.slice(0, 200);
      });

      // 3. Find matching lead in allTeamLeads/leads and update to Order Confirmed
      const existingLead = allTeamLeads.find((l) =>
        phoneNorm.length >= 8 && normalizePhone10(l["Number"] || l["Contact Number"]) === phoneNorm
      );

      if (existingLead) {
        const targetSheetUrl = existingLead._sheetUrl || CALLER_PROFILES[existingLead._callerId]?.sheetApiUrl;
        const updatedLead = {
          ...existingLead,
          Call_Status: "Order Confirmed",
          Current_Stage: "CLOSED",
          Next_Call_Date: "CLOSED",
          Next_Call_Time: "",
          Last_Call_Date: targetDate,
          Order_Date: targetDate,
          Order_Amount: finalNet,
          Day_1_Note: existingLead.Day_1_Note ? `${existingLead.Day_1_Note} | ${orderNote}` : orderNote
        };

        setLeads((prev) => prev.map((it) => (it._uniqueKey === existingLead._uniqueKey ? updatedLead : it)));
        setAllTeamLeads((prev) => prev.map((it) => (it._uniqueKey === existingLead._uniqueKey ? updatedLead : it)));

        if (targetSheetUrl && existingLead.rowIndex && !isNaN(Number(existingLead.rowIndex))) {
          await fetch(targetSheetUrl, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({
              action: "update_call",
              rowIndex: Number(existingLead.rowIndex),
              nextStage: "CLOSED",
              nextCallDate: "CLOSED",
              nextCallTime: "",
              lastCallDate: targetDate,
              callStatus: "Order Confirmed",
              orderAmount: finalNet,
              stageNoteColumn: "Day_1_Note",
              note: orderNote
            })
          });
        }
      } else {
        // Add directly as a Confirmed Order lead row so it appears in "Aaj Ke Orders" immediately
        const targetCallerId = q.callerId && CALLER_PROFILES[q.callerId] ? q.callerId : "piyush";
        const targetCallerObj = CALLER_PROFILES[targetCallerId];
        const newRowIdx = Date.now() % 100000;
        const newConfirmedLead = {
          rowIndex: newRowIdx,
          _callerId: targetCallerObj.id,
          _callerName: targetCallerObj.name,
          _sheetUrl: targetCallerObj.sheetApiUrl,
          _uniqueKey: `${targetCallerObj.id}_ord_${q.quoteNo}`,
          Timestamp: new Date().toISOString(),
          Day_1_Date: targetDate,
          Last_Call_Date: targetDate,
          Order_Date: targetDate,
          Name: q.customerName || "Buyer",
          Business_Name: q.businessName || "",
          Number: q.customerPhone || "",
          "Contact Number": q.customerPhone || "",
          Alternate_Number: q.altPhone || "",
          City: q.customerAddress || "",
          "आपको कौन कौनसे chemical चाहिए?": q.itemsSummary || "",
          Current_Stage: "CLOSED",
          Next_Call_Date: "CLOSED",
          Call_Status: "Order Confirmed",
          Order_Amount: finalNet,
          Day_1_Note: orderNote
        };

        setAllTeamLeads((prev) => [newConfirmedLead, ...prev]);
        setLeads((prev) => [newConfirmedLead, ...prev]);

        if (targetCallerObj.sheetApiUrl) {
          await fetch(targetCallerObj.sheetApiUrl, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({ action: "add_lead", ...newConfirmedLead })
          });
        }
      }
    } catch (err) {
      console.warn("Confirm order sync error:", err);
    } finally {
      setConfirmingOrder(false);
    }
  };

  // Shared helper to load jsPDF + autoTable + QRCode
  const loadPdfLibrariesAndQr = async (upiUrl) => {
    const loadScript = (src) =>
      new Promise((resolve, reject) => {
        if (document.querySelector(`script[src="${src}"]`)) return resolve();
        const s = document.createElement("script");
        s.src = src;
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
      });

    await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
    await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js");
    let qrDataUrl = "";
    try {
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js");
      if (window.QRCode) {
        const tmpDiv = document.createElement("div");
        tmpDiv.style.position = "fixed";
        tmpDiv.style.left = "-9999px";
        document.body.appendChild(tmpDiv);
        new window.QRCode(tmpDiv, {
          text: upiUrl,
          width: 240,
          height: 240,
          colorDark: "#000000",
          colorLight: "#ffffff",
          correctLevel: window.QRCode.CorrectLevel ? window.QRCode.CorrectLevel.M : 0
        });
        const qrCanvas = tmpDiv.querySelector("canvas");
        if (qrCanvas) qrDataUrl = qrCanvas.toDataURL("image/png");
        else {
          const qrImg = tmpDiv.querySelector("img");
          if (qrImg && qrImg.src) qrDataUrl = qrImg.src;
        }
        document.body.removeChild(tmpDiv);
      }
    } catch (qrErr) {}

    if (!qrDataUrl) {
      try {
        const qrRes = await fetch(`https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=4&data=${encodeURIComponent(upiUrl)}`);
        if (qrRes.ok) {
          const blob = await qrRes.blob();
          qrDataUrl = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result || "");
            reader.readAsDataURL(blob);
          });
        }
      } catch (fallbackErr) {}
    }

    return qrDataUrl;
  };

  // Shared Invoice PDF Builder (Makes Performa Invoice look IDENTICAL to Tax Invoice, with pre-GST rates & 0% GST on packaging/delivery)
  const buildInvoicePdfDocument = async ({
    docTitle,
    docNoLabel,
    docNo,
    dateStr,
    paymentModeText,
    customerName,
    businessName,
    customerPhone,
    altPhone,
    customerAddress,
    idType,
    idNumber,
    isRajasthan,
    rows,
    itemsSubtotal,
    itemsTaxableTotal,
    itemsGstTotal,
    packagingCharges,
    courierCharges,
    discount = 0,
    cashback = 0,
    netPayable,
    extraNoteLeft = "",
    filename
  }) => {
    const fmt = (n) => Number(n || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const halfGst = itemsGstTotal / 2;
    const totalQty = rows.reduce((s, r) => s + (Number(r.qty) || 0), 0);
    const upiId = "khushalichemical@idfcbank";
    const upiAmount = Number(netPayable || 0).toFixed(2);
    const upiUrl = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent("M/S KHUSHALI CHEMICAL")}&am=${upiAmount}&cu=INR&tn=${encodeURIComponent(docTitle + " " + docNo)}`;

    const qrDataUrl = await loadPdfLibrariesAndQr(upiUrl);
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
    const pageW = doc.internal.pageSize.getWidth();
    const margin = 10;
    const contentW = pageW - margin * 2;
    let y = 12;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(15, 23, 42);
    doc.text(docTitle, pageW / 2, y, { align: "center" });
    y += 4;

    const billNameLine = businessName
      ? `${businessName}\nAttn: ${customerName || "Valued Buyer"}`
      : `${customerName || "Valued Buyer"}`;
    const idLabel = idNumber ? `\n${idType === "AADHAR" ? "Aadhar No." : "GSTIN"}: ${idNumber}` : "";
    const phoneLine = customerPhone
      ? `\nContact No.: ${customerPhone}${altPhone ? ` / ${altPhone}` : ""}`
      : altPhone
      ? `\nContact No.: ${altPhone}`
      : "";

    doc.autoTable({
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      styles: { font: "helvetica", fontSize: 8.5, textColor: [15, 23, 42], lineColor: [51, 65, 85], lineWidth: 0.25, cellPadding: 2.5 },
      body: [
        [
          {
            content: "KHUSHALI CHEMICAL\nPhone no.: 9216273399 / 8905878950\nEmail: khushalichemical@gmail.com\nGSTIN: 08PBDPS5444B1ZD\nState: 08-Rajasthan",
            rowSpan: 2,
            styles: { fontStyle: "bold", valign: "top", cellWidth: contentW * 0.58 }
          },
          {
            content: `${docNoLabel}\n${docNo}`,
            styles: { valign: "top", cellWidth: contentW * 0.21, fontStyle: "bold" }
          },
          {
            content: `Date\n${dateStr}`,
            styles: { valign: "top", cellWidth: contentW * 0.21, fontStyle: "bold" }
          }
        ],
        [
          {
            content: paymentModeText ? `Payment Mode\n${paymentModeText}` : `Validity\n7 Days`,
            styles: { valign: "top" }
          },
          {
            content: `GST Mode\n${isRajasthan ? "CGST+SGST (9+9%)" : "IGST (18%)"}`,
            styles: { valign: "top" }
          }
        ],
        [
          {
            content: `Bill To:\n${billNameLine}\nAddress: ${customerAddress || "India"}${idLabel}${phoneLine}`,
            colSpan: 3,
            styles: { fontStyle: "bold" }
          }
        ]
      ]
    });

    y = doc.lastAutoTable.finalY;

    // Item rows strictly showing PRE-GST unit rate, item GST (18%), and PRE-GST line amount
    const itemBody = rows.length > 0
      ? rows.map((r, idx) => {
          const flavLabel = r.flavour && !String(r.flavour).startsWith("Standard") ? ` (${r.flavour})` : "";
          const baseUnitPrice = (Number(r.price) || 0) / 1.18;
          const rowLineIncl = (Number(r.lineTotal) || 0);
          const rowTaxable = rowLineIncl / 1.18;
          const rowGst = rowLineIncl - rowTaxable;
          return [
            String(idx + 1),
            `${r.productName}${flavLabel}`,
            String(r.qty || 0),
            r.unit === "kg" ? "Kg" : r.unit === "kit" ? "Kit" : r.unit === "ltr" ? "Ltr" : r.unit === "pac" ? "Pac" : "Pcs",
            `Rs. ${fmt(baseUnitPrice)}`,
            `Rs. ${fmt(rowGst)} (18%)`,
            `Rs. ${fmt(rowTaxable)}`
          ];
        })
      : [["1", "Chemical Order", "1", "Lot", `Rs. ${fmt(itemsTaxableTotal)}`, `Rs. ${fmt(itemsGstTotal)} (18%)`, `Rs. ${fmt(itemsTaxableTotal)}`]];

    itemBody.push([
      { content: "Items Total (Before Tax)", colSpan: 2, styles: { fontStyle: "bold" } },
      { content: String(totalQty || 0), styles: { fontStyle: "bold", halign: "right" } },
      "",
      "",
      { content: `Rs. ${fmt(itemsGstTotal)}`, styles: { fontStyle: "bold", halign: "right" } },
      { content: `Rs. ${fmt(itemsTaxableTotal)}`, styles: { fontStyle: "bold", halign: "right" } }
    ]);

    doc.autoTable({
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: "bold", fontSize: 8, lineColor: [51, 65, 85], lineWidth: 0.25 },
      styles: { font: "helvetica", fontSize: 8, textColor: [15, 23, 42], lineColor: [51, 65, 85], lineWidth: 0.25, cellPadding: 2 },
      columnStyles: {
        0: { halign: "center", cellWidth: 9 },
        1: { halign: "left", cellWidth: contentW - 103 },
        2: { halign: "right", cellWidth: 14 },
        3: { halign: "center", cellWidth: 12 },
        4: { halign: "right", cellWidth: 22 },
        5: { halign: "right", cellWidth: 24 },
        6: { halign: "right", cellWidth: 22 }
      },
      head: [["#", "Item Name", "Qty", "Unit", "Price/Unit", "GST (18%)", "Amount (Pre-GST)"]],
      body: itemBody
    });

    y = doc.lastAutoTable.finalY;

    // GST strictly on items; Packaging & Delivery added AFTER tax (0% GST)
    const amtLines = [`Items Taxable Value (Pre-GST): Rs. ${fmt(itemsTaxableTotal)}`];
    if (isRajasthan) {
      amtLines.push(`CGST (9% on Items): Rs. ${fmt(halfGst)}`);
      amtLines.push(`SGST (9% on Items): Rs. ${fmt(halfGst)}`);
    } else {
      amtLines.push(`IGST (18% on Items): Rs. ${fmt(itemsGstTotal)}`);
    }
    amtLines.push(`Items Sub Total (Incl. GST): Rs. ${fmt(itemsSubtotal)}`);
    if (packagingCharges > 0) amtLines.push(`Packaging Charges (0% GST): + Rs. ${fmt(packagingCharges)}`);
    if (courierCharges > 0) amtLines.push(`Delivery / Courier Charges (0% GST): + Rs. ${fmt(courierCharges)}`);
    if (discount > 0) amtLines.push(`Discount: - Rs. ${fmt(discount)}`);
    if (cashback > 0) amtLines.push(`Cashback Points Redeemed: - Rs. ${fmt(cashback)}`);
    amtLines.push(`Grand Total Payable: Rs. ${fmt(netPayable)}`);

    doc.autoTable({
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      styles: { font: "helvetica", fontSize: 8.5, textColor: [15, 23, 42], lineColor: [51, 65, 85], lineWidth: 0.25, cellPadding: 2.5 },
      body: [
        [
          {
            content: `Invoice Amount In Words:\n${numberToIndianWords(netPayable)}${extraNoteLeft ? `\n\n${extraNoteLeft}` : ""}`,
            styles: { cellWidth: contentW * 0.48, fontStyle: "bold", valign: "top" }
          },
          {
            content: amtLines.join("\n"),
            styles: { cellWidth: contentW * 0.52, halign: "right", fontStyle: "bold", valign: "top" }
          }
        ]
      ]
    });

    y = doc.lastAutoTable.finalY;

    const gstRow = isRajasthan
      ? [`Rs. ${fmt(itemsTaxableTotal)}`, "-", "-", "9.0%", `Rs. ${fmt(halfGst)}`, "9.0%", `Rs. ${fmt(halfGst)}`, `Rs. ${fmt(itemsGstTotal)}`]
      : [`Rs. ${fmt(itemsTaxableTotal)}`, "18.0%", `Rs. ${fmt(itemsGstTotal)}`, "-", "-", "-", "-", `Rs. ${fmt(itemsGstTotal)}`];

    doc.autoTable({
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      headStyles: { fillColor: [241, 245, 249], textColor: [15, 23, 42], fontStyle: "bold", fontSize: 7.5, halign: "center", lineColor: [51, 65, 85], lineWidth: 0.25 },
      styles: { font: "helvetica", fontSize: 7.5, textColor: [15, 23, 42], lineColor: [51, 65, 85], lineWidth: 0.25, cellPadding: 1.8, halign: "right" },
      head: [["Taxable Amt (Items)", "IGST %", "IGST Amt", "CGST %", "CGST Amt", "SGST %", "SGST Amt", "Total Tax"]],
      body: [gstRow]
    });

    y = doc.lastAutoTable.finalY;

    doc.autoTable({
      startY: y,
      margin: { left: margin, right: margin },
      theme: "grid",
      styles: { font: "helvetica", fontSize: 8, textColor: [15, 23, 42], lineColor: [51, 65, 85], lineWidth: 0.25, cellPadding: 2.5 },
      body: [
        [
          {
            content: "Bank Details:\nName: M/S KHUSHALI CHEMICAL\nBank Name: IDFC FIRST\nBranch: JAIPUR - JOHARI BAZAR BRANCH\nAccount No.: 79610970195\nIFSC: IDFB0043415\nSWIFT Code: IDFBINBBMUM\nUPI ID: khushalichemical@idfcbank",
            styles: { cellWidth: contentW * 0.42, valign: "top" }
          },
          {
            content: "Terms and Condition :\n1. Subject to Jaipur Jurisdiction.\n2. Goods once sold will not be taken back.\n3. E. & O. E.",
            styles: { cellWidth: contentW * 0.32, valign: "top" }
          },
          {
            content: "For: KHUSHALI CHEMICAL\n\n\nAuthorized Signatory",
            styles: { cellWidth: contentW * 0.26, halign: "center", valign: "bottom", fontStyle: "bold" }
          }
        ]
      ]
    });

    y = doc.lastAutoTable.finalY + 4;
    if (qrDataUrl) {
      const qrBoxH = 32;
      doc.setDrawColor(51, 65, 85);
      doc.setLineWidth(0.25);
      doc.rect(margin, y, contentW, qrBoxH);

      doc.addImage(qrDataUrl, "PNG", margin + 3, y + 2, 28, 28);
      doc.link(margin + 3, y + 2, 28, 28, { url: upiUrl });

      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text(`Scan & Pay Rs. ${fmt(netPayable)} via UPI`, margin + 35, y + 9);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      doc.text(`UPI ID: ${upiId}`, margin + 35, y + 15);
      doc.text(`Payee: M/S KHUSHALI CHEMICAL (IDFC FIRST)`, margin + 35, y + 20);
      doc.text(`Supported Apps: GPay, PhonePe, Paytm, BHIM & all UPI apps`, margin + 35, y + 25);
    }

    doc.save(filename);
  };

  const handleDownloadTaxInvoicePDF = async () => {
    if (!taxInvoiceModalQuote) return;
    if (!String(taxInvoiceNumber || "").trim()) {
      alert("Kripya Tax Invoice Number enter karein!");
      return;
    }
    setDownloadingTaxPdf(true);
    const invNo = String(taxInvoiceNumber).trim();
    const dParts = (taxInvoiceDate || todayDate).split("-");
    const dateStr = dParts.length === 3 ? `${dParts[2]}-${dParts[1]}-${dParts[0]}` : taxInvoiceDate;
    const addr = taxInvoiceModalQuote.customerAddress || "India";
    const isRajasthan = taxInvoiceTaxMode === "AUTO" ? isRajasthanAddress(addr) : taxInvoiceTaxMode === "INTRA_RJ";
    const safeName = (taxInvoiceModalQuote.businessName || taxInvoiceModalQuote.customerName || "Buyer").replace(/[^a-zA-Z0-9_-]/g, "_");

    try {
      await buildInvoicePdfDocument({
        docTitle: "Tax Invoice",
        docNoLabel: "Invoice No.",
        docNo: invNo,
        dateStr,
        paymentModeText: taxInvoicePaymentMode,
        customerName: taxInvoiceModalQuote.customerName,
        businessName: taxInvoiceModalQuote.businessName,
        customerPhone: taxInvoiceModalQuote.customerPhone,
        altPhone: taxInvoiceModalQuote.altPhone,
        customerAddress: addr,
        idType: taxInvoiceModalQuote.idType,
        idNumber: taxInvoiceModalQuote.idNumber,
        isRajasthan,
        rows: taxInvoiceSummary.rows,
        itemsSubtotal: taxInvoiceSummary.itemsSubtotal,
        itemsTaxableTotal: taxInvoiceSummary.itemsTaxableTotal,
        itemsGstTotal: taxInvoiceSummary.itemsGstTotal,
        packagingCharges: taxInvoiceSummary.packagingCharges,
        courierCharges: taxInvoiceSummary.courierCharges,
        discount: taxInvoiceSummary.discount,
        cashback: taxInvoiceSummary.cashback,
        netPayable: taxInvoiceSummary.netPayable,
        extraNoteLeft: `Ref Quotation: ${taxInvoiceModalQuote.quoteNo || "—"} | Cashback Earned: ${taxInvoiceSummary.earnedPoints} pts`,
        filename: `Tax_Invoice_${invNo}_${safeName}_${dateStr}.pdf`
      });

      // Automatically confirm order & add to Daily Orders ("Aaj Ke Orders")
      await handleConfirmOrderFromQuote(taxInvoiceModalQuote, invNo, taxInvoiceDate, taxInvoiceSummary.netPayable);
    } catch (err) {
      alert("PDF generate karne me error aaya: " + err.message);
    } finally {
      setDownloadingTaxPdf(false);
    }
  };

  const addQuoteRow = (type = "CHEMICAL") => {
    if (type === "BOTTLE") {
      const b = BOTTLE_CATALOG[0];
      setQuoteItems(prev => [
        ...prev,
        { id: Date.now() + Math.random(), itemType: "BOTTLE", productName: b.name, flavour: "", tier: "pcs", qty: b.moq, unit: "pcs", customPrice: b.rate }
      ]);
    } else if (type === "KIT") {
      const k = STARTER_KITS_CATALOG[0];
      setQuoteItems(prev => [
        ...prev,
        { id: Date.now() + Math.random(), itemType: "KIT", productName: k.name, flavour: "Kit Only", tier: "kitOnly", qty: 1, unit: "kit", customPrice: k.kitRate }
      ]);
    } else if (type === "SAMPLE_KIT") {
      const sk = SAMPLE_KITS_CATALOG[0];
      setQuoteItems(prev => [
        ...prev,
        { id: Date.now() + Math.random(), itemType: "SAMPLE_KIT", productName: sk.name, flavour: "", selectedSamples: [], tier: "sample", qty: 1, unit: "kit", customPrice: sk.rate }
      ]);
    } else if (type === "CUSTOM") {
      setQuoteItems(prev => [
        ...prev,
        { id: Date.now() + Math.random(), itemType: "CUSTOM", productName: "", flavour: "", tier: "custom", qty: 1, unit: "pcs", customPrice: 0 }
      ]);
    } else {
      // Default 5kg rate & BLANK quantity!
      const p = PRODUCT_CATALOG[0];
      setQuoteItems(prev => [
        ...prev,
        { id: Date.now() + Math.random(), itemType: "CHEMICAL", productName: p.name, flavour: p.flavours[0] || "Standard", tier: "tier5", qty: "", unit: "kg", customPrice: p.rates.tier5 }
      ]);
    }
  };

  const updateQuoteRow = (rowId, patch) => {
    setQuoteItems(prev => prev.map(row => {
      if (row.id !== rowId) return row;
      const updated = { ...row, ...patch };

      if (patch.productName !== undefined) {
        if (updated.itemType === "BOTTLE") {
          const foundB = BOTTLE_CATALOG.find(b => b.name === patch.productName) || BOTTLE_CATALOG[0];
          updated.customPrice = foundB.rate;
          updated.unit = "pcs";
          updated.flavour = "";
        } else if (updated.itemType === "KIT") {
          const foundK = STARTER_KITS_CATALOG.find(k => k.name === patch.productName) || STARTER_KITS_CATALOG[0];
          const useStickers = updated.tier === "withStickers" && foundK.hasStickersOption;
          updated.customPrice = useStickers ? foundK.withStickersRate : foundK.kitRate;
          updated.unit = "kit";
          updated.flavour = useStickers ? "With Stickers" : "Kit Only";
          if (!foundK.hasStickersOption) updated.tier = "kitOnly";
        } else if (updated.itemType === "SAMPLE_KIT") {
          const foundSK = SAMPLE_KITS_CATALOG.find(s => s.name === patch.productName) || SAMPLE_KITS_CATALOG[0];
          updated.customPrice = foundSK.rate;
          updated.unit = "kit";
          if (foundSK.sampleLimit === 0) {
            updated.selectedSamples = [];
            updated.flavour = "All 100ml Samples Included";
          } else {
            const trimmed = (updated.selectedSamples || []).slice(0, foundSK.sampleLimit);
            updated.selectedSamples = trimmed;
            updated.flavour = trimmed.join(", ");
          }
        } else if (updated.itemType === "CUSTOM") {
          // Keep user's typed productName, unit, and customPrice intact
        } else {
          const foundP = PRODUCT_CATALOG.find(p => p.name === patch.productName) || PRODUCT_CATALOG[0];
          updated.customPrice = foundP.rates[updated.tier] || foundP.rates.tier5;
          updated.unit = "kg";
          updated.flavour = (foundP.flavours && foundP.flavours[0]) || "Standard";
        }
      }

      if (patch.tier && updated.itemType === "CHEMICAL") {
        const foundP = PRODUCT_CATALOG.find(p => p.name === updated.productName) || PRODUCT_CATALOG[0];
        updated.customPrice = foundP.rates[patch.tier] || foundP.rates.tier5;
      }

      if (patch.tier && updated.itemType === "KIT") {
        const foundK = STARTER_KITS_CATALOG.find(k => k.name === updated.productName) || STARTER_KITS_CATALOG[0];
        const useStickers = patch.tier === "withStickers" && foundK.hasStickersOption;
        updated.customPrice = useStickers ? foundK.withStickersRate : foundK.kitRate;
        updated.flavour = useStickers ? "With Stickers" : "Kit Only";
      }

      return updated;
    }));
  };

  const toggleSampleInKit = (rowId, sampleName, maxLimit) => {
    setQuoteItems(prev => prev.map(row => {
      if (row.id !== rowId) return row;
      const current = Array.isArray(row.selectedSamples) ? row.selectedSamples : [];
      let next;
      if (current.includes(sampleName)) {
        next = current.filter(s => s !== sampleName);
      } else {
        if (maxLimit > 0 && current.length >= maxLimit) return row;
        next = [...current, sampleName];
      }
      return {
        ...row,
        selectedSamples: next,
        flavour: next.join(", ")
      };
    }));
  };

  const removeQuoteRow = (rowId) => {
    setQuoteItems(prev => prev.filter(r => r.id !== rowId));
  };

  // Pre-GST item math + ZERO GST on Packaging & Delivery charges!
  const quoteSummary = useMemo(() => {
    let itemsSubtotal = 0;
    const rows = quoteItems.map(item => {
      const qty = Number(item.qty) || 0;
      const price = Number(item.customPrice) || 0; // Rate incl. 18% GST
      const lineTotal = Math.round(qty * price * 100) / 100;
      const baseUnitPrice = price / 1.18;
      const rowTaxable = lineTotal / 1.18;
      const rowGst = lineTotal - rowTaxable;
      itemsSubtotal += lineTotal;
      return { ...item, qty, price, lineTotal, baseUnitPrice, rowTaxable, rowGst };
    });
    const packagingCharges = Math.max(0, Math.round(Number(quotePackagingCharges) || 0));
    const courierCharges = Math.max(0, Math.round(Number(quoteCourierCharges) || 0));
    // GST ONLY on items — NEVER on packaging or courier!
    const itemsTaxableTotal = itemsSubtotal / 1.18;
    const itemsGstTotal = itemsSubtotal - itemsTaxableTotal;
    const totalAmount = Math.round(itemsSubtotal + packagingCharges + courierCharges);
    return {
      rows,
      itemsSubtotal: Math.round(itemsSubtotal * 100) / 100,
      itemsTaxableTotal: Math.round(itemsTaxableTotal * 100) / 100,
      itemsGstTotal: Math.round(itemsGstTotal * 100) / 100,
      packagingCharges,
      courierCharges,
      totalAmount,
      gstIncluded: Math.round(itemsGstTotal),
      taxableBase: Math.round(itemsTaxableTotal)
    };
  }, [quoteItems, quotePackagingCharges, quoteCourierCharges]);

  const generateQuotationWhatsAppMessage = () => {
    const lines = [
      "*KHUSHALI CHEMICALS - PERFORMA INVOICE*",
      "📍 Jaipur, Rajasthan | 📞 +91 8905878950",
      "GST: 08PBDPS5444B1ZD | Web: khushalichemical.com",
      "------------------------------------------",
      ...(quoteBusinessName.trim() ? [`*Business:* ${quoteBusinessName.trim()}`] : []),
      `*Client:* ${quoteCustomerName || "Valued Buyer"}`,
      ...(quoteAltPhone.trim() ? [`*Alt No.:* ${quoteAltPhone.trim()}`] : []),
      `*Address:* ${quoteCustomerCity || "India"}`,
      ...(quoteIdNumber.trim() ? [`*${quoteIdType === "AADHAR" ? "Aadhar No." : "GSTIN"}:* ${quoteIdNumber.trim()}`] : []),
      `*Date:* ${new Date().toLocaleDateString("en-IN")}`,
      "------------------------------------------",
      "*ORDER SUMMARY (Pre-GST Rates + 18% GST on Items):*"
    ];

    quoteSummary.rows.forEach((r, idx) => {
      const flavLabel = r.flavour && !String(r.flavour).startsWith("Standard") ? ` (${r.flavour})` : "";
      lines.push(`${idx + 1}. *${r.productName}${flavLabel}*`);
      lines.push(`   📦 Qty: ${r.qty || 0} ${r.unit} @ Rs.${r.baseUnitPrice.toFixed(2)}/${r.unit} (+18% GST)`);
      lines.push(`   👉 *Pre-GST Amt: Rs.${r.rowTaxable.toFixed(2)}*`);
    });

    lines.push("------------------------------------------");
    lines.push(`Items Taxable Value: Rs.${quoteSummary.itemsTaxableTotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
    lines.push(`GST (18% on Items): Rs.${quoteSummary.itemsGstTotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
    lines.push(`Items Total (Incl. GST): Rs.${quoteSummary.itemsSubtotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`);
    if (quoteSummary.packagingCharges > 0) lines.push(`📦 Packaging Charges (0% GST): Rs.${quoteSummary.packagingCharges.toLocaleString("en-IN")}`);
    if (quoteSummary.courierCharges > 0) lines.push(`🚚 Delivery / Courier Charges (0% GST): Rs.${quoteSummary.courierCharges.toLocaleString("en-IN")}`);
    lines.push(`💰 *GRAND TOTAL PAYABLE: Rs.${quoteSummary.totalAmount.toLocaleString("en-IN")}*`);
    lines.push("\nTo confirm this order, kindly reply to this message or call 8905878950.");

    return lines.join("\n");
  };

  const handleDownloadQuotationPDF = async () => {
    setDownloadingPdf(true);
    const activeQuoteNo = editingQuoteNo || ("QT-" + Date.now().toString().slice(-4));
    await saveCurrentQuotationToCloud(activeQuoteNo);
    const nowObj = new Date();
    const dateStr = `${String(nowObj.getDate()).padStart(2, "0")}-${String(nowObj.getMonth() + 1).padStart(2, "0")}-${nowObj.getFullYear()}`;
    const isRajasthan = quoteTaxMode === "AUTO" ? isRajasthanAddress(quoteCustomerCity) : quoteTaxMode === "INTRA_RJ";
    const safeName = (quoteBusinessName || quoteCustomerName || "Buyer").replace(/[^a-zA-Z0-9_-]/g, "_");

    try {
      await buildInvoicePdfDocument({
        docTitle: "Performa Invoice",
        docNoLabel: "PI No.",
        docNo: activeQuoteNo,
        dateStr,
        paymentModeText: "",
        customerName: quoteCustomerName,
        businessName: quoteBusinessName,
        customerPhone: quoteCustomerPhone,
        altPhone: quoteAltPhone,
        customerAddress: quoteCustomerCity,
        idType: quoteIdType,
        idNumber: quoteIdNumber.trim(),
        isRajasthan,
        rows: quoteSummary.rows,
        itemsSubtotal: quoteSummary.itemsSubtotal,
        itemsTaxableTotal: quoteSummary.itemsTaxableTotal,
        itemsGstTotal: quoteSummary.itemsGstTotal,
        packagingCharges: quoteSummary.packagingCharges,
        courierCharges: quoteSummary.courierCharges,
        discount: 0,
        cashback: 0,
        netPayable: quoteSummary.totalAmount,
        extraNoteLeft: "Note: This is a Performa Invoice. GST (18%) applies on items only; packaging & delivery charges have 0% GST.",
        filename: `Performa_Invoice_${activeQuoteNo}_${safeName}_${dateStr}.pdf`
      });
    } catch (err) {
      alert("PDF generate karne me error aaya: " + err.message);
    } finally {
      setDownloadingPdf(false);
    }
  };

  // Available Months Dropdown List
  const availableMonths = useMemo(() => {
    const monthSet = new Set([todayDate.slice(0, 7)]);
    leads.forEach((l) => {
      const d1 = l["Day_1_Date"] ? String(l["Day_1_Date"]).slice(0, 7) : "";
      const lc = l["Last_Call_Date"] ? String(l["Last_Call_Date"]).slice(0, 7) : "";
      const ts = l["Timestamp"] ? String(l["Timestamp"]).slice(0, 7) : "";
      if (/^\d{4}-\d{2}$/.test(d1)) monthSet.add(d1);
      if (/^\d{4}-\d{2}$/.test(lc)) monthSet.add(lc);
      if (/^\d{4}-\d{2}$/.test(ts)) monthSet.add(ts);
    });
    return Array.from(monthSet).sort((a, b) => b.localeCompare(a));
  }, [leads, todayDate]);

  // 📊 DAILY + MONTHLY PERFORMANCE & DATE-WISE BREAKDOWN
  const performanceStats = useMemo(() => {
    const calcForList = (list, targetRev = 15000) => {
      let callsCount = 0;
      let ordersCount = 0;
      let revenue = 0;
      let officeVisits = 0;
      let overdueCount = 0;

      let monthlyCalls = 0;
      let monthlyUniqueLeads = 0;
      let monthlyNewLeads = 0;
      let monthlyOrders = 0;
      let monthlyRevenue = 0;
      let monthlyOfficeVisits = 0;

      list.forEach((l) => {
        const status = l["Call_Status"] || "New";
        const isClosed = status === "Order Confirmed" || status === "Not Interested";
        const lastCall = normalizeSheetDate(l["Last_Call_Date"]);
        const nextDate = normalizeSheetDate(l["Next_Call_Date"]);
        const day1Date = normalizeSheetDate(l["Day_1_Date"]);
        const tsDate = normalizeSheetDate(l["Timestamp"]);
        const callDates = getLeadCallDates(l);
        const orderDate = getLeadOrderDate(l);

        if (lastCall === todayDate) {
          callsCount += 1;
        }
        if (status === "Order Confirmed" && orderDate === todayDate) {
          ordersCount += 1;
          revenue += parseFloat(l["Order_Amount"] || l["Amount"] || 0);
        }

        if (!isClosed && status === "Planning to Visit Office") officeVisits += 1;
        if (!isClosed && nextDate && nextDate < todayDate) overdueCount += 1;

        const callsInMonth = callDates.filter((d) => d.startsWith(selectedMonth)).length;
        if (callsInMonth > 0) {
          monthlyCalls += callsInMonth;
          monthlyUniqueLeads += 1;
        }

        const createdDate = day1Date || tsDate;
        if (createdDate && createdDate.startsWith(selectedMonth)) {
          monthlyNewLeads += 1;
        }

        if (status === "Order Confirmed" && orderDate && orderDate.startsWith(selectedMonth)) {
          monthlyOrders += 1;
          monthlyRevenue += parseFloat(l["Order_Amount"] || l["Amount"] || 0);
        }

        const allNotes = FOLLOWUP_FLOW.map((f) => String(l[f.noteCol] || "")).join(" ");
        if (
          (status === "Planning to Visit Office" && (nextDate.startsWith(selectedMonth) || lastCall.startsWith(selectedMonth))) ||
          allNotes.includes(`OFFICE VISIT: ${selectedMonth}`)
        ) {
          monthlyOfficeVisits += 1;
        }
      });

      const revProgress = Math.min(100, Math.round((revenue / targetRev) * 100));
      const monthlyConversionRate = monthlyUniqueLeads > 0 ? Math.round((monthlyOrders / monthlyUniqueLeads) * 100) : 0;

      return {
        callsCount,
        ordersCount,
        revenue,
        revProgress,
        officeVisits,
        overdueCount,
        totalLeads: list.length,
        monthlyCalls,
        monthlyUniqueLeads,
        monthlyNewLeads,
        monthlyOrders,
        monthlyRevenue,
        monthlyOfficeVisits,
        monthlyConversionRate
      };
    };

    const overall = calcForList(leads, loggedInCaller?.dailyTargetRevenue || 15000);
    const piyushStats = calcForList(leads.filter((l) => l._callerId === "piyush"), 15000);
    const garvStats = calcForList(leads.filter((l) => l._callerId === "garv"), 15000);

    const dailyMap = {};
    leads.forEach((l) => {
      const caller = l._callerId || "piyush";
      const status = l["Call_Status"] || "New";
      const callDates = getLeadCallDates(l);

      callDates.forEach((d) => {
        if (!d.startsWith(selectedMonth)) return;
        if (!dailyMap[d]) {
          dailyMap[d] = { date: d, piyushCalls: 0, garvCalls: 0, orders: 0, revenue: 0 };
        }
        if (caller === "piyush") dailyMap[d].piyushCalls += 1;
        if (caller === "garv") dailyMap[d].garvCalls += 1;
      });

      const lockedOrderDate = getLeadOrderDate(l);
      if (status === "Order Confirmed" && lockedOrderDate && lockedOrderDate.startsWith(selectedMonth)) {
        if (!dailyMap[lockedOrderDate]) {
          dailyMap[lockedOrderDate] = { date: lockedOrderDate, piyushCalls: 0, garvCalls: 0, orders: 0, revenue: 0 };
        }
        dailyMap[lockedOrderDate].orders += 1;
        dailyMap[lockedOrderDate].revenue += parseFloat(l["Order_Amount"] || l["Amount"] || 0);
      }
    });

    const dailyBreakdownList = Object.values(dailyMap).sort((a, b) => b.date.localeCompare(a.date));
    const monthlyMissionProgress = Math.min(100, Math.round((overall.monthlyRevenue / 1000000) * 100));

    return { overall, piyushStats, garvStats, dailyBreakdownList, monthlyMissionProgress };
  }, [leads, todayDate, loggedInCaller, selectedMonth]);

  // ALL TABS LIVE BADGE COUNTS (ordersToday uses locked orderDate!)
  const tabCounts = useMemo(() => {
    let today = 0;
    let calledToday = 0;
    let ordersToday = 0;
    let officeVisit = 0;
    let myOrders = 0;
    let overdue = 0;

    const baseList = loggedInCaller?.role === "admin" && adminCallerFilter !== "all"
      ? leads.filter(l => l._callerId === adminCallerFilter)
      : leads;

    baseList.forEach((l) => {
      const status = l["Call_Status"] || "New";
      const isClosed = status === "Order Confirmed" || status === "Not Interested";
      const nextDate = normalizeSheetDate(l["Next_Call_Date"]);
      const lastCall = normalizeSheetDate(l["Last_Call_Date"]);
      const orderDate = getLeadOrderDate(l);

      if (lastCall === todayDate) calledToday += 1;
      if (status === "Order Confirmed") {
        myOrders += 1;
        if (orderDate === todayDate) ordersToday += 1;
      }

      if (!isClosed) {
        if (status === "Planning to Visit Office") officeVisit += 1;

        if (!nextDate || nextDate === todayDate) today += 1;
        else if (nextDate < todayDate) overdue += 1;
      }
    });

    return { today, calledToday, ordersToday, myOrders, officeVisit, overdue, all: baseList.length };
  }, [leads, todayDate, loggedInCaller, adminCallerFilter]);

  // Safe filtered quotations for BOTH Caller & Admin (fixes blank-screen TypeError crash on numeric fields!)
  const filteredSavedQuotations = useMemo(() => {
    const s = String(quoteSearchQuery || "").toLowerCase().trim();
    return savedQuotations.filter((q) => {
      if (loggedInCaller?.role === "admin") {
        if (adminCallerFilter !== "all" && String(q.callerId || "") !== adminCallerFilter) return false;
      } else if (loggedInCaller) {
        if (q.callerId && String(q.callerId) !== loggedInCaller.id) return false;
      }
      if (!s) return true;
      return (
        String(q.customerName || "").toLowerCase().includes(s) ||
        String(q.businessName || "").toLowerCase().includes(s) ||
        String(q.customerPhone || "").toLowerCase().includes(s) ||
        String(q.altPhone || "").toLowerCase().includes(s) ||
        String(q.itemsSummary || "").toLowerCase().includes(s) ||
        String(q.quoteNo || "").toLowerCase().includes(s) ||
        String(q.customerAddress || "").toLowerCase().includes(s)
      );
    });
  }, [savedQuotations, quoteSearchQuery, loggedInCaller, adminCallerFilter]);

  const lowStockCount = useMemo(
    () => stockItems.filter((it) => it.qty <= it.minAlert).length,
    [stockItems]
  );

  // 🔔 TIME-BASED CALL POPUP ALARM + NEXT DUE CALL CHECKER
  useEffect(() => {
    if (!loggedInCaller || leads.length === 0) return;

    const checkScheduledAndUrgentCalls = () => {
      const { lead: nextLead, isAlarm } = findNextActionableLead(leads, snoozedKeys);

      if (!nextLead) {
        setSmartPopupLead(null);
        setShowSmartPopup(false);
        return;
      }

      if (isAlarm) {
        if (!smartPopupLead || smartPopupLead._uniqueKey !== nextLead._uniqueKey || !showSmartPopup) {
          playNotificationChime();
          setSmartPopupLead(nextLead);
          setShowSmartPopup(true);
          setIsPopupMinimized(false);
          setPopupDismissed(false);
        }
        return;
      }

      const currentStillDue = smartPopupLead && leads.some((l) => {
        if (l._uniqueKey !== smartPopupLead._uniqueKey) return false;
        const st = l["Call_Status"] || "New";
        if (st === "Order Confirmed" || st === "Not Interested") return false;
        const nd = normalizeSheetDate(l["Next_Call_Date"]);
        return !nd || nd <= todayDate;
      });

      if (!currentStillDue) {
        setSmartPopupLead(nextLead);
        if (!popupDismissed) {
          setShowSmartPopup(true);
        }
      } else if (!showSmartPopup && !popupDismissed) {
        setShowSmartPopup(true);
      }
    };

    checkScheduledAndUrgentCalls();
    const timer = setInterval(checkScheduledAndUrgentCalls, 15000);
    return () => clearInterval(timer);
  }, [leads, loggedInCaller, todayDate, showSmartPopup, smartPopupLead, popupDismissed, snoozedKeys]);

  // SNOOZE ACTION: MOVE TO LAST IN QUEUE & MINIMIZE POPUP
  const handleSnooze = () => {
    if (!smartPopupLead) return;
    const snoozedKey = smartPopupLead._uniqueKey;
    const updatedSnoozed = [...snoozedKeys.filter((k) => k !== snoozedKey), snoozedKey];
    setSnoozedKeys(updatedSnoozed);

    const updatedList = [
      ...leads.filter((l) => l._uniqueKey !== snoozedKey),
      smartPopupLead
    ];
    setLeads(updatedList);

    const { lead: nextAfterSnooze } = findNextActionableLead(updatedList, updatedSnoozed, snoozedKey);
    if (nextAfterSnooze) {
      setSmartPopupLead(nextAfterSnooze);
    }
    setIsPopupMinimized(true);
  };

  const calculateNextFollowUp = (lead, forceSameDay = false) => {
    const currentStage = lead["Current_Stage"] || "Day 1";
    const lastCallDate = normalizeSheetDate(lead["Last_Call_Date"]);
    const existingNextDate = normalizeSheetDate(lead["Next_Call_Date"]);
    
    const idx = FOLLOWUP_FLOW.findIndex((f) => f.stage === currentStage);
    const currentObj = idx !== -1 ? FOLLOWUP_FLOW[idx] : FOLLOWUP_FLOW[0];

    const isSameDayRepeat = forceSameDay || (lastCallDate === todayDate);

    if (isSameDayRepeat) {
      const safeNextDate = (!existingNextDate || existingNextDate < todayDate) ? todayDate : existingNextDate;
      return {
        nextStage: currentStage,
        nextDate: safeNextDate,
        noteCol: currentObj.noteCol,
        isSameDayRepeat: true
      };
    }

    if (idx === FOLLOWUP_FLOW.length - 1) {
      return { nextStage: "Completed", nextDate: "CLOSED", noteCol: currentObj.noteCol, isSameDayRepeat: false };
    }

    const nextObj = idx !== -1 ? FOLLOWUP_FLOW[idx + 1] : FOLLOWUP_FLOW[1];
    
    const targetDate = new Date(todayDate + "T00:00:00");
    const gapDays = Math.max(1, nextObj.days - currentObj.days);
    targetDate.setDate(targetDate.getDate() + gapDays);

    return {
      nextStage: nextObj.stage,
      nextDate: targetDate.toISOString().split("T")[0],
      noteCol: nextObj.noteCol,
      isSameDayRepeat: false
    };
  };

  const handleOpenUpdateModal = (lead) => {
    setActiveLeadModal(lead);
    setCallStatusInput(lead["Call_Status"] === "Planning to Visit Office" ? "Planning to Visit Office" : "Interested");
    setOrderAmountInput("");
    setOrderDetailsInput("");
    
    const existingNextDate = lead["Next_Call_Date"] && lead["Next_Call_Date"] !== "CLOSED"
      ? (normalizeSheetDate(lead["Next_Call_Date"]) || todayDate)
      : todayDate;
    const existingNextTime = lead["Next_Call_Time"] ? String(lead["Next_Call_Time"]).trim() : "";

    setVisitDateInput(existingNextDate);
    setVisitTimeInput(existingNextTime || "11:00");
    setCallNoteInput("");
    
    setCustomDateTimeEnabled(false);
    setCustomDateInput(existingNextDate);
    setCustomTimeInput(existingNextTime);

    const existingRemarks = getLeadRemarksList(lead);
    setModalHelperTab(existingRemarks.length > 0 ? "history" : "objections");
  };

  const handleSaveFollowUp = async () => {
    if (!activeLeadModal || !loggedInCaller) return;

    if (callStatusInput === "Order Confirmed") {
      const parsedAmt = parseFloat(orderAmountInput);
      if (!orderAmountInput || isNaN(parsedAmt) || parsedAmt <= 0) {
        alert("Kripya valid Order Amount (₹) dalein!");
        return;
      }
    }
    if (callStatusInput === "Planning to Visit Office" && !visitDateInput) {
      alert("Kripya Office Visit Date select karein!");
      return;
    }
    if (customDateTimeEnabled && !customDateInput) {
      alert("Kripya Custom Next Call Date select karein!");
      return;
    }
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      alert("⚠️ Internet disconnected hai. Call update save karne ke liye internet connect karein.");
      return;
    }

    setSaving(true);

    try {
      const currentStage = activeLeadModal["Current_Stage"] || "Day 1";
      const isSameDayForce = callStatusInput === "Same Day Follow-up" || callStatusInput === "Planning to Visit Office";
      const stepInfo = calculateNextFollowUp(activeLeadModal, isSameDayForce);

      let nextStageVal = stepInfo.nextStage;
      let nextDateVal = stepInfo.nextDate;
      let nextTimeVal = "";

      if (customDateTimeEnabled && customDateInput) {
        nextDateVal = String(customDateInput).trim();
        nextTimeVal = customTimeInput ? String(customTimeInput).trim() : "";
        if (callStatusInput === "Same Day Follow-up" || stepInfo.isSameDayRepeat) {
          nextStageVal = currentStage;
        }
      } else if (callStatusInput === "Planning to Visit Office") {
        nextStageVal = currentStage;
        nextDateVal = visitDateInput ? String(visitDateInput).trim() : todayDate;
        nextTimeVal = visitTimeInput ? String(visitTimeInput).trim() : "";
      } else if (callStatusInput === "Busy / Call Tomorrow" || callStatusInput === "Ringing / Not Picked") {
        nextStageVal = currentStage;
        const [y, m, d] = todayDate.split("-").map(Number);
        const tomorrowObj = new Date(Date.UTC(y, m - 1, d + 1));
        nextDateVal = tomorrowObj.toISOString().split("T")[0];
        nextTimeVal = "";
      } else if (callStatusInput === "Order Confirmed" || callStatusInput === "Not Interested") {
        nextStageVal = "CLOSED";
        nextDateVal = "CLOSED";
        nextTimeVal = "";
      } else if (callStatusInput === "Same Day Follow-up" || stepInfo.isSameDayRepeat) {
        nextStageVal = currentStage;
      }

      if (nextDateVal !== "CLOSED" && nextDateVal < todayDate) {
        nextDateVal = todayDate;
      }

      const nowTime = new Date().toTimeString().slice(0, 5);
      const finalAmt = callStatusInput === "Order Confirmed" ? (parseFloat(orderAmountInput) || 0) : 0;
      const noteTimestamp = `[${todayDate} ${nowTime}]`;
      let finalRemark = "";
      if (callStatusInput === "Order Confirmed") {
        finalRemark = `${noteTimestamp} [ORDER: ₹${finalAmt}] ${orderDetailsInput} | Note: ${callNoteInput}`;
      } else if (callStatusInput === "Planning to Visit Office") {
        finalRemark = `${noteTimestamp} [🏢 OFFICE VISIT: ${nextDateVal}${nextTimeVal ? " @ " + nextTimeVal : ""}] ${callNoteInput}`;
      } else if (customDateTimeEnabled && customDateInput) {
        finalRemark = `${noteTimestamp} [Scheduled: ${nextDateVal}${nextTimeVal ? " @ " + nextTimeVal : ""}] ${callNoteInput}`;
      } else {
        finalRemark = `${noteTimestamp} ${callNoteInput}`;
      }

      const targetSheetUrl = activeLeadModal._sheetUrl || loggedInCaller.sheetApiUrl;
      if (!targetSheetUrl) {
        alert(`⚠️ ${activeLeadModal._callerName || loggedInCaller.name} ki Google Sheet API URL missing hai! Env variable check karein.`);
        setSaving(false);
        return;
      }
      if (!activeLeadModal.rowIndex || isNaN(Number(activeLeadModal.rowIndex))) {
        alert("⚠️ Is lead ka rowIndex missing hai! Kripya upar Sync button dabakar dobara try karein.");
        setSaving(false);
        return;
      }

      const payload = {
        action: "update_call",
        rowIndex: Number(activeLeadModal.rowIndex),
        nextStage: nextStageVal,
        nextCallDate: nextDateVal,
        nextCallTime: nextTimeVal,
        lastCallDate: todayDate,
        callStatus: callStatusInput,
        orderAmount: finalAmt,
        stageNoteColumn: stepInfo.noteCol,
        note: finalRemark,
      };

      await fetch(targetSheetUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });

      const currentUniqueKey = activeLeadModal._uniqueKey;
      const updatedOrderDate = callStatusInput === "Order Confirmed" ? todayDate : activeLeadModal["Order_Date"];

      const updatedLeads = leads.map((item) =>
        item._uniqueKey === currentUniqueKey
          ? {
              ...item,
              Current_Stage: nextStageVal,
              Next_Call_Date: nextDateVal,
              Next_Call_Time: nextTimeVal,
              Last_Call_Date: todayDate,
              Order_Date: updatedOrderDate,
              Call_Status: callStatusInput,
              Order_Amount: finalAmt,
              [stepInfo.noteCol]: item[stepInfo.noteCol] 
                ? `${item[stepInfo.noteCol]} | ${finalRemark}` 
                : finalRemark,
            }
          : item
      );

      setLeads(updatedLeads);
      setAllTeamLeads((prev) =>
        prev.map((item) =>
          item._uniqueKey === currentUniqueKey
            ? updatedLeads.find((u) => u._uniqueKey === currentUniqueKey) || item
            : item
        )
      );

      if (callStatusInput === "Order Confirmed") {
        const ordObj = {
          quoteNo: `DIRECT-${currentUniqueKey}`,
          customerName: activeLeadModal["Name"],
          phone: activeLeadModal["Number"] || activeLeadModal["Contact Number"],
          callerId: activeLeadModal._callerId,
          amount: finalAmt,
          date: todayDate,
          itemsSummary: orderDetailsInput
        };
        setConfirmedOrdersCache((prev) => {
          const next = [ordObj, ...prev.filter((o) => o.quoteNo !== ordObj.quoteNo)];
          try { localStorage.setItem("khushali_confirmed_orders", JSON.stringify(next.slice(0, 200))); } catch (e) {}
          return next.slice(0, 200);
        });
      }

      setActiveLeadModal(null);
      setCustomDateTimeEnabled(false);
      setCustomDateInput("");
      setCustomTimeInput("");
      setCallNoteInput("");
      setOrderAmountInput("");
      setOrderDetailsInput("");

      const { lead: nextDueLead } = findNextActionableLead(updatedLeads, snoozedKeys, currentUniqueKey);

      if (autoDialerActive) {
        if (nextDueLead) {
          setTimeout(() => {
            handleOpenUpdateModal(nextDueLead);
          }, 300);
        } else {
          setAutoDialerActive(false);
          setSmartPopupLead(null);
          setShowSmartPopup(false);
          alert("🎉 Aaj ke sabhi due calls complete ho gaye! Auto-Dialer finished.");
        }
      } else {
        if (nextDueLead) {
          setSmartPopupLead(nextDueLead);
          setShowSmartPopup(true);
          setIsPopupMinimized(false);
          setPopupDismissed(false);
        } else {
          setSmartPopupLead(null);
          setShowSmartPopup(false);
        }
      }
    } catch (e) {
      alert("Sheet update karne mein dikkat aayi: " + e.message);
    } finally {
      setSaving(false);
    }
  };

  // 🚫 IN-APP NEW CUSTOMER SUBMIT WITH DUPLICATE BLOCK + BUSINESS NAME + ALT NUMBER
  const handleAddNewCustomer = async (e) => {
    e.preventDefault();
    if (!loggedInCaller) return;

    const cleanName = String(newLeadForm.name || "").trim();
    const cleanBusinessName = String(newLeadForm.businessName || "").trim();
    const cleanNumber = String(newLeadForm.number || "").trim();
    const cleanAltNumber = String(newLeadForm.altNumber || "").trim();
    const normNewPhone = normalizePhone10(cleanNumber);

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      alert("⚠️ Internet disconnected hai. Save karne ke liye internet connect karein.");
      return;
    }

    const searchPool = allTeamLeads.length > 0 ? allTeamLeads : leads;
    const existingLead = searchPool.find((l) => {
      const existingNorm = normalizePhone10(l["Number"] || l["Contact Number"]);
      return normNewPhone.length >= 8 && existingNorm === normNewPhone;
    });

    if (existingLead) {
      alert(
        `⚠️ Ye Lead Already Exists Karti Hai! Dubara Save Nahi Hogi.\n\n` +
        `👤 Customer Name: ${existingLead["Name"] || "Unknown"}\n` +
        `📞 Mobile Number: ${existingLead["Number"] || existingLead["Contact Number"]}\n` +
        `🎧 Assigned Caller: ${existingLead._callerName || loggedInCaller.name}\n` +
        `📊 Current Status: ${existingLead["Call_Status"] || "New"} (${existingLead["Current_Stage"] || "Day 1"})`
      );
      return;
    }

    try {
      setSaving(true);
      const targetCallerObj = loggedInCaller.role === "admin" 
        ? CALLER_PROFILES[newLeadForm.targetCaller || "piyush"] 
        : loggedInCaller;

      const callerLeads = leads.filter(l => l._callerId === targetCallerObj.id);
      const newRowIndex = callerLeads.length > 0 ? Math.max(...callerLeads.map(l => Number(l.rowIndex) || 0)) + 1 : 2;

      const cleanCity = String(newLeadForm.city || "").trim();
      const cleanIdNumber = String(newLeadForm.idNumber || "").trim();

      const newEntry = {
        rowIndex: newRowIndex,
        _callerId: targetCallerObj.id,
        _callerName: targetCallerObj.name,
        _sheetUrl: targetCallerObj.sheetApiUrl,
        _uniqueKey: `${targetCallerObj.id}_${newRowIndex}`,
        Timestamp: new Date().toISOString(),
        Day_1_Date: todayDate,
        Name: cleanName,
        Business_Name: cleanBusinessName,
        Number: cleanNumber,
        "Contact Number": cleanNumber,
        Alternate_Number: cleanAltNumber,
        City: cleanCity,
        ID_Type: newLeadForm.idType || "GST",
        ID_Number: cleanIdNumber,
        Current_Stage: "Day 1",
        Next_Call_Date: todayDate,
        Next_Call_Time: "",
        Call_Status: "New",
        Day_1_Note: `[${todayDate}]${cleanBusinessName ? ` [Firm: ${cleanBusinessName}]` : ""}${cleanAltNumber ? ` [Alt: ${cleanAltNumber}]` : ""} ${newLeadForm.note || "Direct CRM Entry"}`
      };

      upsertCustomerProfileCache({
        name: cleanName,
        businessName: cleanBusinessName,
        phone: cleanNumber,
        altPhone: cleanAltNumber,
        address: cleanCity,
        idType: newLeadForm.idType,
        idNumber: cleanIdNumber
      });

      await fetch(targetCallerObj.sheetApiUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action: "add_lead", ...newEntry }),
      });

      setAllTeamLeads((prev) => [newEntry, ...prev]);
      if (loggedInCaller.role === "admin" || targetCallerObj.id === loggedInCaller.id) {
        setLeads((prev) => [newEntry, ...prev]);
      }
      setNewCustomerModalOpen(false);
      setShowNewAltNumber(false);
      setNewLeadForm({
        name: "", businessName: "", number: "", altNumber: "", city: "",
        idType: "GST", idNumber: "", note: "", targetCaller: "piyush"
      });
      setTimeout(() => { fetchCallerSheet(); }, 1200);
    } catch (err) {
      alert("Naya customer add karne me dikkat aayi: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  // IN-APP EDIT CUSTOMER INFO
  const handleOpenEditCustomer = (lead) => {
    const existingAlt = String(lead["Alternate_Number"] || lead["Alt Number"] || "");
    setEditLeadForm({
      rowIndex: lead.rowIndex,
      _uniqueKey: lead._uniqueKey,
      _sheetUrl: lead._sheetUrl || loggedInCaller.sheetApiUrl,
      name: String(lead["Name"] || ""),
      businessName: String(lead["Business_Name"] || lead["Business Name"] || ""),
      number: String(lead["Number"] || lead["Contact Number"] || ""),
      altNumber: existingAlt,
      city: String(lead["City"] || ""),
      idType: lead["ID_Type"] === "AADHAR" ? "AADHAR" : "GST",
      idNumber: String(lead["ID_Number"] || lead["GSTIN"] || lead["Aadhar"] || "")
    });
    setShowEditAltNumber(Boolean(existingAlt));
    setEditCustomerModalOpen(true);
  };

  const handleSaveCustomerEdit = async (e) => {
    e.preventDefault();
    if (!loggedInCaller) return;

    const cleanName = String(editLeadForm.name || "").trim();
    const cleanBusinessName = String(editLeadForm.businessName || "").trim();
    const cleanNumber = String(editLeadForm.number || "").trim();
    const cleanAltNumber = String(editLeadForm.altNumber || "").trim();
    const normEditedPhone = normalizePhone10(cleanNumber);

    if (typeof navigator !== "undefined" && !navigator.onLine) {
      alert("⚠️ Internet disconnected hai. Update karne ke liye internet connect karein.");
      return;
    }

    const editPool = allTeamLeads.length > 0 ? allTeamLeads : leads;
    const duplicateOther = editPool.find((l) => {
      if (l._uniqueKey === editLeadForm._uniqueKey) return false;
      return normEditedPhone.length >= 8 && normalizePhone10(l["Number"] || l["Contact Number"]) === normEditedPhone;
    });

    if (duplicateOther) {
      alert(`⚠️ Ye mobile number pehle se "${duplicateOther["Name"] || "Another Customer"}" ke naam par saved hai! Merge Duplicates button use karein.`);
      return;
    }

    try {
      setSaving(true);
      const cleanCity = String(editLeadForm.city || "").trim();
      const cleanIdNumber = String(editLeadForm.idNumber || "").trim();

      const payload = {
        action: "edit_lead",
        rowIndex: Number(editLeadForm.rowIndex),
        name: cleanName,
        businessName: cleanBusinessName,
        number: cleanNumber,
        altNumber: cleanAltNumber,
        city: cleanCity,
        idType: editLeadForm.idType,
        idNumber: cleanIdNumber
      };

      upsertCustomerProfileCache({
        name: cleanName,
        businessName: cleanBusinessName,
        phone: cleanNumber,
        altPhone: cleanAltNumber,
        address: cleanCity,
        idType: editLeadForm.idType,
        idNumber: cleanIdNumber
      });

      await fetch(editLeadForm._sheetUrl || loggedInCaller.sheetApiUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });

      const patchFields = {
        Name: cleanName,
        Business_Name: cleanBusinessName,
        Number: cleanNumber,
        "Contact Number": cleanNumber,
        Alternate_Number: cleanAltNumber,
        City: cleanCity,
        ID_Type: editLeadForm.idType,
        ID_Number: cleanIdNumber,
      };

      setLeads((prev) => prev.map((item) => item._uniqueKey === editLeadForm._uniqueKey ? { ...item, ...patchFields } : item));
      setAllTeamLeads((prev) => prev.map((item) => item._uniqueKey === editLeadForm._uniqueKey ? { ...item, ...patchFields } : item));

      if (activeLeadModal && activeLeadModal._uniqueKey === editLeadForm._uniqueKey) {
        setActiveLeadModal((prev) => ({ ...prev, ...patchFields }));
      }
      if (historyModalLead && historyModalLead._uniqueKey === editLeadForm._uniqueKey) {
        setHistoryModalLead((prev) => ({ ...prev, ...patchFields }));
      }

      setEditCustomerModalOpen(false);
    } catch (err) {
      alert("Customer details update karne me error aaya: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCopyText = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  // FILTERED LEADS FOR CURRENT TAB, CALLER FILTER & SEARCH QUERY (orders_today uses locked orderDate!)
  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      if (loggedInCaller?.role === "admin" && adminCallerFilter !== "all") {
        if (l._callerId !== adminCallerFilter) return false;
      }

      const status = l["Call_Status"] || "New";
      const isClosed = status === "Order Confirmed" || status === "Not Interested";
      const nextDate = normalizeSheetDate(l["Next_Call_Date"]);
      const lastCall = normalizeSheetDate(l["Last_Call_Date"]);
      const orderDate = getLeadOrderDate(l);

      let matchesTab = true;
      if (activeFilter === "today") {
        matchesTab = !isClosed && (!nextDate || nextDate === todayDate);
      } else if (activeFilter === "called_today") {
        matchesTab = lastCall === todayDate;
      } else if (activeFilter === "orders_today") {
        matchesTab = status === "Order Confirmed" && orderDate === todayDate;
      } else if (activeFilter === "my_orders") {
        matchesTab = status === "Order Confirmed";
      } else if (activeFilter === "office_visit") {
        matchesTab = !isClosed && status === "Planning to Visit Office";
      } else if (activeFilter === "overdue") {
        matchesTab = !isClosed && nextDate && nextDate < todayDate;
      }

      if (!matchesTab) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const name = String(l["Name"] || "").toLowerCase();
        const biz = String(l["Business_Name"] || l["Business Name"] || "").toLowerCase();
        const num = String(l["Number"] || l["Contact Number"] || "").toLowerCase();
        const alt = String(l["Alternate_Number"] || l["Alt Number"] || "").toLowerCase();
        const city = String(l["City"] || "").toLowerCase();
        return name.includes(q) || biz.includes(q) || num.includes(q) || alt.includes(q) || city.includes(q);
      }

      return true;
    });
  }, [leads, activeFilter, todayDate, searchQuery, loggedInCaller, adminCallerFilter]);

  const startAutoDialerSession = () => {
    const firstDue = filteredLeads.find((l) => {
      const st = l["Call_Status"] || "New";
      return st !== "Order Confirmed" && st !== "Not Interested";
    });
    if (!firstDue) {
      alert("Is list me koi pending lead nahi hai!");
      return;
    }
    setAutoDialerActive(true);
    handleOpenUpdateModal(firstDue);
  };

  // Helper badge for Live Stock inside modals/rows
  const renderStockBadge = (productName, flavour = "") => {
    const match = matchStockItem(stockItems, productName, flavour);
    if (!match) return null;
    const cls = match.qty <= 0
      ? "bg-rose-100 text-rose-700 border-rose-300"
      : match.qty <= match.minAlert
      ? "bg-amber-100 text-amber-800 border-amber-300"
      : "bg-emerald-100 text-emerald-800 border-emerald-300";
    return (
      <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${cls}`}>
        <Boxes className="w-3 h-3" />
        Stock: {match.qty} {match.unit}
      </span>
    );
  };

  // 🌈 BRIGHT & COLORFUL LOGIN SCREEN
  if (!loggedInCaller) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-sky-100 via-emerald-50 to-amber-100 text-slate-900 flex items-center justify-center p-4">
        <div className="max-w-lg w-full bg-white border border-white/80 rounded-3xl p-8 shadow-2xl shadow-indigo-200/60">
          <div className="text-center mb-6">
            <span className="inline-flex items-center gap-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider shadow-md shadow-emerald-200">
              <Sparkles className="w-3.5 h-3.5" /> Khushali Chemicals • 10L Sales Engine
            </span>
            <h1 className="text-2xl font-black text-slate-900 mt-3">CRM & Admin Login Portal</h1>
            <p className="text-xs text-slate-500 mt-1 font-medium">Apna Calling Profile ya Admin Dashboard chunein</p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 mb-6">
            {Object.values(CALLER_PROFILES).map((prof) => {
              const isSelected = selectedProfile === prof.id;
              return (
                <button
                  key={prof.id}
                  type="button"
                  onClick={() => {
                    setSelectedProfile(prof.id);
                    setLoginError("");
                  }}
                  className={`p-3.5 rounded-2xl border-2 text-left transition-all flex flex-col justify-between ${
                    isSelected
                      ? prof.role === "admin"
                        ? "bg-gradient-to-br from-amber-50 to-orange-50 border-amber-400 shadow-lg shadow-amber-200/50"
                        : "bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-500 shadow-lg shadow-emerald-200/50"
                      : "bg-slate-50 border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm shadow-sm ${
                      isSelected 
                        ? prof.role === "admin"
                          ? "bg-gradient-to-br from-amber-400 to-orange-500 text-white"
                          : "bg-gradient-to-br from-emerald-500 to-teal-500 text-white"
                        : "bg-slate-200 text-slate-600"
                    }`}>
                      {prof.name[0]}
                    </div>
                    {isSelected && <CheckCircle2 className={`w-4 h-4 ${prof.role === "admin" ? "text-orange-500" : "text-emerald-600"}`} />}
                  </div>
                  <div>
                    <div className="font-extrabold text-slate-900 text-sm leading-tight">{prof.name}</div>
                    <div className={`text-[10px] font-bold mt-0.5 ${prof.role === "admin" ? "text-orange-600" : "text-emerald-600"}`}>
                      {prof.whatsappLine}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1.5">
                {CALLER_PROFILES[selectedProfile].name} Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="password"
                  placeholder="Password dalein..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-50 border-2 border-slate-200 rounded-xl pl-10 pr-4 py-3 text-sm text-slate-900 focus:outline-none focus:border-emerald-500 focus:bg-white transition"
                  required
                />
              </div>
            </div>

            {loginError && (
              <div className="bg-rose-50 border border-rose-300 text-rose-700 text-xs font-bold p-2.5 rounded-xl text-center">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              className={`w-full font-black py-3.5 rounded-xl transition flex items-center justify-center gap-2 text-white shadow-lg ${
                selectedProfile === "admin"
                  ? "bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 shadow-orange-200"
                  : "bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 shadow-emerald-200"
              }`}
            >
              Login to {CALLER_PROFILES[selectedProfile].name} <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    );
  }

  // 🌈 BRIGHT, COLORFUL, ENERGETIC CRM DASHBOARD
  return (
    <div onFocusCapture={triggerAutoSyncOnInput} className="min-h-screen bg-gradient-to-br from-slate-50 via-sky-50/70 to-emerald-50/60 text-slate-800 p-4 md:p-6 space-y-5">
      
      {/* TOP COLORFUL HEADER BAR */}
      <div className="bg-white border border-slate-200/80 rounded-3xl p-4 md:p-5 shadow-md shadow-sky-100/80 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="w-3 h-3 rounded-full bg-emerald-500 animate-ping" />
            <h1 className="text-xl md:text-2xl font-black bg-gradient-to-r from-indigo-700 via-teal-600 to-emerald-600 bg-clip-text text-transparent">
              {loggedInCaller.name.toUpperCase()} {loggedInCaller.role === "admin" ? "MASTER REPORT & CRM" : "CRM PANEL"}
            </h1>
            <span className="bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs px-2.5 py-0.5 rounded-full font-bold">
              {loggedInCaller.whatsappLine}
            </span>
            {autoDialerActive && (
              <span className="bg-gradient-to-r from-amber-400 to-orange-500 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase flex items-center gap-1 animate-pulse shadow-sm">
                <Zap className="w-3 h-3" /> Auto-Dialer Active
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 font-medium mt-1">
            Khushali Chemicals (GST: 08PBDPS5444B1ZD) • Daily Target: 60 Calls | 4 Orders | ₹15,000/Caller
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* 💬 WHATSAPP QUOTATION MAKER BUTTON */}
          <button
            onClick={() => openQuotationModal(null)}
            className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-black px-3.5 py-2 rounded-xl text-xs transition shadow-md shadow-emerald-200"
          >
            <MessageSquare className="w-3.5 h-3.5" /> WhatsApp Quotation
          </button>

          {/* 🔥 LIVE FIREBASE STOCK BUTTON */}
          <button
            onClick={() => { setStockModalOpen(true); fetchLiveStockFromFirebase(); }}
            className="relative flex items-center gap-1.5 bg-gradient-to-r from-cyan-500 to-sky-500 hover:from-cyan-400 hover:to-sky-400 text-white font-black px-3.5 py-2 rounded-xl text-xs transition shadow-md shadow-sky-200"
          >
            <Boxes className="w-3.5 h-3.5" />
            <span>Live Stock{stockItems.length > 0 ? ` (${stockItems.length})` : ""}</span>
            {lowStockCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.2 bg-rose-500 text-white text-[10px] rounded-full font-black animate-pulse">
                {lowStockCount}!
              </span>
            )}
          </button>

          <button
            onClick={() => {
              if (autoDialerActive) setAutoDialerActive(false);
              else startAutoDialerSession();
            }}
            className={`flex items-center gap-1.5 font-extrabold px-3.5 py-2 rounded-xl text-xs transition shadow-md ${
              autoDialerActive
                ? "bg-rose-500 text-white shadow-rose-200"
                : "bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-white shadow-orange-200"
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            {autoDialerActive ? "Stop Auto-Dialer" : "Start Power Dialer"}
          </button>

          {smartPopupLead && !showSmartPopup && (
            <button
              onClick={() => {
                setShowSmartPopup(true);
                setIsPopupMinimized(false);
                setPopupDismissed(false);
              }}
              className="flex items-center gap-1.5 bg-amber-100 border border-amber-400 text-amber-800 px-3 py-2 rounded-xl text-xs font-extrabold animate-pulse"
            >
              <BellRing className="w-3.5 h-3.5" /> Next Call Popup
            </button>
          )}

          <button
            onClick={() => setKnowledgeModalTab("catalog")}
            className="flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 px-3 py-2 rounded-xl text-xs font-bold transition"
          >
            <BookOpen className="w-3.5 h-3.5" /> Price & Formula
          </button>

          <button
            onClick={() => setKnowledgeModalTab("objections")}
            className="flex items-center gap-1.5 bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-700 px-3 py-2 rounded-xl text-xs font-bold transition"
          >
            <ShieldAlert className="w-3.5 h-3.5" /> 12 Objection Scripts
          </button>

          <button
            onClick={() => { setShowNewAltNumber(false); setNewCustomerModalOpen(true); }}
            className="flex items-center gap-1.5 bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-extrabold px-3.5 py-2 rounded-xl text-xs transition shadow-md shadow-indigo-200"
          >
            <PlusCircle className="w-4 h-4" /> Naya Customer
          </button>

          {loggedInCaller.role === "admin" && (
            <button
              disabled={merging}
              onClick={handleMergeDuplicatesNow}
              className="flex items-center gap-1.5 bg-cyan-50 hover:bg-cyan-100 border border-cyan-300 text-cyan-800 px-3 py-2 rounded-xl text-xs font-bold transition"
              title="Duplicate numbers ko ek row me merge karein (Admin Only)"
            >
              <GitMerge className={`w-3.5 h-3.5 ${merging ? "animate-spin" : ""}`} />
              {merging ? "Merging..." : "Merge Duplicates"}
            </button>
          )}

          <button
            onClick={() => { fetchCallerSheet(); fetchSavedQuotations(); fetchLiveStockFromFirebase(); }}
            className="flex items-center gap-1.5 bg-slate-100 border border-slate-300 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-200 transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> Sync
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 bg-rose-50 border border-rose-200 text-rose-600 px-3 py-2 rounded-xl text-xs font-bold hover:bg-rose-100 transition"
          >
            <LogOut className="w-3.5 h-3.5" /> Logout
          </button>
        </div>
      </div>

      {/* 👑 ADMIN FULL PROGRESS REPORT (MONTHLY + DAILY + CALLER LEADERBOARD) */}
      {loggedInCaller.role === "admin" && (
        <div className="bg-white border-2 border-amber-200 rounded-3xl p-5 space-y-5 shadow-lg shadow-amber-100/70">
          
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white shadow-md">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-black text-slate-900 uppercase tracking-wider">
                  Complete Sales & Calling Progress Report
                </h2>
                <p className="text-[11px] text-slate-500 font-medium">
                  Daily Quota (60 Calls / 4 Orders / ₹15k per caller) + Monthly Performance ({formatMonthLabel(selectedMonth)})
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl">
                <Calendar className="w-3.5 h-3.5 text-orange-500" />
                <span className="text-[11px] text-slate-600 font-bold">Month:</span>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="bg-transparent text-xs font-extrabold text-slate-900 focus:outline-none cursor-pointer"
                >
                  {availableMonths.map((m) => (
                    <option key={m} value={m}>
                      {formatMonthLabel(m)} ({m})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 p-1 rounded-xl">
                {[
                  { id: "all", label: "Both" },
                  { id: "piyush", label: "Piyush" },
                  { id: "garv", label: "Garv" }
                ].map((c) => (
                  <button
                    key={c.id}
                    onClick={() => setAdminCallerFilter(c.id)}
                    className={`px-3 py-1 rounded-lg text-xs font-extrabold transition ${
                      adminCallerFilter === c.id
                        ? "bg-gradient-to-r from-amber-500 to-orange-500 text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-sky-50 border border-emerald-200 rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap justify-between items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-emerald-700 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4" /> Team Monthly Report — {formatMonthLabel(selectedMonth)}
              </span>
              <span className="text-xs font-extrabold text-orange-600 bg-white px-3 py-1 rounded-full border border-orange-200">
                10L Mission: ₹{performanceStats.overall.monthlyRevenue.toLocaleString("en-IN")} / ₹10,00,000 ({performanceStats.monthlyMissionProgress}%)
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 text-center">
              <div className="bg-white border border-sky-200 p-3 rounded-xl shadow-sm">
                <div className="text-[10px] text-slate-500 font-bold uppercase">Monthly Calls</div>
                <div className="text-xl font-black text-sky-600 mt-0.5">{performanceStats.overall.monthlyCalls}</div>
                <div className="text-[10px] text-slate-400">{performanceStats.overall.monthlyUniqueLeads} Unique Leads</div>
              </div>

              <div className="bg-white border border-emerald-200 p-3 rounded-xl shadow-sm">
                <div className="text-[10px] text-slate-500 font-bold uppercase">Monthly Orders</div>
                <div className="text-xl font-black text-emerald-600 mt-0.5">{performanceStats.overall.monthlyOrders}</div>
                <div className="text-[10px] text-slate-400">Conv: {performanceStats.overall.monthlyConversionRate}%</div>
              </div>

              <div className="bg-white border border-amber-200 p-3 rounded-xl shadow-sm">
                <div className="text-[10px] text-slate-500 font-bold uppercase">Monthly Sales</div>
                <div className="text-xl font-black text-orange-500 mt-0.5">₹{performanceStats.overall.monthlyRevenue.toLocaleString("en-IN")}</div>
                <div className="text-[10px] text-slate-400">
                  Avg: ₹{performanceStats.overall.monthlyOrders > 0 ? Math.round(performanceStats.overall.monthlyRevenue / performanceStats.overall.monthlyOrders).toLocaleString("en-IN") : 0}
                </div>
              </div>

              <div className="bg-white border border-violet-200 p-3 rounded-xl shadow-sm">
                <div className="text-[10px] text-slate-500 font-bold uppercase">New Leads</div>
                <div className="text-xl font-black text-violet-600 mt-0.5">{performanceStats.overall.monthlyNewLeads}</div>
                <div className="text-[10px] text-slate-400">{formatMonthLabel(selectedMonth)}</div>
              </div>

              <div className="bg-white border border-indigo-200 p-3 rounded-xl shadow-sm">
                <div className="text-[10px] text-slate-500 font-bold uppercase">Office Visits</div>
                <div className="text-xl font-black text-indigo-600 mt-0.5">{performanceStats.overall.monthlyOfficeVisits}</div>
                <div className="text-[10px] text-slate-400">Scheduled/Active</div>
              </div>

              <div className="bg-white border border-rose-200 p-3 rounded-xl shadow-sm">
                <div className="text-[10px] text-slate-500 font-bold uppercase">Total Overdue</div>
                <div className="text-xl font-black text-rose-600 mt-0.5">{performanceStats.overall.overdueCount}</div>
                <div className="text-[10px] text-slate-400">Needs Follow-up</div>
              </div>
            </div>

            <div className="w-full bg-white rounded-full h-2.5 overflow-hidden border border-emerald-200">
              <div
                className="bg-gradient-to-r from-emerald-500 via-teal-400 to-amber-400 h-2.5 rounded-full transition-all duration-500"
                style={{ width: `${performanceStats.monthlyMissionProgress}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[
              { name: "Piyush (WhatsApp SIM 1)", stats: performanceStats.piyushStats, badgeColor: "text-emerald-800 bg-emerald-100 border-emerald-300", barColor: "from-emerald-500 to-teal-400" },
              { name: "Garv (WhatsApp SIM 2)", stats: performanceStats.garvStats, badgeColor: "text-sky-800 bg-sky-100 border-sky-300", barColor: "from-sky-500 to-indigo-400" }
            ].map((caller, idx) => (
              <div key={idx} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3.5">
                <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-200 pb-2.5">
                  <span className={`text-xs font-black px-2.5 py-1 rounded-lg border ${caller.badgeColor}`}>
                    {caller.name}
                  </span>
                  <span className="text-xs font-bold text-slate-600">
                    Total Database: <b className="text-slate-900">{caller.stats.totalLeads}</b> Leads
                  </span>
                </div>

                <div>
                  <div className="flex justify-between items-center text-[11px] mb-1.5">
                    <span className="font-bold text-slate-500 uppercase tracking-wider">Today's Performance</span>
                    <span className="font-extrabold text-orange-600">
                      ₹{caller.stats.revenue.toLocaleString("en-IN")} / ₹15,000 ({caller.stats.revProgress}%)
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 text-center bg-white p-2.5 rounded-xl border border-slate-200">
                    <div>
                      <div className="text-[10px] text-slate-500 font-semibold">Calls Today</div>
                      <div className="text-sm font-black text-slate-900">{caller.stats.callsCount}/60</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 font-semibold">Orders Won</div>
                      <div className="text-sm font-black text-emerald-600">{caller.stats.ordersCount}/4</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 font-semibold">Office Visits</div>
                      <div className="text-sm font-black text-indigo-600">{caller.stats.officeVisits}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-500 font-semibold">Overdue</div>
                      <div className="text-sm font-black text-rose-600">{caller.stats.overdueCount}</div>
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center text-[11px] mb-1.5">
                    <span className="font-bold text-emerald-700 uppercase tracking-wider">
                      {formatMonthLabel(selectedMonth)} Total Report
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Conversion: <b className="text-slate-900">{caller.stats.monthlyConversionRate}%</b>
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center bg-emerald-50 p-2.5 rounded-xl border border-emerald-200">
                    <div>
                      <div className="text-[10px] text-slate-600 font-semibold">Monthly Calls</div>
                      <div className="text-base font-black text-sky-600">{caller.stats.monthlyCalls}</div>
                      <div className="text-[9px] text-slate-500">{caller.stats.monthlyUniqueLeads} Leads</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-600 font-semibold">Monthly Orders</div>
                      <div className="text-base font-black text-emerald-600">{caller.stats.monthlyOrders}</div>
                      <div className="text-[9px] text-slate-500">Closed Deals</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-600 font-semibold">Monthly Sales</div>
                      <div className="text-base font-black text-orange-600">₹{caller.stats.monthlyRevenue.toLocaleString("en-IN")}</div>
                      <div className="text-[9px] text-slate-500">Total Revenue</div>
                    </div>
                  </div>
                </div>

                <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                  <div
                    className={`bg-gradient-to-r ${caller.barColor} h-2 rounded-full transition-all duration-500`}
                    style={{ width: `${caller.stats.revProgress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowDailyBreakdown(!showDailyBreakdown)}
              className="w-full px-4 py-3 flex justify-between items-center text-xs font-extrabold text-slate-700 hover:bg-slate-100 transition"
            >
              <span className="flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-emerald-600" />
                <span>Date-wise Calling & Sales Breakdown ({formatMonthLabel(selectedMonth)} — {performanceStats.dailyBreakdownList.length} Active Days)</span>
              </span>
              <span className="flex items-center gap-1 text-orange-600">
                {showDailyBreakdown ? "Hide Table" : "View Day-by-Day Table"}
                {showDailyBreakdown ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </span>
            </button>

            {showDailyBreakdown && (
              <div className="overflow-x-auto border-t border-slate-200 max-h-64 overflow-y-auto bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 text-slate-600 uppercase text-[10px] sticky top-0 font-extrabold">
                    <tr>
                      <th className="p-3">Date</th>
                      <th className="p-3 text-center">Piyush Calls</th>
                      <th className="p-3 text-center">Garv Calls</th>
                      <th className="p-3 text-center">Total Team Calls</th>
                      <th className="p-3 text-center">Orders Won</th>
                      <th className="p-3 text-right">Sales Value (₹)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {performanceStats.dailyBreakdownList.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-6 text-center text-slate-400">
                          Is mahine me abhi tak koi call activity record nahi hui hai.
                        </td>
                      </tr>
                    ) : (
                      performanceStats.dailyBreakdownList.map((day) => (
                        <tr key={day.date} className="hover:bg-sky-50/60">
                          <td className="p-3 font-mono font-bold text-slate-800">{day.date}</td>
                          <td className="p-3 text-center text-emerald-600 font-bold">{day.piyushCalls}</td>
                          <td className="p-3 text-center text-sky-600 font-bold">{day.garvCalls}</td>
                          <td className="p-3 text-center font-black text-slate-900">{day.piyushCalls + day.garvCalls}</td>
                          <td className="p-3 text-center font-bold text-emerald-700">{day.orders}</td>
                          <td className="p-3 text-right font-black text-orange-600">₹{day.revenue.toLocaleString("en-IN")}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 🚀 LIVE DAILY SCORECARD (COLORFUL GRADIENT CARDS) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-gradient-to-br from-sky-500 to-blue-600 text-white rounded-2xl p-4 flex flex-col justify-between shadow-lg shadow-sky-200/80">
          <div className="flex justify-between items-center text-xs font-bold text-sky-100">
            <span>Calls Made Today</span>
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
              <Phone className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="my-2">
            <span className="text-3xl font-black">{performanceStats.overall.callsCount}</span>
            <span className="text-xs text-sky-100 font-semibold"> / {loggedInCaller.dailyTargetCalls} Target</span>
          </div>
          <div className="w-full bg-white/25 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-white h-2 rounded-full transition-all duration-500" 
              style={{ width: `${Math.min(100, (performanceStats.overall.callsCount / loggedInCaller.dailyTargetCalls) * 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 text-white rounded-2xl p-4 flex flex-col justify-between shadow-lg shadow-emerald-200/80">
          <div className="flex justify-between items-center text-xs font-bold text-emerald-100">
            <span>Orders Won Today</span>
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
              <Award className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="my-2">
            <span className="text-3xl font-black">{performanceStats.overall.ordersCount}</span>
            <span className="text-xs text-emerald-100 font-semibold"> / {loggedInCaller.dailyTargetOrders} Target</span>
          </div>
          <div className="w-full bg-white/25 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-white h-2 rounded-full transition-all duration-500" 
              style={{ width: `${Math.min(100, (performanceStats.overall.ordersCount / loggedInCaller.dailyTargetOrders) * 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-gradient-to-br from-amber-400 to-orange-500 text-white rounded-2xl p-4 flex flex-col justify-between shadow-lg shadow-orange-200/80">
          <div className="flex justify-between items-center text-xs font-bold text-amber-50">
            <span>Today's Sales Value</span>
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
              <IndianRupee className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="my-2">
            <span className="text-3xl font-black">₹{performanceStats.overall.revenue.toLocaleString("en-IN")}</span>
            <span className="text-xs text-amber-50 font-semibold block">Target: ₹{loggedInCaller.dailyTargetRevenue.toLocaleString("en-IN")}</span>
          </div>
          <div className="w-full bg-white/25 rounded-full h-2 overflow-hidden">
            <div 
              className="bg-white h-2 rounded-full transition-all duration-500" 
              style={{ width: `${performanceStats.overall.revProgress}%` }}
            />
          </div>
        </div>

        <div className="bg-gradient-to-br from-violet-600 to-indigo-600 text-white rounded-2xl p-4 flex flex-col justify-between shadow-lg shadow-indigo-200/80">
          <div className="flex justify-between items-center text-xs font-bold text-violet-100">
            <span>Daily Goal Target</span>
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-white" />
            </div>
          </div>
          <div className="my-1">
            <div className="text-2xl font-black">{performanceStats.overall.revProgress}% Achieved</div>
            <p className="text-[11px] text-violet-100 font-medium mt-0.5">
              {performanceStats.overall.revenue >= loggedInCaller.dailyTargetRevenue 
                ? "🎉 Target Complete! Bonus Achieved." 
                : `₹${(loggedInCaller.dailyTargetRevenue - performanceStats.overall.revenue).toLocaleString("en-IN")} baaki hai`}
            </p>
          </div>
          <div className="text-[10px] text-violet-200 font-mono font-bold uppercase tracking-wider">
            Khushali 10L Mission
          </div>
        </div>
      </div>

      {/* 📄 SAVED QUOTATIONS / PERFORMA INVOICES PANEL (AVAILABLE TO BOTH CALLERS FOR EDITING + ADMIN FOR CONFIRM ORDER) */}
      <div className="bg-white border-2 border-teal-200 rounded-2xl overflow-hidden shadow-md shadow-teal-100/60">
        <div className="px-4 py-3 bg-gradient-to-r from-teal-50 via-emerald-50 to-sky-50 flex flex-wrap justify-between items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSavedQuotesPanel(!showSavedQuotesPanel)}
            className="flex items-center gap-2 text-xs font-black text-teal-800 hover:text-teal-600 transition"
          >
            <FileText className="w-4 h-4 text-teal-600" />
            <span>
              Saved Quotations / Performa Invoices ({filteredSavedQuotations.length})
              {loggedInCaller.role !== "admin" && <span className="ml-2 text-[10px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">Edit Enabled</span>}
            </span>
            {showSavedQuotesPanel ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
              <input
                type="text"
                placeholder="Search client / firm / phone / PI..."
                value={quoteSearchQuery}
                onChange={(e) => setQuoteSearchQuery(e.target.value)}
                className="bg-white border border-teal-200 rounded-xl pl-8 pr-7 py-1.5 text-[11px] text-slate-800 placeholder-slate-400 focus:outline-none focus:border-teal-500 w-52 sm:w-64"
              />
              {quoteSearchQuery && (
                <button
                  type="button"
                  onClick={() => setQuoteSearchQuery("")}
                  className="absolute right-2 top-1.5 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={fetchSavedQuotations}
              className="text-[11px] bg-white border border-teal-200 px-2.5 py-1.5 rounded-xl font-bold text-teal-700 hover:bg-teal-50 flex items-center gap-1"
            >
              <RefreshCw className={`w-3 h-3 ${loadingQuotes ? "animate-spin" : ""}`} /> Refresh
            </button>
          </div>
        </div>

        {showSavedQuotesPanel && (
          <div className="overflow-x-auto border-t border-teal-100 max-h-72 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] sticky top-0 font-extrabold">
                <tr>
                  <th className="p-3">Date / PI No.</th>
                  <th className="p-3">Caller</th>
                  <th className="p-3">Customer & Address</th>
                  <th className="p-3">Items & Charges</th>
                  <th className="p-3 text-right">Total (₹)</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredSavedQuotations.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-slate-400">
                      {quoteSearchQuery
                        ? `"${quoteSearchQuery}" ke liye koi quotation nahi mila.`
                        : "Abhi tak koi quotation save nahi hua hai. Quotation bana kar Save / PDF / WhatsApp karne par automatic yahan save ho jayega."}
                    </td>
                  </tr>
                ) : (
                  filteredSavedQuotations.map((q) => (
                    <tr key={q.quoteNo || q.id} className="hover:bg-teal-50/40 transition">
                      <td className="p-3 font-mono whitespace-nowrap">
                        <div className="font-bold text-slate-900">{String(q.date || "—")}</div>
                        <div className="text-[10px] text-teal-600 font-bold">{String(q.quoteNo || "")}</div>
                        {q.status === "Confirmed" && (
                          <span className="inline-block mt-0.5 text-[9px] bg-emerald-100 text-emerald-700 border border-emerald-300 px-1.5 py-0.5 rounded font-black uppercase">
                            ✅ Confirmed
                          </span>
                        )}
                      </td>
                      <td className="p-3">
                        <span className="text-[10px] bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded-full font-bold">
                          {String(q.callerName || q.callerId || "—")}
                        </span>
                      </td>
                      <td className="p-3">
                        {q.businessName && <div className="text-[10px] font-extrabold text-indigo-700">{String(q.businessName)}</div>}
                        <div className="font-bold text-slate-900">{String(q.customerName || "Buyer")}</div>
                        <div className="text-[10px] text-emerald-700 font-mono font-semibold">
                          {String(q.customerPhone || "No phone")}
                          {q.idNumber ? ` • ${q.idType}: ${q.idNumber}` : ""}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate max-w-[200px]">{String(q.customerAddress || "—")}</div>
                      </td>
                      <td className="p-3 max-w-xs">
                        <div className="text-[11px] text-slate-700 line-clamp-2">{String(q.itemsSummary || "—")}</div>
                        {(q.packagingCharges > 0 || q.courierCharges > 0) && (
                          <div className="text-[10px] text-orange-600 font-semibold mt-0.5">
                            {q.packagingCharges > 0 ? `Pkg: ₹${q.packagingCharges}` : ""}
                            {q.packagingCharges > 0 && q.courierCharges > 0 ? " | " : ""}
                            {q.courierCharges > 0 ? `Delivery: ₹${q.courierCharges}` : ""}
                            {" (0% GST)"}
                          </div>
                        )}
                      </td>
                      <td className="p-3 text-right font-black text-emerald-700 font-mono whitespace-nowrap">
                        ₹{Number(q.totalAmount || 0).toLocaleString("en-IN")}
                      </td>
                      <td className="p-3 text-right whitespace-nowrap space-x-1.5">
                        {/* Confirm Order strictly ADMIN ONLY */}
                        {loggedInCaller.role === "admin" && (
                          <button
                            type="button"
                            onClick={() => handleOpenTaxInvoiceModal(q)}
                            className="px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white text-[11px] font-black transition shadow-sm"
                            title="Confirm Order & Generate Tax Invoice PDF"
                          >
                            ✅ Confirm Order
                          </button>
                        )}
                        {/* Edit / Open / PDF available to BOTH Callers & Admin */}
                        <button
                          type="button"
                          onClick={() => handleLoadSavedQuote(q)}
                          className="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-200 text-[11px] font-bold transition"
                        >
                          ✏️ Edit / PDF
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteQuotation(q)}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-500 text-rose-500 hover:text-white border border-rose-200 transition align-middle"
                          title="Delete Quotation"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 🔍 REAL-TIME LEADS SEARCH BAR */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search karein: Customer Name, Business Name, Mobile / Alt Number ya City / Address..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-10 py-2.5 text-xs md:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-800"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        {searchQuery && (
          <div className="text-xs text-indigo-700 bg-indigo-50 border border-indigo-200 font-bold px-3 py-1.5 rounded-xl whitespace-nowrap">
            Showing {filteredLeads.length} matching leads
          </div>
        )}
      </div>

      {/* COLORFUL FILTER TABS WITH DYNAMIC LIVE COUNTS */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "today", label: `Aaj Ki Calls`, count: tabCounts.today, badge: "bg-emerald-100 text-emerald-700", active: "from-emerald-500 to-teal-500" },
          { id: "office_visit", label: `Office Visits 🏢`, count: tabCounts.officeVisit, badge: "bg-indigo-100 text-indigo-700", active: "from-indigo-500 to-violet-500" },
          { id: "called_today", label: `Aaj Hui Calls`, count: tabCounts.calledToday, badge: "bg-sky-100 text-sky-700", active: "from-sky-500 to-blue-500" },
          { id: "orders_today", label: `Aaj Ke Orders 🏆`, count: tabCounts.ordersToday, badge: "bg-amber-100 text-amber-800", active: "from-amber-400 to-orange-500" },
          { id: "my_orders", label: `My Orders ✅`, count: tabCounts.myOrders, badge: "bg-teal-100 text-teal-800", active: "from-teal-500 to-emerald-600" },
          { id: "overdue", label: `Overdue Calls`, count: tabCounts.overdue, badge: "bg-rose-100 text-rose-700", active: "from-rose-600 to-red-500" },
          { id: "all", label: `All Leads`, count: tabCounts.all, badge: "bg-slate-200 text-slate-700", active: "from-slate-700 to-slate-900" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveFilter(tab.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition flex items-center gap-2 ${
              activeFilter === tab.id
                ? `bg-gradient-to-r ${tab.active} text-white shadow-md`
                : "bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-slate-900 shadow-sm"
            }`}
          >
            <span>{tab.label}</span>
            <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
              activeFilter === tab.id ? "bg-white/25 text-white" : tab.badge
            }`}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* MAIN LEADS TABLE */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-lg shadow-slate-200/50">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-gradient-to-r from-indigo-50 via-sky-50 to-emerald-50 text-slate-600 border-b border-slate-200 text-[11px] uppercase tracking-wider font-extrabold">
                <th className="p-3.5">Customer</th>
                <th className="p-3.5">City / Address</th>
                <th className="p-3.5">Status / Stage</th>
                <th className="p-3.5">Last Call</th>
                <th className="p-3.5">Next Call / Visit Time</th>
                <th className="p-3.5 text-right">Quick Actions & Templates</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLeads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-10 text-center text-slate-400 text-xs font-medium">
                    {searchQuery ? `"${searchQuery}" ke liye koi result nahi mila.` : "Is filter me koi lead nahi hai."}
                  </td>
                </tr>
              ) : (
                filteredLeads.map((lead, index) => {
                  const stage = lead["Current_Stage"] || "Day 1";
                  const status = lead["Call_Status"] || "New";
                  const nextDate = normalizeSheetDate(lead["Next_Call_Date"]) || "Today";
                  const nextTime = lead["Next_Call_Time"] || "";
                  const lastDate = normalizeSheetDate(lead["Last_Call_Date"]) || "—";
                  const phoneNum = lead["Number"] || lead["Contact Number"];
                  const altNum = lead["Alternate_Number"] || lead["Alt Number"];
                  const bizName = lead["Business_Name"] || lead["Business Name"];

                  return (
                    <tr key={lead._uniqueKey || index} className="hover:bg-sky-50/50 transition group">
                      <td className="p-3.5">
                        {bizName && (
                          <div className="text-[10px] font-extrabold text-indigo-700 flex items-center gap-1 mb-0.5">
                            <Building2 className="w-3 h-3" /> {bizName}
                          </div>
                        )}
                        <div 
                          onClick={() => setHistoryModalLead(lead)} 
                          className="font-extrabold text-slate-900 group-hover:text-indigo-700 transition cursor-pointer flex items-center gap-1.5 flex-wrap"
                          title="Click to view complete discussion history & remarks"
                        >
                          <span className="underline decoration-dotted underline-offset-4">{lead["Name"] || "—"}</span>
                          <History className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100 text-indigo-600" />

                          {loggedInCaller.role === "admin" && (
                            <span className="text-[9px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded-full border border-slate-300 font-bold">
                              {lead._callerName}
                            </span>
                          )}
                          {status === "Order Confirmed" && (
                            <span className="text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-300 px-2 py-0.5 rounded-full font-black">
                              ₹{Number(lead["Order_Amount"] || 0).toLocaleString("en-IN")}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-emerald-700 font-mono font-bold mt-0.5">
                          {phoneNum}
                          {altNum && <span className="text-[10px] text-slate-500 ml-2">Alt: {altNum}</span>}
                        </div>
                      </td>
                      <td className="p-3.5">
                        <div className="text-slate-700 text-xs font-semibold max-w-xs truncate">
                          {lead["City"] || "—"}
                        </div>
                      </td>
                      <td className="p-3.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="bg-sky-100 text-sky-800 text-xs px-2 py-0.5 rounded-lg font-mono font-bold">
                            {stage}
                          </span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-lg font-bold border ${
                            status === "Order Confirmed" ? "bg-emerald-100 text-emerald-800 border-emerald-300" :
                            status === "Planning to Visit Office" ? "bg-indigo-100 text-indigo-800 border-indigo-300" :
                            status === "Busy / Call Tomorrow" ? "bg-amber-100 text-amber-800 border-amber-300" :
                            status === "Ringing / Not Picked" ? "bg-purple-100 text-purple-800 border-purple-300" :
                            status === "Same Day Follow-up" ? "bg-sky-100 text-sky-800 border-sky-300" :
                            "bg-slate-100 text-slate-700 border-slate-200"
                          }`}>
                            {status === "Planning to Visit Office" ? "🏢 Office Visit" : status}
                          </span>
                        </div>
                      </td>
                      <td className="p-3.5 text-xs text-slate-500 font-mono font-semibold">
                        {lastDate}
                      </td>
                      <td className="p-3.5">
                        <div className="text-xs font-mono font-bold text-orange-600 flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-orange-500" />
                          {nextDate}
                        </div>
                        {nextTime && (
                          <div className="text-[11px] font-mono text-emerald-600 font-bold flex items-center gap-1 mt-0.5">
                            <Clock className="w-3 h-3" />
                            {nextTime}
                          </div>
                        )}
                      </td>
                      <td className="p-3.5 text-right whitespace-nowrap space-x-1.5">
                        <button
                          onClick={() => handleOpenEditCustomer(lead)}
                          className="inline-block p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition text-xs"
                          title="Edit Customer Details"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <a
                          href={`tel:${phoneNum}`}
                          className="inline-block p-1.5 rounded-lg bg-blue-100 text-blue-700 hover:bg-blue-600 hover:text-white border border-blue-200 transition text-xs"
                          title="Call Now"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </a>
                        <button
                          onClick={() => openQuotationModal(lead)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-teal-100 text-teal-800 hover:bg-teal-600 hover:text-white border border-teal-300 transition text-xs font-bold"
                          title="Create Custom WhatsApp Quotation"
                        >
                          Quote
                        </button>
                        <button
                          onClick={() => setWaTemplateModalLead(lead)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-100 text-emerald-800 hover:bg-emerald-600 hover:text-white border border-emerald-300 transition text-xs font-bold"
                          title="WhatsApp Templates"
                        >
                          <MessageSquare className="w-3.5 h-3.5" /> WA
                        </button>
                        <button
                          onClick={() => handleOpenUpdateModal(lead)}
                          className="bg-gradient-to-r from-indigo-500 to-violet-500 hover:from-indigo-400 hover:to-violet-400 text-white px-3 py-1.5 rounded-xl text-xs font-extrabold transition shadow-sm"
                        >
                          Update Call
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 🔥 LIVE FIREBASE STOCK MODAL (FOR CALLERS & ADMIN) */}
      {stockModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[65] animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-3xl w-full p-6 relative shadow-2xl space-y-4 max-h-[88vh] flex flex-col">
            <button onClick={() => setStockModalOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-800">
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-wrap justify-between items-start gap-2 border-b border-slate-200 pb-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-sky-600 flex items-center gap-1">
                  <Boxes className="w-3.5 h-3.5" /> Firebase Live Stock Sync ({FIREBASE_PROJECT_ID})
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-0.5 flex items-center gap-2 flex-wrap">
                  <span>Live Inventory / Stock Availability</span>
                  <span className="text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-300 px-2 py-0.5 rounded-full">
                    Read-Only • Stock Minus Nahi Hoga
                  </span>
                </h3>
                {stockSourceInfo && <p className="text-[11px] text-emerald-700 font-bold mt-0.5">Connected: {stockSourceInfo}</p>}
              </div>
              <button
                type="button"
                onClick={fetchLiveStockFromFirebase}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-white text-xs font-black shadow-sm"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${stockLoading ? "animate-spin" : ""}`} />
                {stockLoading ? "Syncing..." : "Refresh Stock"}
              </button>
            </div>

            {stockError && (
              <div className="p-3 rounded-2xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-medium">
                <b>⚠️ Note:</b> {stockError}
              </div>
            )}

            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search item stock (e.g. Phenyl, Handwash, Bottle, Can)..."
                value={stockSearchQuery}
                onChange={(e) => setStockSearchQuery(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-900 focus:outline-none focus:border-sky-500"
              />
            </div>

            <div className="overflow-y-auto flex-1 pr-1">
              {stockItems.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-300 space-y-2">
                  <Package className="w-8 h-8 text-slate-400 mx-auto" />
                  <p className="text-sm font-bold text-slate-700">Live Stock Sync Waiting</p>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Firebase Firestore (`{FIREBASE_PROJECT_ID}`) ke stock collection ko read karne ke liye read rules allow karein ya `.env` me `NEXT_PUBLIC_FIREBASE_STOCK_COLLECTION` / `NEXT_PUBLIC_FIREBASE_DB_URL` add karein.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                  {stockItems
                    .filter((it) => !stockSearchQuery.trim() || String(it.name || "").toLowerCase().includes(stockSearchQuery.toLowerCase().trim()))
                    .map((item) => {
                      const isOut = item.qty <= 0;
                      const isLow = !isOut && item.qty <= item.minAlert;
                      return (
                        <div
                          key={item.id}
                          className={`p-3 rounded-2xl border-2 flex flex-col justify-between gap-1.5 ${
                            isOut
                              ? "bg-rose-50 border-rose-200"
                              : isLow
                              ? "bg-amber-50 border-amber-200"
                              : "bg-emerald-50/70 border-emerald-200"
                          }`}
                        >
                          <div className="flex justify-between items-start gap-2">
                            <div className="text-xs font-extrabold text-slate-900 leading-tight">{item.name}</div>
                            <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-black uppercase whitespace-nowrap ${
                              isOut ? "bg-rose-500 text-white" : isLow ? "bg-amber-500 text-white" : "bg-emerald-600 text-white"
                            }`}>
                              {isOut ? "Out" : isLow ? "Low" : "OK"}
                            </span>
                          </div>
                          <div className="flex items-baseline justify-between pt-1">
                            <span className={`text-lg font-black font-mono ${isOut ? "text-rose-700" : isLow ? "text-amber-700" : "text-emerald-700"}`}>
                              {item.qty} <span className="text-xs">{item.unit}</span>
                            </span>
                            <span className="text-[10px] text-slate-500 font-semibold">{item.category}</span>
                          </div>
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 💬 WHATSAPP QUOTATION / PERFORMA INVOICE MAKER MODAL (WITH AUTOFILL DROPDOWN, BUSINESS NAME, EDIT MODE, PRE-GST & 0% GST ON CHARGES) */}
      {quoteModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[60] animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-4xl w-full p-6 relative shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            <button onClick={() => setQuoteModalOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-800">
              <X className="w-5 h-5" />
            </button>

            <div className="border-b border-slate-200 pb-3 flex flex-wrap justify-between items-center gap-2 pr-6">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-teal-600 flex items-center gap-1">
                  <MessageSquare className="w-3.5 h-3.5" /> Performa Invoice Maker (Pre-GST Rates + 0% GST on Packaging/Delivery)
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-0.5 flex items-center gap-2">
                  <span>{editingQuoteNo ? `Edit Quotation (${editingQuoteNo})` : "Create New Quotation"}</span>
                  {editingQuoteNo && (
                    <span className="text-[10px] bg-amber-100 text-amber-800 border border-amber-300 px-2 py-0.5 rounded-full font-extrabold">
                      Edit Mode
                    </span>
                  )}
                </h3>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {customerSyncStatus && (
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-xl border ${customerSyncStatus.startsWith("Sales DB synced") ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-amber-50 border-amber-200 text-amber-800"}`}>
                    {customerSyncStatus}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => { setStockModalOpen(true); fetchLiveStockFromFirebase(); }}
                  className="text-[11px] bg-sky-50 border border-sky-200 text-sky-700 font-bold px-2.5 py-1 rounded-xl flex items-center gap-1 hover:bg-sky-100"
                >
                  <Boxes className="w-3.5 h-3.5" /> Check Live Stock
                </button>
              </div>
            </div>

            {/* CUSTOMER FIELDS WITH LIVE AUTOFILL DROPDOWN */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 relative">
              <div className="relative">
                <label className="text-xs font-bold text-slate-600 block mb-1">Customer Name (Auto-search)</label>
                <input
                  type="text"
                  placeholder="Type name to autofill..."
                  value={quoteCustomerName}
                  onFocus={() => { setQuoteAutofillField("name"); setShowQuoteAutofill(true); }}
                  onChange={(e) => { setQuoteCustomerName(e.target.value); setQuoteAutofillField("name"); setShowQuoteAutofill(true); }}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Business / Firm Name <span className="text-slate-400 font-normal">(Optional)</span></label>
                <input
                  type="text"
                  placeholder="e.g. Sharma Trading Co."
                  value={quoteBusinessName}
                  onChange={(e) => setQuoteBusinessName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white"
                />
              </div>

              <div className="relative">
                <label className="text-xs font-bold text-slate-600 block mb-1">WhatsApp Number (Auto-search)</label>
                <input
                  type="text"
                  value={quoteCustomerPhone}
                  onFocus={() => { setQuoteAutofillField("phone"); setShowQuoteAutofill(true); }}
                  onChange={(e) => {
                    setQuoteCustomerPhone(e.target.value.replace(/[^0-9]/g, ""));
                    setQuoteAutofillField("phone");
                    setShowQuoteAutofill(true);
                  }}
                  placeholder="Type mobile to autofill..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-emerald-700 font-mono font-bold focus:outline-none focus:border-teal-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Alternate Number <span className="text-slate-400 font-normal">(Optional)</span></label>
                <input
                  type="text"
                  value={quoteAltPhone}
                  onChange={(e) => setQuoteAltPhone(e.target.value.replace(/[^0-9]/g, ""))}
                  placeholder="Optional 2nd number"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-700 font-mono focus:outline-none focus:border-teal-500 focus:bg-white"
                />
              </div>

              {/* LIVE AUTOFILL DROPDOWN */}
              {showQuoteAutofill && quoteAutofillMatches.length > 0 && (
                <div className="col-span-full bg-white border-2 border-teal-400 rounded-2xl shadow-xl p-2 z-50 space-y-1">
                  <div className="flex justify-between items-center px-2 py-1 text-[10px] font-extrabold text-teal-700 uppercase">
                    <span>✨ Matching Existing Customers (Click to Autofill)</span>
                    <button type="button" onClick={() => setShowQuoteAutofill(false)} className="text-slate-400 hover:text-slate-700">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {quoteAutofillMatches.map((c, i) => (
                    <button
                      key={`${c.phone}_${i}`}
                      type="button"
                      onClick={() => handleSelectAutofillCustomer(c)}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-teal-50 transition flex flex-wrap justify-between items-center gap-2 border border-transparent hover:border-teal-200"
                    >
                      <div>
                        <span className="font-extrabold text-slate-900 text-xs">{c.name || "—"}</span>
                        {c.businessName && <span className="ml-2 text-[10px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded">{c.businessName}</span>}
                        <div className="text-[10px] text-slate-500 truncate max-w-md">{c.address || "No address saved"}</div>
                      </div>
                      <div className="text-right font-mono text-[11px]">
                        <div className="font-bold text-emerald-700">{c.phone || "No phone"}</div>
                        {c.idNumber && <div className="text-[10px] text-indigo-600 font-bold">{c.idType}: {c.idNumber}</div>}
                      </div>
                    </button>
                  ))}
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">Customer ID (GST / Aadhar)</label>
                <div className="flex gap-1.5">
                  <select
                    value={quoteIdType}
                    onChange={(e) => setQuoteIdType(e.target.value)}
                    className="bg-slate-50 border border-slate-300 rounded-xl px-2 py-2 text-xs text-indigo-700 font-bold focus:outline-none focus:border-teal-500"
                  >
                    <option value="GST">GST No.</option>
                    <option value="AADHAR">Aadhar</option>
                  </select>
                  <input
                    type="text"
                    value={quoteIdNumber}
                    onChange={(e) => setQuoteIdNumber(quoteIdType === "GST" ? e.target.value.toUpperCase() : e.target.value.replace(/[^0-9]/g, ""))}
                    placeholder={quoteIdType === "GST" ? "08XXXXX..." : "12-digit Aadhar"}
                    maxLength={quoteIdType === "GST" ? 15 : 12}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-2.5 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:border-teal-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 block mb-1">GST Type (PDF)</label>
                <select
                  value={quoteTaxMode}
                  onChange={(e) => setQuoteTaxMode(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-orange-700 font-bold focus:outline-none focus:border-teal-500"
                >
                  <option value="AUTO">Auto (By Address)</option>
                  <option value="INTRA_RJ">Rajasthan (CGST 9% + SGST 9%)</option>
                  <option value="INTER_IGST">Out of Rajasthan (IGST 18%)</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs font-bold text-slate-600 block mb-1">Complete Address</label>
                <input
                  type="text"
                  value={quoteCustomerCity}
                  onChange={(e) => setQuoteCustomerCity(e.target.value)}
                  placeholder="House/Shop No., Street, Area, City, State, Pincode"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => addQuoteRow("CHEMICAL")}
                  className="px-3 py-1.5 rounded-xl bg-sky-100 hover:bg-sky-200 border border-sky-300 text-sky-800 text-xs font-extrabold"
                >
                  + Add Chemical (kg)
                </button>
                <button
                  type="button"
                  onClick={() => addQuoteRow("BOTTLE")}
                  className="px-3 py-1.5 rounded-xl bg-indigo-100 hover:bg-indigo-200 border border-indigo-300 text-indigo-800 text-xs font-extrabold"
                >
                  + Add Bottle / Can / Cap
                </button>
                <button
                  type="button"
                  onClick={() => addQuoteRow("KIT")}
                  className="px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-800 text-xs font-extrabold"
                >
                  + Add Starter Kit
                </button>
                <button
                  type="button"
                  onClick={() => addQuoteRow("SAMPLE_KIT")}
                  className="px-3 py-1.5 rounded-xl bg-purple-100 hover:bg-purple-200 border border-purple-300 text-purple-800 text-xs font-extrabold"
                >
                  + Add Sample Kit
                </button>
                <button
                  type="button"
                  onClick={() => addQuoteRow("CUSTOM")}
                  className="px-3 py-1.5 rounded-xl bg-rose-100 hover:bg-rose-200 border border-rose-300 text-rose-800 text-xs font-extrabold"
                >
                  + Add Custom Item
                </button>
              </div>
              <span className="text-[11px] text-teal-700 font-semibold">Tip: Default 5kg rate set hai, Qty blank enter karein</span>
            </div>

            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
              {quoteSummary.rows.map((row) => (
                <div key={row.id} className="bg-slate-50 border border-slate-200 rounded-2xl p-3 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-xs">
                  <div className="sm:col-span-5 space-y-1.5">
                    <div>
                      <div className="flex items-center justify-between mb-0.5">
                        <label className="block text-[9px] text-slate-500 font-bold uppercase">
                          {row.itemType === "CUSTOM" ? "Custom Item Name" : "Select Item"}
                        </label>
                        {renderStockBadge(row.productName, row.flavour)}
                      </div>
                      {row.itemType === "CUSTOM" ? (
                        <input
                          type="text"
                          placeholder="e.g. Tile Cleaner / Special Chemical / Sticker"
                          value={row.productName}
                          onChange={(e) => updateQuoteRow(row.id, { productName: e.target.value })}
                          className="w-full bg-white border border-rose-300 rounded-lg px-2.5 py-2 text-slate-900 text-xs focus:outline-none focus:border-rose-500"
                        />
                      ) : (
                        <select
                          value={row.productName}
                          onChange={(e) => updateQuoteRow(row.id, { productName: e.target.value })}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-2 text-slate-900 text-xs font-semibold"
                        >
                          {row.itemType === "BOTTLE"
                            ? BOTTLE_CATALOG.map(b => <option key={b.name} value={b.name}>{b.name} (₹{b.rate})</option>)
                            : row.itemType === "KIT"
                            ? STARTER_KITS_CATALOG.map(k => <option key={k.name} value={k.name}>{k.name} (₹{k.kitRate})</option>)
                            : row.itemType === "SAMPLE_KIT"
                            ? SAMPLE_KITS_CATALOG.map(sk => <option key={sk.name} value={sk.name}>{sk.name} (₹{sk.rate})</option>)
                            : PRODUCT_CATALOG.map(p => <option key={p.name} value={p.name}>{p.name}</option>)}
                        </select>
                      )}
                    </div>
                    {row.itemType === "CHEMICAL" && (() => {
                      const prodDef = PRODUCT_CATALOG.find(p => p.name === row.productName);
                      const flavs = prodDef?.flavours || [];
                      if (flavs.length <= 1) return null;
                      return (
                        <select
                          value={row.flavour || flavs[0]}
                          onChange={(e) => updateQuoteRow(row.id, { flavour: e.target.value })}
                          className="w-full bg-white border border-cyan-300 rounded-lg px-2.5 py-1.5 text-cyan-800 text-[11px] font-bold"
                        >
                          {flavs.map(f => <option key={f} value={f}>Flavour: {f}</option>)}
                        </select>
                      );
                    })()}
                    {row.itemType === "SAMPLE_KIT" && (() => {
                      const skDef = SAMPLE_KITS_CATALOG.find(s => s.name === row.productName) || SAMPLE_KITS_CATALOG[0];
                      if (skDef.sampleLimit === 0) {
                        return (
                          <div className="text-[10px] text-purple-800 bg-purple-100 border border-purple-200 rounded-lg px-2.5 py-1.5 font-semibold">
                            Sabhi 100ml Raw Material Samples included hain
                          </div>
                        );
                      }
                      const chosen = Array.isArray(row.selectedSamples) ? row.selectedSamples : [];
                      return (
                        <div className="bg-white border border-purple-200 rounded-xl p-2 space-y-1.5">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="font-bold text-purple-700">
                              Select {skDef.sampleLimit} Samples:
                            </span>
                            <span className={`font-mono font-bold ${chosen.length === skDef.sampleLimit ? "text-emerald-700" : "text-orange-600"}`}>
                              {chosen.length} / {skDef.sampleLimit}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1 max-h-28 overflow-y-auto pr-0.5">
                            {SAMPLE_KIT_OPTIONS.map((sName) => {
                              const isPicked = chosen.includes(sName);
                              const isLimitReached = !isPicked && chosen.length >= skDef.sampleLimit;
                              return (
                                <button
                                  key={sName}
                                  type="button"
                                  disabled={isLimitReached}
                                  onClick={() => toggleSampleInKit(row.id, sName, skDef.sampleLimit)}
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition ${
                                    isPicked
                                      ? "bg-purple-600 text-white border-purple-600"
                                      : isLimitReached
                                      ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed"
                                      : "bg-slate-50 text-slate-700 border-slate-300 hover:border-purple-400"
                                  }`}
                                >
                                  {isPicked ? "✓ " : "+ "}{sName}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {row.itemType === "CHEMICAL" ? (
                    <div className="sm:col-span-2">
                      <label className="block text-[9px] text-slate-500 font-bold mb-0.5">Price Slab</label>
                      <select
                        value={row.tier}
                        onChange={(e) => updateQuoteRow(row.id, { tier: e.target.value })}
                        className="w-full bg-white border border-sky-300 rounded-lg px-2 py-2 text-sky-800 text-xs font-mono font-bold"
                      >
                        <option value="tier5">5kg Rate</option>
                        <option value="tier25">{row.productName.includes("Room Freshener") ? "10kg Rate" : "25kg Rate"}</option>
                        <option value="tier50">50kg Rate</option>
                      </select>
                    </div>
                  ) : row.itemType === "KIT" ? (
                    <div className="sm:col-span-2">
                      <label className="block text-[9px] text-slate-500 font-bold mb-0.5">Kit Option</label>
                      <select
                        value={row.tier}
                        onChange={(e) => updateQuoteRow(row.id, { tier: e.target.value })}
                        className="w-full bg-white border border-amber-300 rounded-lg px-2 py-2 text-amber-800 text-[11px] font-bold"
                      >
                        <option value="kitOnly">Kit Only</option>
                        {(STARTER_KITS_CATALOG.find(k => k.name === row.productName)?.hasStickersOption) && (
                          <option value="withStickers">+ Stickers</option>
                        )}
                      </select>
                    </div>
                  ) : row.itemType === "SAMPLE_KIT" ? (
                    <div className="sm:col-span-2 text-center pt-1">
                      <span className="inline-block text-[10px] text-purple-800 bg-purple-100 border border-purple-200 px-2 py-1 rounded-lg font-bold">
                        Sample Kit
                      </span>
                      <div className="text-[9px] text-orange-600 font-semibold mt-0.5">
                        {SAMPLE_KITS_CATALOG.find(s => s.name === row.productName)?.nextOrderOff?.split(" on ")[0] || "100ml Each"}
                      </div>
                    </div>
                  ) : row.itemType === "CUSTOM" ? (
                    <div className="sm:col-span-2">
                      <label className="block text-[9px] text-slate-500 font-bold mb-0.5">Unit</label>
                      <select
                        value={row.unit}
                        onChange={(e) => updateQuoteRow(row.id, { unit: e.target.value })}
                        className="w-full bg-white border border-rose-300 rounded-lg px-2 py-2 text-rose-700 text-xs font-mono font-bold"
                      >
                        <option value="pcs">Pcs</option>
                        <option value="kg">Kg</option>
                        <option value="ltr">Ltr</option>
                        <option value="pac">Pac</option>
                        <option value="kit">Kit</option>
                      </select>
                    </div>
                  ) : (
                    <div className="sm:col-span-2 text-center text-[10px] text-indigo-700 font-mono font-bold pt-3">
                      Bottle / Cap
                    </div>
                  )}

                  <div className="sm:col-span-2">
                    <label className="block text-[9px] text-slate-500 font-bold mb-0.5">Qty ({row.unit})</label>
                    <input
                      type="number"
                      min="0"
                      placeholder="Qty"
                      value={row.qty === 0 ? "" : row.qty}
                      onChange={(e) => updateQuoteRow(row.id, { qty: e.target.value })}
                      className="w-full bg-white border border-slate-300 rounded-lg px-2 py-2 text-slate-900 font-mono font-bold text-center focus:outline-none focus:border-teal-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[9px] text-emerald-700 font-bold mb-0.5">Rate (₹/{row.unit})</label>
                    <input
                      type="number"
                      step="any"
                      value={row.customPrice}
                      onChange={(e) => updateQuoteRow(row.id, { customPrice: e.target.value })}
                      className="w-full bg-white border-2 border-emerald-400 rounded-lg px-2 py-1.5 text-emerald-700 font-mono font-black text-right"
                      title="Incl. 18% GST — PDF me Pre-GST automatic convert hoga"
                    />
                    <div className="text-[9px] text-slate-400 text-right font-mono">
                      Pre-GST: ₹{row.baseUnitPrice.toFixed(2)}
                    </div>
                  </div>

                  <div className="sm:col-span-1 flex items-center justify-end pt-3">
                    {quoteSummary.rows.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeQuoteRow(row.id)}
                        className="p-1.5 text-rose-500 hover:bg-rose-100 rounded-lg"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-amber-50/70 border border-amber-200 rounded-2xl p-3">
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Packaging Charges (₹) <span className="text-emerald-700 text-[10px]">(0% GST)</span></label>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={quotePackagingCharges}
                  onChange={(e) => setQuotePackagingCharges(e.target.value)}
                  className="w-full bg-white border border-amber-300 rounded-xl px-3 py-2 text-xs text-slate-900 font-mono font-bold focus:outline-none focus:border-orange-500"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-700 block mb-1">Delivery / Courier Charges (₹) <span className="text-emerald-700 text-[10px]">(0% GST)</span></label>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={quoteCourierCharges}
                  onChange={(e) => setQuoteCourierCharges(e.target.value)}
                  className="w-full bg-white border border-amber-300 rounded-xl px-3 py-2 text-xs text-slate-900 font-mono font-bold focus:outline-none focus:border-orange-500"
                />
              </div>
            </div>

            <div className="bg-gradient-to-br from-slate-50 to-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600 font-semibold">
                <span>Items Taxable Value (Pre-GST):</span>
                <span className="font-mono">Rs.{quoteSummary.itemsTaxableTotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-slate-600 font-semibold">
                <span>GST (18% on Items Only):</span>
                <span className="font-mono">Rs.{quoteSummary.itemsGstTotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-slate-700 font-bold">
                <span>Items Sub Total (Incl. GST):</span>
                <span className="font-mono">Rs.{quoteSummary.itemsSubtotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              {quoteSummary.packagingCharges > 0 && (
                <div className="flex justify-between text-orange-700 font-bold">
                  <span>Packaging Charges (No GST):</span>
                  <span className="font-mono">+ Rs.{quoteSummary.packagingCharges.toLocaleString("en-IN")}</span>
                </div>
              )}
              {quoteSummary.courierCharges > 0 && (
                <div className="flex justify-between text-sky-700 font-bold">
                  <span>Delivery / Courier Charges (No GST):</span>
                  <span className="font-mono">+ Rs.{quoteSummary.courierCharges.toLocaleString("en-IN")}</span>
                </div>
              )}
              <div className="pt-2 border-t border-emerald-200 flex justify-between items-baseline text-sm font-black text-slate-900">
                <span>Grand Total Payable:</span>
                <span className="text-2xl font-black text-emerald-700 font-mono">
                  Rs.{quoteSummary.totalAmount.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            {quoteSavedMsg && (
              <div className="text-xs font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-3 py-2 rounded-xl text-center">
                {quoteSavedMsg}
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => saveCurrentQuotationToCloud(null, true)}
                className="py-3 px-3 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-white font-black rounded-xl shadow-md transition flex items-center justify-center gap-1.5 text-xs"
              >
                <Check className="w-4 h-4" /> {editingQuoteNo ? "Update Quote" : "Save Quote"}
              </button>
              <a
                href={buildWhatsAppUrl(quoteCustomerPhone, generateQuotationWhatsAppMessage())}
                target="_blank"
                rel="noreferrer"
                onClick={() => saveCurrentQuotationToCloud()}
                className="py-3 px-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-black rounded-xl shadow-md transition flex items-center justify-center gap-1.5 text-xs"
              >
                <Send className="w-4 h-4" /> WhatsApp
              </a>
              <button
                type="button"
                disabled={downloadingPdf}
                onClick={handleDownloadQuotationPDF}
                className="py-3 px-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-black rounded-xl shadow-md transition flex items-center justify-center gap-1.5 text-xs"
              >
                <Download className="w-4 h-4" /> {downloadingPdf ? "Generating..." : "Download PDF"}
              </button>
              <button
                type="button"
                onClick={() => { saveCurrentQuotationToCloud(); handleCopyText(generateQuotationWhatsAppMessage(), "quote_copy"); }}
                className="py-3 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl border border-slate-300 transition flex items-center justify-center gap-1.5 text-xs"
              >
                {copiedId === "quote_copy" ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                {copiedId === "quote_copy" ? "Copied!" : "Copy Text"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 📲 1-CLICK WHATSAPP MULTI-TEMPLATE DRAWER MODAL */}
      {waTemplateModalLead && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[60] animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 relative shadow-2xl space-y-4">
            <button onClick={() => setWaTemplateModalLead(null)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-800">
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> 1-Click WhatsApp Templates
              </span>
              <h3 className="text-xl font-black text-slate-900 mt-0.5">{waTemplateModalLead["Name"]}</h3>
              <p className="text-xs text-slate-500 font-mono font-bold">{waTemplateModalLead["Number"] || waTemplateModalLead["Contact Number"]}</p>
            </div>

            <div className="space-y-2.5 max-h-[65vh] overflow-y-auto pr-1">
              {[
                {
                  id: "sample_kit",
                  title: "📦 Sample / Trial Kit Pitch (High Converting)",
                  desc: "Ready-to-mix compound pitch + dilution ratios + trial kit dispatch offer",
                  badge: "Best for New Leads"
                },
                {
                  id: "price_list",
                  title: "💰 Full Catalog Price List & Ratios (Per Kg Incl. GST)",
                  desc: "All 12 products (5Kg / 25Kg / 50Kg slabs) + GST 08PBDPS5444B1ZD",
                  badge: "Official Rate Card"
                },
                {
                  id: "office_visit",
                  title: "🏢 Jaipur Office Visit Invitation & Details",
                  desc: "Scheduled date/time confirmation + Jaipur office address & contact",
                  badge: "Office Visit"
                },
                {
                  id: "trust_proof",
                  title: "🛡️ Company Verification & Founder Story (@rohitsam.0)",
                  desc: "20+ states supply proof, GST details & 1-compound technology trust builder",
                  badge: "Trust Builder"
                },
                {
                  id: "followup",
                  title: "📞 Standard Follow-up & Order Dispatch Reminder",
                  desc: "Quick polite follow-up for quotation shared earlier",
                  badge: "Quick Reminder"
                }
              ].map((tpl) => {
                const rawPhone = waTemplateModalLead["Number"] || waTemplateModalLead["Contact Number"] || "";
                const msg = buildWhatsAppTemplate(tpl.id, waTemplateModalLead, loggedInCaller.name);
                return (
                  <div key={tpl.id} className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col gap-2 hover:border-emerald-400 transition">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <div className="text-xs font-extrabold text-slate-900">{tpl.title}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">{tpl.desc}</div>
                      </div>
                      <span className="text-[9px] bg-emerald-100 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full font-bold whitespace-nowrap">
                        {tpl.badge}
                      </span>
                    </div>
                    <div className="flex items-center justify-end gap-2 pt-1">
                      <button
                        onClick={() => handleCopyText(msg, tpl.id)}
                        className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-[11px] font-bold flex items-center gap-1"
                      >
                        {copiedId === tpl.id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        {copiedId === tpl.id ? "Copied" : "Copy Text"}
                      </button>
                      <a
                        href={buildWhatsAppUrl(rawPhone, msg)}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => setWaTemplateModalLead(null)}
                        className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white text-[11px] font-black flex items-center gap-1.5 shadow-sm"
                      >
                        <MessageSquare className="w-3.5 h-3.5" /> Send on WhatsApp
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 📖 KNOWLEDGE BASE MODAL: PRICE CATALOG + BOTTLES + LIVE STOCK + 12 OBJECTION SCRIPTS */}
      {knowledgeModalTab && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-4xl w-full p-6 relative shadow-2xl space-y-4 max-h-[90vh] flex flex-col">
            <button onClick={() => setKnowledgeModalTab(null)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-800">
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => setKnowledgeModalTab("catalog")}
                  className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition ${
                    knowledgeModalTab === "catalog"
                      ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md"
                      : "bg-slate-100 text-slate-600 border border-slate-200"
                  }`}
                >
                  <FlaskConical className="w-4 h-4" /> Price List & Formulation Ratios
                </button>
                <button
                  onClick={() => setKnowledgeModalTab("objections")}
                  className={`px-4 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 transition ${
                    knowledgeModalTab === "objections"
                      ? "bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white shadow-md"
                      : "bg-slate-100 text-slate-600 border border-slate-200"
                  }`}
                >
                  <ShieldAlert className="w-4 h-4" /> 12 Objection Scripts
                </button>
              </div>
            </div>

            <div className="overflow-y-auto flex-1 pr-1 space-y-4">
              {knowledgeModalTab === "catalog" ? (
                <div className="space-y-4">
                  <div className="bg-indigo-50 border border-indigo-200 p-3.5 rounded-2xl flex flex-wrap justify-between items-center gap-2 text-xs">
                    <div>
                      <span className="font-black text-indigo-800">Khushali Chemicals Official Catalog:</span>{" "}
                      <span className="text-slate-700 font-medium">All rates are PER KG and INCLUDING 18% GST.</span>
                    </div>
                    <span className="font-mono text-emerald-700 font-bold">GST: 08PBDPS5444B1ZD | Contact: 8905878950</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {PRODUCT_CATALOG.map((prod, i) => (
                      <div key={i} className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl space-y-1.5">
                        <div className="flex justify-between items-start gap-2 flex-wrap">
                          <h4 className="font-extrabold text-slate-900 text-sm">{prod.name}</h4>
                          <div className="flex items-center gap-1.5">
                            {renderStockBadge(prod.name)}
                            <span className="text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-300 px-2 py-0.5 rounded-full font-mono font-bold">
                              {prod.ratio}
                            </span>
                          </div>
                        </div>
                        <div className="text-xs font-mono text-orange-600 font-bold">{prod.slabs}</div>
                        <p className="text-[11px] text-slate-600 leading-relaxed">{prod.instructions}</p>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2">
                    <h4 className="text-xs font-black uppercase tracking-wider text-indigo-700 mb-2.5 flex items-center gap-1.5">
                      <Package className="w-4 h-4" /> Bottles, Cans, Pumps & Caps (18% GST Included)
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                      {BOTTLE_CATALOG.map((b, idx) => (
                        <div key={idx} className="bg-slate-50 border border-slate-200 p-3 rounded-xl space-y-1">
                          <div className="text-xs font-bold text-slate-900">{b.name}</div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="text-xs font-mono text-emerald-700 font-bold">₹{b.rate} / pc • MOQ {b.moq}</div>
                            {renderStockBadge(b.name)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-amber-50 border border-amber-300 p-4 rounded-2xl space-y-1.5 text-xs">
                    <div className="font-black text-amber-800 uppercase tracking-wider">⚠️ महत्वपूर्ण फॉर्मूलेशन सुझाव (Important Mixing Rules):</div>
                    <p className="text-slate-700">• <b>नमक का उपयोग (Industrial Salt):</b> गाढ़ापन लाने के लिए नमक को हमेशा पहले पानी में पूरी तरह घोल लें, उसके बाद ही कंसन्ट्रेट डालें।</p>
                    <p className="text-slate-700">• <b>विश्राम अवधि (24 Hours Resting):</b> हैंडवाश, डिशवॉश और फैब्रिक वॉश को बनाने के तुरंत बाद पैक न करें। कम से कम 24 घंटे स्थिर छोड़ दें ताकि झाग खत्म हो जाए और उत्पाद पारदर्शी (Clear) दिखे।</p>
                    <p className="text-slate-700">• <b>ग्लास क्लीनर (0 TDS Water):</b> ग्लास क्लीनर के लिए सादा RO पानी उपयोग न करें (कांच पर निशान पड़ सकते हैं)। हमेशा 0 TDS वाला बैटरी/DM पानी ही लें।</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="bg-rose-50 border border-rose-200 p-3.5 rounded-2xl text-xs space-y-1">
                      <div className="font-black text-rose-700 uppercase">❌ कभी मत बोलो (Never Say):</div>
                      <p className="text-slate-700">• "Sir Buy कर लो" / "Offer खत्म हो जाएगा"</p>
                      <p className="text-slate-700">• "जल्दी Decision लो" / "Trust कर लो"</p>
                      <div className="font-black text-emerald-700 uppercase pt-2">✅ हमेशा बोलो (Always Say):</div>
                      <p className="text-slate-700">• "आपकी बात बिल्कुल सही है। अगर मैं आपकी जगह होता तो शायद मैं भी यही सोचता।"</p>
                      <p className="text-slate-700">• "मैं आपको convince नहीं, clarify करना चाहता हूँ।"</p>
                    </div>
                    <div className="bg-amber-50 border border-amber-200 p-3.5 rounded-2xl text-xs space-y-1">
                      <div className="font-black text-amber-800 uppercase">🏆 5 Golden Closing Lines:</div>
                      {GOLDEN_CLOSING_LINES.map((line, idx) => (
                        <p key={idx} className="text-slate-800 font-semibold">• "{line}"</p>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {OBJECTION_SCRIPTS.map((obj) => (
                      <div key={obj.id} className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-black text-purple-700">{obj.title}</span>
                          <button
                            onClick={() => handleCopyText(obj.reply, `obj_${obj.id}`)}
                            className="text-[10px] bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 px-2 py-1 rounded flex items-center gap-1 font-bold"
                          >
                            {copiedId === `obj_${obj.id}` ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                            Copy
                          </button>
                        </div>
                        <div className="text-[11px] text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200">
                          <b>Customer:</b> "{obj.customer}"
                        </div>
                        <p className="text-xs text-emerald-800 leading-relaxed font-semibold">
                          <b>Caller Reply:</b> "{obj.reply}"
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SMART CALL POPUP (COLORFUL & BRIGHT) */}
      {showSmartPopup && smartPopupLead && !activeLeadModal && !historyModalLead && !quoteModalOpen && (
        isPopupMinimized ? (
          <div
            onClick={() => setIsPopupMinimized(false)}
            className="fixed bottom-5 right-5 bg-white border-2 border-emerald-500 rounded-2xl px-4 py-3 shadow-2xl shadow-emerald-200 z-40 flex items-center gap-3 cursor-pointer hover:bg-emerald-50 transition animate-pulse"
            title="Click to expand popup"
          >
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
            <div className="flex items-center gap-2">
              <BellRing className="w-4 h-4 text-orange-500" />
              <div>
                <div className="text-xs font-extrabold text-slate-900">
                  Call Minimized: {smartPopupLead["Name"] || "Next Lead"}
                </div>
                <div className="text-[10px] text-emerald-700 font-mono font-bold">
                  {smartPopupLead["Number"] || smartPopupLead["Contact Number"]}
                </div>
              </div>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); setIsPopupMinimized(false); }}
              className="ml-2 bg-emerald-500 hover:bg-emerald-400 text-white px-2.5 py-1 rounded-lg text-[10px] font-bold transition flex items-center gap-1"
            >
              <Maximize2 className="w-3 h-3" /> Expand
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowSmartPopup(false);
                setIsPopupMinimized(false);
                setPopupDismissed(true);
              }}
              className="text-slate-400 hover:text-slate-800 p-1 rounded-lg"
              title="Close"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div className="fixed bottom-5 right-5 left-5 md:left-auto md:w-[440px] bg-white border-2 border-emerald-500 rounded-3xl p-5 shadow-2xl shadow-emerald-200/80 z-40 animate-fade-in">
            <div className="flex justify-between items-center mb-3 gap-1.5">
              <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase flex items-center gap-1 text-white ${
                smartPopupLead["Call_Status"] === "Planning to Visit Office"
                  ? "bg-indigo-600"
                  : "bg-gradient-to-r from-emerald-500 to-teal-500"
              }`}>
                <BellRing className="w-3 h-3" /> 
                {smartPopupLead["Call_Status"] === "Planning to Visit Office"
                  ? `🏢 Office Visit${smartPopupLead["Next_Call_Time"] ? " @ " + smartPopupLead["Next_Call_Time"] : ""}`
                  : smartPopupLead["Next_Call_Time"] ? `Alarm: ${smartPopupLead["Next_Call_Time"]}` : "Next Due Call"}
              </span>
              <div className="flex items-center gap-1">
                <button 
                  onClick={() => setIsPopupMinimized(true)} 
                  className="text-slate-600 hover:text-slate-900 text-[11px] bg-slate-100 hover:bg-slate-200 px-2 py-1 rounded-lg flex items-center gap-1 font-bold transition"
                >
                  <Minimize2 className="w-3 h-3" /> Min
                </button>
                <button 
                  onClick={handleSnooze} 
                  className="text-amber-800 hover:bg-amber-200 text-[11px] bg-amber-100 border border-amber-300 px-2 py-1 rounded-lg font-bold transition"
                >
                  Snooze
                </button>
                <button
                  onClick={() => {
                    setShowSmartPopup(false);
                    setIsPopupMinimized(false);
                    setPopupDismissed(true);
                  }}
                  className="text-slate-400 hover:text-slate-800 p-1 rounded-lg"
                  title="Close Popup"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 mb-4 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-black text-slate-900">{smartPopupLead["Name"] || "Customer"}</h3>
                {loggedInCaller.role === "admin" && smartPopupLead._callerName && (
                  <span className="text-[10px] bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full font-bold">
                    {smartPopupLead._callerName}
                  </span>
                )}
              </div>
              <p className="text-sm font-mono font-bold text-emerald-700">{smartPopupLead["Number"] || smartPopupLead["Contact Number"]}</p>
              {smartPopupLead["City"] && (
                <div className="text-xs text-slate-500"><strong>City:</strong> {smartPopupLead["City"]}</div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2">
              <a
                href={`tel:${smartPopupLead["Number"] || smartPopupLead["Contact Number"]}`}
                className="flex items-center justify-center gap-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-black py-2.5 rounded-xl text-xs shadow-sm"
              >
                <Phone className="w-3.5 h-3.5" /> Call
              </a>
              <button
                onClick={() => openQuotationModal(smartPopupLead)}
                className="flex items-center justify-center gap-1.5 bg-teal-50 border border-teal-300 text-teal-800 py-2.5 rounded-xl text-xs font-bold hover:bg-teal-100"
              >
                <MessageSquare className="w-3.5 h-3.5" /> Quote
              </button>
              <button
                onClick={() => handleOpenUpdateModal(smartPopupLead)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-2.5 rounded-xl text-xs"
              >
                Update
              </button>
            </div>
          </div>
        )
      )}

      {/* REMARKS & TIMELINE DISCUSSION HISTORY MODAL */}
      {historyModalLead && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full p-6 relative shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <button onClick={() => setHistoryModalLead(null)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-800">
              <X className="w-5 h-5" />
            </button>

            <div className="flex justify-between items-start border-b border-slate-200 pb-3 pr-6">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 flex items-center gap-1">
                  <History className="w-3 h-3" /> Discussion History & Notes
                </span>
                {historyModalLead["Business_Name"] && (
                  <div className="text-xs font-bold text-indigo-700 mt-0.5">{historyModalLead["Business_Name"]}</div>
                )}
                <h3 className="text-xl font-black text-slate-900 mt-0.5">{historyModalLead["Name"]}</h3>
                <p className="text-xs text-emerald-700 font-mono font-bold mt-0.5">
                  {historyModalLead["Number"] || historyModalLead["Contact Number"]}
                  {historyModalLead["Alternate_Number"] && <span className="text-slate-500 ml-2">Alt: {historyModalLead["Alternate_Number"]}</span>}
                </p>
              </div>
              <button
                onClick={() => handleOpenEditCustomer(historyModalLead)}
                className="flex items-center gap-1.5 text-xs bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 px-3 py-1.5 rounded-xl font-bold transition"
              >
                <Edit3 className="w-3.5 h-3.5" /> Edit
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-2xl border border-slate-200">
              <div className="col-span-2"><span className="text-slate-500">City / Address:</span> <span className="font-bold text-slate-800">{historyModalLead["City"] || "—"}</span></div>
              <div className="col-span-2 mt-1"><span className="text-slate-500">Current Status:</span> <span className="font-extrabold text-orange-600">{historyModalLead["Call_Status"] || "New"} ({historyModalLead["Current_Stage"] || "Day 1"})</span></div>
            </div>

            <div>
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3 flex items-center gap-1.5">
                <CalendarCheck className="w-4 h-4 text-emerald-600" /> Cadence Remarks Timeline
              </h4>
              <div className="space-y-2.5">
                {FOLLOWUP_FLOW.map((f, i) => {
                  const noteContent = historyModalLead[f.noteCol];
                  if (!noteContent) return null;
                  return (
                    <div key={i} className="p-3 bg-sky-50/60 rounded-xl border border-sky-200 space-y-1">
                      <span className="text-[10px] uppercase font-black bg-sky-100 text-sky-800 px-2 py-0.5 rounded font-mono">
                        {f.stage}
                      </span>
                      <p className="text-xs text-slate-700 mt-1 whitespace-pre-wrap leading-relaxed">{noteContent}</p>
                    </div>
                  );
                })}

                {!FOLLOWUP_FLOW.some(f => historyModalLead[f.noteCol]) && (
                  <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-slate-200">
                    Abhi tak is customer ka koi previous cadence remark record nahi hua hai.
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={() => {
                setHistoryModalLead(null);
                handleOpenUpdateModal(historyModalLead);
              }}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-black py-3 rounded-xl text-xs transition shadow-md"
            >
              Log New Call / Update Status
            </button>
          </div>
        </div>
      )}

      {/* ⏰ UPDATE CALL MODAL (POWER DIALER) */}
      {activeLeadModal && (() => {
        const customerPastRemarks = getLeadRemarksList(activeLeadModal);
        return (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-white border border-slate-200 rounded-3xl max-w-5xl w-full p-6 relative shadow-2xl max-h-[92vh] overflow-y-auto">
              <button onClick={() => setActiveLeadModal(null)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-800">
                <X className="w-5 h-5" />
              </button>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* LEFT COLUMN */}
                <div className="lg:col-span-6 space-y-4">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600">
                        {autoDialerActive ? "⚡ Power Auto-Dialer Session" : "Call Logging"}
                      </span>
                      <h3 className="text-xl font-black text-slate-900">{activeLeadModal["Name"]}</h3>
                      <p className="text-xs text-slate-500 font-mono font-bold mt-0.5">
                        {activeLeadModal["Number"] || activeLeadModal["Contact Number"]} • {activeLeadModal["City"] || "India"}
                      </p>
                    </div>
                    <div className="flex gap-1.5 flex-wrap">
                      <a
                        href={`tel:${activeLeadModal["Number"] || activeLeadModal["Contact Number"]}`}
                        className="px-3 py-2 rounded-xl bg-emerald-500 text-white font-black text-xs flex items-center gap-1"
                      >
                        <Phone className="w-3.5 h-3.5" /> Dial
                      </a>
                      <button
                        type="button"
                        onClick={() => handleOpenEditCustomer(activeLeadModal)}
                        className="px-2.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold text-xs border border-amber-300 flex items-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => openQuotationModal(activeLeadModal)}
                        className="px-3 py-2 rounded-xl bg-teal-100 hover:bg-teal-200 text-teal-800 font-bold text-xs border border-teal-300 flex items-center gap-1"
                      >
                        Quote
                      </button>
                      <button
                        type="button"
                        onClick={() => setWaTemplateModalLead(activeLeadModal)}
                        className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-emerald-700 font-bold text-xs border border-slate-300 flex items-center gap-1"
                      >
                        <MessageSquare className="w-3.5 h-3.5" /> Templates
                      </button>
                    </div>
                  </div>



                  <div>
                    <label className="text-xs font-bold text-slate-600 block mb-1">Call Outcome / Status *</label>
                    <select
                      value={callStatusInput}
                      onChange={(e) => setCallStatusInput(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-emerald-500 font-semibold"
                    >
                      <option value="Interested">Connected - Interested (Cadence Flow)</option>
                      <option value="Planning to Visit Office">🏢 Planning to Visit Office</option>
                      <option value="Same Day Follow-up">Connected - Same Day Follow-up</option>
                      <option value="Busy / Call Tomorrow">Connected - Busy / Call Tomorrow</option>
                      <option value="Ringing / Not Picked">Ringing / Phone Nahi Uthaya</option>
                      <option value="Order Confirmed">🎉 Order Confirmed (Booking)</option>
                      <option value="Not Interested">Not Interested / Closed</option>
                    </select>
                  </div>

                  {callStatusInput === "Planning to Visit Office" && (
                    <div className="p-3.5 bg-indigo-50 border border-indigo-200 rounded-2xl space-y-3">
                      <div className="flex items-center gap-1.5 text-xs font-black text-indigo-700">
                        <Building2 className="w-4 h-4" />
                        <span>Office Visit Date & Reminder Time</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-[10px] font-bold text-slate-600 block mb-1">Visit Date *</span>
                          <input
                            type="date"
                            required
                            value={visitDateInput}
                            onChange={(e) => setVisitDateInput(e.target.value)}
                            className="w-full bg-white border border-indigo-300 rounded-xl p-2 text-xs text-slate-900"
                          />
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-slate-600 block mb-1">Reminder Time</span>
                          <input
                            type="time"
                            value={visitTimeInput}
                            onChange={(e) => setVisitTimeInput(e.target.value)}
                            className="w-full bg-white border border-indigo-300 rounded-xl p-2 text-xs text-indigo-700 font-mono font-bold"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {callStatusInput !== "Order Confirmed" && callStatusInput !== "Not Interested" && callStatusInput !== "Planning to Visit Office" && (
                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2.5">
                      <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                        <input
                          type="checkbox"
                          checked={customDateTimeEnabled}
                          onChange={(e) => setCustomDateTimeEnabled(e.target.checked)}
                          className="w-4 h-4 rounded accent-emerald-600"
                        />
                        <span>Schedule Custom Next Call Date & Time</span>
                      </label>

                      {customDateTimeEnabled && (
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          <div>
                            <span className="text-[10px] font-bold text-slate-500 block mb-1">Next Date *</span>
                            <input
                              type="date"
                              required
                              value={customDateInput}
                              onChange={(e) => setCustomDateInput(e.target.value)}
                              className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs text-slate-900"
                            />
                          </div>
                          <div>
                            <span className="text-[10px] font-bold text-slate-500 block mb-1">Exact Time (Popup Alert)</span>
                            <input
                              type="time"
                              value={customTimeInput}
                              onChange={(e) => setCustomTimeInput(e.target.value)}
                              className="w-full bg-white border border-slate-300 rounded-xl p-2 text-xs text-emerald-700 font-mono font-bold"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {callStatusInput === "Order Confirmed" && (
                    <div className="p-3.5 bg-emerald-50 border border-emerald-300 rounded-2xl space-y-3">
                      <div>
                        <label className="text-[11px] font-black text-emerald-800 block mb-1">Order Amount (₹) *</label>
                        <input
                          type="number"
                          required
                          placeholder="e.g. 8500"
                          value={orderAmountInput}
                          onChange={(e) => setOrderAmountInput(e.target.value)}
                          className="w-full bg-white border-2 border-emerald-400 rounded-xl px-3 py-2 text-sm text-emerald-700 font-black"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-700 block mb-1">Ordered Products / Quantity (Kg)</label>
                        <input
                          type="text"
                          placeholder="e.g. 50kg White Phenyl + 25kg Handwash"
                          value={orderDetailsInput}
                          onChange={(e) => setOrderDetailsInput(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-bold text-slate-600 block mb-1">Baat-cheet ka Naya Remark / Notes</label>
                    <textarea
                      rows={3}
                      value={callNoteInput}
                      onChange={(e) => setCallNoteInput(e.target.value)}
                      placeholder="Customer ne kya kaha? Sample kit bhejna hai ya rate discuss hua..."
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs text-slate-900 focus:outline-none focus:border-emerald-500 focus:bg-white"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveFollowUp}
                    className="w-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-black py-3 rounded-xl transition shadow-lg shadow-emerald-200 flex items-center justify-center gap-2"
                  >
                    {saving
                      ? "Saving to Sheet..."
                      : autoDialerActive
                      ? "Save & Load Next Call ⚡"
                      : "Save Call & Schedule"}
                  </button>
                </div>

                {/* RIGHT COLUMN: LIVE PITCH ASSISTANT */}
                <div className="lg:col-span-6 bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col max-h-[78vh]">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
                    <span className="text-xs font-black uppercase text-orange-600">Live Pitch Assistant</span>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setModalHelperTab("history")}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition ${
                          modalHelperTab === "history"
                            ? "bg-emerald-600 text-white"
                            : "bg-white text-slate-600 border border-slate-200"
                        }`}
                      >
                        <History className="w-3 h-3" /> Remarks ({customerPastRemarks.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setModalHelperTab("objections")}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                          modalHelperTab === "objections"
                            ? "bg-purple-600 text-white"
                            : "bg-white text-slate-600 border border-slate-200"
                        }`}
                      >
                        Objections (12)
                      </button>
                      <button
                        type="button"
                        onClick={() => setModalHelperTab("catalog")}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                          modalHelperTab === "catalog"
                            ? "bg-indigo-600 text-white"
                            : "bg-white text-slate-600 border border-slate-200"
                        }`}
                      >
                        Rates & Stock
                      </button>
                    </div>
                  </div>

                  <div className="overflow-y-auto flex-1 space-y-2.5 pt-3 pr-1">
                    {modalHelperTab === "history" ? (
                      <div className="space-y-3">
                        <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs space-y-1.5">
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700">Customer Profile</span>
                            <span className="text-[10px] font-mono bg-sky-100 text-sky-800 px-2 py-0.5 rounded font-bold">
                              {activeLeadModal["Current_Stage"] || "Day 1"} • {activeLeadModal["Call_Status"] || "New"}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-700 pt-1">
                            <div><span className="text-slate-400">City / Address:</span> {activeLeadModal["City"] || "—"}</div>
                          </div>
                        </div>

                        {customerPastRemarks.length > 0 ? (
                          customerPastRemarks.map((rem, idx) => (
                            <div key={idx} className="p-3 bg-white rounded-xl border border-emerald-200 space-y-1">
                              <span className="text-[10px] font-black uppercase bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-mono">
                                {rem.stage}
                              </span>
                              <p className="text-xs text-slate-700 whitespace-pre-wrap leading-relaxed pt-1">{rem.note}</p>
                            </div>
                          ))
                        ) : (
                          <div className="p-6 text-center bg-white rounded-2xl border border-slate-200 space-y-1.5">
                            <p className="text-xs font-bold text-slate-700">Fresh Lead — Koi Purana Remark Nahi Hai</p>
                            <p className="text-[11px] text-slate-400">Upar "Objections (12)" ya "Rates & Stock" dekh kar baat shuru karein.</p>
                          </div>
                        )}
                      </div>
                    ) : modalHelperTab === "catalog" ? (
                      PRODUCT_CATALOG.map((p, idx) => (
                        <div key={idx} className="p-2.5 bg-white rounded-xl border border-slate-200 space-y-1">
                          <div className="flex justify-between items-center gap-1 flex-wrap">
                            <span className="text-xs font-extrabold text-slate-900">{p.name}</span>
                            <div className="flex items-center gap-1">
                              {renderStockBadge(p.name)}
                              <span className="text-[10px] text-emerald-700 font-mono font-bold">{p.ratio}</span>
                            </div>
                          </div>
                          <div className="text-[11px] text-orange-600 font-mono font-bold">{p.slabs}</div>
                          <div className="text-[10px] text-slate-500">{p.instructions}</div>
                        </div>
                      ))
                    ) : (
                      OBJECTION_SCRIPTS.map((obj) => (
                        <div key={obj.id} className="p-2.5 bg-white rounded-xl border border-slate-200 space-y-1">
                          <div className="text-xs font-extrabold text-purple-700">{obj.title}</div>
                          <p className="text-[11px] text-slate-700 leading-relaxed">"{obj.reply}"</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ➕ IN-APP NEW CUSTOMER MODAL (WITH OPTIONAL BUSINESS NAME + "+ ADD ALTERNATE NUMBER" BUTTON) */}
      {newCustomerModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 relative shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            <button onClick={() => setNewCustomerModalOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-800">
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 flex items-center gap-1">
                <Contact className="w-3.5 h-3.5" /> Direct Entry & Google Contacts
              </span>
              <h3 className="text-xl font-black text-slate-900 mt-0.5">Naya Customer Jodein</h3>
              <p className="text-xs text-slate-500 mt-0.5">Google Contacts me automatically <b>'CX' suffix</b> ke sath save hoga.</p>
            </div>

            <form onSubmit={handleAddNewCustomer} className="space-y-3">
              {loggedInCaller.role === "admin" && (
                <div>
                  <label className="text-xs font-bold text-orange-600 block mb-1">Assign Lead to Caller *</label>
                  <select
                    value={newLeadForm.targetCaller}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, targetCaller: e.target.value })}
                    className="w-full bg-amber-50 border border-amber-300 rounded-xl px-3 py-2 text-xs text-slate-900 font-bold"
                  >
                    <option value="piyush">Piyush (SIM 1 Sheet)</option>
                    <option value="garv">Garv (SIM 2 Sheet)</option>
                  </select>
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Customer Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Sharma"
                  value={newLeadForm.name}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Business / Firm Name <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Sharma Enterprises"
                  value={newLeadForm.businessName}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, businessName: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Mobile Number *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 9876543210"
                  value={newLeadForm.number}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, number: e.target.value })}
                  className={`w-full bg-slate-50 border rounded-xl px-3 py-2 text-sm font-mono font-bold focus:outline-none ${
                    liveDuplicateLead
                      ? "border-rose-500 text-rose-600 bg-rose-50"
                      : "border-slate-300 text-emerald-700 focus:border-indigo-500 focus:bg-white"
                  }`}
                />
              </div>

              {/* + ADD ALTERNATE NUMBER BUTTON */}
              {!showNewAltNumber ? (
                <button
                  type="button"
                  onClick={() => setShowNewAltNumber(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-3 py-1.5 rounded-xl transition"
                >
                  <PlusCircle className="w-3.5 h-3.5" /> Add Alternate Number
                </button>
              ) : (
                <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-2.5 flex items-end gap-2">
                  <div className="flex-1">
                    <label className="text-[11px] font-bold text-indigo-700 block mb-1">Alternate Number (Optional)</label>
                    <input
                      type="text"
                      placeholder="e.g. 9123456789"
                      value={newLeadForm.altNumber}
                      onChange={(e) => setNewLeadForm({ ...newLeadForm, altNumber: e.target.value })}
                      className="w-full bg-white border border-indigo-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-mono focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => { setShowNewAltNumber(false); setNewLeadForm({ ...newLeadForm, altNumber: "" }); }}
                    className="p-2 text-rose-500 hover:bg-rose-100 rounded-lg"
                    title="Remove alternate number"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {liveDuplicateLead && (
                <div className="p-3 bg-rose-50 border border-rose-300 rounded-2xl text-xs space-y-1 animate-fade-in">
                  <div className="font-black text-rose-700 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Already Exists! Ye Lead Pehle Se Save Hai</span>
                  </div>
                  <div className="text-slate-800">
                    <b>Name:</b> {liveDuplicateLead["Name"] || "—"} ({liveDuplicateLead._callerName || loggedInCaller.name})
                  </div>
                  <div className="text-slate-600">
                    <b>Status:</b> {liveDuplicateLead["Call_Status"] || "New"} ({liveDuplicateLead["Current_Stage"] || "Day 1"})
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Complete Address</label>
                <input
                  type="text"
                  placeholder="e.g. Shop 12, Main Market, Sikar, Rajasthan"
                  value={newLeadForm.city}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, city: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">GST / Aadhar <span className="text-slate-400 font-normal">(Optional — Quotation autofill ke liye)</span></label>
                <div className="flex gap-1.5">
                  <select
                    value={newLeadForm.idType}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, idType: e.target.value })}
                    className="bg-slate-50 border border-slate-300 rounded-xl px-2 py-2 text-xs font-bold text-indigo-700"
                  >
                    <option value="GST">GST</option>
                    <option value="AADHAR">Aadhar</option>
                  </select>
                  <input
                    type="text"
                    placeholder={newLeadForm.idType === "GST" ? "08XXXXX..." : "12-digit Aadhar"}
                    value={newLeadForm.idNumber}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, idNumber: newLeadForm.idType === "GST" ? e.target.value.toUpperCase() : e.target.value.replace(/[^0-9]/g, "") })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Initial Discussion / Remark</label>
                <textarea
                  rows={2}
                  placeholder="Inquiry notes..."
                  value={newLeadForm.note}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, note: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>

              <button
                type="submit"
                disabled={saving || Boolean(liveDuplicateLead)}
                className={`w-full font-black py-3 rounded-xl transition shadow-md ${
                  liveDuplicateLead
                    ? "bg-rose-100 border border-rose-300 text-rose-600 cursor-not-allowed"
                    : "bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white"
                }`}
              >
                {liveDuplicateLead
                  ? "⚠️ Duplicate Number — Save Blocked"
                  : saving
                  ? "Saving & Syncing..."
                  : "Customer Add Karein"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ✏️ IN-APP DIRECT EDIT CUSTOMER MODAL */}
      {editCustomerModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[60] animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 relative shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            <button onClick={() => setEditCustomerModalOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-800">
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-orange-600">Edit Mode</span>
              <h3 className="text-xl font-black text-slate-900">Customer Details Edit Karein</h3>
            </div>

            <form onSubmit={handleSaveCustomerEdit} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Customer Name *</label>
                <input
                  type="text"
                  required
                  value={editLeadForm.name}
                  onChange={(e) => setEditLeadForm({ ...editLeadForm, name: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Business / Firm Name <span className="text-slate-400 font-normal">(Optional)</span></label>
                <input
                  type="text"
                  placeholder="Optional"
                  value={editLeadForm.businessName}
                  onChange={(e) => setEditLeadForm({ ...editLeadForm, businessName: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Mobile Number *</label>
                <input
                  type="text"
                  required
                  value={editLeadForm.number}
                  onChange={(e) => setEditLeadForm({ ...editLeadForm, number: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-sm text-emerald-700 font-mono font-bold focus:outline-none focus:border-amber-500 focus:bg-white"
                />
              </div>

              {!showEditAltNumber ? (
                <button
                  type="button"
                  onClick={() => setShowEditAltNumber(true)}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-200 px-3 py-1.5 rounded-xl"
                >
                  <PlusCircle className="w-3.5 h-3.5" /> Add Alternate Number
                </button>
              ) : (
                <div className="bg-indigo-50/70 border border-indigo-200 rounded-xl p-2.5 flex items-end gap-2">
                  <div className="flex-1">
                    <label className="text-[11px] font-bold text-indigo-700 block mb-1">Alternate Number</label>
                    <input
                      type="text"
                      value={editLeadForm.altNumber}
                      onChange={(e) => setEditLeadForm({ ...editLeadForm, altNumber: e.target.value })}
                      className="w-full bg-white border border-indigo-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 font-mono"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => { setShowEditAltNumber(false); setEditLeadForm({ ...editLeadForm, altNumber: "" }); }}
                    className="p-2 text-rose-500 hover:bg-rose-100 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Complete Address</label>
                <input
                  type="text"
                  value={editLeadForm.city}
                  onChange={(e) => setEditLeadForm({ ...editLeadForm, city: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">GST / Aadhar</label>
                <div className="flex gap-1.5">
                  <select
                    value={editLeadForm.idType}
                    onChange={(e) => setEditLeadForm({ ...editLeadForm, idType: e.target.value })}
                    className="bg-slate-50 border border-slate-300 rounded-xl px-2 py-2 text-xs font-bold text-indigo-700"
                  >
                    <option value="GST">GST</option>
                    <option value="AADHAR">Aadhar</option>
                  </select>
                  <input
                    type="text"
                    value={editLeadForm.idNumber}
                    onChange={(e) => setEditLeadForm({ ...editLeadForm, idNumber: editLeadForm.idType === "GST" ? e.target.value.toUpperCase() : e.target.value.replace(/[^0-9]/g, "") })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white font-black py-3 rounded-xl transition shadow-md"
              >
                {saving ? "Updating..." : "Save Updated Details"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 🧾 ADMIN TAX INVOICE GENERATOR & CONFIRM ORDER MODAL */}
      {taxInvoiceModalQuote && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-[65] animate-fade-in">
          <div className="bg-white border border-emerald-300 rounded-3xl max-w-2xl w-full p-6 relative shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
            <button onClick={() => setTaxInvoiceModalQuote(null)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-800">
              <X className="w-5 h-5" />
            </button>

            <div className="border-b border-slate-200 pb-3 pr-6">
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Confirm Order & Generate Tax Invoice
              </span>
              <h3 className="text-xl font-black text-slate-900 mt-0.5">
                {taxInvoiceModalQuote.businessName ? `${taxInvoiceModalQuote.businessName} — ` : ""}{taxInvoiceModalQuote.customerName}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Ref Quotation: <span className="text-teal-700 font-mono font-bold">{taxInvoiceModalQuote.quoteNo}</span> • {taxInvoiceModalQuote.customerAddress || "India"}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Tax Invoice No. *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 126"
                  value={taxInvoiceNumber}
                  onChange={(e) => setTaxInvoiceNumber(e.target.value)}
                  className="w-full bg-emerald-50 border border-emerald-400 rounded-xl px-3 py-2 text-sm text-emerald-800 font-mono font-bold focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Invoice Date *</label>
                <input
                  type="date"
                  value={taxInvoiceDate}
                  onChange={(e) => setTaxInvoiceDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Payment Mode</label>
                <select
                  value={taxInvoicePaymentMode}
                  onChange={(e) => setTaxInvoicePaymentMode(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 font-semibold focus:outline-none focus:border-emerald-500"
                >
                  <option value="Cash / UPI">Cash / UPI</option>
                  <option value="Bank Transfer (NEFT/IMPS)">Bank Transfer (NEFT/IMPS)</option>
                  <option value="Credit">Credit</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-orange-700 block mb-1">Discount (₹)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={taxInvoiceDiscount}
                  onChange={(e) => setTaxInvoiceDiscount(e.target.value)}
                  className="w-full bg-amber-50 border border-amber-300 rounded-xl px-3 py-2 text-sm text-orange-700 font-mono font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-sky-700 block mb-1">Cashback Redeemed (₹)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="0"
                  value={taxInvoiceCashback}
                  onChange={(e) => setTaxInvoiceCashback(e.target.value)}
                  className="w-full bg-sky-50 border border-sky-300 rounded-xl px-3 py-2 text-sm text-sky-700 font-mono font-bold"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">GST Type</label>
                <select
                  value={taxInvoiceTaxMode}
                  onChange={(e) => setTaxInvoiceTaxMode(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 font-semibold"
                >
                  <option value="AUTO">Auto (By Address)</option>
                  <option value="INTRA_RJ">Rajasthan (CGST 9% + SGST 9%)</option>
                  <option value="INTER_IGST">Out of Rajasthan (IGST 18%)</option>
                </select>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1.5 text-xs">
              <div className="text-[11px] text-slate-600 pb-1.5 border-b border-slate-200">
                <b>Items:</b> {taxInvoiceModalQuote.itemsSummary || "—"}
              </div>
              <div className="flex justify-between text-slate-600 pt-1">
                <span>Items Taxable Value (Pre-GST):</span>
                <span className="font-mono font-semibold">₹{taxInvoiceSummary.itemsTaxableTotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>18% GST (Items Only):</span>
                <span className="font-mono font-semibold">₹{taxInvoiceSummary.itemsGstTotal.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              {taxInvoiceSummary.packagingCharges > 0 && (
                <div className="flex justify-between text-orange-700 font-semibold">
                  <span>Packaging Charges (0% GST):</span>
                  <span className="font-mono">+ ₹{taxInvoiceSummary.packagingCharges.toLocaleString("en-IN")}</span>
                </div>
              )}
              {taxInvoiceSummary.courierCharges > 0 && (
                <div className="flex justify-between text-sky-700 font-semibold">
                  <span>Delivery / Courier Charges (0% GST):</span>
                  <span className="font-mono">+ ₹{taxInvoiceSummary.courierCharges.toLocaleString("en-IN")}</span>
                </div>
              )}
              {taxInvoiceSummary.discount > 0 && (
                <div className="flex justify-between text-orange-700 font-semibold">
                  <span>Less: Discount</span>
                  <span className="font-mono">- ₹{taxInvoiceSummary.discount.toLocaleString("en-IN")}</span>
                </div>
              )}
              {taxInvoiceSummary.cashback > 0 && (
                <div className="flex justify-between text-sky-700 font-semibold">
                  <span>Less: Cashback Redeemed</span>
                  <span className="font-mono">- ₹{taxInvoiceSummary.cashback.toLocaleString("en-IN")}</span>
                </div>
              )}
              <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline text-sm font-black text-slate-900">
                <span>Net Tax Invoice Payable:</span>
                <span className="text-xl font-black text-emerald-700 font-mono">
                  ₹{taxInvoiceSummary.netPayable.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="text-[11px] text-emerald-700 text-right font-bold">
                New Cashback Earned (1%): {taxInvoiceSummary.earnedPoints} pts
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
              <button
                type="button"
                disabled={confirmingOrder}
                onClick={async () => {
                  const invNo = String(taxInvoiceNumber || taxInvoiceModalQuote.quoteNo).trim();
                  await handleConfirmOrderFromQuote(taxInvoiceModalQuote, invNo, taxInvoiceDate, taxInvoiceSummary.netPayable);
                  alert(`✅ Order Confirm ho gaya aur "Aaj Ke Orders" me show ho raha hai! (₹${taxInvoiceSummary.netPayable.toLocaleString("en-IN")})`);
                  setTaxInvoiceModalQuote(null);
                  setActiveFilter("orders_today");
                }}
                className="py-3 px-3 bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 text-white font-black rounded-xl shadow-md transition flex items-center justify-center gap-1.5 text-xs"
              >
                <CheckCircle2 className="w-4 h-4" />
                {confirmingOrder ? "Confirming..." : "Confirm Only"}
              </button>
              <button
                type="button"
                disabled={downloadingTaxPdf}
                onClick={handleDownloadTaxInvoicePDF}
                className="py-3 px-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-black rounded-xl shadow-md transition flex items-center justify-center gap-1.5 text-xs"
              >
                <Download className="w-4 h-4" />
                {downloadingTaxPdf ? "Generating..." : "Confirm + Tax PDF"}
              </button>
              <a
                href={buildWhatsAppUrl(
                  taxInvoiceModalQuote.customerPhone,
                  `नमस्ते ${taxInvoiceModalQuote.customerName} जी! 🙏\n*KHUSHALI CHEMICALS - TAX INVOICE #${taxInvoiceNumber}*\n📅 Date: ${taxInvoiceDate}\n📦 Items: ${taxInvoiceModalQuote.itemsSummary}\n${taxInvoiceSummary.discount > 0 ? `🏷️ Discount: -₹${taxInvoiceSummary.discount}\n` : ""}${taxInvoiceSummary.cashback > 0 ? `🎁 Cashback Redeemed: -₹${taxInvoiceSummary.cashback}\n` : ""}💰 *Total Payable: ₹${taxInvoiceSummary.netPayable.toLocaleString("en-IN")}*\n⭐ New Cashback Earned: ${taxInvoiceSummary.earnedPoints} pts\n\nUPI ID: khushalichemical@idfcbank\nThank you for your order! 🌿`
                )}
                target="_blank"
                rel="noreferrer"
                className="py-3 px-3 bg-teal-50 hover:bg-teal-100 text-teal-800 font-bold rounded-xl border border-teal-300 transition flex items-center justify-center gap-1.5 text-xs"
              >
                <Send className="w-4 h-4" /> WhatsApp Summary
              </a>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
