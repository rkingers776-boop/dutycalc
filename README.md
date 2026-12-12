# DutyCalc Online — Global Customs Duty & Landed Cost Platform

**Know your true landed cost before you ship.** Free, browser-local customs duty, VAT, and landed cost calculators covering 45 international trade corridors. No accounts, no tracking — all computation runs in your browser.

🌐 **Live site:** [dutycalc.online](https://www.dutycalc.online/)  
📦 **GitHub Pages mirror:** [rkingers776-boop.github.io/dutycalc](https://rkingers776-boop.github.io/dutycalc/)

---

## What This Is

DutyCalc is a suite of **106 static HTML pages (105 in sitemap.xml)** that answer the single hardest question in international trade: *"What will this actually cost me, door-to-door, after all duties, taxes, and fees?"*

Each tool targets a specific trade lane or product category. Pick your lane, enter your numbers, see the real landed cost instantly — no spreadsheets, no customs broker quotes, no government portal logins.

Rates are verified against 2026 tariff schedules (HTSUS, TARIC, UK Global Tariff, and major FTA preference regimes).

---

## Tools by Category

### 📐 Calculators & Estimators

| Tool | Description |
|------|-------------|
| [Import Duty Calculator](import-duty-calculator.html) | Estimate customs duty by HS chapter — pure duty, no VAT |
| [Tariff Rate Calculator](tariff-calculator.html) | MFN, Section 301, and FTA rates by HS code across 6 markets |
| [Landed Cost Calculator](landed-cost-calculator.html) | CIF + customs duty + VAT + fees = true total import cost |
| [VAT & GST Calculator](vat-calculator.html) | Import tax on duty-paid CIF across 7 markets |
| [HS Code Duty Estimator](hscode-duty-estimator.html) | Global HS code lookup with duty rate estimation |
| [De Minimis Checker](de-minimis-checker.html) | Which countries tax your shipment at your declared value? |
| [Customs Bond Calculator](customs-bond-calculator.html) | Single-entry vs continuous bond — required bond amount and annual cost |
| [Sourcing Comparison](sourcing-comparison.html) | Side-by-side landed cost comparison between two origins |

### 📘 US Import Guides

| Guide | Coverage |
|-------|----------|
| [US Import Customs Guide](us-import-customs-guide.html) | Section 321, Type 86, MFN + 301 tariffs, customs bonds |
| [US Import Duty Layers Guide](us-import-duty-layers-guide.html) | MFN + Section 301 + AD/CVD + Section 232 + fees stacked |
| [Section 301 China Tariffs Guide](section-301-china-tariffs-guide.html) | 2026 rates, all lists, what importers actually pay |
| [Section 122 Tariffs Guide](section-122-tariffs-guide.html) | July 2026 expiration analysis for US importers |
| [Section 321 De Minimis Reform 2026](section-321-de-minimis-reform-2026.html) | China package tax changes — full breakdown |
| [Anti-Dumping Duties Guide](anti-dumping-duties-guide.html) | AD/CVD field guide for US importers |
| [Incoterms 2020 & Import Duty](incoterms-guide.html) | Why your supplier's price isn't your landed cost |
| [Import Cost Workflow](import-cost-workflow.html) | Complete 4-step process with real numbers |
| [Import VAT Guide](import-vat-guide.html) | Taxable base, threshold trap, 7 markets compared |
| [De Minimis Value Guide](de-minimis-value-guide.html) | Thresholds by country, what triggers tax |
| [UFLPA Compliance Guide](uflpa-forced-labor-compliance.html) | Forced labor compliance, CBP detention rules, supply chain proof |

### 🇨🇳 China → World (18 corridors)

| Destination | Product Focus |
|-------------|---------------|
| [China → US Clothing](china-to-us-clothing.html) | Apparel duty by fiber, knit/woven, Section 301 |
| [China → US Electronics](china-to-us-electronics.html) | Consumer electronics, Section 301 List 3 |
| [China → US Furniture](china-to-us-furniture.html) | Chapter 94, AD/CVD on wooden furniture |
| [China → US Machinery](china-to-us-machinery.html) | Industrial machinery, List 1 29.2% stacking |
| [China → US Plastics](china-to-us-plastics.html) | Plastics & articles, Section 301 |
| [China → US Tariff Panorama](china-to-us-tariff-panorama.html) | Every Section 301 list, every rate, every layer |
| [China → UK Apparel](china-to-uk-apparel.html) | UK Global Tariff on textiles & apparel |
| [China → UK Electronics](china-to-uk-electronics.html) | Electronics under UKGT |
| [China → UK Homeware](china-to-uk-homeware.html) | Home goods, ceramics, kitchenware |
| [China → Australia](china-to-australia-duty.html) | AU customs duty & GST |
| [China → Canada Freight](china-to-canada-freight.html) | General cargo, customs clearance |
| [China → France Customs](china-to-france-customs.html) | EU TARIC + French TVA |
| [China → Germany Customs](china-to-germany-customs.html) | EU customs, German Einfuhrumsatzsteuer |
| [China → Italy Textiles](china-to-italy-textiles.html) | Textile-specific EU duties |
| [China → Japan Cargo](china-to-japan-cargo.html) | Japan customs duty & consumption tax |
| [China → Mexico Maquila](china-to-mexico-maquila.html) | Manufacturing inputs, IMMEX |
| [China → Netherlands Hub](china-to-netherlands-hub.html) | EU distribution hub, Article 23 |
| [China → Saudi Arabia & UAE](china-to-gcc-duty.html) | GCC 5% common tariff, 15%/5% VAT, SABER certification |

### 🇪🇺 EU → UK (Post-Brexit)

| Tool | Focus |
|------|-------|
| [EU → UK Post-Brexit Duty](eu-to-uk-post-brexit.html) | Customs duty under UKGT |
| [£135 Consignment Rule](eu-to-uk-135-consignment-rule.html) | Low-value consignment VAT rules |
| [Commodity Codes](eu-to-uk-commodity-codes.html) | HS tariff code lookup |
| [Customs Clearance Guide](eu-to-uk-customs-clearance.html) | Step-by-step clearance process |
| [TCA Origin Rules](eu-to-uk-tca-origin-rules.html) | Zero-duty eligibility under TCA |
| [UK VAT Registration](eu-to-uk-vat-registration.html) | When EU sellers must register |

### 🌎 Americas Trade

| Lane | Key Features |
|------|--------------|
| [Canada → US](canada-to-us-duty.html) | USMCA rates, softwood lumber AD/CVD, energy tariffs |
| [Mexico → US](mexico-to-us-duty.html) | USMCA auto parts, fresh produce, maquiladora |
| [US → Canada](us-to-canada-duty.html) | 2026 Canadian customs rates |
| [USMCA Reference] | FTA preference rules across North America |

### 🌏 Other Major Lanes

| Lane | Product Focus |
|------|---------------|
| [EU → US](eu-to-us-duty.html) | General EU-origin goods |
| [France → US Luxury](france-to-us-luxury.html) | Luxury goods, fashion, wine |
| [Germany → US Automotive](germany-to-us-automotive.html) | Auto parts & vehicles |
| [Italy → US Machinery](italy-to-us-machinery.html) | Industrial machinery |
| [UK → US](uk-to-us-duty.html) | UK-origin goods |
| [India → US Jewelry](india-to-us-jewelry.html) | Gems & jewelry |
| [Japan → US Auto Parts](japan-to-us-auto-parts.html) | Auto supply chain |
| [Korea → US Electronics](korea-to-us-electronics.html) | Consumer electronics |
| [Vietnam → US Textiles](vietnam-to-us-textiles.html) | Apparel & textile duty |
| [Taiwan → US Semiconductors](taiwan-to-us-semiconductors.html) | Semiconductors, ITA zero rates |
| [UK → Australia Retail](uk-to-australia-retail.html) | E-commerce retail |
| [US → Australia Commerce](us-to-australia-commerce.html) | E-commerce exports |
| [US → Germany Machinery](us-to-germany-machinery.html) | Machinery exports |
| [US → UK](us-to-uk-duty.html) | US-origin goods to UK |

### 🏭 Product-Specific Duty Guides

| Guide | HTS Coverage |
|-------|-------------|
| [Electronics Import Duty](electronics-import-duty.html) | Chapters 84–85, rates by product & country |
| [Apparel Import Duty](apparel-import-duty.html) | Knit vs woven, fiber rates, origin rules |
| [Furniture Import Duty](furniture-import-duty.html) | Chapter 94, AD/CVD, TSCA |
| [Machinery Import Duty](machinery-import-duty.html) | List 1, 29.2% stacking, origin |
| [Auto Parts Import Duty](auto-parts-import-duty.html) | HTS chapters, rates by part type & origin |

### 📊 Reference & Updates

| Page | Purpose |
|------|---------|
| [Rate Updates](rate-updates.html) | Every lane's rate, primary source and last-verified date |
| [Newsletter](newsletter.html) | Weekly tariff briefing |
| [About](about.html) | Methodology, rate sources, what we cover |
| [Contact](contact.html) | Get in touch |
| [Trade Terms Glossary](trade-terms-glossary.html) | 80+ customs, shipping & tariff terms defined |
| [Privacy](privacy.html) | No tracking policy |

---

## Technical Architecture

- **Pure static HTML/CSS/JS** — no bundler, no framework, no runtime dependencies
- **Browser-local computation** — no server, no database, no API calls
- **Single shared stylesheet** (`style.css`) — design tokens, component library
- **Three JS files** — `rate-data.js` (verified 2026 tariff schedules + MPF constants) + `main.js` (interactive calculator logic) + `sw-register.js` (PWA/offline + nav helpers)
- **Rate log is pre-rendered** — the tables in `rate-updates.html` are generated from `rate-data.js` at build time, so every date and source is crawlable; regenerate the page after any rate change (see the comment at the top of the file)
- **PWA** — manifest.json, real PNG icons (192/512, incl. maskable), Service Worker (`sw.js`) with offline-first caching of core assets
- **Structured data** — JSON-LD (Article / WebApplication / AboutPage) on all pages, Open Graph + Twitter Cards incl. og:image on all pages
- **Cache-busting** — `build.ps1` derives one version string from the combined SHA256 of `style.css` and `main.js`, then stamps it across every HTML file
- **Hosted on Cloudflare** — HTTPS, CDN, custom domain `dutycalc.online`

```
dutycalc/
├── index.html              # Homepage with mini corridor calculator
├── style.css               # Global styles, design tokens, components
├── main.js                 # Interactive calculator engine
├── rate-data.js            # 2026 tariff rate data + MPF single source of truth
├── sw.js                   # Service worker (offline-first caching)
├── sw-register.js          # SW registration + nav dropdown helpers
├── manifest.json           # PWA manifest (PNG icons)
├── og-image.png            # Social share image (1200x630)
├── icon-192.png / icon-512.png / *-maskable.png
├── robots.txt / sitemap.xml
├── _redirects              # Cloudflare Pages routing rules
├── *.html                  # 106 HTML pages (105 in sitemap.xml)
└── build.ps1               # Cache-busting: combined SHA256 of style.css + main.js
```

## Design Principles

- **No accounts, no tracking** — your trade data stays in your browser
- **Instant results** — no loading spinners, no server round-trips
- **Real numbers** — rates verified against official 2026 tariff schedules
- **Transparent methodology** — every assumption documented on the About page
- **Offline-capable** — core assets and visited pages are cached by the Service Worker once loaded

## Disclaimer

DutyCalc is an independent metrology tool. It is **not affiliated with any government customs agency** (US CBP, HMRC, EU TAXUD, etc.). Rates are best-effort verified but subject to change. Always confirm with a licensed customs broker for binding calculations.

---

© 2026 DutyCalc Research. All rights reserved.
