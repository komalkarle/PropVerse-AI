import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Bath, Calendar, Car, ChevronLeft, MapPin, Maximize2, Sofa, Check, Phone } from "lucide-react";
import { LocationMap, PropertyGallery } from "@/components/property";
import { PropGeniusCard, PropWireCard } from "@/components/analysis";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/data/properties";
import { propertyQuery, propGeniusQuery, propWireQuery } from "@/services/api";

export const Route = createFileRoute("/property/$id")({
  loader: async ({ context, params }) => {
    const p = await context.queryClient.ensureQueryData(propertyQuery(params.id));
    if (!p) throw notFound();
    await Promise.all([
      context.queryClient.ensureQueryData(propGeniusQuery(params.id)),
      context.queryClient.ensureQueryData(propWireQuery(params.id)),
    ]);
    return { title: p.title, locality: p.locality };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Property not found — PropVerse AI" }, { name: "robots", content: "noindex" }] };
    const t = `${loaderData.title} — PropVerse AI`;
    const d = `Commercial property in ${loaderData.locality}, Pune with PropWire investment and PropGenius location analysis.`;
    return { meta: [{ title: t }, { name: "description", content: d }, { property: "og:title", content: t }, { property: "og:description", content: d }] };
  },
  notFoundComponent: PropertyNotFound,
  component: PropertyPage,
});

function PropertyNotFound() {
  return (
    <div className="container-page py-24 text-center">
      <h1 className="text-2xl font-bold">Property not found</h1>
      <Button asChild className="mt-6"><Link to="/properties">Browse properties</Link></Button>
    </div>
  );
}

function PropertyPage() {
  const { id } = Route.useParams();
  const { data: p } = useSuspenseQuery(propertyQuery(id));
  const { data: genius } = useSuspenseQuery(propGeniusQuery(id));
  const { data: wire } = useSuspenseQuery(propWireQuery(id));
  if (!p) return <PropertyNotFound />;

  const details = [
    { icon: Maximize2, label: "Built-up area", value: `${p.area.toLocaleString("en-IN")} sq.ft` },
    { icon: Calendar, label: "Property age", value: `${p.propertyAge} yrs` },
    { icon: Sofa, label: "Furnishing", value: p.furnishing },
    { icon: Car, label: "Parking", value: `${p.parking} slots` },
    { icon: Bath, label: "Bathrooms", value: String(p.bathrooms) },
  ];

  return (
    <div className="container-page py-8">
      <Link to="/properties" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> Back to properties
      </Link>

      <div className="mt-5 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <PropertyGallery images={p.images} title={p.title} />
        <aside className="surface h-fit p-6 lg:sticky lg:top-24">
          <div className="flex gap-2">
            <Badge variant="secondary">{p.propertyType}</Badge>
            <Badge>For {p.listingType}</Badge>
          </div>
          <h1 className="mt-4 text-2xl font-bold leading-tight">{p.title}</h1>
          <p className="mt-2 flex items-start gap-1.5 text-sm text-muted-foreground"><MapPin className="mt-0.5 size-4 shrink-0" />{p.address}</p>
          <div className="mt-5 font-display text-3xl font-extrabold">{formatPrice(p)}</div>
          <div className="text-sm text-muted-foreground">{p.area.toLocaleString("en-IN")} sq.ft · {p.locality}, {p.city}</div>
          <div className="mt-6 grid grid-cols-3 gap-2 rounded-xl bg-secondary p-3 text-center">
            <div><div className="text-xs text-muted-foreground">Location</div><div className="font-display text-lg font-bold text-genius">{genius?.locationScore}</div></div>
            <div><div className="text-xs text-muted-foreground">Investment</div><div className="font-display text-lg font-bold text-wire">{wire?.investmentScore}</div></div>
            <div><div className="text-xs text-muted-foreground">Yield</div><div className="font-display text-lg font-bold">{wire?.rentalYield}%</div></div>
          </div>
          <Button className="mt-5 w-full" size="lg"><Phone className="size-4" /> Contact owner</Button>
          <Button variant="outline" className="mt-2 w-full" size="lg">Schedule a visit</Button>
        </aside>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-8">
          <section className="surface p-6">
            <h2 className="text-lg font-bold">Property details</h2>
            <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-5">
              {details.map((d) => (
                <div key={d.label}>
                  <d.icon className="size-4 text-muted-foreground" />
                  <div className="mt-1.5 text-xs text-muted-foreground">{d.label}</div>
                  <div className="text-sm font-semibold">{d.value}</div>
                </div>
              ))}
            </div>
            <h3 className="mt-7 text-sm font-semibold">Description</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{p.description}</p>
            <h3 className="mt-6 text-sm font-semibold">Amenities</h3>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {p.amenities.map((a) => <span key={a} className="flex items-center gap-2 text-sm"><Check className="size-4 text-success" />{a}</span>)}
            </div>
          </section>
          {genius && <PropGeniusCard data={genius} />}
          {wire && <PropWireCard data={wire} />}
        </div>
        <section className="surface h-fit p-6">
          <h2 className="text-lg font-bold">Location</h2>
          <p className="mt-1 text-sm text-muted-foreground">{p.locality}, {p.city}</p>
          <LocationMap latitude={p.latitude} longitude={p.longitude} className="mt-4 h-72" />
          <p className="mt-3 text-xs tabular-nums text-muted-foreground">{p.latitude.toFixed(4)}° N, {p.longitude.toFixed(4)}° E</p>
        </section>
      </div>
    </div>
  );
}
