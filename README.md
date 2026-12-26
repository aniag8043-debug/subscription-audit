# 2027 Subscription Leak & Cancel Calculator

https://aniag8043-debug.github.io/subscription-audit/

A free, single-file browser tool by **Naengsu Studio**. Tick the subscriptions you pay for, mark each one **KEEP**, **DOWNGRADE** or **CUT**, and see your monthly spend, annual spend, 3-year leak and yearly savings update live.

Everything runs locally in the browser. No account, no ads, no server, no tracking — the list is saved only to this browser's `localStorage`.

## What it does

- **One-tap presets** — Netflix, Spotify, YouTube Premium, Disney+, ChatGPT Plus, Claude Pro, Notion Plus, Canva Pro, Adobe Creative Cloud, Microsoft 365, iCloud+ 200GB, Amazon Prime, Figma Professional, Gym membership — or add your own subscription (name, price, monthly / yearly billing).
- **Include checkbox per item** — untick anything you do not want counted in the totals.
- **KEEP · DOWNGRADE · CUT verdict** on every row — the yearly savings of each choice appear immediately (`Saves $XXX/yr`). DOWNGRADE opens an editable "downgraded price" field (defaults to 50% of the current price).
- **Live totals** — monthly spend, annual spend (×12), **3-year leak** (monthly × 36 if nothing changes), **You save $XXX/yr** (plus 3-year savings), after-plan monthly cost, and a savings meter.
- **USD $ / KRW ₩ display toggle** — listed amounts convert at a fixed reference rate of ₩1,400 = $1; edit any amount to your real price.
- **One-click copy** — copies a plain-text summary of the totals and every CUT / DOWNGRADE / KEEP decision.
- **Autosave** — the list, verdicts and currency are stored in `localStorage`, so closing the tab keeps your work.
- **Light / dark theme** — follows the system setting, with a manual toggle.
- **Accessible, mobile-first layout** — semantic labels, visible focus rings, 44px-friendly controls.

## Files

```
index.html                          the whole tool (inline CSS + JS, no external requests)
assets/og-image-leak-1200x630.jpg  social preview image (og:image / twitter:image)
assets/favicon.svg                  site icon (shared with the hub)
.nojekyll                           serve files as-is on GitHub Pages
sitemap.xml · robots.txt            crawler hints for this URL
```

## Links used on the page

| Where | URL |
| --- | --- |
| Etsy — 2027 Monthly Budget & Subscription Audit ($8.90 · 14 A4 pages + 3 CSV templates · No free sample) | https://naengsustudio.etsy.com/listing/4646254691?etsrc=sdt&utm_source=webtool&utm_medium=organic&utm_campaign=sub_audit |
| Free Starter Kit ($0) | https://aniag7.gumroad.com/l/free-starter-kit?utm_source=webtool&utm_medium=organic&utm_campaign=sub_audit |
| The 15-Minute AI Team Quickstart ($2.99, regular price — no discount code) | https://aniag7.gumroad.com/l/ai-team-quickstart-299?utm_source=webtool&utm_medium=organic&utm_campaign=sub_audit |
| Naengsu Studio hub | https://aniag8043-debug.github.io/ |

## How it is served

- Public repository `aniag8043-debug/subscription-audit`, branch `main`, root folder, GitHub Pages (legacy build), HTTPS enforced.
- Public URL: https://aniag8043-debug.github.io/subscription-audit/
- Pushing a change to `main` triggers a Pages rebuild automatically (about 30–60 seconds).

## AI disclosure

This tool was drafted and edited with the help of an AI assistant (Pickle), and directed and reviewed by the publisher.

## License

Site copy and artwork © 2026 Naengsu Studio.
