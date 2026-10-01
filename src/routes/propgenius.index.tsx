import { createFileRoute } from "@tanstack/react-router";
import { Radar } from "lucide-react";
import { ModuleIndex } from "@/components/ModuleIndex";
import { propertiesQuery } from "@/services/api";

export const Route = createFileRoute("/propgenius/")({
  head: () => ({
    meta: [
      { title: "PropGenius — Location Intelligence for Commercial Property | PropVerse AI" },
      { name: "description", content: "Location score, nearby facilities and accessibility insights for any commercial property." },
      { property: "og:title", content: "PropGenius — Location Intelligence" },
      { property: "og:description", content: "Understand whether a property's surrounding location is right for your business." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(propertiesQuery()),
  component: () => (
    <ModuleIndex module="propgenius" icon={Radar} title="PropGenius" question="Is this location good?"
      text="Analyze the area around a property: public transport, banks, hospitals, restaurants, offices and the overall business ecosystem, summarized as a location score." />
  ),
});
