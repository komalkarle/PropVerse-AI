import { Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, MapPin } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { formatPrice } from "@/data/properties";
import { propertiesQuery } from "@/services/api";

// Landing for /propwire and /propgenius: pick a property to analyze.
export function ModuleIndex({ module, icon: Icon, title, question, text }: { module: "propwire" | "propgenius"; icon: LucideIcon; title: string; question: string; text: string }) {
  const { data } = useSuspenseQuery(propertiesQuery());
  const tone = module === "propwire" ? "bg-wire text-primary-foreground" : "bg-genius text-primary-foreground";
  return (
    <div className="container-page py-12">
      <span className={`grid size-12 place-items-center rounded-xl ${tone}`}><Icon className="size-6" /></span>
      <h1 className="mt-5 text-4xl font-extrabold">{title}</h1>
      <p className="mt-2 text-lg font-medium text-muted-foreground">{question}</p>
      <p className="mt-3 max-w-2xl">{text}</p>
      <h2 className="mt-12 text-lg font-bold">Choose a property to analyze</h2>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        {data.map((p) => (
          <Link key={p.id} to={module === "propwire" ? "/propwire/$propertyId" : "/propgenius/$propertyId"} params={{ propertyId: p.id }}
            className="surface group flex items-center gap-4 p-3 transition-shadow hover:shadow-[var(--shadow-lift)]">
            <img src={p.images[0]} alt="" loading="lazy" className="size-20 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <div className="truncate font-semibold">{p.title}</div>
              <div className="flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="size-3.5" />{p.locality} · {formatPrice(p)}</div>
            </div>
            <ArrowRight className="mr-2 size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
          </Link>
        ))}
      </div>
    </div>
  );
}
