import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/Navbar";
import { cn } from "@/lib/utils";
import { authUserQuery, loginAccount, registerAccount, wishlistQuery } from "@/services/api";
import { useQueryClient } from "@tanstack/react-query";

function Shell({
  title,
  sub,
  children,
}: {
  title: string;
  sub: string;
  children: React.ReactNode;
}) {
  return (
    <div className="container-page grid min-h-[70vh] place-items-center py-12">
      <div className="surface w-full max-w-md p-8">
        <Logo />
        <h1 className="mt-6 text-2xl font-bold">{title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{sub}</p>
        <div className="mt-6">{children}</div>
      </div>
    </div>
  );
}

function Field({
  id,
  label,
  ...props
}: { id: string; label: string } & React.ComponentProps<typeof Input>) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={id} required {...props} />
    </div>
  );
}

export function LoginForm() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    const form = new FormData(event.currentTarget);
    try {
      const user = await loginAccount({
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
      });
      queryClient.setQueryData(authUserQuery().queryKey, user);
      queryClient.setQueryData(wishlistQuery().queryKey, []);
      toast.success(`Welcome back, ${user.name}.`);
      await navigate({ to: user.role === "owner" ? "/dashboard" : "/properties" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to log in.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Shell title="Welcome back" sub="Log in to save properties and manage listings.">
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Field id="email" label="Email" type="email" placeholder="you@company.com" />
        <Field id="password" label="Password" type="password" />
        <Button type="submit" className="w-full" size="lg" disabled={submitting}>
          {submitting ? "Logging in..." : "Log in"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        New here?{" "}
        <Link to="/register" className="font-semibold text-primary">
          Create an account
        </Link>
      </p>
    </Shell>
  );
}

export function RegisterForm() {
  const [role, setRole] = useState<"buyer" | "owner">("buyer");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    if (form.get("password") !== form.get("confirm")) {
      toast.error("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const user = await registerAccount({
        name: String(form.get("name") ?? ""),
        email: String(form.get("email") ?? ""),
        password: String(form.get("password") ?? ""),
        role,
      });
      queryClient.setQueryData(authUserQuery().queryKey, user);
      queryClient.setQueryData(wishlistQuery().queryKey, []);
      toast.success("Account created. You're signed in.");
      await navigate({ to: user.role === "owner" ? "/dashboard" : "/properties" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to create your account.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Shell title="Create your account" sub="Search, analyze and list commercial property.">
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Field id="name" label="Full name" />
        <Field id="email" label="Email" type="email" />
        <Field id="password" label="Password" type="password" minLength={8} />
        <Field id="confirm" label="Confirm password" type="password" minLength={8} />
        <div className="space-y-1.5">
          <Label>I am a</Label>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                ["buyer", "Buyer / Renter"],
                ["owner", "Property Owner"],
              ] as const
            ).map(([v, l]) => (
              <button
                type="button"
                key={v}
                onClick={() => setRole(v)}
                className={cn(
                  "rounded-lg border px-3 py-2.5 text-sm font-medium",
                  role === v ? "border-primary bg-primary-soft text-primary" : "hover:bg-secondary",
                )}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
        <Button type="submit" className="w-full" size="lg" disabled={submitting}>
          {submitting ? "Creating account..." : "Create account"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-primary">
          Log in
        </Link>
      </p>
    </Shell>
  );
}
