---
status: proposed
---

# A Member proves their phone with a code, sent through a swappable sender

Until now a Customer was whoever the cashier typed in ([ADR-0011](0011-pos-creates-customer-atomically-with-order.md)), and nothing checked that the phone number was theirs. Membership puts money behind that number, so a Customer becomes a Member only by entering a **Phone code** sent to it over WhatsApp. The same code signs them in to the Member page and approves spending Points at the counter. This is the first time a Customer signs in to anything; staff sign-in is untouched.

- **The Customer registers on their own phone**, on a public page, with phone, name and birth date. A phone the shop has never seen becomes a new Customer, the second way one is created besides the POS.
- **WhatsApp only.** A number without WhatsApp cannot join for now. SMS in Indonesia needs a sender ID registered with each operator, which is weeks of paperwork, and failed codes are counted so this can be looked at again.
- **Code rules:** six digits, valid 5 minutes, dead after 5 wrong tries, Resend after 60 seconds, at most 5 codes per phone per day. The public routes also get a Vercel WAF limit per IP, since every code costs money and the API has no in-process limiter by design.
- **The Member page stays signed in for 30 days** on that browser. Spending Points always asks for a fresh code, so a lost phone shows a balance but cannot spend it.
- **A new phone number is changed by an admin** on the Customer detail page ([ADR-0021](0021-customer-detail-is-admin-only-and-all-store.md)), and saves only after the new number passes a code. Tier and Points stay with the Customer.
- **One sender seam, like the payment gateway** ([ADR-0028](0028-online-payment-through-a-swappable-gateway.md)). The app knows only "send this code to this phone"; which provider does it is chosen by env. The first build ships a mock that shows the code on a dev page instead of sending it, and the mock is ignored on Production, so nobody can join there until a real sender is connected.

**Why the sender is not chosen yet:** the Meta Cloud API direct is the cheapest official route found (about Rp 357 a code before PPN, a reseller's figure, not Meta's own rate card), but the owner may pick another platform. A new Meta account is also held to 250 recipients a day until the business is verified.

## Considered options

- **Staff register the Customer at the counter.** Rejected by the owner: registration happens on the Customer's own phone.
- **A rotating code on the Member page instead of a message per redemption.** Rejected: the Member must be signed in at the counter, and a message is simpler to explain.
- **A linked-device WhatsApp gateway (Fonnte and similar).** Rejected: unofficial, and the provider itself warns the number can be banned.
- **An admin override that marks a phone as verified.** Rejected: it opens a door around the one rule Membership rests on.

## Consequences

- The Member page lives on the public website (`fresclean.id/member`), not on the staff console's address, so membership is built after the website is rebuilt in this repo.
- Public launch waits on a real sender, a WhatsApp number used only for codes, and an approved authentication template.
- No consent tick is shown at joining: the page states the terms and no marketing message is sent. A birthday or offer message later would need the Member's opt-in first.
