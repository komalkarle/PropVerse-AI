// Mock analysis shapes. These mirror the expected future responses from the
// PropGenius (Python/FastAPI) and PropWire services. Values are illustrative, not predictions.
import type { Property } from "./properties";

export interface NearbyCategory {
  key: string;
  label: string;
  count: number;
  nearest: string; // e.g. "450 m"
}

export interface PropGeniusResult {
  propertyId: string;
  locationScore: number; // 0-100
  factors: { key: string; label: string; score: number }[];
  nearby: NearbyCategory[];
  insights: { text: string; tone: "positive" | "neutral" }[];
  isMock: true;
}

export interface PropWireResult {
  propertyId: string;
  investmentScore: number;
  estimatedRoi: number; // %
  rentalYield: number; // %
  annualRent: number; // INR
  paybackYears: number;
  pricePerSqft: number;
  monthlyMaintenance: number;
  purchasePrice: number;
  projection: { year: string; value: number; rent: number }[];
  factors: { label: string; score: number; note: string }[];
  isMock: true;
}

// Deterministic pseudo-variation per property so each listing looks distinct.
function seed(id: string) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 997;
  return h;
}

export function mockPropGenius(p: Property): PropGeniusResult {
  const s = seed(p.id);
  const v = (base: number, spread: number) => Math.min(98, base + (s % spread));
  const nearby: NearbyCategory[] = [
    { key: "metro", label: "Metro", count: 1 + (s % 3), nearest: `${400 + (s % 9) * 100} m` },
    { key: "bus", label: "Bus stops", count: 4 + (s % 6), nearest: `${100 + (s % 5) * 50} m` },
    { key: "banks", label: "Banks", count: 6 + (s % 7), nearest: `${150 + (s % 4) * 60} m` },
    { key: "hospitals", label: "Hospitals", count: 2 + (s % 4), nearest: `${0.6 + (s % 5) / 5} km` },
    { key: "restaurants", label: "Restaurants", count: 12 + (s % 20), nearest: `${80 + (s % 6) * 30} m` },
    { key: "offices", label: "Offices", count: 18 + (s % 25), nearest: `${50 + (s % 4) * 40} m` },
    { key: "shopping", label: "Shopping", count: 4 + (s % 8), nearest: `${300 + (s % 7) * 80} m` },
    { key: "schools", label: "Schools", count: 3 + (s % 5), nearest: `${0.5 + (s % 6) / 6} km`.replace(/(\.\d)\d+/, "$1") },
  ];
  const factors = [
    { key: "access", label: "Accessibility", score: v(72, 20) },
    { key: "transport", label: "Public transport", score: v(64, 28) },
    { key: "commercial", label: "Commercial activity", score: v(75, 20) },
    { key: "essential", label: "Essential services", score: v(70, 22) },
    { key: "ecosystem", label: "Business ecosystem", score: v(73, 22) },
  ];
  const locationScore = Math.round(factors.reduce((a, f) => a + f.score, 0) / factors.length);
  const insights: PropGeniusResult["insights"] = [
    { text: factors[1]!.score >= 75 ? "Good public transport accessibility" : "Moderate public transport access — metro within walking distance is limited", tone: factors[1]!.score >= 75 ? "positive" : "neutral" },
    { text: "Strong commercial activity nearby", tone: "positive" },
    { text: "Good availability of essential services", tone: "positive" },
    { text: "Suitable surrounding business ecosystem", tone: "positive" },
    { text: "Peak-hour traffic congestion is common on the main approach road", tone: "neutral" },
  ];
  return { propertyId: p.id, locationScore, factors, nearby, insights, isMock: true };
}

export function mockPropWire(p: Property): PropWireResult {
  const s = seed(p.id);
  const pricePerSqft = p.listingType === "Sale" ? Math.round(p.price / p.area) : Math.round((p.price * 12) / 0.065 / p.area);
  const purchasePrice = p.listingType === "Sale" ? p.price : pricePerSqft * p.area;
  const annualRent = p.listingType === "Rent" ? p.price * 12 : Math.round(purchasePrice * (0.058 + (s % 12) / 1000));
  const rentalYield = +((annualRent / purchasePrice) * 100).toFixed(1);
  const estimatedRoi = +(rentalYield + 4 + (s % 20) / 10).toFixed(1);
  const monthlyMaintenance = Math.round(p.area * (4 + (s % 4)));
  const paybackYears = +(purchasePrice / annualRent).toFixed(1);
  const investmentScore = Math.min(95, 66 + (s % 22));
  const projection = Array.from({ length: 6 }, (_, i) => ({
    year: `Y${i}`,
    value: Math.round((purchasePrice * Math.pow(1.055, i)) / 1e5),
    rent: Math.round((annualRent * Math.pow(1.05, i)) / 1e5),
  }));
  const factors = [
    { label: "Rental demand", score: 70 + (s % 25), note: "Based on locality vacancy and tenant profile." },
    { label: "Price vs. locality", score: 60 + (s % 30), note: "Price per sq.ft compared with similar listings." },
    { label: "Appreciation outlook", score: 65 + (s % 25), note: "Infrastructure pipeline and absorption trends." },
    { label: "Holding cost", score: 55 + (s % 35), note: "Maintenance and property-tax burden relative to rent." },
  ];
  return { propertyId: p.id, investmentScore, estimatedRoi, rentalYield, annualRent, paybackYears, pricePerSqft, monthlyMaintenance, purchasePrice, projection, factors, isMock: true };
}
