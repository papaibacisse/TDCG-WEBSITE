import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Direction Générale — Papa Iba CISSE | TDCG",
  description:
    "Mot du Directeur Général de Teranga Digital Consulting Group (TDCG), cabinet de conseil en transformation digitale et IA basé à Louga, Sénégal.",
  alternates: { canonical: "/direction" },
  openGraph: {
    title: "Direction Générale — TDCG",
    description: "Mot du Directeur Général de Teranga Digital Consulting Group.",
    url: "/direction",
  },
};

export default function DirectionLayout({ children }: { children: React.ReactNode }) {
  return children;
}
