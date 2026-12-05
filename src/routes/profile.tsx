import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { Heart, UserRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PropertyGrid } from "@/components/property";
import type { Property } from "@/data/properties";
import { authUserQuery, propertiesQuery, wishlistQuery } from "@/services/api";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "My Profile — PropVerse AI" },
      { name: "description", content: "View your PropVerse AI profile and saved properties." },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(propertiesQuery()),
  component: ProfilePage,
});

function ProfilePage() {
  const { data: user, error: userError, isLoading: userLoading } = useQuery(authUserQuery());
  const {
    data: propertyIds,
    error: wishlistError,
    isFetching: wishlistFetching,
    isLoading: wishlistLoading,
  } = useQuery(wishlistQuery());
  const { data: properties } = useSuspenseQuery(propertiesQuery());
  const savedIds = propertyIds ?? [];
  const propertiesById = new Map(properties.map((property) => [property.id, property]));
  const savedProperties = savedIds
    .map((id) => propertiesById.get(id))
    .filter((property): property is Property => property !== undefined);

  if (userLoading) {
    return (
      <div className="container-page py-10 text-muted-foreground">Loading your profile...</div>
    );
  }
  if (userError) {
    return (
      <div className="container-page py-10 text-destructive">
        Unable to load your profile: {userError.message}
      </div>
    );
  }
  if (!user) {
    return (
      <div className="container-page py-16 text-center">
        <h1 className="text-2xl font-bold">Sign in to view your profile</h1>
        <p className="mt-2 text-muted-foreground">Your wishlist is saved to your account.</p>
        <Button asChild className="mt-5">
          <Link to="/login">Log in</Link>
        </Button>
      </div>
    );
  }
  if (wishlistError) {
    return (
      <div className="container-page py-10 text-destructive">
        Unable to load your saved properties: {wishlistError.message}
      </div>
    );
  }

  return (
    <div className="container-page py-10">
      <section className="surface flex flex-wrap items-center gap-4 p-6">
        <span className="grid size-14 place-items-center rounded-full bg-primary-soft text-primary">
          <UserRound className="size-7" />
        </span>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-2xl font-bold">{user.name}</h1>
          <p className="mt-1 truncate text-sm text-muted-foreground">{user.email}</p>
        </div>
        <Badge variant="secondary">
          {user.role === "owner" ? "Property Owner" : "Buyer / Renter"}
        </Badge>
      </section>

      <section className="mt-10">
        <div className="mb-6">
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <Heart className="size-5 fill-destructive text-destructive" />
            Saved properties
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {savedProperties.length} {savedProperties.length === 1 ? "property" : "properties"} in
            your wishlist
          </p>
        </div>
        {wishlistLoading || (wishlistFetching && savedProperties.length === 0) ? (
          <div className="surface p-8 text-center text-muted-foreground">
            Loading your saved properties...
          </div>
        ) : savedProperties.length ? (
          <PropertyGrid properties={savedProperties} />
        ) : (
          <div className="surface px-6 py-12 text-center">
            <Heart className="mx-auto size-8 text-muted-foreground" />
            <p className="mt-3 font-semibold">No saved properties yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Tap the heart on a property to add it to your wishlist.
            </p>
            <Button asChild className="mt-5">
              <Link to="/properties">Browse properties</Link>
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
