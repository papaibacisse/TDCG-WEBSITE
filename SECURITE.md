# TDCG — Sécurité, sauvegarde et retour arrière

*Dernière mise à jour : 26 décembre 2026*

## 1. Secrets
- Aucun mot de passe ni clé dans le code ni dans l'historique git (vérifié le 26/12/2026).
- Les identifiants SMTP (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_TO`) vivent **uniquement** dans Vercel → Project → Settings → Environment Variables.
- `.env*` est ignoré par git. Ne jamais coller un mot de passe ou un jeton dans un message, un fichier ou un commit.
- Si un secret a fuité : le changer immédiatement chez le fournisseur (mot de passe mail, jeton GitHub), puis mettre à jour la variable Vercel et redéployer.

## 2. Protections en place (code)
- Formulaires (`/api/contact`, `/api/audit`, `/api/devis`) : origine du site vérifiée, JSON obligatoire, taille max 20 Ko, longueur max par champ, types contrôlés, e-mail validé, HTML échappé, champ piège (honeypot) anti-robots, limite de 6 envois / 10 min / IP.
- En-têtes HTTP : HSTS (1 an), nosniff, anti-clickjacking, Referrer-Policy, Permissions-Policy, CSP (frame-ancestors, form-action, base-uri, object-src, upgrade-insecure-requests).
- `/api/` interdit aux robots (robots.txt) ; en-tête `X-Powered-By` supprimé.

## 3. À activer côté Vercel (non faisable depuis le code)
1. **Firewall → Rate limiting** : règle `POST /api/*` — 10 requêtes / minute / IP → *Challenge* ou *Deny*. (Le limiteur du code est par instance ; celui-ci est global.)
2. **Firewall → Attack Challenge Mode** : à activer en cas d'attaque.
3. **Domains** : choisir un domaine principal (`terangadigitalconsultinggroup.com` ou `www.`) et rediriger l'autre vers lui (301). Aujourd'hui les deux répondent 200.
4. **Authentification** : activer l'authentification à deux facteurs sur GitHub et Vercel.
5. **Dependabot** (GitHub → Settings → Code security) : alertes + mises à jour de sécurité automatiques.

## 4. Sauvegarde
Le site n'a pas de base de données : il se compose de (a) le code, (b) les variables d'environnement, (c) les e-mails reçus.
- **Code** : GitHub `papaibacisse/TDCG-WEBSITE`. Étiquette de sauvegarde : `backup-avant-securite-2026-12-26` (état juste avant ce durcissement). Créer une étiquette avant chaque grosse modification : `git tag backup-AAAA-MM-JJ && git push origin backup-AAAA-MM-JJ`.
- **Variables d'environnement** : noter la liste des noms (pas les valeurs) dans un gestionnaire de mots de passe ; conserver les valeurs dans ce gestionnaire uniquement.
- **Demandes clients** : conservées dans la boîte mail de réception (`SMTP_TO`). Activer la rétention/archivage chez l'hébergeur mail. Si une demande n'arrive pas, vérifier les logs Vercel (Runtime Logs, filtre `/api/`).
- **Copie complète** : `git clone --mirror https://github.com/papaibacisse/TDCG-WEBSITE.git` → à archiver chaque mois sur un disque ou un cloud personnel.

## 5. Retour arrière (en cas de problème après une mise en ligne)
**Le plus rapide (≈ 1 minute, sans toucher au code)**
1. Vercel → Project → *Deployments*.
2. Ouvrir le dernier déploiement qui fonctionnait → menu `⋯` → **Promote to Production** (Instant Rollback).

**Corriger aussi le code**
```bash
git revert <commit_fautif>      # annule proprement un commit
git push origin main            # Vercel redéploie
# ou revenir à l'étiquette de sauvegarde :
git checkout -b retour-arriere backup-avant-securite-2026-12-26
```

**Ordre de diagnostic** : 1) Vercel → Deployments (build en erreur ?) 2) Runtime Logs (erreurs API) 3) variables SMTP présentes ? 4) test d'un formulaire.
