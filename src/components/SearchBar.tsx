import { useNavigate } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LOCALITIES, PROPERTY_TYPES } from "@/data/properties";

export const BUDGETS = [
  { value: "any", label: "Any budget", max: undefined },
  { value: "2L", label: "Up to ₹2 L / mo", max: 200000 },
  { value: "5L", label: "Up to ₹5 L / mo", max: 500000 },
  { value: "5Cr", label: "Up to ₹5 Cr", max: 50000000 },
  { value: "10Cr", label: "Up to ₹10 Cr", max: 100000000 },
];

export function SearchBar() {
  const navigate = useNavigate();
  const [location, setLocation] = useState("any");
  const [type, setType] = useState("any");
  const [listing, setListing] = useState("any");
  const [budget, setBudget] = useState("any");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const max = BUDGETS.find((b) => b.value === budget)?.max;
    navigate({
      to: "/properties",
      search: {
        location: location === "any" ? undefined : location,
        type: type === "any" ? undefined : type,
        listing: listing === "any" ? undefined : listing,
        max,
      },
    });
  }

  const field = "h-12 border-0 bg-transparent shadow-none focus:ring-0";
  return (
    <form onSubmit={submit} className="surface grid gap-1 p-2 shadow-[var(--shadow-lift)] md:grid-cols-[1fr_1fr_0.8fr_1fr_auto] md:divide-x">
      <Labeled label="Location">
        <Select value={location} onValueChange={setLocation}>
          <SelectTrigger className={field}><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="any">All of Pune</SelectItem>
            {LOCALITIES.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
          </SelectContent>
        </Select>
      </Labeled>
      <Labeled label="Property type">
        <Select value={type} onValueChange={setType}>
          <SelectTrigger className={field}><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="any">All types</SelectItem>
            {PROPERTY_TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>
      </Labeled>
      <Labeled label="Buy / Rent">
        <Select value={listing} onValueChange={setListing}>
          <SelectTrigger className={field}><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="any">Buy or Rent</SelectItem>
            <SelectItem value="Sale">Buy</SelectItem>
            <SelectItem value="Rent">Rent</SelectItem>
          </SelectContent>
        </Select>
      </Labeled>
      <Labeled label="Budget">
        <Select value={budget} onValueChange={setBudget}>
          <SelectTrigger className={field}><SelectValue /></SelectTrigger>
          <SelectContent>
            {BUDGETS.map((b) => <SelectItem key={b.value} value={b.value}>{b.label}</SelectItem>)}
          </SelectContent>
        </Select>
      </Labeled>
      <div className="flex items-center p-1 md:pl-2">
        <Button type="submit" size="lg" className="h-12 w-full px-6"><Search className="size-4" /> Search</Button>
      </div>
    </form>
  );
}

function Labeled({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="px-3 pt-2">
      <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      {children}
    </div>
  );
}
