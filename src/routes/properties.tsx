import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { z } from "zod";
import { SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { PropertyGrid } from "@/components/property";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AMENITIES, LOCALITIES, PROPERTY_TYPES } from "@/data/properties";
import { propertiesQuery } from "@/services/api";

const searchSchema = z.object({
  location: z.string().optional(),
  type: z.string().optional(),
  listing: z.string().optional(),
  min: z.number().optional(),
  max: z.number().optional(),
  area: z.number().optional(),
});

export const Route = createFileRoute("/properties")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Commercial Properties for Sale & Rent in Pune — PropVerse AI" },
      { name: "description", content: "Browse offices, retail, showrooms and warehouses in Baner, Hinjawadi, Kharadi and more." },
      { property: "og:title", content: "Commercial Properties in Pune — PropVerse AI" },
      { property: "og:description", content: "Filter commercial listings by location, type, price, area and amenities." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(propertiesQuery()),
  component: PropertiesPage,
});

function PropertiesPage() {
  const { data } = useSuspenseQuery(propertiesQuery());
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/properties" });
  const [amenities, setAmenities] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);

  const set = (patch: Partial<z.infer<typeof searchSchema>>) =>
    navigate({ search: (prev) => ({ ...prev, ...patch }), replace: true });

  const results = useMemo(
    () =>
      data.filter((p) =>
        (!search.location || p.locality === search.location) &&
        (!search.type || p.propertyType === search.type) &&
        (!search.listing || p.listingType === search.listing) &&
        (!search.min || p.price >= search.min) &&
        (!search.max || p.price <= search.max) &&
        (!search.area || p.area >= search.area) &&
        amenities.every((a) => p.amenities.includes(a)),
      ),
    [data, search, amenities],
  );

  const num = (v: string) => (v ? Number(v) : undefined);

  return (
    <div className="container-page py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Commercial properties</h1>
          <p className="mt-1 text-muted-foreground">{results.length} listings in Pune</p>
        </div>
        <Button variant="outline" className="lg:hidden" onClick={() => setShowFilters((s) => !s)}>
          <SlidersHorizontal className="size-4" /> Filters
        </Button>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className={`${showFilters ? "block" : "hidden"} surface h-fit space-y-5 p-5 lg:sticky lg:top-24 lg:block`}>
          <FilterSelect label="Location" value={search.location} options={LOCALITIES} all="All localities" onChange={(v) => set({ location: v })} />
          <FilterSelect label="Property type" value={search.type} options={PROPERTY_TYPES} all="All types" onChange={(v) => set({ type: v })} />
          <FilterSelect label="Sale / Rent" value={search.listing} options={["Sale", "Rent"]} all="Both" onChange={(v) => set({ listing: v })} />
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Min price (₹)</Label>
              <Input type="number" placeholder="0" defaultValue={search.min} onBlur={(e) => set({ min: num(e.target.value) })} />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Max price (₹)</Label>
              <Input type="number" placeholder="Any" defaultValue={search.max} onBlur={(e) => set({ max: num(e.target.value) })} />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Min area (sq.ft)</Label>
            <Input type="number" placeholder="Any" defaultValue={search.area} onBlur={(e) => set({ area: num(e.target.value) })} />
          </div>
          <div className="space-y-2">
            <Label className="text-xs">Amenities</Label>
            {AMENITIES.slice(0, 8).map((a) => (
              <label key={a} className="flex items-center gap-2 text-sm">
                <Checkbox checked={amenities.includes(a)} onCheckedChange={(c) => setAmenities((s) => (c ? [...s, a] : s.filter((x) => x !== a)))} />
                {a}
              </label>
            ))}
          </div>
          <Button variant="ghost" className="w-full" onClick={() => { setAmenities([]); navigate({ search: {} }); }}>Clear all</Button>
        </aside>
        <PropertyGrid properties={results} />
      </div>
    </div>
  );
}

function FilterSelect({ label, value, options, all, onChange }: { label: string; value: string | undefined; options: readonly string[]; all: string; onChange: (v: string | undefined) => void }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      <Select value={value ?? "any"} onValueChange={(v) => onChange(v === "any" ? undefined : v)}>
        <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
        <SelectContent>
          <SelectItem value="any">{all}</SelectItem>
          {options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}
