import { NextResponse } from "next/server";
import { sendMail } from "@/lib/mailer";
import { escapeHtml, readForm } from "@/lib/formSecurity";

export async function POST(req: Request) {
  try {
    const f = await readForm(req, "devis", {
      prenom: { max: 80, required: true },
      nomfamille: { max: 80, required: true },
      email: { max: 254, required: true, email: true },
      secteur: { max: 100 },
      budget: { max: 100 },
      tailleLabel: { max: 100 },
      objectifs: { max: 2000 },
      estimateText: { max: 500 },
    });
    if (!f.ok) return f.res;
    // Honeypot rempli : on feint le succès sans envoyer d'email.
    if (f.spam) return NextResponse.json({ success: true });
    const d = f.data;

    const html = `
      <h2>Nouvelle demande de devis</h2>
      <p><strong>Prénom :</strong> ${escapeHtml(d.prenom)}</p>
      <p><strong>Nom :</strong> ${escapeHtml(d.nomfamille)}</p>
      <p><strong>Email :</strong> ${escapeHtml(d.email)}</p>
      <p><strong>Secteur :</strong> ${escapeHtml(d.secteur)}</p>
      <p><strong>Budget indiqué :</strong> ${escapeHtml(d.budget)}</p>
      <p><strong>Taille de l'entreprise :</strong> ${escapeHtml(d.tailleLabel)}</p>
      <p><strong>Objectifs :</strong> ${escapeHtml(d.objectifs)}</p>
      <p><strong>Estimation calculée :</strong> ${escapeHtml(d.estimateText)}</p>
    `;

    await sendMail({
      subject: "Demande de devis - TDCG",
      html,
      replyTo: d.email,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Erreur envoi devis:", err);
    return NextResponse.json({ error: "Erreur lors de l'envoi." }, { status: 500 });
  }
}
