import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Logo } from "@/components/Navbar";
import { cn } from "@/lib/utils";

function Shell({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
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

function Field({ id, label, ...props }: { id: string; label: string } & React.ComponentProps<typeof Input>) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} name={id} required {...props} />
    </div>
  );
}

// Frontend only — wire onSubmit to the auth API later.
export function LoginForm() {
  return (
    <Shell title="Welcome back" sub="Log in to save properties and manage listings.">
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); toast.info("Login is a preview — authentication isn't connected yet."); }}>
        <Field id="email" label="Email" type="email" placeholder="you@company.com" />
        <Field id="password" label="Password" type="password" />
        <Button type="submit" className="w-full" size="lg">Log in</Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">New here? <Link to="/register" className="font-semibold text-primary">Create an account</Link></p>
    </Shell>
  );
}

export function RegisterForm() {
  const [role, setRole] = useState<"buyer" | "owner">("buyer");
  return (
    <Shell title="Create your account" sub="Search, analyze and list commercial property.">
      <form className="space-y-4" onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        if (f.get("password") !== f.get("confirm")) { toast.error("Passwords do not match."); return; }
        toast.info("Registration is a preview — accounts aren't connected yet.");
      }}>
        <Field id="name" label="Full name" />
        <Field id="email" label="Email" type="email" />
        <Field id="password" label="Password" type="password" minLength={8} />
        <Field id="confirm" label="Confirm password" type="password" minLength={8} />
        <div className="space-y-1.5">
          <Label>I am a</Label>
          <div className="grid grid-cols-2 gap-2">
            {([["buyer", "Buyer / Renter"], ["owner", "Property Owner"]] as const).map(([v, l]) => (
              <button type="button" key={v} onClick={() => setRole(v)}
                className={cn("rounded-lg border px-3 py-2.5 text-sm font-medium", role === v ? "border-primary bg-primary-soft text-primary" : "hover:bg-secondary")}>
                {l}
              </button>
            ))}
          </div>
        </div>
        <Button type="submit" className="w-full" size="lg">Create account</Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">Already have an account? <Link to="/login" className="font-semibold text-primary">Log in</Link></p>
    </Shell>
  );
}
