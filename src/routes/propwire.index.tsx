import { createFileRoute } from "@tanstack/react-router";
import { TrendingUp } from "lucide-react";
import { ModuleIndex } from "@/components/ModuleIndex";
import { propertiesQuery } from "@/services/api";

export const Route = createFileRoute("/propwire/")({
  head: () => ({
    meta: [
      { title: "PropWire — Commercial Property Investment Analysis | PropVerse AI" },
      { name: "description", content: "Estimate ROI, rental yield and payback period for commercial properties." },
      { property: "og:title", content: "PropWire — Investment Analysis" },
      { property: "og:description", content: "Understand the financial potential of a commercial property." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(propertiesQuery()),
  component: () => (
    <ModuleIndex module="propwire" icon={TrendingUp} title="PropWire" question="Is this property a good investment?"
      text="See purchase price, rental estimate, yield, ROI and payback period for any listing, with a clear breakdown of what drives the investment score." />
  ),
});
