import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ChevronLeft, Clock, Percent, Ruler, TrendingUp, Wallet, Wrench, Landmark } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Metric, MockNote, ScoreBar, ScoreRing } from "@/components/analysis";
import { formatINR } from "@/data/properties";
import { propertyQuery, propWireQuery } from "@/services/api";

export const Route = createFileRoute("/propwire/$propertyId")({
  loader: async ({ context, params }) => {
    const p = await context.queryClient.ensureQueryData(propertyQuery(params.propertyId));
    if (!p) throw notFound();
    await context.queryClient.ensureQueryData(propWireQuery(params.propertyId));
    return { title: p.title };
  },
  head: ({ loaderData }) => {
    const t = loaderData ? `Investment analysis: ${loaderData.title} — PropWire` : "PropWire — Not found";
    const d = "ROI, rental yield, payback period and investment score from PropWire.";
    return { meta: [{ title: t }, { name: "description", content: d }, { property: "og:title", content: t }, { property: "og:description", content: d }] };
  },
  notFoundComponent: () => <div className="container-page py-24 text-center">Property not found.</div>,
  component: WirePage,
});

function WirePage() {
  const { propertyId } = Route.useParams();
  const { data: p } = useSuspenseQuery(propertyQuery(propertyId));
  const { data: w } = useSuspenseQuery(propWireQuery(propertyId));
  if (!p || !w) return null;

  return (
    <div className="container-page py-8">
      <Link to="/property/$id" params={{ id: p.id }} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> Back to property
      </Link>
      <div className="mt-4 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-lg bg-wire text-primary-foreground"><TrendingUp className="size-5" /></span>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-wire">PropWire · Investment Analysis</p>
          <h1 className="text-2xl font-bold md:text-3xl">{p.title}</h1>
          <p className="text-sm text-muted-foreground">{p.propertyType} · {p.area.toLocaleString("en-IN")} sq.ft · {p.locality}, {p.city}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <section className="surface flex flex-col items-center justify-center p-8 text-center">
          <div className="text-sm font-semibold text-muted-foreground">Investment Score</div>
          <div className="mt-4"><ScoreRing score={w.investmentScore} size={180} tone="wire" /></div>
        </section>
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-2">
          <Metric icon={Landmark} label="Purchase price" value={formatINR(w.purchasePrice)} />
          <Metric icon={Wallet} label="Rental estimate (yr)" value={formatINR(w.annualRent)} />
          <Metric icon={Wrench} label="Maintenance (mo)" value={formatINR(w.monthlyMaintenance)} />
          <Metric icon={Ruler} label="Price per sq.ft" value={`₹${w.pricePerSqft.toLocaleString("en-IN")}`} />
          <Metric icon={Percent} label="Rental yield" value={`${w.rentalYield}%`} />
          <Metric icon={TrendingUp} label="Estimated ROI" value={`${w.estimatedRoi}%`} />
          <Metric icon={Clock} label="Payback period" value={`${w.paybackYears} yrs`} />
          <Metric icon={TrendingUp} label="Listing" value={`For ${p.listingType}`} />
        </section>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="surface p-6">
          <h2 className="font-bold">Projected property value (₹ Lakh)</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer>
              <AreaChart data={w.projection}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="year" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} width={50} />
                <Tooltip />
                <Area dataKey="value" stroke="var(--wire)" fill="var(--wire-soft)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="surface p-6">
          <h2 className="font-bold">Projected annual rent (₹ Lakh)</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer>
              <BarChart data={w.projection}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="year" stroke="var(--muted-foreground)" fontSize={12} />
                <YAxis stroke="var(--muted-foreground)" fontSize={12} width={40} />
                <Tooltip />
                <Bar dataKey="rent" fill="var(--primary)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      <section className="surface mt-6 p-6">
        <h2 className="font-bold">What drives this score</h2>
        <div className="mt-5 grid gap-6 md:grid-cols-2">
          {w.factors.map((f) => (
            <div key={f.label}>
              <ScoreBar label={f.label} score={f.score} tone="wire" />
              <p className="mt-1.5 text-xs text-muted-foreground">{f.note}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-6"><MockNote>All figures are sample data for preview. The PropWire financial model is not connected yet.</MockNote></div>
    </div>
  );
}
