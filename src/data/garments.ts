import type { GarmentKind, RailGarment } from "../components/ClothingRailHero";

export type CurrencyCode = "USD" | "DA";

export interface CatalogGarment extends RailGarment {
  kind: GarmentKind;
  color: string;
  trim: string;
  price: number;
  sellingPrice?: number;
  discountPercent?: number;
  buyingPrice?: number;
  stock?: number;
  inStock?: boolean;
  currency?: CurrencyCode;
  category: "Run Tees" | "Outerwear";
  fabricOrigin: string;
  weight: string;
  sizes: ("S" | "M" | "L" | "XL")[];
}

export function formatGarmentPrice(price: number, currency: CurrencyCode = "USD"): string {
  if (currency === "DA") return `${price}DA`;
  return `$${price.toLocaleString()}`;
}

export const GARMENT_COLLECTION: CatalogGarment[] = [
  {
    id: "mosta-run-club-tee-white",
    name: "Mosta Run Club Tee — White",
    description: "Crisp white heavyweight organic cotton running tee with chest emblem and bold Mosta Run Club back graphic.",
    kind: "tee",
    color: "#F5F5F4",
    trim: "#E5E5E5",
    image: "/whitefront.png",
    backImage: "/whiteback.png",
    sideImage: "/whiteside.png",
    hasHanger: true,
    imageScale: 1.15,
    imageOffsetY: -4.0,
    tag: "2000DA",
    price: 2000,
    currency: "DA",
    category: "Run Tees",
    fabricOrigin: "Club Training",
    weight: "290 gsm",
    sizes: ["S", "M", "L", "XL"],
    details: ["290gsm Organic Cotton", "Front & Back Screenprint", "Relaxed Athletic Cut", "IVI Outdoor Sports"],
  },
  {
    id: "mosta-run-club-tee-black",
    name: "Mosta Run Club Tee — Black",
    description: "Deep pitch-black organic cotton running tee with electric blue chest emblem and Mosta Run Club back graphic.",
    kind: "tee",
    color: "#171718",
    trim: "#0F0F10",
    image: "/blackfront.png",
    backImage: "/blackback.png",
    sideImage: "/blackside.png",
    hasHanger: true,
    imageScale: 1.15,
    imageOffsetY: -4.0,
    tag: "2000DA",
    price: 2000,
    currency: "DA",
    category: "Run Tees",
    fabricOrigin: "Club Training",
    weight: "290 gsm",
    sizes: ["S", "M", "L", "XL"],
    details: ["290gsm Organic Cotton", "Front & Back Screenprint", "Relaxed Athletic Cut", "IVI Outdoor Sports"],
  },
  {
    id: "mosta-run-club-tee-white-pink",
    name: "Mosta Run Club Tee — White / Pink",
    description: "Crisp white organic cotton running tee with neon pink chest emblem and Mosta Run Club back graphic.",
    kind: "tee",
    color: "#F5F5F4",
    trim: "#EC4899",
    image: "/whitepinkfront.png",
    backImage: "/whitepinkback.png",
    sideImage: "/whitepinkside.png",
    hasHanger: true,
    imageScale: 1.15,
    imageOffsetY: -4.0,
    tag: "2000DA",
    price: 2000,
    currency: "DA",
    category: "Run Tees",
    fabricOrigin: "Club Training",
    weight: "290 gsm",
    sizes: ["S", "M", "L", "XL"],
    details: ["290gsm Organic Cotton", "Pink Front & Back Print", "Relaxed Athletic Cut", "IVI Outdoor Sports"],
  },
  {
    id: "mosta-run-club-tee-red",
    name: "Mosta Run Club Tee — Marathon Red",
    description: "Crimson technical running tee commemorating the Marathon de Mostaganem with crisp white crest and bold back lettering.",
    kind: "tee",
    color: "#C81E1E",
    trim: "#991B1B",
    image: "/redfront.png",
    backImage: "/redback.png",
    sideImage: "/redside.png",
    hasHanger: true,
    imageScale: 0.97,
    imageOffsetY: -1.8,
    tag: "2000DA",
    price: 2000,
    currency: "DA",
    category: "Run Tees",
    fabricOrigin: "Race Day",
    weight: "210 gsm",
    sizes: ["S", "M", "L", "XL"],
    details: ["Quick-Dry Technical Jersey", "Marathon de Mostaganem Crest", "Moisture-Wicking Knit", "Athletic Cut"],
  },
  {
    id: "mosta-run-club-tee-yellow",
    name: "Mosta Run Club Tee — Montpellier Yellow",
    description: "High-visibility yellow technical running tee featuring the Montpellier Run chest crest and distressed black Mosta Run Club back print.",
    kind: "tee",
    color: "#FACC15",
    trim: "#CA8A04",
    image: "/yellowfront.png",
    backImage: "/yellowback.png",
    sideImage: "/yellowside.png",
    hasHanger: true,
    imageScale: 0.97,
    imageOffsetY: -1.8,
    tag: "2000DA",
    price: 2000,
    currency: "DA",
    category: "Run Tees",
    fabricOrigin: "High-Vis Road",
    weight: "210 gsm",
    sizes: ["S", "M", "L", "XL"],
    details: ["Quick-Dry Technical Jersey", "Montpellier Run Crest", "High-Visibility Dye", "Athletic Cut"],
  },
  {
    id: "mosta-run-club-windbreaker-lime",
    name: "Mosta Run Club Running Shell — Volt",
    description: "Ultralight water-repellent hooded running windbreaker with elastic cuffs, Montpellier Run chest crest, and Mosta Run Club back print.",
    kind: "jacket",
    color: "#84CC16",
    trim: "#4D7C0F",
    image: "/jacketfront.png",
    backImage: "/jacketback.png",
    sideImage: "/jacketside.png",
    hasHanger: true,
    imageScale: 1.21,
    imageOffsetY: -1.8,
    tag: "2000DA",
    price: 2000,
    currency: "DA",
    category: "Outerwear",
    fabricOrigin: "All-Weather Trail",
    weight: "110 gsm",
    sizes: ["S", "M", "L", "XL"],
    details: ["Windproof Ripstop Nylon", "Packable Storm Hood", "Full-Zip Front", "Elasticated Cuffs"],
  },
];
