import { createFileRoute, Link } from "@tanstack/react-router";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import {
  Building2,
  Eye,
  LayoutDashboard,
  Pencil,
  Plus,
  Trash2,
  Settings,
  Heart,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PropertyForm } from "@/components/PropertyForm";
import { formatPrice, type Property } from "@/data/properties";
import {
  createProperty,
  deleteProperty,
  propertiesQuery,
  updateProperty,
  type PropertyInput,
} from "@/services/api";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Owner Dashboard — PropVerse AI" },
      {
        name: "description",
        content: "Manage your commercial property listings, status and views.",
      },
      { property: "og:title", content: "Owner Dashboard — PropVerse AI" },
      { property: "og:description", content: "Add, edit and track your property listings." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(propertiesQuery()),
  component: Dashboard,
});

function DashboardSidebar() {
  const items = [
    { icon: LayoutDashboard, label: "My Properties", active: true },
    { icon: Heart, label: "Saved" },
    { icon: Settings, label: "Settings" },
  ];
  return (
    <aside className="surface h-fit p-3">
      {items.map((i) =>
        i.label === "Saved" ? (
          <Link
            key={i.label}
            to="/profile"
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary"
          >
            <i.icon className="size-4" />
            Saved properties
          </Link>
        ) : (
          <div
            key={i.label}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium",
              i.active ? "bg-primary-soft text-primary" : "text-muted-foreground",
            )}
          >
            <i.icon className="size-4" />
            {i.label}
          </div>
        ),
      )}
    </aside>
  );
}

const statusTone: Record<string, string> = {
  Active: "bg-success-soft text-success",
  Pending: "bg-warning-soft text-foreground",
  Inactive: "bg-muted text-muted-foreground",
};

function Dashboard() {
  const qc = useQueryClient();
  const { data } = useSuspenseQuery(propertiesQuery());
  const [editing, setEditing] = useState<Property | null>(null);
  const [open, setOpen] = useState(false);
  const refresh = () => qc.invalidateQueries({ queryKey: ["properties"] });

  async function save(d: PropertyInput) {
    if (editing) {
      await updateProperty(editing.id, d);
      toast.success("Listing updated");
    } else {
      await createProperty(d);
      toast.success("Listing added — pending review");
    }
    setOpen(false);
    setEditing(null);
    refresh();
  }
  async function remove(p: Property) {
    if (!confirm(`Delete "${p.title}"?`)) return;
    await deleteProperty(p.id);
    toast.success("Listing deleted");
    refresh();
  }

  const totalViews = data.reduce((a, p) => a + (p.views ?? 0), 0);
  const stats = [
    { label: "Listings", value: data.length, icon: Building2 },
    {
      label: "Active",
      value: data.filter((p) => p.status === "Active").length,
      icon: LayoutDashboard,
    },
    { label: "Total views", value: totalViews.toLocaleString("en-IN"), icon: Eye },
  ];

  return (
    <div className="container-page py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Owner dashboard</h1>
          <p className="mt-1 text-muted-foreground">
            Manage your listings. Changes are kept for this session only.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditing(null);
            setOpen(true);
          }}
        >
          <Plus className="size-4" /> Add Property
        </Button>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[220px_1fr]">
        <DashboardSidebar />
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            {stats.map((s) => (
              <div key={s.label} className="surface p-5">
                <s.icon className="size-4 text-primary" />
                <div className="mt-3 font-display text-2xl font-bold">{s.value}</div>
                <div className="text-sm text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>
          <div className="surface divide-y">
            {data.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center gap-4 p-4">
                <img
                  src={p.images[0]}
                  alt=""
                  loading="lazy"
                  className="size-16 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <Link
                    to="/property/$id"
                    params={{ id: p.id }}
                    className="block truncate font-semibold hover:text-primary"
                  >
                    {p.title}
                  </Link>
                  <div className="text-sm text-muted-foreground">
                    {p.locality} · {formatPrice(p)}
                  </div>
                </div>
                <Badge className={cn("hover:opacity-100", statusTone[p.status ?? "Pending"])}>
                  {p.status ?? "Pending"}
                </Badge>
                <div className="flex w-20 items-center gap-1 text-sm text-muted-foreground">
                  <Eye className="size-4" />
                  {p.views ?? 0}
                </div>
                <div className="flex gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Edit"
                    onClick={() => {
                      setEditing(p);
                      setOpen(true);
                    }}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button size="icon" variant="ghost" aria-label="Delete" onClick={() => remove(p)}>
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Dialog
        open={open}
        onOpenChange={(o) => {
          setOpen(o);
          if (!o) setEditing(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editing ? "Edit property" : "Add property"}</DialogTitle>
          </DialogHeader>
          <PropertyForm
            key={editing?.id ?? "new"}
            initial={editing ?? undefined}
            onSubmit={save}
            onCancel={() => setOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
