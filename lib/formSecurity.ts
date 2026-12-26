import { NextResponse } from "next/server";

/**
 * Échappe les caractères spéciaux HTML pour éviter toute injection de
 * balises/scripts dans les emails générés à partir de champs de formulaire
 * saisis par les visiteurs.
 */
export function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Valide un format d'email simple et retire tout caractère de contrôle
 * (retour à la ligne, etc.) pouvant permettre une injection d'en-tête SMTP.
 * Retourne null si l'email est invalide.
 */
export function sanitizeEmail(value: unknown): string | null {
  const raw = String(value ?? "").replace(/[\r\n]/g, "").trim();
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return EMAIL_RE.test(raw) ? raw : null;
}

/* ───────────────────────── Durcissement des API de formulaires ───────────────────────── */


export type FieldSpec = Record<string, { max: number; required?: boolean; email?: boolean }>;

/** Texte brut : uniquement des chaînes, sans caractères de contrôle, tronqué à `max`. */
export function cleanText(value: unknown, _max?: number): string {
  if (typeof value !== "string") return "";
  // eslint-disable-next-line no-control-regex
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

const MAX_BODY_BYTES = 20_000;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 6;
const hits = new Map<string, number[]>();

/**
 * Limiteur de débit en mémoire (par IP). Sur Vercel chaque instance a sa propre
 * mémoire : c'est un frein de premier niveau. La protection robuste est la règle
 * de rate limiting du Vercel Firewall (voir SECURITY.md).
 */
function rateLimited(ip: string, bucket: string): boolean {
  const now = Date.now();
  const key = `${bucket}:${ip}`;
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (!v.some((t) => now - t < WINDOW_MS)) hits.delete(k);
  }
  return recent.length > MAX_PER_WINDOW;
}

function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  return (fwd ? fwd.split(",")[0] : req.headers.get("x-real-ip") ?? "unknown").trim();
}

function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // appels serveur / outils : pas d'en-tête Origin
  try {
    const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

type Parsed =
  | { ok: true; spam: boolean; data: Record<string, string> }
  | { ok: false; res: NextResponse };

const fail = (error: string, status: number): Parsed => ({
  ok: false,
  res: NextResponse.json({ error }, { status }),
});

/**
 * Valide une requête de formulaire : origine, type, taille, débit, honeypot,
 * types et longueurs de chaque champ, e-mail valide.
 */
export async function readForm(req: Request, bucket: string, spec: FieldSpec): Promise<Parsed> {
  if (!sameOrigin(req)) return fail("Requête non autorisée.", 403);
  if (!(req.headers.get("content-type") ?? "").includes("application/json"))
    return fail("Format non supporté.", 415);
  if (rateLimited(clientIp(req), bucket))
    return fail("Trop de demandes. Réessayez dans quelques minutes.", 429);

  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) return fail("Message trop volumineux.", 413);

  let body: Record<string, unknown>;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error();
    body = parsed as Record<string, unknown>;
  } catch {
    return fail("Requête invalide.", 400);
  }

  // Honeypot : un humain ne remplit jamais ce champ caché.
  if (typeof body.website === "string" && body.website.trim() !== "")
    return { ok: true, spam: true, data: {} };

  const data: Record<string, string> = {};
  for (const [name, rule] of Object.entries(spec)) {
    const v = cleanText(body[name], rule.max);
    if (v.length > rule.max) return fail(`Le champ « ${name} » est trop long (max ${rule.max} caractères).`, 400);
    if (rule.required && !v) return fail("Champs manquants.", 400);
    if (rule.email) {
      const e = sanitizeEmail(v);
      if (!e || e.length > 254) return fail("Adresse email invalide.", 400);
      data[name] = e;
    } else {
      data[name] = v;
    }
  }
  return { ok: true, spam: false, data };
}
