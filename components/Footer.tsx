"use client";

import Image from "next/image";
import { useModal } from "@/lib/ModalContext";
import { useCookieConsent } from "@/lib/CookieConsentContext";
import { SITE } from "@/lib/constants";

export default function Footer() {
  const { openModal } = useModal();
  const { openSettings } = useCookieConsent();

  return (
    <footer className="bg-ink text-white/50 border-t border-white/[0.07]">
      <div className="max-w-[1360px] mx-auto px-8 py-6">

        {/* ── Main row ── */}
        <div className="flex flex-col md:flex-row md:items-center gap-6 md:gap-10 pb-5 border-b border-white/[0.07]">

          {/* Logo + tagline + email — groupés horizontalement */}
          <div className="flex items-center gap-5 shrink-0">
            <a href="/" className="shrink-0">
              <Image
                src="/logo-tdcg.png"
                alt="TDCG"
                width={72}
                height={28}
                className="object-contain"
              />
            </a>
            <div
              style={{ width: "1px", height: "32px", background: "rgba(255,255,255,0.1)" }}
            />
            <div className="flex flex-col gap-0.5">
              <span className="text-[12px] text-white/40 leading-tight">
                Cabinet de conseil en transformation digitale &amp; IA
              </span>
              <a
                href={`mailto:${SITE.email}`}
                className="text-[12px] leading-tight transition-colors hover:text-gold"
                style={{ color: "rgba(212,175,90,0.6)" }}
              >
                {SITE.email}
              </a>
            </div>
          </div>

          {/* Spacer */}
          <div className="hidden md:block flex-1" />

          {/* Nav links */}
          <nav className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href="/notre-approche"    className="text-[12.5px] text-white/40 hover:text-white transition-colors">À propos</a>
            <a href="/expertises"        className="text-[12.5px] text-white/40 hover:text-white transition-colors">Expertises</a>
            <a href="/direction"         className="text-[12.5px] text-white/40 hover:text-white transition-colors">Mot du DG</a>
            <button onClick={() => openModal("mentions-legales")} className="text-[12.5px] text-white/40 hover:text-white transition-colors">Mentions légales</button>
            <button onClick={() => openModal("privacy")}          className="text-[12.5px] text-white/40 hover:text-white transition-colors">Confidentialité</button>
            <button onClick={openSettings}                         className="text-[12.5px] text-white/40 hover:text-white transition-colors">Cookies</button>
          </nav>
        </div>

        {/* ── Copyright ── */}
        <div className="pt-4 text-[11.5px] text-white/22">
          © 2026 Teranga Digital Consulting Group — Sénégal · Afrique de l&apos;Ouest — Tous droits réservés.
        </div>

      </div>
    </footer>
  );
}
