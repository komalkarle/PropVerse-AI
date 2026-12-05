import { Link } from "@tanstack/react-router";
import { Heart, MapPin, Maximize2, ArrowRight } from "lucide-react";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice, type Property } from "@/data/properties";
import { cn } from "@/lib/utils";
import { addToWishlist, authUserQuery, removeFromWishlist, wishlistQuery } from "@/services/api";

export function PropertyCard({ property: p }: { property: Property }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: user } = useQuery(authUserQuery());
  const { data: wishlistIds = [] } = useQuery(wishlistQuery());
  const [saving, setSaving] = useState(false);
  const fav = wishlistIds.includes(p.id);

  async function toggleFavorite() {
    setSaving(true);
    try {
      const currentUser =
        user === undefined ? await queryClient.ensureQueryData(authUserQuery()) : user;
      if (!currentUser) {
        toast.info("Log in to save properties to your profile.");
        await navigate({ to: "/login" });
        return;
      }

      const propertyIds = fav ? await removeFromWishlist(p.id) : await addToWishlist(p.id);
      queryClient.setQueryData(wishlistQuery().queryKey, propertyIds);
      toast.success(fav ? "Removed from your wishlist." : "Added to your wishlist.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to update your wishlist.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <article className="surface group overflow-hidden transition-shadow hover:shadow-[var(--shadow-lift)]">
      <div className="relative aspect-[3/2] overflow-hidden">
        <img
          src={p.images[0]}
          alt={p.title}
          loading="lazy"
          width={1200}
          height={800}
          className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3 flex gap-2">
          <Badge className="bg-card text-foreground hover:bg-card">{p.propertyType}</Badge>
          <Badge
            className={
              p.listingType === "Sale" ? "" : "bg-wire text-primary-foreground hover:bg-wire"
            }
          >
            For {p.listingType}
          </Badge>
        </div>
        <button
          aria-label={fav ? "Remove from favorites" : "Add to favorites"}
          aria-pressed={fav}
          disabled={saving}
          onClick={() => void toggleFavorite()}
          className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-card/95 shadow-sm"
        >
          <Heart
            className={cn(
              "size-4",
              fav ? "fill-destructive text-destructive" : "text-muted-foreground",
            )}
          />
        </button>
      </div>
      <div className="p-5">
        <div className="font-display text-xl font-bold">{formatPrice(p)}</div>
        <h3 className="mt-1 line-clamp-1 font-semibold">{p.title}</h3>
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <MapPin className="size-3.5" />
            {p.locality}, {p.city}
          </span>
          <span className="flex items-center gap-1">
            <Maximize2 className="size-3.5" />
            {p.area.toLocaleString("en-IN")} sq.ft
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {p.amenities.slice(0, 3).map((a) => (
            <span
              key={a}
              className="rounded-md bg-secondary px-2 py-0.5 text-xs text-secondary-foreground"
            >
              {a}
            </span>
          ))}
        </div>
        <Button asChild variant="outline" className="mt-4 w-full">
          <Link to="/property/$id" params={{ id: p.id }}>
            View Details <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
    </article>
  );
}

export function PropertyGrid({ properties }: { properties: Property[] }) {
  if (!properties.length)
    return (
      <div className="surface p-12 text-center text-muted-foreground">
        No properties match these filters.
      </div>
    );
  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
      {properties.map((p) => (
        <PropertyCard key={p.id} property={p} />
      ))}
    </div>
  );
}

export function PropertyGallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className="space-y-3">
      <div className="overflow-hidden rounded-2xl">
        <img
          src={images[active]}
          alt={title}
          width={1200}
          height={800}
          className="aspect-[16/9] w-full object-cover"
        />
      </div>
      <div className="grid grid-cols-4 gap-3">
        {images.map((img, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            className={cn(
              "overflow-hidden rounded-lg ring-2 ring-transparent",
              i === active && "ring-primary",
            )}
          >
            <img src={img} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}

export function LocationMap({
  latitude,
  longitude,
  className,
}: {
  latitude: number;
  longitude: number;
  className?: string;
}) {
  const d = 0.01;
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${longitude - d},${latitude - d},${longitude + d},${latitude + d}&layer=mapnik&marker=${latitude},${longitude}`;
  return (
    <div className={cn("overflow-hidden rounded-xl border bg-muted", className)}>
      <iframe title="Property location" src={src} className="size-full min-h-64" loading="lazy" />
    </div>
  );
}
