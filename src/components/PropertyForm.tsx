import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { AMENITIES, IMAGE_POOL, LOCALITIES, PROPERTY_TYPES, type Property } from "@/data/properties";
import type { PropertyInput } from "@/services/api";

const sel = "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm";

export function PropertyForm({ initial, onSubmit, onCancel }: { initial?: Property | undefined; onSubmit: (d: PropertyInput) => void; onCancel: () => void }) {
  const [amen, setAmen] = useState<string[]>(initial?.amenities ?? []);
  const [files, setFiles] = useState<string[]>([]);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const n = (k: string) => Number(f.get(k) || 0);
    const s = (k: string) => String(f.get(k) ?? "");
    onSubmit({
      title: s("title"), propertyType: s("propertyType") as Property["propertyType"], listingType: s("listingType") as Property["listingType"],
      price: n("price"), area: n("area"), city: s("city"), locality: s("locality"), address: s("address"),
      latitude: n("latitude"), longitude: n("longitude"), propertyAge: n("propertyAge"),
      bathrooms: initial?.bathrooms ?? 1, parking: initial?.parking ?? 1, furnishing: initial?.furnishing ?? "Unfurnished",
      amenities: amen, description: s("description"),
      images: files.length ? files : initial?.images ?? [IMAGE_POOL.office, IMAGE_POOL.tower, IMAGE_POOL.retail],
      ...(initial?.status ? { status: initial.status } : {}), ...(initial?.views != null ? { views: initial.views } : {}),
    });
  }

  const F = ({ id, label, ...p }: { id: string; label: string } & React.ComponentProps<typeof Input>) => (
    <div className="space-y-1.5"><Label htmlFor={id}>{label}</Label><Input id={id} name={id} {...p} /></div>
  );

  return (
    <form onSubmit={submit} className="space-y-5">
      <F id="title" label="Property title" required defaultValue={initial?.title} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5"><Label>Property type</Label>
          <select name="propertyType" className={sel} defaultValue={initial?.propertyType ?? "Office"}>{PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}</select></div>
        <div className="space-y-1.5"><Label>Sale / Rent</Label>
          <select name="listingType" className={sel} defaultValue={initial?.listingType ?? "Sale"}><option>Sale</option><option>Rent</option></select></div>
        <F id="price" label="Price (₹, monthly if rent)" type="number" required defaultValue={initial?.price} />
        <F id="area" label="Area (sq.ft)" type="number" required defaultValue={initial?.area} />
        <F id="city" label="City" required defaultValue={initial?.city ?? "Pune"} />
        <div className="space-y-1.5"><Label>Locality</Label>
          <select name="locality" className={sel} defaultValue={initial?.locality ?? LOCALITIES[0]}>{LOCALITIES.map((l) => <option key={l}>{l}</option>)}</select></div>
      </div>
      <F id="address" label="Address" required defaultValue={initial?.address} />
      <div className="grid gap-4 sm:grid-cols-3">
        <F id="latitude" label="Latitude" type="number" step="any" required defaultValue={initial?.latitude} />
        <F id="longitude" label="Longitude" type="number" step="any" required defaultValue={initial?.longitude} />
        <F id="propertyAge" label="Property age (yrs)" type="number" defaultValue={initial?.propertyAge} />
      </div>
      <div className="space-y-1.5"><Label htmlFor="description">Description</Label>
        <Textarea id="description" name="description" rows={3} defaultValue={initial?.description} /></div>
      <div className="space-y-2"><Label>Amenities</Label>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {AMENITIES.map((a) => (
            <label key={a} className="flex items-center gap-2 text-sm">
              <Checkbox checked={amen.includes(a)} onCheckedChange={(c) => setAmen((s) => (c ? [...s, a] : s.filter((x) => x !== a)))} />{a}
            </label>
          ))}
        </div>
      </div>
      <div className="space-y-1.5"><Label htmlFor="images">Images</Label>
        <Input id="images" type="file" accept="image/*" multiple onChange={(e) => setFiles(Array.from(e.target.files ?? []).map((f) => URL.createObjectURL(f)))} />
        {files.length > 0 && <p className="text-xs text-muted-foreground">{files.length} image(s) selected</p>}
      </div>
      <div className="flex justify-end gap-2 border-t pt-4">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{initial ? "Save changes" : "Add property"}</Button>
      </div>
    </form>
  );
}
