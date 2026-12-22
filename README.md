# Naengsu Studio · Micro Web Tool 06 — 2027 Subscription Audit & Savings Calculator

**Live:** https://aniag8043-debug.github.io/subscription-audit/ (GitHub Pages)
**Hub:** https://aniag8043-debug.github.io/ (untouched by this deploy — separate repository)
**Repo:** `aniag8043-debug/subscription-audit` (public, standalone — the hub repo is not modified)

A zero-cost, zero-server micro web tool: everything is client-side JavaScript (no API keys, no accounts, no cookies, no analytics, no network calls after the page loads). English + Korean live toggle (EN · 한) with automatic browser-language detection and `?lang=ko` / `?lang=en` override.

## What's inside

### 1 — Audit profile
- Optional **Prepared by** name shown on the sheet.
- **Currency follows the language toggle**: EN → `$` (USD), 한 → `₩` (KRW). Switching language converts every amount at the fixed display rate **₩1,400 = $1** (an estimate, stated in the UI). User-entered data is kept in whichever currency is active.

### 2 — Your subscriptions (up to 20 rows)
Each row has:
- **Name** (text, up to 40 chars)
- **Category** — Video & streaming · Music & audio · Work & creativity · AI tools · Cloud & storage · News & reading · Health & fitness · Shopping & delivery · Other
- **Price** and **Billing** — Monthly or Yearly
- **Usage** — Daily · Weekly · Rarely
- **Verdict** — Keep · Downgrade · Cancel (segmented control, `aria-pressed`)
- For a **Downgrade** verdict an optional **cheaper plan price / month** appears; left blank it assumes 50% off.
- A row footer shows the live monthly / yearly equivalent and a quiet nudge — `Rarely used — consider Cancel` — when a Rarely-used row is still marked Keep.

### 3 — Live KPIs and sheet (also the A4 print page)
- **Monthly spend** (yearly rows converted to their monthly equivalent, `price / 12`)
- **Annual spend**
- **Annual savings** — Cancel saves the full annual cost; Downgrade saves `annual − new plan × 12` (or 50% if left blank)
- **After audit / mo** — current monthly minus the monthly share of the savings
- **Category share** — stacked proportional bar with a color legend (monthly amount + share %)
- **Per-row table** — #, subscription (+ category), billing, usage chip, verdict chip, monthly, annual, totals row
- A savings summary line: e.g. `Applying 2 verdicts saves $744.00 a year — about $62.00 a month. New monthly spend: $91.78.`
- Empty state when there are no subscriptions.

### 4 — Presets, exports, autosave
- **Two one-click example presets** (localized EN / KO with realistic local prices):
  1. **Employee · everyday** (개인 직장인) — streaming, music, cloud, AI, gym, news
  2. **Creator · AI tools** (1인 크리에이터 · AI 툴) — 9 AI / design / storage tools
  Switching language while a preset is still active reloads the same preset in the other language; once edited, the typed text stays and amounts convert at the display rate.
- **Export JSON** — full state + totals + category share + per-row monthly/annual/saving (`subscription-audit-YYYY-MM-DD.json`).
- **Export CSV** — UTF-8 BOM spreadsheet: totals block + one row per subscription (`subscription-audit-YYYY-MM-DD.csv`).
- **Print / Save as PDF** — `@media print` prints only the sheet on **one A4 portrait page**.
- **localStorage autosave** on every change (`Saved · HH:MM`); first visit pre-fills the Employee example so the sheet is never empty; **Reset** returns to a blank sheet.
- Delete a row with its × button; deleting the last row leaves the empty state.

### Monetisation & traffic
- **AdSense slots reserved (3, hidden while empty):** `#ad-slot-top`, `#ad-slot-side`, `#ad-slot-inline`. `.ad-slot:empty { display: none; }` — left empty on purpose, no ad script is loaded (0원 지출, 광고 없음).
- **Every outbound link carries `utm_source=webtool6&utm_medium=organic`** (YouTube channel link excluded).
- **Live products only:**
  - **Featured — Gumroad paid guide 09:** `2027 Monthly Budget & Subscription Audit System` — 16-page A4 PDF + 3 CSV templates — `$7` → **`$3.50`** with `LAUNCH50` (`https://aniag7.gumroad.com/l/2027-budget-subscription-audit?code=LAUNCH50&utm_source=webtool6&utm_medium=organic`) — shown in the done-CTA ribbon next to the builder and as the first featured card in the resources grid.
  - **Gumroad paid guide 10 (new):** `2027 Meeting & Decision Operating System` — 16-page A4 PDF + 3 CSV templates + 5 AI prompts — `$7` → **`$3.50`** with `LAUNCH50` (`https://aniag7.gumroad.com/l/2027-meeting-decision-os?code=LAUNCH50&utm_source=webtool6&utm_medium=organic`) — last card in the resources grid.
  - Free: hub, micro tools 01 `prompt-builder`, 02 `habit-tracker`, 03 `weekly-timeblock`, 04 `work-email-builder`, 05 `okr-roadmap`, **Gumroad Monday Reset & 3-Line Meeting Summary Pack ($0+ lead magnet)** `monday-reset-meeting-pack`, Gumroad Free Starter Kit ($0+), Notion Korean Lite
  - Gumroad, 50% off with `LAUNCH50` (code attached to every link): All-in-One Master Bundle ($39 → $19.50) · Minimalist Planner ($9 → $4.50) · 30 AI Prompts ($7 → $3.50) · Second Brain & Life OS ($12 → $6.00) · Executive AI Prompt Bible ($15 → $7.50) · New Year & Spring Pack ($9 → $4.50) · 4K Wallpaper & Backdrop Pack ($7 → $3.50) · store link
  - Amazon (live 2): Executive AI Prompt Bible — Kindle $7.99 (`B0HX4DQXVJ`) · 2027 Minimalist Daily & Weekly Planner — Paperback $14.99 (`B0HX4LBDPH`)
  - Etsy (Share & Save link `https://naengsustudio.etsy.com/` only — no `www.` Etsy links): planner `4645923815` · 4K backdrop `4646134358` · stickers `4646145510` · budget audit `4646254691` ($8.90) · shop · `Live · 7` badge
  - **Quiet CTA strip** at the bottom: hub · Etsy shop · Amazon live 2 · Gumroad free Monday Reset pack
  - **The paid Korean Notion product URL appears 0 times** — enforced by the publish script (it refuses to publish if the product page id fragment shows up in any file), together with any `www.` Etsy link.
- Done-CTA ribbon after the builder + full resources section + footer AI disclosure.

### SEO from day one
- `<meta name="robots" content="index,follow,max-image-preview:large">`, canonical `https://aniag8043-debug.github.io/subscription-audit/`, OG/Twitter cards, JSON-LD `WebApplication`.
- `sitemap.xml` and `robots.txt` shipped in the same first publish.
- Local fonts (no third-party requests), `assets/og-image-1200x630.jpg`, `assets/favicon.svg`.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page shell, full CSS (warm cream editorial system), print stylesheet |
| `app.js` | i18n dictionary (EN/KO, 233 keys each), state, totals, sheet rendering, events, JSON/CSV export |
| `assets/fonts/*.ttf` | EB Garamond · Inter · JetBrains Mono (local, 7 files) |
| `assets/cover-*.jpg` | Product covers (11 incl. paid guides 09 & 10) |
| `assets/favicon.svg`, `assets/og-image-1200x630.jpg` | Icon + social preview |
| `build_og.py` | Rebuilds the 1200×630 OG image with Pillow |
| `publish_subscription_audit.py` | Creates the repo, pushes files with the Git Data API, enables Pages, verifies live |
| `sitemap.xml`, `robots.txt`, `.nojekyll` | SEO + Pages |
| `screenshots/` | Desktop / mobile / print captures (local only, not published) |

## How to publish again

```bash
python3 publish_subscription_audit.py   # reads $GITHUB_NAENGSUSTUDIO_PAT (vault) — never printed
```

## QA log (2026-12-22, live browser + DOM)

- **i18n**: HTML `data-i18n*` 141 keys + JS-referenced keys = **234 keys per language**, missing 0 in either language. `esprima` parse OK.
- **First visit (browser lang `ko`)**: loads the Korean Employee preset automatically — 9 rows, `₩159,940 / 월`, `₩1,919,280 / 년`, `₩745,200` savings, `₩97,840` after audit.
- **EN toggle (preset still active)**: reloads the English Employee preset — `$153.78 / mo`, `$1,845.39 / yr`, `$744.00` savings, `$91.78` after audit.
- **Verdict edit**: clicking Cancel on Netflix changed the line to `Applying 3 verdicts saves $929.88…` and cleared the preset highlight.
- **Currency conversion after edits**: EN → KO kept the English names and converted every amount at ₩1,400 (`$15.49 → ₩21,700`, `$99.99 → ₩140,000`, downgrade `$4 → ₩5,600`).
- **Add / edit / delete**: `+ 구독 추가` → `10 / 20`, new placeholder row on the sheet; typing `Notion Plus` and `15000` updated the sheet live (`₩15,000 / 월`); category → Work & creativity moved the category share; usage → Rarely showed the `거의 안 씀 — 해지 검토` nudge; delete returned to `9 / 20` with a toast.
- **Export JSON** (4,813 B): 9 subscriptions, `monthlySpend 215366.67`, `annualSpend 2584400`, `annualSavings 1302000`, 8 category shares.
- **Export CSV** (1,146 B, UTF-8 BOM, 20 lines): totals block + header + 9 rows + total row.
- **Print / PDF**: EN and KO both print **exactly 1 page, 595 × 841.9 pt (A4 portrait)** — rendered and visually checked (`screenshots/subaudit-print-*-p1.png`).
- **Layout**: 1920 px viewport `scrollWidth` 1905 (no horizontal overflow); 390 px mobile viewport `scrollWidth` 390 (no overflow). On mobile the 7-column sheet table sits in `.table-scroll` (client 316 / scroll 520) with a one-line swipe hint.
- **Links**: 56 hrefs (50 external) — every external link except the canonical URL and the YouTube channel carries `utm_source=webtool6&utm_medium=organic`; `LAUNCH50` 30, Gumroad 14 (paid guide 09 ×2, Monday Reset ×3), Amazon 6 (2 ASINs), Etsy 10 (all `naengsustudio.etsy.com`), hub 13; **www-Etsy links 0 · paid Notion product-id fragment 0** (also enforced by the publish script); 2 script tags (JSON-LD + app.js), third-party requests 0; 3 ad slots empty and hidden.
- **Fixed during QA**: (1) `presetItems()` read `state.lang` before `state` was assigned on first load → commit `842b468`; (2) `.stat-num` 21 → 16.5 px so KRW numbers do not overflow, sheet placeholder → `Name (optional)` → commit `4d2a2a0`; (3) mobile sheet table wrapped in a horizontal scroll container + hint → commit `8e61b9e` (hint + v4/v5 in the next commit).
- **Screenshots** (`screenshots/`, `read_file` reviewed): desktop EN/KO top, builder, sheet, resources, footer; mobile EN top, builder, sheet, table; print EN + KO PDFs and page PNGs.
- Temporary same-origin mobile QA wrapper `qa-mobile.html` was used for the 390 px captures and removed from the repo afterwards.
