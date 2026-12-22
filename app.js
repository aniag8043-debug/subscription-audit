/* Naengsu Studio · Micro web tool 06
 * 2027 Subscription Audit & Savings Calculator (A4)
 * 100% client-side: no network requests, no cookies, no tracking.
 */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  var LS_KEY = 'naengsu-subscription-audit-06-v1';
  var MAX_ITEMS = 20;
  var NAME_MAX = 40;
  var RATE_KRW = 1400;
  var CATS = ['streaming', 'music', 'software', 'ai', 'cloud', 'news', 'fitness', 'shopping', 'other'];
  var CAT_COLORS = {
    streaming: '#3c4c37',
    music: '#9a7434',
    software: '#6d8263',
    ai: '#984a53',
    cloud: '#5f7385',
    news: '#b08d55',
    fitness: '#8a6f52',
    shopping: '#c08087',
    other: '#a59c8c'
  };
  var CYCLES = ['monthly', 'yearly'];
  var USAGES = ['daily', 'weekly', 'rarely'];
  var VERDICTS = ['keep', 'downgrade', 'cancel'];
  var PRESETS = ['employee', 'creator'];
  var MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  var uidSeq = 0;
  function makeId() {
    uidSeq += 1;
    return 's' + uidSeq.toString(36) + Math.random().toString(36).slice(2, 6);
  }

  /* ============================================================
   *  Small helpers
   * ============================================================ */
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }
  function trimStr(v) { return (v == null ? '' : String(v)).trim(); }
  function num(v) { var n = Number(v); return isFinite(n) ? n : 0; }
  function round2(n) { return Math.round(n * 100) / 100; }
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
  function fill(tpl, map) {
    return String(tpl == null ? '' : tpl).replace(/\{(\w+)\}/g, function (m, k) {
      return Object.prototype.hasOwnProperty.call(map, k) ? String(map[k]) : m;
    });
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function currencyOf(lang) { return lang === 'ko' ? 'krw' : 'usd'; }
  function symOf(cur) { return cur === 'krw' ? '₩' : '$'; }
  function fmtMoney(n) {
    var v = num(n);
    if (state && state.currency === 'krw') {
      return '₩' + Math.round(v).toLocaleString('en-US');
    }
    return '$' + (Math.round(v * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function fmtToday(lang) {
    var d = new Date();
    if (lang === 'ko') return d.getFullYear() + '년 ' + (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
    return MONTHS_EN[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
  }
  function convertAmount(v, from, to) {
    if (v == null) return v;
    var n = Number(v); if (!isFinite(n)) return v;
    if (from === 'usd' && to === 'krw') return Math.round(n * RATE_KRW / 100) * 100;
    if (from === 'krw' && to === 'usd') return Math.round(n / RATE_KRW * 100) / 100;
    return n;
  }

  /* ============================================================
   *  i18n dictionary — ui + presets
   * ============================================================ */
  var DICT = {
    /* ---------------------------------------------------------- EN */
    en: {
      ui: {
        'meta.title': '2027 Subscription Audit & Savings Calculator — Free A4 PDF & CSV — Naengsu Studio',
        'meta.desc': 'Free in-browser subscription audit calculator: add each subscription with category, price, billing cycle, usage and a Keep · Downgrade · Cancel verdict. See monthly and annual spend, annual savings, category share and a one-page A4 sheet. Two presets, EN / 한국어 toggle with $ / ₩, JSON & CSV export. No sign-up.',

        'band.text': 'Launch Special — 50% Off Naengsu Studio Guides',
        'band.codePrefix': 'Code',
        'band.auto': 'auto-applied',

        'nav.audit': 'Audit',
        'nav.resources': 'Resources',
        'nav.hub': 'Hub ↗',
        'nav.langAria': 'Language',

        'hero.eyebrow': 'Naengsu Studio · Free micro tool 06',
        'hero.title': 'See what your subscriptions <em>really cost.</em>',
        'hero.lede': 'Add the subscriptions you pay for — name, category, price, billing cycle, how often you really use them, and a Keep · Downgrade · Cancel verdict. The page adds up your monthly and annual spend, shows how much you would save by cutting or downgrading, and breaks the cost down by category. Print one clean A4 page or export JSON and CSV. Everything stays in your browser.',
        'hero.pill1': 'Monthly & yearly billing',
        'hero.pill2': 'Keep · Downgrade · Cancel verdicts',
        'hero.pill3': 'Live monthly · annual · savings KPI',
        'hero.pill4': 'EN / 한 live toggle with $ / ₩',
        'hero.pill5': 'A4 print · JSON · CSV',
        'hero.cta1': 'Start the audit',

        'ed.kicker': '01 — Audit',
        'ed.title': 'List them once. <em>See the leaks.</em>',
        'ed.sub': 'A calm one-page subscription audit for 2027. Load a ready-made example or add your own rows — name, category, price, monthly or yearly billing, how often you use it, and your verdict. The sheet on the right updates live and prints on a single A4 page.',

        'step.profile': '1 · Audit profile',
        'f.preparedLabel': 'Prepared by',
        'f.optional': 'optional',
        'f.preparedPh': 'e.g., Minsoo Kim',
        'f.currencyNote': 'Currency follows the language toggle: EN shows $ (USD), 한 shows ₩ (KRW) — approx. ₩1,400 = $1.',

        'step.presets': '2 · Example presets',
        'ed.presetHint': 'One click fills a complete example audit — edit anything after.',

        'step.subs': '3 · Your subscriptions',
        'ed.addSub': '+ Add subscription',
        'ed.subHint': 'Up to 20 subscriptions. For a Downgrade verdict you can enter the cheaper plan’s price; leave it blank to assume 50% off.',
        'ed.reset': 'Reset',
        'ed.saved': 'Saved automatically',
        'ed.savedAt': 'Saved · {time}',
        'ed.resetAsk': 'Clear every subscription and start again with a blank audit?',
        'ed.resetToast': 'Cleared.',

        'prev.kicker': 'Live preview',
        'prev.meta': '{n} subscriptions · {m} / mo · {y} / yr',
        'prev.exportJson': 'Export JSON',
        'prev.exportCsv': 'Export CSV',
        'prev.print': '🖨️ Print / Save as PDF',

        'stats.title': 'At a glance',
        'stats.monthly': 'Monthly',
        'stats.annual': 'Annual',
        'stats.savings': 'Savings / yr',
        'stats.note': 'Current spend and the annual saving from your Cancel and Downgrade verdicts. Saved only in this browser.',

        'how.title': 'How to use it',
        'how.step1': 'Add a subscription — or load one of the two example presets — and pick a category, price and billing cycle.',
        'how.step2': 'Say how often you really use it, then choose Keep, Downgrade or Cancel. For a downgrade, the cheaper price is optional (blank = 50% off).',
        'how.step3': 'The sheet updates live: monthly and annual spend, annual savings, category share and a per-row table.',
        'how.step4': 'Print one A4 page, or export JSON / CSV to keep the numbers.',
        'how.tip': 'Print tip: turn off “Headers and footers” in your browser’s print dialogue for the cleanest page. Everything you type is saved only in this browser.',

        'done.title': 'Audited. Now cut the quiet leaks.',
        'done.sub': 'Our new 2027 Monthly Budget & Subscription Audit System turns this page into a 16-page A4 workbook with 3 CSV templates — $7 → $3.50 with LAUNCH50. Or start with the free Monday Reset pack.',
        'done.cta1': 'Audit System · $3.50 →',
        'done.cta2': 'Free Monday Reset pack →',

        'sub.nameAria': 'Subscription {n} name',
        'sub.namePh': 'Subscription name',
        'sub.catLabel': 'Category',
        'sub.usageLabel': 'Usage',
        'sub.priceLabel': 'Price',
        'sub.cycleLabel': 'Billing',
        'sub.verdictLabel': 'Verdict',
        'sub.verdictAria': 'Verdict for subscription {n}',
        'sub.delAria': 'Delete subscription {n}',
        'sub.delTitle': 'Delete',
        'sub.downLabel': 'Cheaper plan price',
        'sub.downPh': 'Leave blank = 50% off',
        'sub.calcLine': '≈ {m} / mo · {y} / yr',
        'sub.nudgeRare': 'Rarely used — consider Cancel',

        'cyc.monthly': 'Monthly',
        'cyc.yearly': 'Yearly',
        'use.daily': 'Daily',
        'use.weekly': 'Weekly',
        'use.rarely': 'Rarely',
        'verd.keep': 'Keep',
        'verd.downgrade': 'Downgrade',
        'verd.cancel': 'Cancel',

        'cat.streaming': 'Video & streaming',
        'cat.music': 'Music & audio',
        'cat.software': 'Work & creativity',
        'cat.ai': 'AI tools',
        'cat.cloud': 'Cloud & storage',
        'cat.news': 'News & reading',
        'cat.fitness': 'Health & fitness',
        'cat.shopping': 'Shopping & delivery',
        'cat.other': 'Other',

        'sheet.kicker': '2027 Subscription Audit',
        'sheet.tool': 'TOOL 06 · NAENGSU STUDIO',
        'sheet.tagLang': 'EN · $',
        'sheet.preparedBy': 'Prepared by',
        'sheet.preparedByPh': 'Name (optional)',
        'sheet.audited': 'Audited',
        'sheet.kpiMonthly': 'Monthly spend',
        'sheet.kpiAnnual': 'Annual spend',
        'sheet.kpiSavings': 'Annual savings',
        'sheet.kpiAfter': 'After audit / mo',
        'sheet.shareTitle': 'Category share',
        'sheet.shareNote': 'share of monthly spend',
        'sheet.shareAria': 'Stacked bar of monthly spend by category',
        'sheet.colNo': '#',
        'sheet.colSub': 'Subscription',
        'sheet.colBilling': 'Billing',
        'sheet.colUsage': 'Usage',
        'sheet.colVerdict': 'Verdict',
        'sheet.colMonthly': 'Monthly',
        'sheet.colAnnual': 'Annual',
        'sheet.tableHint': 'Swipe the table sideways for Monthly & Annual →',
        'sheet.total': 'Total · {n} subscriptions',
        'sheet.emptyTitle': 'No subscriptions yet',
        'sheet.emptyHint': 'Add one on the left, or load an example preset.',
        'sheet.saveLine': 'Applying {n} verdict{p} saves <strong>{s}</strong> a year — about {sm} a month. New monthly spend: {after}.',
        'sheet.saveLineZero': 'No Cancel or Downgrade verdicts yet — every subscription is marked Keep.',
        'sheet.billingMonthly': '{price} / mo',
        'sheet.billingYearly': '{price} / yr',
        'sheet.foot': 'Free Subscription Audit & Savings Calculator · estimates only',

        'toast.preset': '{name} example loaded.',
        'toast.exportJson': 'JSON exported.',
        'toast.exportCsv': 'CSV exported.',
        'toast.deleted': 'Subscription removed.',

        'csv.title': '2027 Subscription Audit',
        'csv.preparedBy': 'Prepared by',
        'csv.exported': 'Exported at',
        'csv.currency': 'Currency',
        'csv.monthly': 'Monthly spend',
        'csv.annual': 'Annual spend',
        'csv.savings': 'Annual savings',
        'csv.after': 'After-audit monthly',
        'csv.no': '#',
        'csv.name': 'Subscription',
        'csv.category': 'Category',
        'csv.price': 'Price',
        'csv.cycle': 'Billing cycle',
        'csv.usage': 'Usage',
        'csv.verdict': 'Verdict',
        'csv.monthlyEq': 'Monthly equivalent',
        'csv.annualEq': 'Annual',
        'csv.saving': 'Annual saving',
        'csv.downgradePrice': 'Downgrade monthly price',
        'csv.total': 'Total',
        'csv.cycleMonthly': 'Monthly',
        'csv.cycleYearly': 'Yearly',

        'res.kicker': '02 — Keep going',
        'res.title': 'Free to start. <em>Calm upgrades</em> if you want more.',
        'res.sub': 'Everything below is a real, live Naengsu Studio item: free browser tools and Gumroad starters, our new Subscription Audit workbook with LAUNCH50 applied, the other 50%-off guides, two live books on Amazon, and the NaengsuStudio Etsy shop through our Share & Save link.',
        'res.freeTitle': 'Free starters',
        'res.paidTitle': 'Digital guides & packs',
        'res.paidPill': '50% off',
        'res.booksTitle': 'Books & printable planners',
        'res.amazonHead': 'Live · 2',
        'res.amazonSub': 'Kindle eBook · Paperback',
        'res.etsyHead': 'Live · 7',
        'res.etsySub': 'printable PDF planners & digital packs — Share & Save link',
        'res.etsyNote': 'More planner and sticker packs are in the same shop.',
        'res.viewAmazon': 'View on Amazon',
        'res.viewEtsy': 'View on Etsy',
        'res.viewEtsyShop': 'Visit the Etsy shop',

        'free1.badge': 'Hub · All in one',
        'free1.title': 'Naengsu Studio 2027 Hub',
        'free1.desc': 'Every free tool, guide, planner and store link on one calm page.',
        'free1.cta': 'Open the hub',
        'free2.badge': 'Free tool 01 · EN / 한',
        'free2.title': '2027 AI Prompt Builder & Weekly Checklist',
        'free2.desc': 'Our first free browser tool: build work prompts and print a one-page weekly focus sheet.',
        'free2.cta': 'Open the free tool',
        'free3.badge': 'Free tool 02 · EN / 한',
        'free3.title': '2027 Habit & Goal Tracker — A4 PDF',
        'free3.desc': 'Weekly, monthly and 12-week habit sheets with a live A4 preview and JSON / CSV export.',
        'free3.cta': 'Open the free tool',
        'free4.badge': 'Free tool 03 · EN / 한',
        'free4.title': '2027 Weekly Timeblock & Meeting 3-Line Summary',
        'free4.desc': 'Block the week 08:00–20:00 and wrap any meeting in three lines — one-page A4 PDF.',
        'free4.cta': 'Open the free tool',
        'free5.badge': 'Free tool 04 · EN / 한',
        'free5.title': 'Work Email & Polite Decline Generator',
        'free5.desc': 'Six work situations and four tones — a ready-to-send subject and body in 10 seconds, printed as a clean A4 letter.',
        'free5.cta': 'Open the free tool',
        'free6.badge': 'Free tool 05 · EN / 한',
        'free6.title': '90-Day Goal & OKR Roadmap',
        'free6.desc': 'A 90-day quarter, 3 objectives × 3 key results, a 12-week Gantt matrix and one-page A4 print.',
        'free6.cta': 'Open the free tool',
        'free7.badge': 'Gumroad · $0+ · New',
        'free7.title': '2027 Monday Reset & 3-Line Meeting Summary Pack',
        'free7.desc': 'A 12-page A4 printable: a 20-minute Monday reset, weekly timeblock, 3-line meeting summary and 5 AI prompts.',
        'free7.cta': 'Get the free pack',
        'free8.badge': 'Gumroad · $0+',
        'free8.title': 'Free Starter Kit · 10 pages',
        'free8.desc': 'A sampler of the planner and prompt packs — pay $0+ and keep it.',
        'free8.cta': 'Get the free kit',
        'free9.badge': 'Notion · Free',
        'free9.title': '2027 Weekly OS — Korean Lite',
        'free9.desc': 'A one-page weekly OS plus 3 AI prompts — the Korean taster, ready to duplicate in Notion.',
        'free9.cta': 'Duplicate on Notion',

        'paid.auditFlag': 'New · 9th guide · 50% OFF',
        'paid.auditSub': '16-page A4 PDF + 3 CSV templates · English',
        'paid.auditDesc': 'The full 2027 Monthly Budget & Subscription Audit System: an annual dashboard, a monthly budget, fixed · variable · savings lines, a subscription audit with Keep · Downgrade · Cancel verdicts, a side-hustle income log and 3 CSV templates for Excel, Google Sheets or Notion.',
        'paid.auditCta': 'Get the Audit System',
        'paid.mosSub': '16-page A4 PDF + 3 CSV templates + 5 AI prompts · English',
        'paid.mosCta': 'Get the Meeting OS',
        'paid.mosDesc': 'A 16-page A4 meeting system: a 30-day meeting audit, meeting cost calculator, timeboxed agendas, a decision log, 3-line summaries and 3 CSV templates.',
        'paid.bundleBadge': 'Best value · All 6 products',
        'paid.bundleSub': '$63 value → $19.50 with LAUNCH50',
        'paid.bundleDesc': 'The Minimalist Planner, 30 AI Prompts, Second Brain & Life OS, Executive AI Prompt Bible and both kawaii planner packs — one ZIP, instant download.',
        'paid.bundleCta': 'Get the bundle',
        'paid.planSub': '30-page A4 & iPad PDF · printable',
        'paid.planDesc': 'A gentle 2027 structure: monthly spreads, weekly and daily time-blocks and habit trackers — the full-year companion to this sheet.',
        'paid.promptsSub': '38-page PDF + copy-paste Markdown',
        'paid.promptsDesc': 'Thirty copy-paste prompts for email, meetings, reports, analysis, planning and content.',
        'paid.sbSub': '46-page linked PDF + 12 databases + 12 templates · English',
        'paid.sbDesc': 'A calm Notion-style life OS: goals, projects, reviews and 9 trackers — the full-year companion to this sheet.',
        'paid.execSub': '60-page PDF + Markdown + CSV · English',
        'paid.execDesc': '50 executive-grade prompts for reports, proposals, strategy and meetings.',
        'paid.springSub': '30-page A4 colour planner + 18 transparent PNG stickers',
        'paid.springDesc': 'A seasonal 2027 planner for GoodNotes or print — January to June spreads plus 18 watercolour stickers.',
        'paid.bgSub': '50 JPG backgrounds · 30 ultrawide 16:9 + 20 square',
        'paid.bgDesc': 'Clean 4K backgrounds for slides, Notion covers and video calls — five themes with no text or watermark.',
        'paid.get': 'Get it',
        'paid.autoShort': 'applied automatically at checkout',
        'paid.allCta': 'See everything on the hub →',

        'book.am1meta': '50 prompts for reports, proposals, strategy & meetings',
        'book.am2meta': '134 pages · US Letter 8.5 × 11 · ASIN B0HX4LBDPH',
        'book.et1meta': '30 pages · A4 · print at home or on an iPad',
        'book.et2meta': '30× 16:9 + 20× 1:1 JPG · commercial use',
        'book.et3meta': 'transparent stickers · 1024 px',
        'book.et4meta': '14 pages · A4 · PDF + 3 CSV templates',

        'band2.title': 'Everything above is free. The guides keep the lights on.',
        'band2.sub': 'One-time purchases, instant download — 50% off with LAUNCH50, applied automatically through these links.',
        'band2.cta': 'See all products on the hub →',

        'quiet.title': 'A quiet corner — more from Naengsu Studio',
        'quiet.hub': 'Free web tool hub · aniag8043-debug.github.io',
        'quiet.etsy': 'Etsy shop · naengsustudio.etsy.com',
        'quiet.amazon1': 'Amazon · Executive AI Prompt Bible',
        'quiet.amazon2': 'Amazon · 2027 Minimalist Daily & Weekly Planner',
        'quiet.gumroad': 'Gumroad · Monday Reset Pack (free, $0+)',

        'footer.tagline': 'Calm 2027 systems & practical AI workflows — made in South Korea. Free micro tools, Notion templates and calm planners from one shelf.',
        'footer.ai': '<strong>AI disclosure.</strong> Naengsu Studio tools, templates, articles and this page were drafted and edited with the help of an AI assistant (Pickle AI assistant), and directed and reviewed by the publisher.',
        'footer.privacy': 'Private by design: your subscription list stays in this browser’s local storage. No account, no server, no tracking.',
        'footer.made': 'Made with care — and a little AI.'
      },
      presets: {
        employee: {
          name: 'Employee · everyday',
          blurb: 'Streaming · music · cloud · AI · gym and news',
          items: [
            { name: 'Netflix Standard', category: 'streaming', price: 15.49, cycle: 'monthly', usage: 'daily', verdict: 'keep', downgradePrice: null },
            { name: 'YouTube Premium', category: 'streaming', price: 13.99, cycle: 'monthly', usage: 'daily', verdict: 'keep', downgradePrice: null },
            { name: 'Spotify Individual', category: 'music', price: 11.99, cycle: 'monthly', usage: 'weekly', verdict: 'keep', downgradePrice: null },
            { name: 'iCloud+ 200 GB', category: 'cloud', price: 2.99, cycle: 'monthly', usage: 'daily', verdict: 'keep', downgradePrice: null },
            { name: 'Microsoft 365', category: 'software', price: 99.99, cycle: 'yearly', usage: 'daily', verdict: 'keep', downgradePrice: null },
            { name: 'ChatGPT Plus', category: 'ai', price: 20, cycle: 'monthly', usage: 'weekly', verdict: 'keep', downgradePrice: null },
            { name: 'Amazon Prime', category: 'shopping', price: 14.99, cycle: 'monthly', usage: 'weekly', verdict: 'keep', downgradePrice: null },
            { name: 'Gym membership', category: 'fitness', price: 49, cycle: 'monthly', usage: 'rarely', verdict: 'cancel', downgradePrice: null },
            { name: 'NYT All Access', category: 'news', price: 17, cycle: 'monthly', usage: 'rarely', verdict: 'downgrade', downgradePrice: 4 }
          ]
        },
        creator: {
          name: 'Creator · AI tools',
          blurb: 'AI · design · social · storage — a 9-tool stack',
          items: [
            { name: 'ChatGPT Plus', category: 'ai', price: 20, cycle: 'monthly', usage: 'daily', verdict: 'keep', downgradePrice: null },
            { name: 'Claude Pro', category: 'ai', price: 20, cycle: 'monthly', usage: 'daily', verdict: 'keep', downgradePrice: null },
            { name: 'Canva Pro', category: 'software', price: 15, cycle: 'monthly', usage: 'weekly', verdict: 'keep', downgradePrice: null },
            { name: 'CapCut Pro', category: 'software', price: 9.99, cycle: 'monthly', usage: 'weekly', verdict: 'keep', downgradePrice: null },
            { name: 'Cursor Pro', category: 'ai', price: 20, cycle: 'monthly', usage: 'weekly', verdict: 'keep', downgradePrice: null },
            { name: 'Midjourney Standard', category: 'ai', price: 30, cycle: 'monthly', usage: 'rarely', verdict: 'cancel', downgradePrice: null },
            { name: 'Adobe Creative Cloud', category: 'software', price: 59.99, cycle: 'monthly', usage: 'rarely', verdict: 'downgrade', downgradePrice: 19.99 },
            { name: 'Google One 2 TB', category: 'cloud', price: 9.99, cycle: 'monthly', usage: 'weekly', verdict: 'keep', downgradePrice: null },
            { name: 'Buffer Essentials', category: 'software', price: 6, cycle: 'monthly', usage: 'weekly', verdict: 'keep', downgradePrice: null }
          ]
        }
      }
    },

    /* ---------------------------------------------------------- KO */
    ko: {
      ui: {
        'meta.title': '2027 구독 서비스 감사·절약액 계산기 — 무료 A4 PDF·CSV — 냉수 스튜디오',
        'meta.desc': '무료 구독 감사 계산기: 구독 이름·카테고리·금액·결제 주기·사용 빈도와 유지·다운그레이드·해지 판정을 입력하면 월 지출, 연 환산 지출, 연간 절약액, 카테고리별 비중을 실시간으로 계산합니다. 직장인·크리에이터 예시 프리셋 2종, A4 한 장 인쇄/PDF, JSON·CSV 내보내기, 한국어·영어 실시간 전환. 회원가입 없음.',

        'band.text': '런칭 특가 — 냉수 스튜디오 가이드 50% 할인',
        'band.codePrefix': '코드',
        'band.auto': '자동 적용',

        'nav.audit': '감사 계산기',
        'nav.resources': '자료실',
        'nav.hub': '허브 ↗',
        'nav.langAria': '언어',

        'hero.eyebrow': '냉수 스튜디오 · 무료 마이크로 툴 06',
        'hero.title': '구독료가 실제로 <em>얼마인지</em> 보세요.',
        'hero.lede': '구독 이름, 카테고리, 금액, 결제 주기, 실제 사용 빈도와 유지·다운그레이드·해지 판정을 적어 보세요. 월 지출과 연 환산 지출, 해지·다운그레이드 시 연간 절약액, 카테고리별 비중이 실시간으로 계산됩니다. A4 한 장으로 인쇄하거나 JSON·CSV로 내보내세요. 모든 내용은 브라우저 안에만 저장됩니다.',
        'hero.pill1': '월간·연간 결제 주기',
        'hero.pill2': '유지·다운그레이드·해지 판정',
        'hero.pill3': '월 지출·연 지출·절약액 실시간 KPI',
        'hero.pill4': 'EN / 한 토글 · $ / ₩ 자동 전환',
        'hero.pill5': 'A4 인쇄 · JSON · CSV',
        'hero.cta1': '감사 시작하기',

        'ed.kicker': '01 — 감사',
        'ed.title': '한 번 나열하고, <em>새는 돈을 보세요.</em>',
        'ed.sub': '2027년을 위한 차분한 한 장 구독 감사표입니다. 준비된 예시를 불러오거나 이름·카테고리·금액·결제 주기·사용 빈도·판정을 직접 적어 보세요. 오른쪽 시트가 실시간으로 갱신되고 A4 한 장으로 인쇄됩니다.',

        'step.profile': '1 · 감사 정보',
        'f.preparedLabel': '작성자',
        'f.optional': '선택',
        'f.preparedPh': '예: 은성훈',
        'f.currencyNote': '통화는 언어에 따라 자동 전환됩니다 — EN은 $, 한은 ₩ (약 ₩1,400 = $1 기준).',

        'step.presets': '2 · 예시 프리셋',
        'ed.presetHint': '한 번 누르면 예시 감사표가 채워집니다 — 이후 자유롭게 고치세요.',

        'step.subs': '3 · 내 구독 목록',
        'ed.addSub': '+ 구독 추가',
        'ed.subHint': '최대 20개까지. 다운그레이드 판정은 더 저렴한 요금제의 월 금액을 적을 수 있고, 비워 두면 50% 절약으로 가정합니다.',
        'ed.reset': '초기화',
        'ed.saved': '자동 저장됨',
        'ed.savedAt': '저장됨 · {time}',
        'ed.resetAsk': '모든 구독을 지우고 빈 감사표로 시작할까요?',
        'ed.resetToast': '초기화했습니다.',

        'prev.kicker': '실시간 미리보기',
        'prev.meta': '구독 {n}개 · {m} / 월 · {y} / 년',
        'prev.exportJson': 'JSON 내보내기',
        'prev.exportCsv': 'CSV 내보내기',
        'prev.print': '🖨️ 인쇄 / PDF로 저장',

        'stats.title': '한눈에 보기',
        'stats.monthly': '월 지출',
        'stats.annual': '연 지출',
        'stats.savings': '연 절약액',
        'stats.note': '현재 지출과 해지·다운그레이드 판정의 연간 절약액입니다. 이 브라우저에만 저장됩니다.',

        'how.title': '사용 방법',
        'how.step1': '구독을 추가하거나 예시 프리셋 2종 중 하나를 불러오고, 카테고리·금액·결제 주기를 고릅니다.',
        'how.step2': '실제 사용 빈도를 고른 뒤 유지·다운그레이드·해지 중 판정을 선택합니다. 다운그레이드의 저렴한 요금은 선택 입력입니다(비우면 50% 절약 가정).',
        'how.step3': '오른쪽 시트가 실시간으로 갱신됩니다: 월·연 지출, 연간 절약액, 카테고리별 비중, 구독별 표.',
        'how.step4': 'A4 한 장으로 인쇄하거나 JSON·CSV로 내보내 숫자를 보관하세요.',
        'how.tip': '인쇄 팁: 브라우저 인쇄 창에서 ‘머리글 및 바닥글’을 끄면 가장 깔끔합니다. 입력한 내용은 이 브라우저에만 저장됩니다.',

        'done.title': '감사 끝. 조용히 새는 돈을 줄여 보세요.',
        'done.sub': '새로 나온 2027 월간 예산·구독 감사 시스템으로 이 페이지를 16쪽 A4 워크북과 CSV 템플릿 3종으로 이어서 쓸 수 있습니다 — $7 → LAUNCH50로 $3.50. 아니면 무료 Monday Reset 팩부터 시작해 보세요.',
        'done.cta1': '예산·구독 감사 시스템 · $3.50 →',
        'done.cta2': '무료 Monday Reset 팩 →',

        'sub.nameAria': '구독 {n} 이름',
        'sub.namePh': '구독 이름',
        'sub.catLabel': '카테고리',
        'sub.usageLabel': '사용 빈도',
        'sub.priceLabel': '금액',
        'sub.cycleLabel': '결제 주기',
        'sub.verdictLabel': '판정',
        'sub.verdictAria': '구독 {n} 판정',
        'sub.delAria': '구독 {n} 삭제',
        'sub.delTitle': '삭제',
        'sub.downLabel': '다운그레이드 후 월 금액',
        'sub.downPh': '비우면 50% 절약 가정',
        'sub.calcLine': '≈ {m} / 월 · {y} / 년',
        'sub.nudgeRare': '거의 안 씀 — 해지 검토',

        'cyc.monthly': '월간',
        'cyc.yearly': '연간',
        'use.daily': '매일',
        'use.weekly': '주 1~2회',
        'use.rarely': '거의 안 씀',
        'verd.keep': '유지',
        'verd.downgrade': '다운그레이드',
        'verd.cancel': '해지',

        'cat.streaming': '영상·스트리밍',
        'cat.music': '음악·오디오',
        'cat.software': '업무·창작 앱',
        'cat.ai': 'AI 도구',
        'cat.cloud': '클라우드·저장',
        'cat.news': '뉴스·읽기',
        'cat.fitness': '헬스·운동',
        'cat.shopping': '쇼핑·배달',
        'cat.other': '기타',

        'sheet.kicker': '2027 구독 감사 리포트',
        'sheet.tool': 'TOOL 06 · NAENGSU STUDIO',
        'sheet.tagLang': '한국어 · ₩',
        'sheet.preparedBy': '작성자',
        'sheet.preparedByPh': '이름 (선택)',
        'sheet.audited': '감사일',
        'sheet.kpiMonthly': '월 지출',
        'sheet.kpiAnnual': '연 환산 지출',
        'sheet.kpiSavings': '연간 절약액',
        'sheet.kpiAfter': '감사 후 월 지출',
        'sheet.shareTitle': '카테고리별 비중',
        'sheet.shareNote': '월 지출 기준',
        'sheet.shareAria': '카테고리별 월 지출 비중 막대',
        'sheet.colNo': '#',
        'sheet.colSub': '구독',
        'sheet.colBilling': '결제',
        'sheet.colUsage': '사용',
        'sheet.colVerdict': '판정',
        'sheet.colMonthly': '월 환산',
        'sheet.colAnnual': '연 환산',
        'sheet.tableHint': '표를 옆으로 밀어 월·연 환산을 보세요 →',
        'sheet.total': '합계 · 구독 {n}개',
        'sheet.emptyTitle': '아직 구독이 없습니다',
        'sheet.emptyHint': '왼쪽에서 추가하거나 예시 프리셋을 불러오세요.',
        'sheet.saveLine': '판정 {n}건 적용 시 연 <strong>{s}</strong> 절약 — 월 약 {sm}. 감사 후 월 지출: {after}.',
        'sheet.saveLineZero': '아직 해지·다운그레이드 판정이 없습니다 — 모든 구독이 ‘유지’로 표시되어 있습니다.',
        'sheet.billingMonthly': '{price} / 월',
        'sheet.billingYearly': '{price} / 년',
        'sheet.foot': '무료 구독 감사·절약액 계산기 · 참고용 추정치',

        'toast.preset': '{name} 예시를 불러왔습니다.',
        'toast.exportJson': 'JSON 파일을 내보냈습니다.',
        'toast.exportCsv': 'CSV 파일을 내보냈습니다.',
        'toast.deleted': '구독을 삭제했습니다.',

        'csv.title': '2027 구독 감사',
        'csv.preparedBy': '작성자',
        'csv.exported': '내보낸 시각',
        'csv.currency': '통화',
        'csv.monthly': '월 지출',
        'csv.annual': '연 환산 지출',
        'csv.savings': '연간 절약액',
        'csv.after': '감사 후 월 지출',
        'csv.no': '번호',
        'csv.name': '구독',
        'csv.category': '카테고리',
        'csv.price': '금액',
        'csv.cycle': '결제 주기',
        'csv.usage': '사용 빈도',
        'csv.verdict': '판정',
        'csv.monthlyEq': '월 환산',
        'csv.annualEq': '연 환산',
        'csv.saving': '연간 절약액',
        'csv.downgradePrice': '다운그레이드 월 금액',
        'csv.total': '합계',
        'csv.cycleMonthly': '월간',
        'csv.cycleYearly': '연간',

        'res.kicker': '02 — 계속 보기',
        'res.title': '무료로 시작하고, <em>차분한 업그레이드</em>로 이어가세요.',
        'res.sub': '아래는 모두 실제 판매·운영 중인 냉수 스튜디오 자료입니다: 무료 브라우저 툴과 검로드 무료 스타터, LAUNCH50이 적용된 새 구독 감사 워크북, 50% 할인 중인 다른 가이드, 아마존에서 판매 중인 책 2종, 그리고 Share & Save 링크로 들어가는 냉수스튜디오 Etsy 숍입니다.',
        'res.freeTitle': '무료 스타터',
        'res.paidTitle': '디지털 가이드 & 팩',
        'res.paidPill': '50% 할인',
        'res.booksTitle': '책 & 인쇄용 플래너',
        'res.amazonHead': '판매 중 · 2',
        'res.amazonSub': 'Kindle 전자책 · 종이책',
        'res.etsyHead': '판매 중 · 7',
        'res.etsySub': '인쇄용 PDF 플래너 & 디지털 팩 — Share & Save 링크',
        'res.etsyNote': '더 많은 플래너와 스티커 팩이 같은 숍에 있습니다.',
        'res.viewAmazon': '아마존에서 보기',
        'res.viewEtsy': 'Etsy에서 보기',
        'res.viewEtsyShop': 'Etsy 숍 방문',

        'free1.badge': '허브 · 모두 한곳에',
        'free1.title': '냉수 스튜디오 2027 허브',
        'free1.desc': '모든 무료 툴, 가이드, 플래너, 스토어 링크를 한 장에.',
        'free1.cta': '허브 열기',
        'free2.badge': '무료 툴 01 · EN / 한',
        'free2.title': '2027 AI 프롬프트 빌더 & 주간 체크리스트',
        'free2.desc': '첫 무료 브라우저 툴: 업무 프롬프트를 만들고 한 장 주간 집중 시트를 인쇄합니다.',
        'free2.cta': '무료 툴 열기',
        'free3.badge': '무료 툴 02 · EN / 한',
        'free3.title': '2027 습관·목표 트래커 — A4 PDF',
        'free3.desc': '주간·월간·12주 습관 시트와 실시간 A4 미리보기, JSON / CSV 내보내기.',
        'free3.cta': '무료 툴 열기',
        'free4.badge': '무료 툴 03 · EN / 한',
        'free4.title': '2027 주간 타임블록 & 회의 3줄 요약',
        'free4.desc': '08:00–20:00 주간을 블록으로 나누고 회의를 세 줄로 정리 — A4 한 장.',
        'free4.cta': '무료 툴 열기',
        'free5.badge': '무료 툴 04 · EN / 한',
        'free5.title': '업무 메일·정중한 거절문 생성기',
        'free5.desc': '업무 상황 6가지와 톤 4가지 — 10초 만에 보낼 수 있는 제목·본문, 깔끔한 A4 편지.',
        'free5.cta': '무료 툴 열기',
        'free6.badge': '무료 툴 05 · EN / 한',
        'free6.title': '90일 목표·OKR 로드맵',
        'free6.desc': '90일 분기, 목표 3개 × 핵심 결과 3개, 12주 간트 매트릭스, A4 한 장 인쇄.',
        'free6.cta': '무료 툴 열기',
        'free7.badge': '검로드 · $0+ · 신규',
        'free7.title': '2027 Monday Reset & 3줄 회의 요약 팩',
        'free7.desc': '12쪽 A4 인쇄물: 20분 Monday Reset, 주간 타임블록, 3줄 회의 요약, AI 프롬프트 5개.',
        'free7.cta': '무료 팩 받기',
        'free8.badge': '검로드 · $0+',
        'free8.title': '무료 스타터 킷 · 10쪽',
        'free8.desc': '플래너와 프롬프트 팩의 맛보기 — $0+로 받아 가세요.',
        'free8.cta': '무료 킷 받기',
        'free9.badge': '노션 · 무료',
        'free9.title': '2027 주간 OS — 한국어 Lite',
        'free9.desc': '한 장 주간 OS와 AI 프롬프트 3개 — 노션에 복제하는 한국어 맛보기.',
        'free9.cta': '노션에서 복제',

        'paid.auditFlag': '신규 · 9번째 가이드 · 50% OFF',
        'paid.auditSub': '16쪽 A4 PDF + CSV 템플릿 3종 · 영어',
        'paid.auditDesc': '2027 월간 예산·구독 감사 시스템 전체본: 연간 대시보드, 월간 예산, 고정·변동·저축 항목, 유지·다운그레이드·해지 판정이 있는 구독 감사표, 부업 수입 기록, 그리고 Excel·Google Sheets·Notion용 CSV 템플릿 3종.',
        'paid.auditCta': '감사 시스템 받기',
        'paid.mosSub': '16쪽 A4 PDF + CSV 템플릿 3종 + AI 프롬프트 5종 · 영문',
        'paid.mosCta': '회의 OS 받기',
        'paid.mosDesc': '16쪽 A4 회의 시스템: 30일 미팅 감사, 회의 비용 계산기, 타임박스 안건, 결정 로그, 3줄 요약, CSV 템플릿 3종.',
        'paid.bundleBadge': '가장 알찬 구성 · 6종 묶음',
        'paid.bundleSub': '$63 상당 → LAUNCH50로 $19.50',
        'paid.bundleDesc': '미니멀리스트 플래너, AI 프롬프트 30선, 세컨드 브레인 & 라이프 OS, Executive AI Prompt Bible, 카와이 플래너 팩 2종 — ZIP 하나, 즉시 다운로드.',
        'paid.bundleCta': '번들 받기',
        'paid.planSub': '30쪽 A4 & iPad PDF · 인쇄 가능',
        'paid.planDesc': '2027년의 차분한 구조: 월간 스프레드, 주간·일간 타임블록, 습관 트래커 — 이 시트와 함께 쓰는 1년짜리 동반자.',
        'paid.promptsSub': '38쪽 PDF + 복사용 마크다운',
        'paid.promptsDesc': '이메일, 회의, 보고서, 분석, 기획, 콘텐츠를 위한 복사·붙여넣기 프롬프트 30선.',
        'paid.sbSub': '46쪽 링크형 PDF + 데이터베이스 12개 + 템플릿 12개 · 영어',
        'paid.sbDesc': '차분한 노션 스타일 라이프 OS: 목표, 프로젝트, 리뷰, 트래커 9종 — 이 시트와 함께 쓰는 1년짜리 동반자.',
        'paid.execSub': '60쪽 PDF + 마크다운 + CSV · 영어',
        'paid.execDesc': '보고서, 제안서, 전략, 회의를 위한 임원급 프롬프트 50선.',
        'paid.springSub': '30쪽 A4 컬러 플래너 + 투명 PNG 스티커 18종',
        'paid.springDesc': 'GoodNotes 또는 인쇄용 2027 시즌 플래너 — 1월부터 6월까지의 스프레드와 수채화 스티커 18종.',
        'paid.bgSub': 'JPG 배경 50장 · 와이드 16:9 30장 + 정사각 20장',
        'paid.bgDesc': '슬라이드, 노션 커버, 화상회의용 깔끔한 4K 배경 — 글자·워터마크 없는 테마 5종.',
        'paid.get': '받기',
        'paid.autoShort': '결제 시 자동 적용',
        'paid.allCta': '허브에서 전체 보기 →',

        'book.am1meta': '보고서·제안서·전략·회의를 위한 프롬프트 50선',
        'book.am2meta': '134쪽 · US Letter 8.5 × 11 · ASIN B0HX4LBDPH',
        'book.et1meta': '30쪽 · A4 · 가정 인쇄 또는 iPad 필기',
        'book.et2meta': '16:9 30장 + 1:1 20장 JPG · 상업적 사용 가능',
        'book.et3meta': '투명 스티커 · 1024 px',
        'book.et4meta': '14쪽 · A4 · PDF + CSV 템플릿 3종',

        'band2.title': '위의 것은 모두 무료입니다. 가이드가 불을 밝혀 둡니다.',
        'band2.sub': '1회 구매, 즉시 다운로드 — LAUNCH50으로 50% 할인, 아래 링크에서 자동 적용됩니다.',
        'band2.cta': '허브에서 전체 상품 보기 →',

        'quiet.title': '조용한 모퉁이 — 냉수 스튜디오의 다른 것들',
        'quiet.hub': '무료 웹툴 허브 · aniag8043-debug.github.io',
        'quiet.etsy': 'Etsy 숍 · naengsustudio.etsy.com',
        'quiet.amazon1': '아마존 · Executive AI Prompt Bible',
        'quiet.amazon2': '아마존 · 2027 미니멀리스트 데일리 & 위클리 플래너',
        'quiet.gumroad': '검로드 · Monday Reset 팩 (무료, $0+)',

        'footer.tagline': '차분한 2027 시스템 & 실용 AI 워크플로 — 한국에서 만듭니다. 무료 마이크로 툴, 노션 템플릿, 차분한 플래너를 한 선반에.',
        'footer.ai': '<strong>AI 활용 고지.</strong> 냉수 스튜디오의 툴, 템플릿, 글, 그리고 이 페이지는 AI 비서(Pickle AI assistant)의 도움으로 초안과 편집을 거쳤으며, 발행자가 지시하고 검토했습니다.',
        'footer.privacy': '프라이버시 중심 설계: 구독 목록은 이 브라우저의 로컬 저장소에만 남습니다. 계정도, 서버도, 추적도 없습니다.',
        'footer.made': '정성껏 — 그리고 조금의 AI와 함께 만들었습니다.'
      },
      presets: {
        employee: {
          name: '개인 직장인',
          blurb: '스트리밍·음악·클라우드·AI·헬스·뉴스',
          items: [
            { name: '넷플릭스 스탠다드', category: 'streaming', price: 17000, cycle: 'monthly', usage: 'daily', verdict: 'keep', downgradePrice: null },
            { name: '유튜브 프리미엄', category: 'streaming', price: 14900, cycle: 'monthly', usage: 'daily', verdict: 'keep', downgradePrice: null },
            { name: '멜론 스트리밍', category: 'music', price: 11000, cycle: 'monthly', usage: 'weekly', verdict: 'keep', downgradePrice: null },
            { name: 'iCloud+ 200GB', category: 'cloud', price: 4400, cycle: 'monthly', usage: 'daily', verdict: 'keep', downgradePrice: null },
            { name: 'Microsoft 365', category: 'software', price: 129000, cycle: 'yearly', usage: 'daily', verdict: 'keep', downgradePrice: null },
            { name: 'ChatGPT Plus', category: 'ai', price: 29000, cycle: 'monthly', usage: 'weekly', verdict: 'keep', downgradePrice: null },
            { name: '쿠팡 와우 멤버십', category: 'shopping', price: 7890, cycle: 'monthly', usage: 'weekly', verdict: 'keep', downgradePrice: null },
            { name: '헬스장 정기권', category: 'fitness', price: 59000, cycle: 'monthly', usage: 'rarely', verdict: 'cancel', downgradePrice: null },
            { name: 'NYT 디지털 구독', category: 'news', price: 6000, cycle: 'monthly', usage: 'rarely', verdict: 'downgrade', downgradePrice: 2900 }
          ]
        },
        creator: {
          name: '1인 크리에이터 · AI 툴',
          blurb: 'AI·디자인·소셜·저장 — 9종 툴 스택',
          items: [
            { name: 'ChatGPT Plus', category: 'ai', price: 29000, cycle: 'monthly', usage: 'daily', verdict: 'keep', downgradePrice: null },
            { name: 'Claude Pro', category: 'ai', price: 29000, cycle: 'monthly', usage: 'daily', verdict: 'keep', downgradePrice: null },
            { name: 'Canva Pro', category: 'software', price: 15000, cycle: 'monthly', usage: 'weekly', verdict: 'keep', downgradePrice: null },
            { name: 'CapCut Pro', category: 'software', price: 14900, cycle: 'monthly', usage: 'weekly', verdict: 'keep', downgradePrice: null },
            { name: 'Cursor Pro', category: 'ai', price: 29000, cycle: 'monthly', usage: 'weekly', verdict: 'keep', downgradePrice: null },
            { name: 'Midjourney Standard', category: 'ai', price: 43000, cycle: 'monthly', usage: 'rarely', verdict: 'cancel', downgradePrice: null },
            { name: 'Adobe Creative Cloud', category: 'software', price: 79000, cycle: 'monthly', usage: 'rarely', verdict: 'downgrade', downgradePrice: 28000 },
            { name: 'Google One 2TB', category: 'cloud', price: 14000, cycle: 'monthly', usage: 'weekly', verdict: 'keep', downgradePrice: null },
            { name: 'Buffer Essentials', category: 'software', price: 8500, cycle: 'monthly', usage: 'weekly', verdict: 'keep', downgradePrice: null }
          ]
        }
      }
    }
  };

  /* ============================================================
   *  State
   * ============================================================ */
  var state = null;
  var saveTimer = null;
  var toastTimer = null;

  function blankItem() {
    return { id: makeId(), name: '', category: 'other', price: null, cycle: 'monthly', usage: 'weekly', verdict: 'keep', downgradePrice: null };
  }
  function blankState(lang) {
    return { lang: lang, currency: currencyOf(lang), preparedBy: '', samplePreset: null, items: [] };
  }

  function detectLang() {
    try {
      var q = (location.search.match(/[?&]lang=(ko|en)\b/i) || [])[1];
      if (q) return q.toLowerCase();
    } catch (e) { /* ignore */ }
    var nav = (navigator.language || navigator.userLanguage || 'en').toLowerCase();
    return nav.indexOf('ko') === 0 ? 'ko' : 'en';
  }

  function parsePrice(v) {
    var s = trimStr(v);
    if (s === '') return null;
    var n = Number(s);
    if (!isFinite(n) || n < 0) return null;
    return clamp(n, 0, 1000000000);
  }

  function sanitizeItem(o) {
    if (!o || typeof o !== 'object') return null;
    var price = (o.price === null || o.price === '' || o.price === undefined) ? null : Number(o.price);
    if (price !== null && (!isFinite(price) || price < 0)) price = null;
    if (price !== null) price = clamp(price, 0, 1000000000);
    var dp = (o.downgradePrice === null || o.downgradePrice === '' || o.downgradePrice === undefined) ? null : Number(o.downgradePrice);
    if (dp !== null && (!isFinite(dp) || dp < 0)) dp = null;
    if (dp !== null) dp = clamp(dp, 0, 1000000000);
    return {
      id: (typeof o.id === 'string' && o.id) ? o.id.slice(0, 24) : makeId(),
      name: typeof o.name === 'string' ? o.name.slice(0, NAME_MAX) : '',
      category: CATS.indexOf(o.category) >= 0 ? o.category : 'other',
      price: price,
      cycle: CYCLES.indexOf(o.cycle) >= 0 ? o.cycle : 'monthly',
      usage: USAGES.indexOf(o.usage) >= 0 ? o.usage : 'weekly',
      verdict: VERDICTS.indexOf(o.verdict) >= 0 ? o.verdict : 'keep',
      downgradePrice: dp
    };
  }

  function presetItems(id, lang) {
    var p = DICT[lang || state.lang].presets[id];
    if (!p) return [];
    return p.items.map(function (x) {
      return {
        id: makeId(), name: x.name, category: x.category, price: x.price,
        cycle: x.cycle, usage: x.usage, verdict: x.verdict,
        downgradePrice: (x.downgradePrice == null ? null : x.downgradePrice)
      };
    });
  }

  function loadState() {
    var lang = detectLang();
    var s = blankState(lang);
    var raw = null;
    try { raw = localStorage.getItem(LS_KEY); } catch (e) { raw = null; }
    if (raw) {
      try {
        var o = JSON.parse(raw);
        if (o && typeof o === 'object') {
          if (o.lang === 'ko' || o.lang === 'en') s.lang = o.lang;
          s.currency = currencyOf(s.lang);
          if (typeof o.preparedBy === 'string') s.preparedBy = o.preparedBy.slice(0, NAME_MAX);
          if (PRESETS.indexOf(o.samplePreset) >= 0) s.samplePreset = o.samplePreset;
          if (Array.isArray(o.items)) {
            var its = [];
            for (var i = 0; i < Math.min(o.items.length, MAX_ITEMS); i++) {
              var it = sanitizeItem(o.items[i]);
              if (it) its.push(it);
            }
            var storedCur = (o.currency === 'krw' || o.currency === 'usd') ? o.currency : s.currency;
            if (storedCur !== s.currency) {
              its.forEach(function (x) {
                if (x.price != null) x.price = convertAmount(x.price, storedCur, s.currency);
                if (x.downgradePrice != null) x.downgradePrice = convertAmount(x.downgradePrice, storedCur, s.currency);
              });
            }
            s.items = its;
            return s;
          }
        }
      } catch (e) { /* fall through to the first-visit example */ }
    }
    // First visit: pre-fill the Employee example in the detected language.
    s.items = presetItems('employee', s.lang);
    s.samplePreset = 'employee';
    return s;
  }

  function saveState() {
    try {
      var copy = {
        lang: state.lang, currency: state.currency, preparedBy: state.preparedBy,
        samplePreset: state.samplePreset, items: state.items
      };
      localStorage.setItem(LS_KEY, JSON.stringify(copy));
    } catch (e) { /* storage may be blocked */ }
    markSaved();
  }
  function scheduleSave() {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(function () { saveTimer = null; saveState(); }, 250);
  }
  function markSaved() {
    var now = new Date();
    var hh = pad2(now.getHours()), mm = pad2(now.getMinutes());
    var ui = DICT[state.lang].ui;
    var el = $('#saveText');
    if (el) el.textContent = fill(ui['ed.savedAt'], { time: hh + ':' + mm });
  }

  /* ============================================================
   *  Derived numbers
   * ============================================================ */
  function monthlyOf(it) {
    var p = (it.price == null ? 0 : num(it.price));
    return it.cycle === 'yearly' ? p / 12 : p;
  }
  function annualOf(it) {
    var p = (it.price == null ? 0 : num(it.price));
    return it.cycle === 'yearly' ? p : p * 12;
  }
  function savingsOf(it) {
    var a = annualOf(it);
    if (it.verdict === 'cancel') return a;
    if (it.verdict === 'downgrade') {
      var dp = (it.downgradePrice == null ? null : num(it.downgradePrice));
      var newAnnual = (dp !== null) ? dp * 12 : a * 0.5;
      return Math.max(0, a - Math.min(a, newAnnual));
    }
    return 0;
  }
  function calcTotals() {
    var monthly = 0, annual = 0, savings = 0, verdictCount = 0;
    var byCat = {};
    CATS.forEach(function (c) { byCat[c] = 0; });
    state.items.forEach(function (it) {
      var m = monthlyOf(it), a = annualOf(it), sv = savingsOf(it);
      monthly += m; annual += a; savings += sv;
      byCat[it.category] = (byCat[it.category] || 0) + m;
      if (it.verdict !== 'keep') verdictCount += 1;
    });
    var share = [];
    Object.keys(byCat).forEach(function (k) {
      if (byCat[k] > 0) {
        share.push({ key: k, label: DICT[state.lang].ui['cat.' + k], monthly: byCat[k], share: monthly > 0 ? (byCat[k] / monthly * 100) : 0 });
      }
    });
    share.sort(function (a, b) { return b.monthly - a.monthly; });
    return {
      monthly: monthly, annual: annual, savings: savings,
      savingsMonthly: savings / 12,
      afterMonthly: Math.max(0, monthly - savings / 12),
      afterAnnual: Math.max(0, annual - savings),
      verdictCount: verdictCount, share: share
    };
  }
  function findItem(id) {
    for (var i = 0; i < state.items.length; i++) {
      if (state.items[i].id === id) return state.items[i];
    }
    return null;
  }

  /* ============================================================
   *  i18n application (static page text)
   * ============================================================ */
  function applyLang() {
    var lang = state.lang;
    var ui = DICT[lang].ui;
    document.documentElement.lang = lang;
    document.title = ui['meta.title'];
    var md = $('#metaDesc');
    if (md) md.setAttribute('content', ui['meta.desc']);

    $$('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (ui[k] != null) el.textContent = ui[k];
    });
    $$('[data-i18n-html]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-html');
      if (ui[k] != null) el.innerHTML = ui[k];
    });
    $$('[data-i18n-ph]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-ph');
      if (ui[k] != null) el.setAttribute('placeholder', ui[k]);
    });
    $$('[data-i18n-aria]').forEach(function (el) {
      var k = el.getAttribute('data-i18n-aria');
      if (ui[k] != null) el.setAttribute('aria-label', ui[k]);
    });
    $$('.lang-toggle button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang ? 'true' : 'false');
    });
    $$('[data-preset]').forEach(function (b) {
      var p = b.getAttribute('data-preset');
      var pd = DICT[lang].presets[p];
      if (!pd) return;
      var n = b.querySelector('.p-name'); if (n) n.textContent = pd.name;
      var bl = b.querySelector('.p-blurb'); if (bl) bl.textContent = pd.blurb;
      b.setAttribute('aria-label', pd.name + ' — ' + pd.blurb);
    });
    var st = $('#saveText');
    if (st) st.textContent = ui['ed.saved'];
  }

  /* ============================================================
   *  Controls (dynamic subscription rows)
   * ============================================================ */
  function catOptions(selected) {
    var ui = DICT[state.lang].ui;
    return CATS.map(function (c) {
      return '<option value="' + c + '"' + (c === selected ? ' selected' : '') + '>' + esc(ui['cat.' + c]) + '</option>';
    }).join('');
  }
  function cycleOptions(selected) {
    var ui = DICT[state.lang].ui;
    return CYCLES.map(function (c) {
      return '<option value="' + c + '"' + (c === selected ? ' selected' : '') + '>' + esc(ui['cyc.' + c]) + '</option>';
    }).join('');
  }
  function usageOptions(selected) {
    var ui = DICT[state.lang].ui;
    return USAGES.map(function (c) {
      return '<option value="' + c + '"' + (c === selected ? ' selected' : '') + '>' + esc(ui['use.' + c]) + '</option>';
    }).join('');
  }
  function verdictButtons(verdict, n) {
    var ui = DICT[state.lang].ui;
    return VERDICTS.map(function (v) {
      return '<button type="button" data-verdict="' + v + '" aria-pressed="' + (v === verdict ? 'true' : 'false') + '">' + esc(ui['verd.' + v]) + '</button>';
    }).join('');
  }
  function itemCardHtml(it, i) {
    var ui = DICT[state.lang].ui;
    var n = i + 1;
    var idx = pad2(n);
    var sym = symOf(state.currency);
    var step = state.currency === 'usd' ? '0.01' : '100';
    var priceLabel = ui['sub.priceLabel'] + ' (' + sym + ')';
    var downLabel = ui['sub.downLabel'] + ' (' + sym + ')';
    var priceVal = it.price == null ? '' : String(it.price);
    var downVal = it.downgradePrice == null ? '' : String(it.downgradePrice);
    var nudgeShow = (it.usage === 'rarely' && it.verdict === 'keep');
    var h = '';
    h += '<div class="sub-card" data-id="' + esc(it.id) + '">';
    h += '<div class="sub-head">'
      + '<span class="sub-idx" aria-hidden="true">' + idx + '</span>'
      + '<input class="text-input sub-name" type="text" maxlength="' + NAME_MAX + '" autocomplete="off" data-f="name" aria-label="' + esc(fill(ui['sub.nameAria'], { n: n })) + '" placeholder="' + esc(ui['sub.namePh']) + '" value="' + esc(it.name) + '">'
      + '<button class="icon-btn" type="button" data-act="del" aria-label="' + esc(fill(ui['sub.delAria'], { n: n })) + '" title="' + esc(ui['sub.delTitle']) + '">×</button>'
      + '</div>';

    h += '<div class="sub-grid2">'
      + '<label class="fld"><span class="field-label">' + esc(ui['sub.catLabel']) + '</span><select class="select-input" data-f="category" aria-label="' + esc(fill(ui['sub.catLabel'], { n: n })) + ' ' + n + '">' + catOptions(it.category) + '</select></label>'
      + '<label class="fld"><span class="field-label">' + esc(ui['sub.usageLabel']) + '</span><select class="select-input" data-f="usage" aria-label="' + esc(ui['sub.usageLabel'] + ' ' + n) + '">' + usageOptions(it.usage) + '</select></label>'
      + '</div>';

    h += '<div class="sub-grid2">'
      + '<label class="fld"><span class="field-label">' + esc(priceLabel) + '</span><input class="text-input sub-price" type="number" min="0" step="' + step + '" inputmode="decimal" data-f="price" aria-label="' + esc(ui['sub.priceLabel'] + ' ' + n) + '" placeholder="0" value="' + esc(priceVal) + '"></label>'
      + '<label class="fld"><span class="field-label">' + esc(ui['sub.cycleLabel']) + '</span><select class="select-input" data-f="cycle" aria-label="' + esc(ui['sub.cycleLabel'] + ' ' + n) + '">' + cycleOptions(it.cycle) + '</select></label>'
      + '</div>';

    h += '<div class="fld"><span class="field-label">' + esc(ui['sub.verdictLabel']) + '</span>'
      + '<div class="verdict-seg" role="group" aria-label="' + esc(fill(ui['sub.verdictAria'], { n: n })) + '">' + verdictButtons(it.verdict, n) + '</div></div>';

    h += '<div class="sub-down"' + (it.verdict === 'downgrade' ? '' : ' hidden') + '>'
      + '<label class="fld"><span class="field-label">' + esc(downLabel) + '</span><input class="text-input" type="number" min="0" step="' + step + '" inputmode="decimal" data-f="downgradePrice" aria-label="' + esc(downLabel + ' ' + n) + '" placeholder="' + esc(ui['sub.downPh']) + '" value="' + esc(downVal) + '"></label>'
      + '</div>';

    h += '<div class="sub-foot">'
      + '<span class="sub-calc" data-role="calc">' + esc(fill(ui['sub.calcLine'], { m: fmtMoney(monthlyOf(it)), y: fmtMoney(annualOf(it)) })) + '</span>'
      + '<span class="sub-nudge"' + (nudgeShow ? '' : ' hidden') + '>' + esc(ui['sub.nudgeRare']) + '</span>'
      + '</div>';

    h += '</div>';
    return h;
  }

  function syncSubCount() {
    var cnt = $('#subCount');
    if (cnt) cnt.textContent = state.items.length + ' / ' + MAX_ITEMS;
    var addBtn = $('#addSubBtn');
    if (addBtn) addBtn.disabled = state.items.length >= MAX_ITEMS;
  }
  function syncPresetButtons() {
    $$('[data-preset]').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-preset') === state.samplePreset ? 'true' : 'false');
    });
  }
  function rebuildControls() {
    var list = $('#subList');
    if (list) {
      var html = '';
      state.items.forEach(function (it, i) { html += itemCardHtml(it, i); });
      list.innerHTML = html;
    }
    syncSubCount();
    syncPresetButtons();
  }
  function updateCardCalc(card, it) {
    var ui = DICT[state.lang].ui;
    var calc = $('[data-role="calc"]', card);
    if (calc) calc.textContent = fill(ui['sub.calcLine'], { m: fmtMoney(monthlyOf(it)), y: fmtMoney(annualOf(it)) });
    var nudge = $('.sub-nudge', card);
    if (nudge) {
      var show = (it.usage === 'rarely' && it.verdict === 'keep');
      nudge.hidden = !show;
      if (show) nudge.textContent = ui['sub.nudgeRare'];
    }
    var down = $('.sub-down', card);
    if (down) down.hidden = it.verdict !== 'downgrade';
  }

  /* ============================================================
   *  The sheet (live preview + A4 print page)
   * ============================================================ */
  function renderSheet() {
    var lang = state.lang;
    var ui = DICT[lang].ui;
    var t = calcTotals();
    var h = '';

    h += '<header class="sheet-top">'
      + '<div class="sheet-brand"><span class="sheet-kicker">' + esc(ui['sheet.kicker']) + '</span><span class="sheet-tool">' + esc(ui['sheet.tool']) + '</span></div>'
      + '<div class="sheet-tags"><span class="sheet-tag">2027</span><span class="sheet-tag gold">' + esc(ui['sheet.tagLang']) + '</span></div>'
      + '</header>';

    var prepared = trimStr(state.preparedBy);
    h += '<div class="sheet-by">'
      + '<span class="sb-item"><span class="k">' + esc(ui['sheet.preparedBy']) + '</span>'
      + (prepared ? '<span class="v">' + esc(prepared) + '</span>' : '<span class="v is-empty">' + esc(ui['sheet.preparedByPh']) + '</span>')
      + '</span>'
      + '<span class="sb-item"><span class="k">' + esc(ui['sheet.audited']) + '</span><span class="v">' + esc(fmtToday(lang)) + '</span></span>'
      + '</div>';

    h += '<div class="sheet-kpis">'
      + '<div class="kpi"><span class="kpi-label">' + esc(ui['sheet.kpiMonthly']) + '</span><span class="kpi-num">' + esc(fmtMoney(t.monthly)) + '</span></div>'
      + '<div class="kpi"><span class="kpi-label">' + esc(ui['sheet.kpiAnnual']) + '</span><span class="kpi-num">' + esc(fmtMoney(t.annual)) + '</span></div>'
      + '<div class="kpi kpi-save"><span class="kpi-label">' + esc(ui['sheet.kpiSavings']) + '</span><span class="kpi-num">' + esc(fmtMoney(t.savings)) + '</span></div>'
      + '<div class="kpi"><span class="kpi-label">' + esc(ui['sheet.kpiAfter']) + '</span><span class="kpi-num">' + esc(fmtMoney(t.afterMonthly)) + '</span></div>'
      + '</div>';

    if (!state.items.length) {
      h += '<div class="sheet-empty"><p class="se-title">' + esc(ui['sheet.emptyTitle']) + '</p>'
        + '<p class="se-hint">' + esc(ui['sheet.emptyHint']) + '</p></div>';
    } else {
      /* --- Category share --- */
      h += '<section class="share-block">'
        + '<div class="share-head"><h3 class="share-title">' + esc(ui['sheet.shareTitle']) + '</h3>'
        + '<span class="share-note-sm">' + esc(ui['sheet.shareNote']) + '</span></div>'
        + '<div class="share-bar" role="img" aria-label="' + esc(ui['sheet.shareAria']) + '">';
      t.share.forEach(function (c) {
        if (c.monthly <= 0) return;
        var tip = c.label + ' · ' + fmtMoney(c.monthly) + ' · ' + Math.round(c.share) + '%';
        h += '<span class="share-seg" style="width:' + c.share.toFixed(2) + '%;background:' + CAT_COLORS[c.key] + '" title="' + esc(tip) + '"></span>';
      });
      h += '</div><ul class="share-legend">';
      t.share.forEach(function (c) {
        if (c.monthly <= 0) return;
        h += '<li class="share-item">'
          + '<span class="share-dot" style="background:' + CAT_COLORS[c.key] + '" aria-hidden="true"></span>'
          + '<span class="share-name">' + esc(c.label) + '</span>'
          + '<span class="share-val">' + esc(fmtMoney(c.monthly) + ' · ' + Math.round(c.share) + '%') + '</span>'
          + '</li>';
      });
      h += '</ul></section>';

      /* --- Subscription table --- */
      h += '<p class="table-hint" aria-hidden="true">' + esc(ui['sheet.tableHint']) + '</p>';
      h += '<div class="table-scroll"><table class="subtable"><thead><tr>'
        + '<th class="c-no" scope="col">' + esc(ui['sheet.colNo']) + '</th>'
        + '<th class="c-sub" scope="col">' + esc(ui['sheet.colSub']) + '</th>'
        + '<th class="c-bill" scope="col">' + esc(ui['sheet.colBilling']) + '</th>'
        + '<th class="c-use" scope="col">' + esc(ui['sheet.colUsage']) + '</th>'
        + '<th class="c-verdict" scope="col">' + esc(ui['sheet.colVerdict']) + '</th>'
        + '<th class="c-num" scope="col">' + esc(ui['sheet.colMonthly']) + '</th>'
        + '<th class="c-num" scope="col">' + esc(ui['sheet.colAnnual']) + '</th>'
        + '</tr></thead><tbody>';
      state.items.forEach(function (it, i) {
        var nm = trimStr(it.name);
        var bill = it.cycle === 'yearly'
          ? fill(ui['sheet.billingYearly'], { price: fmtMoney(num(it.price)) })
          : fill(ui['sheet.billingMonthly'], { price: fmtMoney(num(it.price)) });
        h += '<tr>'
          + '<td class="c-no">' + pad2(i + 1) + '</td>'
          + '<td class="c-sub"><span class="st-name' + (nm ? '' : ' is-placeholder') + '">' + esc(nm || ui['sub.namePh']) + '</span><span class="st-cat">' + esc(ui['cat.' + it.category]) + '</span></td>'
          + '<td class="c-bill">' + esc(bill) + '</td>'
          + '<td class="c-use"><span class="u-chip u-' + it.usage + '">' + esc(ui['use.' + it.usage]) + '</span></td>'
          + '<td class="c-verdict"><span class="v-chip v-' + it.verdict + '">' + esc(ui['verd.' + it.verdict]) + '</span></td>'
          + '<td class="c-num">' + esc(fmtMoney(monthlyOf(it))) + '</td>'
          + '<td class="c-num">' + esc(fmtMoney(annualOf(it))) + '</td>'
          + '</tr>';
      });
      h += '</tbody><tfoot><tr>'
        + '<td class="t-label" colspan="5">' + esc(fill(ui['sheet.total'], { n: state.items.length })) + '</td>'
        + '<td class="c-num">' + esc(fmtMoney(t.monthly)) + '</td>'
        + '<td class="c-num">' + esc(fmtMoney(t.annual)) + '</td>'
        + '</tr></tfoot></table></div>';

      /* --- Savings line --- */
      if (t.verdictCount > 0) {
        var plural = t.verdictCount === 1 ? '' : 's';
        h += '<div class="sheet-saveline is-active"><span class="ss-mark" aria-hidden="true">↓</span><span>'
          + fill(ui['sheet.saveLine'], {
            n: t.verdictCount, p: plural,
            s: fmtMoney(t.savings),
            sm: fmtMoney(t.savingsMonthly),
            after: fmtMoney(t.afterMonthly)
          }) + '</span></div>';
      } else {
        h += '<div class="sheet-saveline is-zero"><span>' + esc(ui['sheet.saveLineZero']) + '</span></div>';
      }
    }

    h += '<footer class="sheet-foot"><span>Naengsu Studio · ' + esc(ui['sheet.foot']) + '</span><span>aniag8043-debug.github.io/subscription-audit</span></footer>';

    var inner = $('#sheetInner');
    if (inner) inner.innerHTML = h;
  }

  function updateStats() {
    var t = calcTotals();
    var sm = $('#statMonthly'); if (sm) sm.textContent = fmtMoney(t.monthly);
    var sa = $('#statAnnual'); if (sa) sa.textContent = fmtMoney(t.annual);
    var ss = $('#statSave'); if (ss) ss.textContent = fmtMoney(t.savings);
  }
  function updatePreviewMeta() {
    var el = $('#previewMeta');
    if (!el) return;
    var ui = DICT[state.lang].ui;
    var t = calcTotals();
    el.textContent = fill(ui['prev.meta'], { n: state.items.length, m: fmtMoney(t.monthly), y: fmtMoney(t.annual) });
  }
  function renderAll() {
    renderSheet();
    updateStats();
    updatePreviewMeta();
    syncSubCount();
  }

  /* ============================================================
   *  Actions
   * ============================================================ */
  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }
  function clearSample() {
    if (state.samplePreset) {
      state.samplePreset = null;
      syncPresetButtons();
    }
  }

  function applyPreset(id) {
    var p = DICT[state.lang].presets[id];
    if (!p) return;
    state.items = presetItems(id);
    state.samplePreset = id;
    rebuildControls();
    renderAll();
    saveState();
    toast(fill(DICT[state.lang].ui['toast.preset'], { name: p.name }));
  }

  function addItem() {
    if (state.items.length >= MAX_ITEMS) return;
    state.items.push(blankItem());
    clearSample();
    rebuildControls();
    renderAll();
    saveState();
    var cards = $$('#subList .sub-card');
    var last = cards[cards.length - 1];
    if (last) { var inp = last.querySelector('.sub-name'); if (inp) inp.focus(); }
  }

  function removeItem(id) {
    var i = -1;
    for (var k = 0; k < state.items.length; k++) { if (state.items[k].id === id) { i = k; break; } }
    if (i < 0) return;
    state.items.splice(i, 1);
    clearSample();
    rebuildControls();
    renderAll();
    saveState();
    toast(DICT[state.lang].ui['toast.deleted']);
  }

  function resetAll() {
    var ui = DICT[state.lang].ui;
    if (!window.confirm(ui['ed.resetAsk'])) return;
    state.items = [];
    state.preparedBy = '';
    state.samplePreset = null;
    var pi = $('#preparedInput'); if (pi) pi.value = '';
    rebuildControls();
    renderAll();
    saveState();
    toast(ui['ed.resetToast']);
  }

  function setLang(l) {
    if (l !== 'en' && l !== 'ko') return;
    if (state.lang === l) return;
    var newCur = currencyOf(l);
    var oldCur = state.currency;
    state.lang = l;
    if (oldCur !== newCur) {
      if (state.samplePreset) {
        state.items = presetItems(state.samplePreset);
      } else {
        state.items.forEach(function (it) {
          if (it.price != null) it.price = convertAmount(it.price, oldCur, newCur);
          if (it.downgradePrice != null) it.downgradePrice = convertAmount(it.downgradePrice, oldCur, newCur);
        });
      }
      state.currency = newCur;
    }
    applyLang();
    rebuildControls();
    renderAll();
    saveState();
  }

  /* ============================================================
   *  Export (JSON / CSV) — pure browser Blob download
   * ============================================================ */
  function download(name, text, mime) {
    try {
      var blob = new Blob([text], { type: mime });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = name; a.rel = 'noopener';
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        if (a.parentNode) a.parentNode.removeChild(a);
        URL.revokeObjectURL(url);
      }, 600);
    } catch (e) { /* ignore */ }
  }

  function exportBaseName() {
    var dt = new Date();
    return 'subscription-audit-' + dt.getFullYear() + '-' + pad2(dt.getMonth() + 1) + '-' + pad2(dt.getDate());
  }

  function exportJson() {
    var ui = DICT[state.lang].ui;
    var t = calcTotals();
    var payload = {
      tool: 'Naengsu Studio · 2027 Subscription Audit & Savings Calculator',
      version: 1,
      exportedAt: new Date().toISOString(),
      language: state.lang,
      currency: state.currency === 'krw' ? 'KRW' : 'USD',
      exchangeRate: { krwPerUsd: RATE_KRW },
      preparedBy: state.preparedBy,
      samplePreset: state.samplePreset,
      totals: {
        monthlySpend: round2(t.monthly),
        annualSpend: round2(t.annual),
        annualSavings: round2(t.savings),
        monthlySavings: round2(t.savingsMonthly),
        afterAuditMonthly: round2(t.afterMonthly),
        afterAuditAnnual: round2(t.afterAnnual),
        verdictsSaving: t.verdictCount,
        categoryShare: t.share.map(function (c) {
          return { category: c.key, label: c.label, monthly: round2(c.monthly), sharePct: Math.round(c.share * 10) / 10 };
        })
      },
      subscriptions: state.items.map(function (it, i) {
        return {
          index: i + 1,
          name: it.name,
          category: it.category,
          categoryLabel: ui['cat.' + it.category],
          price: it.price,
          cycle: it.cycle,
          usage: it.usage,
          verdict: it.verdict,
          downgradeMonthlyPrice: it.downgradePrice,
          monthlyEquivalent: round2(monthlyOf(it)),
          annual: round2(annualOf(it)),
          annualSaving: round2(savingsOf(it))
        };
      })
    };
    download(exportBaseName() + '.json', JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
    toast(ui['toast.exportJson']);
  }

  function csvCell(v) {
    var s = v == null ? '' : String(v);
    if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function buildCsv() {
    var ui = DICT[state.lang].ui;
    var t = calcTotals();
    var rows = [];
    rows.push([ui['csv.title']]);
    rows.push([ui['csv.preparedBy'], state.preparedBy]);
    rows.push([ui['csv.exported'], new Date().toISOString()]);
    rows.push([ui['csv.currency'], state.currency === 'krw' ? 'KRW' : 'USD']);
    rows.push([ui['csv.monthly'], round2(t.monthly)]);
    rows.push([ui['csv.annual'], round2(t.annual)]);
    rows.push([ui['csv.savings'], round2(t.savings)]);
    rows.push([ui['csv.after'], round2(t.afterMonthly)]);
    rows.push([]);
    rows.push([
      ui['csv.no'], ui['csv.name'], ui['csv.category'], ui['csv.cycle'], ui['csv.price'],
      ui['csv.usage'], ui['csv.verdict'], ui['csv.monthlyEq'], ui['csv.annualEq'],
      ui['csv.saving'], ui['csv.downgradePrice']
    ]);
    state.items.forEach(function (it, i) {
      rows.push([
        String(i + 1), it.name, ui['cat.' + it.category],
        it.cycle === 'yearly' ? ui['csv.cycleYearly'] : ui['csv.cycleMonthly'],
        it.price == null ? '' : it.price,
        ui['use.' + it.usage], ui['verd.' + it.verdict],
        round2(monthlyOf(it)), round2(annualOf(it)), round2(savingsOf(it)),
        it.downgradePrice == null ? '' : it.downgradePrice
      ]);
    });
    rows.push([ui['csv.total'], '', '', '', '', '', '', round2(t.monthly), round2(t.annual), round2(t.savings), '']);
    return '\uFEFF' + rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n') + '\r\n';
  }

  function exportCsv() {
    download(exportBaseName() + '.csv', buildCsv(), 'text/csv;charset=utf-8');
    toast(DICT[state.lang].ui['toast.exportCsv']);
  }

  /* ============================================================
   *  Events
   * ============================================================ */
  function onListInput(e) {
    var t = e.target;
    if (!t || !t.getAttribute) return;
    var f = t.getAttribute('data-f');
    if (!f) return;
    var card = t.closest ? t.closest('.sub-card') : null;
    if (!card) return;
    var it = findItem(card.getAttribute('data-id'));
    if (!it) return;

    if (f === 'name') it.name = String(t.value || '').slice(0, NAME_MAX);
    else if (f === 'price') it.price = parsePrice(t.value);
    else if (f === 'downgradePrice') it.downgradePrice = parsePrice(t.value);
    else return;

    clearSample();
    updateCardCalc(card, it);
    renderAll();
    scheduleSave();
  }

  function onListChange(e) {
    var t = e.target;
    if (!t || !t.getAttribute) return;
    var f = t.getAttribute('data-f');
    if (!f) return;
    var card = t.closest ? t.closest('.sub-card') : null;
    if (!card) return;
    var it = findItem(card.getAttribute('data-id'));
    if (!it) return;

    if (f === 'category' && CATS.indexOf(t.value) >= 0) it.category = t.value;
    else if (f === 'usage' && USAGES.indexOf(t.value) >= 0) it.usage = t.value;
    else if (f === 'cycle' && CYCLES.indexOf(t.value) >= 0) it.cycle = t.value;
    else return;

    clearSample();
    updateCardCalc(card, it);
    renderAll();
    scheduleSave();
  }

  function onListClick(e) {
    var t = e.target.closest ? e.target.closest('[data-verdict], [data-act="del"]') : null;
    if (!t) return;
    var card = t.closest('.sub-card');
    if (!card) return;
    var it = findItem(card.getAttribute('data-id'));
    if (!it) return;

    if (t.getAttribute('data-act') === 'del') {
      removeItem(it.id);
      return;
    }
    var v = t.getAttribute('data-verdict');
    if (VERDICTS.indexOf(v) < 0) return;
    it.verdict = v;
    clearSample();
    $$('[data-verdict]', card).forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-verdict') === v ? 'true' : 'false');
    });
    updateCardCalc(card, it);
    renderAll();
    scheduleSave();
  }

  function init() {
    state = loadState();

    applyLang();
    rebuildControls();
    var pi = $('#preparedInput');
    if (pi) pi.value = state.preparedBy;
    renderAll();

    // language toggle
    $$('.lang-toggle button').forEach(function (b) {
      b.addEventListener('click', function () { setLang(b.getAttribute('data-lang')); });
    });

    // prepared by
    if (pi) pi.addEventListener('input', function () {
      state.preparedBy = pi.value.slice(0, NAME_MAX);
      renderSheet();
      scheduleSave();
    });

    // presets
    $$('#presetGrid [data-preset]').forEach(function (b) {
      b.addEventListener('click', function () { applyPreset(b.getAttribute('data-preset')); });
    });

    // subscription list
    var list = $('#subList');
    if (list) {
      list.addEventListener('input', onListInput);
      list.addEventListener('change', onListChange);
      list.addEventListener('click', onListClick);
    }
    var addBtn = $('#addSubBtn');
    if (addBtn) addBtn.addEventListener('click', addItem);
    var resetBtn = $('#resetBtn');
    if (resetBtn) resetBtn.addEventListener('click', resetAll);

    // export + print
    var ej = $('#exportJsonBtn'); if (ej) ej.addEventListener('click', exportJson);
    var ec = $('#exportCsvBtn'); if (ec) ec.addEventListener('click', exportCsv);
    var pb = $('#printBtn'); if (pb) pb.addEventListener('click', function () { window.print(); });
    var hpb = $('#heroPrintBtn'); if (hpb) hpb.addEventListener('click', function () { window.print(); });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
