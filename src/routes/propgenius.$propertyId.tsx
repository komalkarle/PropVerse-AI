import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ChevronLeft, MapPin, Radar, ShieldAlert } from "lucide-react";
import { LocationMap } from "@/components/property";
import { LocationInsights, MockNote, NearbyPlaces, ScoreBar, ScoreRing } from "@/components/analysis";
import { propertyQuery, propGeniusQuery } from "@/services/api";

export const Route = createFileRoute("/propgenius/$propertyId")({
  loader: async ({ context, params }) => {
    const p = await context.queryClient.ensureQueryData(propertyQuery(params.propertyId));
    if (!p) throw notFound();
    await context.queryClient.ensureQueryData(propGeniusQuery(params.propertyId));
    return { title: p.title };
  },
  head: ({ loaderData }) => {
    const t = loaderData ? `Location analysis: ${loaderData.title} — PropGenius` : "PropGenius — Not found";
    const d = "Location score, nearby places and accessibility insights from PropGenius.";
    return { meta: [{ title: t }, { name: "description", content: d }, { property: "og:title", content: t }, { property: "og:description", content: d }] };
  },
  notFoundComponent: () => <div className="container-page py-24 text-center">Property not found.</div>,
  component: GeniusPage,
});

function GeniusPage() {
  const { propertyId } = Route.useParams();
  const { data: p } = useSuspenseQuery(propertyQuery(propertyId));
  const { data: g } = useSuspenseQuery(propGeniusQuery(propertyId));
  if (!p || !g) return null;

  return (
    <div className="container-page py-8">
      <Link to="/property/$id" params={{ id: p.id }} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> Back to property
      </Link>
      <div className="mt-4 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-lg bg-genius text-primary-foreground"><Radar className="size-5" /></span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-genius">PropGenius · Location Intelligence</p>
          <h1 className="text-2xl font-bold md:text-3xl">{p.title}</h1>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <section className="surface flex flex-col items-center justify-center p-8 text-center">
          <div className="text-sm font-semibold text-muted-foreground">Overall Location Score</div>
          <div className="mt-4"><ScoreRing score={g.locationScore} size={180} /></div>
          <p className="mt-4 max-w-xs text-sm text-muted-foreground">Weighted across accessibility, transport, commercial activity, services and business ecosystem.</p>
        </section>
        <section className="surface p-6 lg:col-span-2">
          <h2 className="font-bold">Property location</h2>
          <div className="mt-4 grid gap-5 md:grid-cols-[1fr_1.4fr]">
            <dl className="space-y-3 text-sm">
              <div><dt className="text-muted-foreground">Property</dt><dd className="font-medium">{p.title}</dd></div>
              <div><dt className="text-muted-foreground">Address</dt><dd className="flex gap-1 font-medium"><MapPin className="mt-0.5 size-3.5 shrink-0" />{p.address}</dd></div>
              <div className="grid grid-cols-2 gap-3">
                <div><dt className="text-muted-foreground">Latitude</dt><dd className="font-mono font-medium">{p.latitude.toFixed(4)}</dd></div>
                <div><dt className="text-muted-foreground">Longitude</dt><dd className="font-mono font-medium">{p.longitude.toFixed(4)}</dd></div>
              </div>
            </dl>
            <LocationMap latitude={p.latitude} longitude={p.longitude} className="h-56" />
          </div>
        </section>
      </div>

      <section className="surface mt-6 p-6">
        <h2 className="font-bold">Location factors</h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-5">
          {g.factors.map((f) => <ScoreBar key={f.key} label={f.label} score={f.score} />)}
        </div>
      </section>

      <section className="mt-6">
        <h2 className="mb-4 font-bold">Nearby places</h2>
        <NearbyPlaces nearby={g.nearby} />
      </section>

      <section className="surface mt-6 p-6">
        <h2 className="mb-4 font-bold">Location insights</h2>
        <LocationInsights insights={g.insights} />
      </section>

      <div className="mt-6 space-y-3">
        <p className="flex items-start gap-2 rounded-xl border bg-card p-4 text-sm font-medium">
          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-primary" />
          PropGenius provides location-based decision support. It does not guarantee future property performance.
        </p>
        <MockNote>All values on this page are sample data until the PropGenius service is connected.</MockNote>
      </div>
    </div>
  );
}
