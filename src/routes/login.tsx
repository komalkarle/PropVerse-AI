import { createFileRoute } from "@tanstack/react-router";
import { LoginForm } from "@/components/AuthForms";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Log in — PropVerse AI" },
      { name: "description", content: "Log in to PropVerse AI to save and manage commercial properties." },
      { property: "og:title", content: "Log in — PropVerse AI" },
      { property: "og:description", content: "Access your PropVerse AI account." },
    ],
  }),
  component: LoginForm,
});
