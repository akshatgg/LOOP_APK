# LOOP — Product Strategy

*Working brand: LOOP · "Give good clothes another life." · "Buy pre-loved. Know exactly what you're getting."*
*Date: 13 Dec 2026. Full research with sources: [research/competitor-research.md](research/competitor-research.md).*

## 1. The short version

Indian resale fashion has supply (closets, Instagram thrift stores, FreeUp's "drops") and demand (18–30 year olds who want
better brands for less). What it lacks is **confidence at the moment of purchase** and **a fair process when something goes
wrong**. Every serious competitor *claims* a refund promise; the loudest public complaints are about how that promise is executed.
Nobody we found publishes a condition grading scale or garment measurements for mass-market clothing.

LOOP's bet: **make the listing itself trustworthy** (structured condition, real measurements, honest photos) and **make the
protection process visible and fair**. Every return costs about 2.4× the forward shipping, so fewer "not as described" and
"doesn't fit" returns are what make the unit economics work. That makes the information on the listing an economic feature,
not decoration.

## 2. What the research found

| | Verified finding | Source strength |
|---|---|---|
| Nearest P2P competitor | **FreeUp** (Bengaluru, seed-funded, active 2026): free pickup, AI-assisted listing, 2-hour local delivery in 20 cities, "refund if not as shown" claim | Strong (App Store, investor page) |
| Its weak spot | Reviews describe refund deductions, returns triggered without consent, opaque coin-first payouts, slow support | Moderate (small, self-selected samples) |
| General classifieds | **OLX** says it doesn't handle payments, shipping or disputes; advance-payment fraud is widely reported | Strong (not fashion-specific) |
| Luxury | **Luxepolis**, **Ziniosa**: expert authentication, certificates, 3-day claim windows. Different price band | Strong |
| Informal channels | **Instagram thrift stores** grew from ~40 (2020) to hundreds (2024), 18–30 audience, "drops", but each seller has their own rules on returns and payments | Moderate |
| Gone / pivoted | **Kiabza** appears dormant; **Coutloot** pivoted to social commerce; **Elanic** acquired (2020) | Moderate |
| Not found | **Truzell** (no public trace under that spelling — needs a URL), **WhatsApp communities** (no usable public data) | — |
| Buyer barrier | Hygiene and garment condition are the top barriers to buying second-hand (WRI India survey) | Strong but 2021 |
| Reference model | **Vinted**: sellers pay nothing, buyers pay a protection fee (~3–8 % + fixed), money held until the buyer confirms, 2-day claim window, opt-in verification for designer items | Strong |

**Table stakes in India** (we must have them, but they are not a reason to switch): easy listing, doorstep pickup or shipping, a
refund promise, photos, UPI.

**Done well by someone else**: authentication (Luxepolis), listing speed and delivery reach (FreeUp), curation and "drop"
excitement (Instagram sellers), escrow + transparent buyer fee (Vinted).

**Gaps** (not found in public information, so treat as likely gaps rather than proven absences): a published condition
standard for everyday clothing; measurements as a listing norm; a dispute process people describe as fair and quick;
payout transparency.

## 3. The hypothesis, challenged

We started with: *condition transparency + real measurements + seller credibility + credible buyer protection.*

- **Condition transparency — keep, lead with it.** Best-supported by evidence (hygiene and condition are the top barriers).
- **Buyer protection — keep, but compete on *process*, not promise.** Everyone promises refunds. We show the rules up front
  (what's covered, the 48-hour window, what evidence helps), show the dispute's status to both sides, and hold the fee/payout logic
  in one visible place.
- **Measurements — keep, but treat as an experiment.** Plausible and unique, but the India evidence for fit as a barrier is
  anecdotal. It adds friction for sellers. We built it so we can measure whether measured listings convert better and get fewer
  disputes. If they don't, we make it optional.
- **Seller credibility — demote.** Weakest evidence. We show only facts we can stand behind (completed sales, ratings from real
  orders, response rate, phone-verified) and fold the rest into protection. No ID badge until a real KYC provider is integrated.

**Recommended go-to-market wedge (not a product change):** launch city-first in one or two metros (Bengaluru + Pune are a natural
pair) with a campus / young-professional seeding plan, and recruit existing Instagram thrift sellers as anchor supply. LOOP gives
them checkout, protection and shipping rails they don't have. City density makes the bundle shipping and local pickup economics
work, and lets the team hand-review early disputes. The product is national-capable, but marketing spend should not be.

## 4. Positioning

**For** fashion-conscious 18–30 year olds in Indian metros **who** want better brands than their budget allows and have clothes
they no longer wear, **LOOP is** a pre-loved fashion marketplace **that** tells you exactly what you're getting: how worn it is,
what's wrong with it and how it measures. **Unlike** classifieds and DM-based thrift stores, payment, shipping and problems are
handled in one place with rules you can read.

Voice: plain, warm, specific. Never "100 % authentic", never "verified" unless something was actually verified, no invented
statistics.

## 5. MVP scope

**In (built):**
1. Discovery that feels like fashion, not classifieds: editorial home, category and style browsing, search with 8 filters and 4 sorts.
2. **Condition Card** on every listing: four grades, a nine-point disclosure checklist with severity and notes, required front/back/label
   photos, a close-up for any noticeable flaw, and the line "Declared by the seller · Not inspected by LOOP".
3. **Fit Confidence**: garment measurements in cm (required for tops, bottoms, dresses and jackets), buyers' saved measurements, a
   per-measurement comparison, and an explicit "not a fit guarantee".
4. A 10-step listing wizard with autosaved drafts and server-side publish validation.
5. Messaging with photo / sizing requests and offers ↔ counter-offers, plus a nudge when someone tries to take payment off-platform.
6. Cart split by seller (one parcel per seller), checkout with transparent fees, inventory locking so an item can't sell twice.
7. Order tracking through six steps; buyer protection reports with evidence from both sides and an admin review workflow.
8. Seller dashboard (listings + analytics, orders, offers, earnings), buyer dashboard, public profiles with honest credibility signals.
9. Admin: users, listings, orders, disputes, reports, audit log.

**Simulated until credentials exist (clearly labelled in the UI):** payments (Razorpay-shaped adapter), courier (Shiprocket-shaped
adapter), SMS OTP. See `docs/INTEGRATIONS.md`.

**Out (deliberately):** authentication/inspection hubs (expensive operations before demand is proven), cash on delivery (return-to-origin
costs), wallets/escrow claims (regulated), AI pricing, social feeds, native apps (the web app is mobile-first), loyalty coins.

## 6. Business model (assumptions to validate)

- **Buyer protection fee**: ₹15 + 5 % of the item price. On a ₹799 item that's ₹55. Sellers pay no commission in the MVP — supply is the
  scarce side early.
- **Shipping**: flat bands by weight (₹69 / ₹89 / ₹119 / ₹149), paid by the buyer. The flat price must cover the courier's real cost
  (₹32–90 rate card for 500 g, more after weight disputes and RTO). That margin has to be checked against real Shiprocket invoices.
- **Later revenue**: paid listing boosts, opt-in verification for items above ~₹5,000, a small seller fee once liquidity exists.
- **Unit economics to watch**: a single return wipes out the margin on a sub-₹1,000 order. That makes the dispute rate the most important
  metric after conversion.

## 7. What we must learn (validation metrics)

| Question | Metric | Signal that we're right |
|---|---|---|
| Will sellers finish the stricter listing flow? | Draft → published rate; median minutes to publish | ≥ 60 %; ≤ 8 min |
| Do measurements help? | Conversion and dispute rate, measured vs. unmeasured listings | Higher conversion, fewer "doesn't fit / not as described" |
| Is the protection fee acceptable? | Checkout abandonment at the fee line | No material drop vs. a no-fee control |
| Is the process trusted? | Disputes per 100 orders; days to resolve; repeat purchase rate | < 3; < 3 days; > 25 % within 60 days |
| Is the shipping band priced right? | Shipping margin per order after real courier invoices | ≥ 0 |

## 8. Assumptions (explicit)

1. Target users pay with UPI first; card and net banking second. No COD.
2. Sellers will photograph and measure if the wizard tells them exactly how, step by step.
3. A 48-hour protection window after delivery is long enough to check a garment and short enough to release seller payouts quickly.
4. Sellers ship from home by courier pickup; we don't run a warehouse.
5. One order = one seller's parcel; buyers can bundle several items from the same seller.
6. Prices are whole rupees; all money is stored in paise.
7. The six launch cities in the sample data (Mumbai, Bengaluru, Delhi, Pune, Hyderabad, Chennai) are examples, not a coverage claim.
8. Sample listings use licensed Pexels photos; their brand names are labels for demo listings, not claims about the photographed item.

## 9. Open questions for the founders

- Truzell: please share its URL so it can be profiled.
- Seller payout timing and method once Razorpay Route is connected (T+2 after protection window?).
- Which city to launch first, and whether to run a campus ambassador programme.
- Whether to require phone verification before a first sale (we currently show it but don't require it).
