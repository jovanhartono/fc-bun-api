---
status: proposed
---

# Points are a discount on Services, and Tier follows the last 12 months

Prod's first 84 days (2026-09-04 to 2026-11-27) showed 86% of Customers with a single Order and a median spend of Rp 120.000, so the shop's problem is the second visit. Membership answers it with **Points**: a Member earns a share of what they pay for Services and takes it off the Services on a later Order. A Member's **Tier** sets the share: Silver 5% on joining, Gold 10% at Rp 1.000.000 of **Tier spend**, Black 15% at Rp 3.000.000.

- **Points come off the Order as a discount, never as a PaymentMethod.** An Order has one PaymentMethod and is paid in full or not at all ([ADR-0001](0001-payment-is-binary.md)), so Points cannot be "part of the payment". They apply after Campaigns and after the Birthday reward, on what is left of the Services, up to all of it.
- **Services only, both ways.** Points are earned on money paid for Services and spent on Services. Products, the Delivery fee ([ADR-0029](0029-delivery-fee-is-order-money-not-a-sale.md)) and the part covered by Points or a Birthday reward earn nothing and do not count toward Tier spend, so Points never earn Points.
- **Points are earned when the Order turns paid, at the Tier held at that moment.** The Order that carries a Member past a threshold still earns at the old rate; the next one earns at the new. Only Orders paid after joining earn.
- **Tier is worked out fresh, never stored.** It is Tier spend over the last 12 months, whether or not the Orders came before joining. A paid Order can raise it and old Orders ageing out can lower it; there is no locked year and no grace period.
- **The whole balance expires 12 months after the Member's last paid Order.** One date per Member, and any paid Order moves it.
- **A Refund undoes both sides for its Lines** ([ADR-0007](0007-product-refunds-whole-line-money-only.md)): Points earned on them are taken back and Points spent on them are returned. A balance can go below zero when the earned Points were already spent; later earnings fill it first.
- **Spending Points needs a Phone code** sent to the Member's own phone ([ADR-0032](0032-phone-code-through-a-swappable-sender.md)), because anyone at the counter can say someone else's number.
- **The Birthday reward is not a Voucher.** A Voucher code is good for whoever presents it ([ADR-0015](0015-campaign-usage-limit-and-vouchers.md)); the reward has no code and belongs to one Member. It is Rp 25.000, 50.000 or 100.000 by Tier, off the Services on one Order, for 30 days from the birthday, once a year, and only for a Member with a paid Order in the past 12 months. The birth date is entered once at joining; only an admin can correct it.
- **An admin can change the rates, thresholds and reward amounts.** A change applies from then on: Points already earned and rewards already used keep their value, and Tiers move at once because Tier is never stored. Each change records who made it and when.

The thresholds rest on under three months of data from Stores that were still opening, with FGS partly on iSeller. On that data 28 Customers reach Gold and none reach Black.

## Considered options

- **Points as a PaymentMethod.** Rejected: it needs split payment, which ADR-0001 rules out, and the Day close would show Points as money.
- **Lifetime spend for Tier.** Rejected: nobody ever drops, so in a few years most regulars hold 15% for good.
- **A Tier kept for 12 months once reached.** Rejected for now: kinder, but it needs a stored Tier and an end date per Member, where the rolling rule needs nothing.
- **Silver only after a minimum spend.** Rejected: joining would pay nothing, and staff would have no reason to offer it.
- **A birthday Voucher with a code tied to one Customer.** Rejected: it changes the bearer rule of ADR-0015 for one use.
- **Points on Products.** Rejected by the owner: Products carry a thin margin and stock.

## Consequences

- Reports gain one figure, total unspent Points, which is money the shop may still owe.
- Points are spent at the counter only. The Track page's online payment ([ADR-0028](0028-online-payment-through-a-swappable-gateway.md)) takes no Points in the first version.
