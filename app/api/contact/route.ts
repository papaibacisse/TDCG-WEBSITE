import { NextResponse } from "next/server";
import { sendMail } from "@/lib/mailer";
import { escapeHtml, readForm } from "@/lib/formSecurity";

export async function POST(req: Request) {
  try {
    const f = await readForm(req, "contact", {
      nom: { max: 100, required: true },
      email: { max: 254, required: true, email: true },
      entreprise: { max: 150, required: true },
      services: { max: 300 },
      message: { max: 5000, required: true },
    });
    if (!f.ok) return f.res;
    // Honeypot rempli : on feint le succès sans envoyer d'email.
    if (f.spam) return NextResponse.json({ success: true });
    const d = f.data;

    const html = `
      <h2>Nouvelle demande depuis le site TDCG</h2>
      <p><strong>Nom :</strong> ${escapeHtml(d.nom)}</p>
      <p><strong>Email :</strong> ${escapeHtml(d.email)}</p>
      <p><strong>Entreprise :</strong> ${escapeHtml(d.entreprise)}</p>
      <p><strong>Services souhaités :</strong> ${escapeHtml(d.services)}</p>
      <p><strong>Message :</strong></p>
      <p>${escapeHtml(d.message).replace(/\n/g, "<br/>")}</p>
    `;

    await sendMail({
      subject: "Nouvelle demande depuis le site TDCG",
      html,
      replyTo: d.email,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Erreur envoi contact:", err);
    return NextResponse.json({ error: "Erreur lors de l'envoi." }, { status: 500 });
  }
}
