import { createFileRoute } from "@tanstack/react-router";
import { RegisterForm } from "@/components/AuthForms";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create an account — PropVerse AI" },
      { name: "description", content: "Register as a buyer, renter or property owner on PropVerse AI." },
      { property: "og:title", content: "Register — PropVerse AI" },
      { property: "og:description", content: "Join PropVerse AI to discover, analyze and list commercial property." },
    ],
  }),
  component: RegisterForm,
});
