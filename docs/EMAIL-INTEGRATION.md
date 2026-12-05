# E-mail integration for PRVIS products

Decision record. Created 2026-12-05. Each later change is added as a dated increment at the end; nothing above an increment is edited.

Applies to every PRVIS product that sends e-mail on behalf of PRVIS or a customer (Horizon first; Core, GRC and others follow the same rules). Identical copies are kept in `prvis`, `horizon` (Horizon production repository), `prvis-horizon-staging` (Horizon staging/build repository), `prvis-core` and `prvis-grc`.

## 1. Outcomes (decided 2026-12-05 by Vikas Sinha, product owner)

1. **Every PRVIS product has its own e-mail (SMTP) integration.** E-mail is part of FR1 for Horizon. Invitations and other product mail are sent by the product, not by hand.
2. **E-mail is configured in the admin UI, not in files.** (The first Horizon build, PR #27 of 2026-12-05, reads `/etc/horizon/smtp.json`; that is replaced by admin-UI configuration.)
3. **Two levels of mail settings:**
   - **PRVIS default (PRVIS global admin only).** One SMTP account per product deployment, on the PRVIS administration page. Used for customers that have no mail settings of their own, for personal (self-service) workspaces, and for the first-administrator invitation when PRVIS creates or recovers a customer.
   - **Customer mail (tenant-admin of an enterprise customer).** The customer's own SMTP server and sender, in the customer's own settings. When set, every e-mail the product sends for that customer goes through the customer's server with the customer's sender address.
4. **No fallback.** If a customer's own mail server fails (wrong password, server down, recipient refused), the product does **not** send through the PRVIS default or any other server or sender domain. It shows the administrator the reason and the one-time link to deliver by other means. Reason (product owner, verbatim): *"If a customer has integrated their own IDP and their server fails, the mails aren't gonna fly through the air, will they? any external domain used in that case can result in phishing attacks."* Mail from an unexpected sender domain trains the customer's users to trust lookalike senders.
5. **Visibility.** A tenant-admin never sees the PRVIS default or another customer's mail settings. A PRVIS global admin can see a customer's settings (never the password) and change them; the change is written to that customer's audit log.
6. **Secrets.** SMTP passwords are write-only in the UI (shown only as "set"), stored encrypted in the product database with the key in a private file on the product server (a database copy alone does not reveal them), never logged, never in audit, never in Git or chat.
7. **Test button.** Each settings form has "Send test e-mail" to the signed-in administrator's own address, showing the result or the exact reason it failed.
8. **Audit.** Every change records who changed what; never the password, never a recipient address.
9. **Order of work (Horizon).** Device sign-in first (it blocks the demo; invitations already work without mail by showing the link), then the admin-UI mail settings above.

## 2. What exists today (Horizon, 2026-12-05)

- `horizon/mailer.py` (PR #27, merged, deployed to staging): SMTP with STARTTLS (default), implicit TLS, or a relay on the same machine only; certificates always verified; password file must be private; CR/LF rejected in headers; `mail.sent` / `mail.failed` events without the recipient address.
- Team invitations and customer create/recovery e-mail a one-time link. The page always shows the link too and says whether the mail was sent, not configured, or why it failed.
- A new customer's first administrator is invited by e-mail address (not a PRVIS subject). The invitation works once, only at sign-in with that verified e-mail address, for 7 days. Removed staff or demoted admins invalidate their open invitations.
- Staging: e-mail is off (no account yet); the console logs `mail.not_configured`. Not blocking: the link is shown on the page.

## 3. Discussion, verbatim (2026-12-05, times IST)

Earlier, while listing FR1 gaps, the product owner (item 1 of a longer message):

> 1 - ever heard of SMTP or email integration, or that falls inside your ass that your brain can't see it?

After PR #27, Claude asked which mail account Horizon should send from.

**Vikas (17:24):**

> horizon will be given one, configurable in admin UI. or do you need one now?

**Claude:**

> No, I don't need one now. Invitations work on staging without it: each invitation page shows the link.
>
> Right now the mail settings live in a file on the server. Moving them into the admin UI is a small change. My plan:
>
> - **Where:** a "Mail" section on the PRVIS administration page, visible only to PRVIS global admins. Customers never see or change it.
> - **Fields:** host, port, security (STARTTLS / TLS), sender address and name, username, and password. The password can be entered but is never shown again; the form only says "set".
> - **Password storage:** saved encrypted in Horizon's database. The key stays in a private file on the Horizon server, so a database copy alone doesn't reveal it.
> - **Test button:** "Send test e-mail" sends one to the signed-in admin's own address and shows the result or the reason it failed.
> - **Audit:** changes are logged with who changed what, never the password.
>
> Two questions:
> 1. Go with this?
> 2. Build it now, before device sign-in, or after it?
>
> My suggestion is after: device sign-in is what blocks the demo, and invitations already work without mail.

**Vikas (17:26):**

> so, horizon's enterprise accounts will require smtp or email to be tenant-admin configurable, in addition to global admin.

**Claude:**

> Understood. That gives two levels of mail settings:
>
> **Updated plan**
> - **PRVIS default (global admin):** one SMTP account on the PRVIS administration page. It sends every invitation for customers that have no mail settings of their own, plus the first-administrator invitation when PRVIS creates or recovers a customer.
> - **Customer mail (tenant-admin):** a Mail section in the customer's own settings, with the same fields: server, port, STARTTLS/TLS, sender, username, write-only password, and a test button. Once set, every e-mail Horizon sends for that customer goes through their server with their sender address.
> - **Who sees what:** a tenant admin never sees the PRVIS default or another customer's settings. A PRVIS global admin can see a customer's settings (never the password) and change them; the change appears in the customer's audit log. That follows the existing rule that global admins can enter any workspace.
> - **Storage:** every password is encrypted the same way, with the key in a private file on the Horizon server.
> - **Personal (self-service) workspaces:** they always use the PRVIS default. Customer mail is for enterprise customers only.
>
> **One decision for you:** if a customer's own server fails (wrong password, server down), should Horizon:
> - **(a)** not send, and show the reason and the link (my recommendation: an enterprise usually doesn't want mail going out under another sender), or
> - **(b)** silently resend through the PRVIS default?
>
> The order question still stands: I suggest device sign-in first, then this.

**Vikas (17:34):**

> If a customer has integrated their own IDP and their server fails, the mails aren't gonna fly through the air, will they? any external domain used in that case can result in phishing attacks.
>
> Could you document the discussion here, and verbatim, in detail with the outcomes, as email integration for prvis products, and keep a copy of it in /prvis, /prvis-horizon, /prvis-core, /prvis-grc??

Outcome: option (a), no fallback (outcome 4 above).

## 4. Open items

- Admin-UI mail settings (PRVIS default and customer mail) for Horizon: to build after device sign-in.
- The PRVIS default SMTP account for staging and production: PRVIS will provide one; until then, links are shown on the page.
- Core and GRC: apply these rules when each product's mail is built; no code change made in those repositories on 2026-12-05.

## Increments

- 2026-12-05: created.
