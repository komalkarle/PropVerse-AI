import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Building2, Radar, TrendingUp } from "lucide-react";
import hero from "@/assets/hero.jpg";
import { SearchBar } from "@/components/SearchBar";
import { PropertyGrid } from "@/components/property";
import { Button } from "@/components/ui/button";
import { propertiesQuery } from "@/services/api";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PropVerse AI — Find the Right Commercial Property" },
      { name: "description", content: "Search commercial properties in Pune and see investment and location analysis side by side." },
      { property: "og:title", content: "PropVerse AI — Find the Right Commercial Property" },
      { property: "og:description", content: "Marketplace, PropWire investment analysis and PropGenius location intelligence in one platform." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(propertiesQuery()),
  component: Home,
});

const FEATURES = [
  { icon: Building2, name: "Marketplace", q: "What's available?", text: "Discover commercial properties based on your requirements.", to: "/properties" as const, tone: "bg-primary-soft text-primary" },
  { icon: TrendingUp, name: "PropWire", q: "Is it a good investment?", text: "Understand the financial potential of a property using investment analysis.", to: "/propwire" as const, tone: "bg-wire-soft text-wire" },
  { icon: Radar, name: "PropGenius", q: "Is the location good?", text: "Analyze the surrounding location, accessibility and nearby facilities.", to: "/propgenius" as const, tone: "bg-genius-soft text-genius" },
];

function Home() {
  const { data } = useSuspenseQuery(propertiesQuery());
  return (
    <>
      <section className="relative">
        <div className="absolute inset-x-0 top-0 h-[520px] overflow-hidden">
          <img src={hero} alt="" width={1600} height={912} className="size-full object-cover object-left" />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/55 to-background" />
        </div>
        <div className="container-page relative pb-10 pt-20 md:pt-28">
          <div className="max-w-2xl text-ink-foreground">
            <span className="inline-flex items-center gap-2 rounded-full border border-ink-foreground/25 px-3 py-1 text-xs font-medium">
              Discover. Analyze. Decide.
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] md:text-6xl">
              Find the Right Property. Understand the Investment.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-ink-foreground/85">
              Discover commercial properties and make smarter decisions with financial and location intelligence.
            </p>
          </div>
          <div className="mt-10 md:mt-14"><SearchBar /></div>
        </div>
      </section>

      <section className="container-page mt-16">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold">Why PropVerse AI?</h2>
          <p className="mt-2 text-muted-foreground">One platform, three questions answered before you sign.</p>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {FEATURES.map((f, i) => (
            <Link key={f.name} to={f.to} className="surface group p-6 transition-shadow hover:shadow-[var(--shadow-lift)]">
              <div className="flex items-center justify-between">
                <span className={`grid size-11 place-items-center rounded-xl ${f.tone}`}><f.icon className="size-5" /></span>
                <span className="font-display text-sm font-bold text-muted-foreground">0{i + 1}</span>
              </div>
              <h3 className="mt-5 text-xl font-bold">{f.name}</h3>
              <p className="mt-1 text-sm font-medium text-muted-foreground">{f.q}</p>
              <p className="mt-3 text-sm">{f.text}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-primary">Explore <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="container-page mt-20">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold">Featured in Pune</h2>
            <p className="mt-2 text-muted-foreground">Offices, retail and warehouses across the city's key business districts.</p>
          </div>
          <Button asChild variant="outline" className="hidden sm:inline-flex"><Link to="/properties">View all <ArrowRight className="size-4" /></Link></Button>
        </div>
        <div className="mt-8"><PropertyGrid properties={data.slice(0, 3)} /></div>
      </section>
    </>
  );
}
