import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2, Menu, Plus, UserRound, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authUserQuery, logoutAccount, wishlistQuery } from "@/services/api";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/properties", label: "Properties" },
  { to: "/propwire", label: "PropWire" },
  { to: "/propgenius", label: "PropGenius" },
] as const;

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2">
      <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
        <Building2 className="size-4" />
      </span>
      <span className="font-display text-lg font-extrabold tracking-tight">
        PropVerse <span className="text-primary">AI</span>
      </span>
    </Link>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { data: user } = useQuery(authUserQuery());
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logoutAccount();
      queryClient.setQueryData(authUserQuery().queryKey, null);
      queryClient.setQueryData(wishlistQuery().queryKey, []);
      toast.success("You have been logged out.");
      setOpen(false);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to log out.");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{ className: "text-foreground bg-secondary" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Link
                to="/profile"
                className="flex max-w-48 items-center gap-2 truncate px-2 text-sm font-medium"
                title={user.name}
              >
                <UserRound className="size-4 shrink-0" />
                <span className="truncate">{user.name}</span>
              </Link>
              <Button variant="ghost" size="sm" onClick={handleLogout} disabled={loggingOut}>
                {loggingOut ? "Logging out..." : "Log out"}
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link to="/login">Login</Link>
              </Button>
              <Button asChild variant="outline" size="sm">
                <Link to="/register">Register</Link>
              </Button>
            </>
          )}
          <Button asChild size="sm">
            <Link to="/dashboard">
              <Plus className="size-4" /> List Property
            </Link>
          </Button>
        </div>
        <button className="md:hidden" aria-label="Toggle menu" onClick={() => setOpen((o) => !o)}>
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>
      {open && (
        <div className="border-t md:hidden">
          <div className="container-page flex flex-col gap-1 py-3">
            {NAV.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className="rounded-md px-3 py-2 text-sm font-medium hover:bg-secondary"
              >
                {n.label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-3 gap-2">
              {user ? (
                <>
                  <Link
                    to="/profile"
                    onClick={() => setOpen(false)}
                    className="col-span-2 flex items-center gap-2 truncate px-3 text-sm font-medium"
                    title={user.name}
                  >
                    <UserRound className="size-4 shrink-0" />
                    <span className="truncate">{user.name}</span>
                  </Link>
                  <Button variant="outline" size="sm" onClick={handleLogout} disabled={loggingOut}>
                    {loggingOut ? "..." : "Log out"}
                  </Button>
                </>
              ) : (
                <>
                  <Button asChild variant="ghost" size="sm">
                    <Link to="/login" onClick={() => setOpen(false)}>
                      Login
                    </Link>
                  </Button>
                  <Button asChild variant="outline" size="sm">
                    <Link to="/register" onClick={() => setOpen(false)}>
                      Register
                    </Link>
                  </Button>
                </>
              )}
              <Button asChild size="sm">
                <Link to="/dashboard" onClick={() => setOpen(false)}>
                  List
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export function Footer() {
  const { data: user } = useQuery(authUserQuery());

  return (
    <footer className="mt-24 border-t bg-card">
      <div className="container-page grid gap-8 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            Discover. Analyze. Decide. Commercial real estate with financial and location
            intelligence in one place.
          </p>
        </div>
        <div>
          <h4 className="text-sm font-semibold">Platform</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li>
              <Link to="/properties" className="hover:text-foreground">
                Marketplace
              </Link>
            </li>
            <li>
              <Link to="/propwire" className="hover:text-foreground">
                PropWire
              </Link>
            </li>
            <li>
              <Link to="/propgenius" className="hover:text-foreground">
                PropGenius
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h4 className="text-sm font-semibold">Account</h4>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {user ? (
              <li>
                <Link to="/profile" className="hover:text-foreground">
                  My profile
                </Link>
              </li>
            ) : (
              <>
                <li>
                  <Link to="/login" className="hover:text-foreground">
                    Login
                  </Link>
                </li>
                <li>
                  <Link to="/register" className="hover:text-foreground">
                    Register
                  </Link>
                </li>
              </>
            )}
            <li>
              <Link to="/dashboard" className="hover:text-foreground">
                Owner dashboard
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t py-5 text-center text-xs text-muted-foreground">
        © 2026 PropVerse AI. Analysis shown is decision support only.
      </div>
    </footer>
  );
}
