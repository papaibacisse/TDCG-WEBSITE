import { NextResponse } from "next/server";
import { sendMail } from "@/lib/mailer";
import { escapeHtml, readForm } from "@/lib/formSecurity";

export async function POST(req: Request) {
  try {
    const f = await readForm(req, "audit", {
      prenom: { max: 80, required: true },
      nomfamille: { max: 80, required: true },
      email: { max: 254, required: true, email: true },
      entreprise: { max: 150, required: true },
      url: { max: 300, required: true },
      tailleLabel: { max: 100, required: true },
    });
    if (!f.ok) return f.res;
    // Honeypot rempli : on feint le succès sans envoyer d'email.
    if (f.spam) return NextResponse.json({ success: true });
    const d = f.data;

    const html = `
      <h2>Nouvelle demande d'audit digital</h2>
      <p><strong>Prénom :</strong> ${escapeHtml(d.prenom)}</p>
      <p><strong>Nom :</strong> ${escapeHtml(d.nomfamille)}</p>
      <p><strong>Email :</strong> ${escapeHtml(d.email)}</p>
      <p><strong>Entreprise :</strong> ${escapeHtml(d.entreprise)}</p>
      <p><strong>Site web :</strong> ${escapeHtml(d.url)}</p>
      <p><strong>Taille de l'entreprise :</strong> ${escapeHtml(d.tailleLabel)}</p>
    `;

    await sendMail({
      subject: "Demande d'audit digital - TDCG",
      html,
      replyTo: d.email,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Erreur envoi audit:", err);
    return NextResponse.json({ error: "Erreur lors de l'envoi." }, { status: 500 });
  }
}
