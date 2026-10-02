import { Link } from "@tanstack/react-router";
import {
  ArrowRight, Bus, Banknote, Building, CheckCircle2, Cross, GraduationCap, Info, MapPinned,
  ShoppingBag, TrainFront, UtensilsCrossed, TrendingUp, Wallet, Percent, Clock, Ruler, Wrench, Radar,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PropGeniusResult, PropWireResult } from "@/data/analysis";
import { formatINR } from "@/data/properties";
import { cn } from "@/lib/utils";

export function ScoreRing({ score, size = 120, tone = "genius" }: { score: number; size?: number; tone?: "genius" | "wire" }) {
  const r = (size - 12) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={10} className="fill-none stroke-muted" />
        <circle cx={size / 2} cy={size / 2} r={r} strokeWidth={10} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - score / 100)}
          className={cn("fill-none transition-all duration-700", tone === "genius" ? "stroke-genius" : "stroke-wire")} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="font-display text-3xl font-extrabold leading-none" style={{ fontSize: size / 4 }}>{score}</div>
          <div className="text-xs text-muted-foreground">/ 100</div>
        </div>
      </div>
    </div>
  );
}

export function ScoreBar({ label, score, tone = "genius" }: { label: string; score: number; tone?: "genius" | "wire" }) {
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="tabular-nums text-muted-foreground">{score}</span>
      </div>
      <div className="h-2 rounded-full bg-muted">
        <div className={cn("h-2 rounded-full", tone === "genius" ? "bg-genius" : "bg-wire")} style={{ width: `${score}%` }} />
      </div>
    </div>
  );
}

export const NEARBY_ICONS: Record<string, LucideIcon> = {
  metro: TrainFront, bus: Bus, banks: Banknote, hospitals: Cross, restaurants: UtensilsCrossed,
  offices: Building, shopping: ShoppingBag, schools: GraduationCap,
};

export function MockNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-lg bg-warning-soft px-3 py-2 text-xs text-foreground">
      <Info className="mt-0.5 size-3.5 shrink-0 text-warning" />
      <span>{children}</span>
    </p>
  );
}

export function NearbyPlaces({ nearby }: { nearby: PropGeniusResult["nearby"] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {nearby.map((n) => {
        const Icon = NEARBY_ICONS[n.key] ?? MapPinned;
        return (
          <div key={n.key} className="rounded-xl border bg-card p-4">
            <Icon className="size-5 text-genius" />
            <div className="mt-3 font-display text-2xl font-bold">{n.count}</div>
            <div className="text-sm font-medium">{n.label}</div>
            <div className="text-xs text-muted-foreground">Nearest {n.nearest}</div>
          </div>
        );
      })}
    </div>
  );
}

export function LocationInsights({ insights }: { insights: PropGeniusResult["insights"] }) {
  return (
    <ul className="space-y-2.5">
      {insights.map((i) => (
        <li key={i.text} className="flex items-start gap-2.5 text-sm">
          {i.tone === "positive" ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" /> : <Info className="mt-0.5 size-4 shrink-0 text-muted-foreground" />}
          <span>{i.text}</span>
        </li>
      ))}
    </ul>
  );
}

export function PropGeniusCard({ data }: { data: PropGeniusResult }) {
  return (
    <section className="surface overflow-hidden">
      <div className="flex items-center justify-between border-b bg-genius-soft px-6 py-4">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-lg bg-genius text-primary-foreground"><Radar className="size-5" /></span>
          <div>
            <h2 className="text-lg font-bold">PropGenius — Location Intelligence</h2>
            <p className="text-xs text-muted-foreground">Is this location good?</p>
          </div>
        </div>
      </div>
      <div className="grid gap-8 p-6 lg:grid-cols-[auto_1fr]">
        <div className="flex flex-col items-center gap-3 text-center lg:w-56">
          <ScoreRing score={data.locationScore} size={140} />
          <div className="font-semibold">Location Score</div>
          <p className="text-xs text-muted-foreground">
            Suitability of the surrounding area based on accessibility and nearby commercial facilities.
          </p>
        </div>
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
            {data.nearby.filter((n) => n.key !== "bus").map((n) => {
              const Icon = NEARBY_ICONS[n.key] ?? MapPinned;
              return (
                <div key={n.key} className="flex items-center gap-2.5">
                  <Icon className="size-4 text-genius" />
                  <div className="text-sm"><span className="font-semibold">{n.count}</span> <span className="text-muted-foreground">{n.label}</span></div>
                </div>
              );
            })}
          </div>
          <div>
            <h3 className="mb-3 text-sm font-semibold">Location Insights</h3>
            <LocationInsights insights={data.insights.slice(0, 4)} />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild><Link to="/propgenius/$propertyId" params={{ propertyId: data.propertyId }}>View Detailed Analysis <ArrowRight className="size-4" /></Link></Button>
          </div>
          <MockNote>Sample values for preview. Live scores will come from the PropGenius location service.</MockNote>
        </div>
      </div>
    </section>
  );
}

export function Metric({ icon: Icon, label, value, tone = "wire" }: { icon: LucideIcon; label: string; value: string; tone?: "wire" | "genius" }) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <Icon className={cn("size-4", tone === "wire" ? "text-wire" : "text-genius")} />
      <div className="mt-2 text-xs text-muted-foreground">{label}</div>
      <div className="font-display text-lg font-bold">{value}</div>
    </div>
  );
}

export function PropWireCard({ data }: { data: PropWireResult }) {
  return (
    <section className="surface overflow-hidden">
      <div className="flex items-center gap-2.5 border-b bg-wire-soft px-6 py-4">
        <span className="grid size-9 place-items-center rounded-lg bg-wire text-primary-foreground"><TrendingUp className="size-5" /></span>
        <div>
          <h2 className="text-lg font-bold">PropWire — Investment Analysis</h2>
          <p className="text-xs text-muted-foreground">Is this property a good investment?</p>
        </div>
      </div>
      <div className="grid gap-8 p-6 lg:grid-cols-[auto_1fr]">
        <div className="flex flex-col items-center gap-3 text-center lg:w-56">
          <ScoreRing score={data.investmentScore} size={140} tone="wire" />
          <div className="font-semibold">Investment Score</div>
        </div>
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Metric icon={TrendingUp} label="Estimated ROI" value={`${data.estimatedRoi}%`} />
            <Metric icon={Percent} label="Rental Yield" value={`${data.rentalYield}%`} />
            <Metric icon={Wallet} label="Annual Rent" value={formatINR(data.annualRent)} />
            <Metric icon={Clock} label="Payback Period" value={`${data.paybackYears} yrs`} />
            <Metric icon={Ruler} label="Price per sq.ft" value={`₹${data.pricePerSqft.toLocaleString("en-IN")}`} />
            <Metric icon={Wrench} label="Monthly Maintenance" value={formatINR(data.monthlyMaintenance)} />
          </div>
          <Button asChild variant="outline"><Link to="/propwire/$propertyId" params={{ propertyId: data.propertyId }}>View Investment Analysis <ArrowRight className="size-4" /></Link></Button>
          <MockNote>Sample values for preview. Live figures will come from the PropWire analysis service.</MockNote>
        </div>
      </div>
    </section>
  );
}
