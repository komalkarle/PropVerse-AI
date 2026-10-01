// Mock seed data. Replace with backend (PostgreSQL) responses via src/services/api.ts.
import office from "@/assets/p-office.jpg";
import retail from "@/assets/p-retail.jpg";
import warehouse from "@/assets/p-warehouse.jpg";
import tower from "@/assets/hero.jpg";

export type PropertyType = "Office" | "Retail" | "Warehouse" | "Co-working" | "Showroom";
export type ListingType = "Sale" | "Rent";

export interface Property {
  id: string;
  title: string;
  propertyType: PropertyType;
  listingType: ListingType;
  price: number; // INR. For Rent: monthly rent
  area: number; // sq.ft
  city: string;
  locality: string;
  address: string;
  latitude: number;
  longitude: number;
  propertyAge: number; // years
  bathrooms: number;
  parking: number;
  furnishing: "Furnished" | "Semi-furnished" | "Unfurnished";
  amenities: string[];
  description: string;
  images: string[];
  status?: "Active" | "Pending" | "Inactive";
  views?: number;
}

export const PROPERTY_TYPES: PropertyType[] = ["Office", "Retail", "Warehouse", "Co-working", "Showroom"];
export const LOCALITIES = ["Baner", "Hinjawadi", "Wakad", "Kharadi", "Viman Nagar", "Shivajinagar"];
export const AMENITIES = ["Power Backup", "Lift", "24x7 Security", "Cafeteria", "Conference Room", "CCTV", "Loading Dock", "Fire Safety", "Visitor Parking", "Pantry"];

export const IMAGE_POOL = { office, retail, warehouse, tower };

export const seedProperties: Property[] = [
  {
    id: "pv-101", title: "Grade A Office Floor, Baner Business Bay", propertyType: "Office", listingType: "Sale",
    price: 54000000, area: 4500, city: "Pune", locality: "Baner",
    address: "Business Bay, Baner–Pashan Link Rd, Baner, Pune 411045",
    latitude: 18.5590, longitude: 73.7868, propertyAge: 3, bathrooms: 4, parking: 6, furnishing: "Furnished",
    amenities: ["Power Backup", "Lift", "24x7 Security", "Conference Room", "Cafeteria", "CCTV"],
    description: "A fully furnished Grade A office floor with 60 workstations, two meeting rooms and a boardroom. Located on the Baner–Pashan link road with quick access to the Mumbai–Bangalore highway.",
    images: [tower, office, retail], status: "Active", views: 1284,
  },
  {
    id: "pv-102", title: "IT Park Office Space, Phase 1 Hinjawadi", propertyType: "Office", listingType: "Rent",
    price: 520000, area: 6200, city: "Pune", locality: "Hinjawadi",
    address: "Rajiv Gandhi Infotech Park, Phase 1, Hinjawadi, Pune 411057",
    latitude: 18.5913, longitude: 73.7389, propertyAge: 6, bathrooms: 6, parking: 10, furnishing: "Semi-furnished",
    amenities: ["Power Backup", "Lift", "24x7 Security", "Cafeteria", "Fire Safety", "Visitor Parking"],
    description: "Semi-furnished plug-and-play ready office inside an SEZ-compliant IT park. Ideal for technology teams of 80–100 seats.",
    images: [office, tower, retail], status: "Active", views: 932,
  },
  {
    id: "pv-103", title: "High-Street Retail Shop, Wakad Main Road", propertyType: "Retail", listingType: "Rent",
    price: 185000, area: 1200, city: "Pune", locality: "Wakad",
    address: "Dange Chowk–Wakad Rd, Wakad, Pune 411057",
    latitude: 18.5987, longitude: 73.7652, propertyAge: 2, bathrooms: 1, parking: 2, furnishing: "Unfurnished",
    amenities: ["Power Backup", "CCTV", "Visitor Parking", "Fire Safety"],
    description: "Ground-floor retail unit with 30 ft frontage on a high-footfall arterial road. Suitable for showrooms, clinics or F&B.",
    images: [retail, tower, office], status: "Active", views: 640,
  },
  {
    id: "pv-104", title: "Corporate Office, EON Free Zone Kharadi", propertyType: "Office", listingType: "Sale",
    price: 88000000, area: 7000, city: "Pune", locality: "Kharadi",
    address: "EON Free Zone, MIDC Knowledge Park, Kharadi, Pune 411014",
    latitude: 18.5515, longitude: 73.9480, propertyAge: 5, bathrooms: 6, parking: 12, furnishing: "Furnished",
    amenities: ["Power Backup", "Lift", "24x7 Security", "Cafeteria", "Conference Room", "Pantry", "CCTV"],
    description: "Premium corporate office in one of East Pune's most established IT corridors, with pre-leasing potential to MNC tenants.",
    images: [tower, office, warehouse], status: "Active", views: 2105,
  },
  {
    id: "pv-105", title: "Retail Showroom near Phoenix Mall, Viman Nagar", propertyType: "Showroom", listingType: "Sale",
    price: 36000000, area: 2400, city: "Pune", locality: "Viman Nagar",
    address: "Nagar Rd, opp. Phoenix Marketcity, Viman Nagar, Pune 411014",
    latitude: 18.5626, longitude: 73.9167, propertyAge: 4, bathrooms: 2, parking: 4, furnishing: "Semi-furnished",
    amenities: ["Power Backup", "Lift", "CCTV", "Visitor Parking", "Fire Safety"],
    description: "Double-height showroom with glass façade on Nagar Road, steps from Phoenix Marketcity and close to the airport.",
    images: [retail, office, tower], status: "Active", views: 1530,
  },
  {
    id: "pv-106", title: "Co-working Floor, FC Road Shivajinagar", propertyType: "Co-working", listingType: "Rent",
    price: 340000, area: 3800, city: "Pune", locality: "Shivajinagar",
    address: "Fergusson College Rd, Shivajinagar, Pune 411004",
    latitude: 18.5236, longitude: 73.8412, propertyAge: 8, bathrooms: 3, parking: 5, furnishing: "Furnished",
    amenities: ["Power Backup", "Lift", "Pantry", "Conference Room", "24x7 Security"],
    description: "Operational co-working floor in the heart of the city with 90 seats, cabins and a café lounge. Strong walk-in demand.",
    images: [office, retail, tower], status: "Active", views: 812,
  },
  {
    id: "pv-107", title: "Grade A Warehouse, Hinjawadi Phase 3", propertyType: "Warehouse", listingType: "Rent",
    price: 410000, area: 18000, city: "Pune", locality: "Hinjawadi",
    address: "Maan Rd, Hinjawadi Phase 3, Pune 411057",
    latitude: 18.5870, longitude: 73.6960, propertyAge: 2, bathrooms: 2, parking: 8, furnishing: "Unfurnished",
    amenities: ["Loading Dock", "24x7 Security", "Fire Safety", "CCTV", "Power Backup"],
    description: "Modern warehouse with 12 m clear height, 6 loading docks and a truck apron. Suitable for e-commerce and 3PL operations.",
    images: [warehouse, tower, office], status: "Active", views: 421,
  },
  {
    id: "pv-108", title: "Boutique Office Suite, Baner High Street", propertyType: "Office", listingType: "Rent",
    price: 145000, area: 1500, city: "Pune", locality: "Baner",
    address: "Baner High Street, Baner, Pune 411045",
    latitude: 18.5642, longitude: 73.7769, propertyAge: 1, bathrooms: 2, parking: 2, furnishing: "Furnished",
    amenities: ["Lift", "Power Backup", "Pantry", "CCTV"],
    description: "Ready-to-move boutique office for 20 seats with a manager cabin and meeting room, in a new commercial building.",
    images: [office, tower, retail], status: "Pending", views: 268,
  },
];

export function formatINR(value: number): string {
  if (value >= 1e7) return `₹${(value / 1e7).toFixed(2).replace(/\.00$/, "")} Cr`;
  if (value >= 1e5) return `₹${(value / 1e5).toFixed(2).replace(/\.00$/, "")} L`;
  return `₹${value.toLocaleString("en-IN")}`;
}

export function formatPrice(p: Pick<Property, "price" | "listingType">): string {
  return p.listingType === "Rent" ? `${formatINR(p.price)}/mo` : formatINR(p.price);
}
