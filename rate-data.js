// dutycalc.online — Rate Verification Database v1.0
// Single source of truth for all tariff rates, thresholds, and freshness metadata.
// Every calculator card on index.html references an entry here by the corridor key
// used in the mini-corridor <select> dropdown's option values.
//
// STATUS CODES:
//   'stable'          — rate unchanged for 3+ months, verified against official source
//   'under-review'    — active policy proceeding or announced change pending implementation
//   'changed-recently'— rate changed within the last 90 days
//
// FRESHNESS TIERS (rendered as colored dots):
//   fresh   (≤30 days since lastVerified)   → green
//   stale   (31–90 days)                     → yellow
//   expired (>90 days)                       → red
//
// VALUATION BASIS (thresholdBase) — drives BOTH the ad valorem duty base and the
// de minimis test, in main.js and in the index.html mini calculator. It is not a
// per-card preference: it is a property of the destination market's customs law.
//   'fob' — duty lands on the goods value; international freight and insurance are
//           excluded from the base. United States (19 U.S.C. 1401a(b)(4)(A)),
//           Canada (value for duty at the place of direct shipment), Australia.
//   'cif' — duty lands on goods + international freight and insurance.
//           United Kingdom, EU member states, Japan, Saudi Arabia, UAE,
//           Mexico (Ley Aduanera art. 65 adds international freight and insurance).
// Changing one of these without checking the destination's valuation rule will
// silently misprice every result on that corridor.

var MPF_RATES = { rate: 0.003464, min: 34.58, max: 670.86 };  // US Merchandise Processing Fee, FY2027 (CBP Dec. 26-14; effective 2026-10-01)

// ADDITIONAL FIELD REFERENCE (added 2026-10-16)
//   deMinimisStatus    'active' (default) | 'suspended' | 'abolished' | 'conditional'
//   deMinimisCurrency  currency of the de minimis figure when it differs from `currency`
//                      (Mexico's threshold is USD-denominated; its display currency is MXN)
//   deMinimisNote      plain-language statement of where the threshold actually stands
//   lowValueDuty       flat duty that replaced a threshold (the EU's 3 EUR per item)
//   dutyLayers[]       duties that sit on top of, or alongside, the MFN `dutyRate`.
//                      `dutyRate` stays the MFN/composite base rate -- the site has always
//                      explained the Section 301 stack separately, and this field is where
//                      that stack now lives as data instead of prose.
//
// When `deMinimis` is 0 the market grants no duty-free threshold, which makes main.js's
// `valueBase > deMinimis` test true by construction. Do not restore a non-zero value
// without a source: a threshold the market no longer grants is worse than none, because
// sellers price against it.

var FORCED_LABOUR_301 = {
  // USTR Section 301 action of 23 July 2026, effective 24 July 2026 (FR 2026-15181).
  // Single source of truth for the tier structure, so no corridor has to restate it.
  effective: '2026-07-24',
  source: 'USTR notice, FR 2026-15181 (28 Jul 2026)',
  tiers: {
    'additive-12.5': ['China', 'Hong Kong, China', 'Vietnam', 'Australia', 'New Zealand', 'Saudi Arabia', 'United Arab Emirates', 'Singapore', 'Thailand', 'Turkey', 'Brazil', 'Russia'],
    'additive-10': ['United Kingdom', 'Canada', 'Mexico', 'India', 'Indonesia', 'Malaysia', 'Bangladesh', 'Cambodia', 'Jordan', 'Pakistan', 'Sri Lanka', 'Argentina', 'Ecuador', 'El Salvador', 'Guatemala', 'Honduras', 'Trinidad and Tobago'],
    'fill-to-10': ['European Union', 'Taiwan, China'],
    'fill-to-12.5': ['Japan', 'South Korea', 'Switzerland']
  },
  stacksWith: 'existing Section 301 duties (the China lists)',
  doesNotStackWith: 'Section 232 duties (steel, aluminium, copper, autos and auto parts, lumber, semiconductors, and later pharmaceuticals)',
  replaced: 'the 10% Section 122 surcharge that expired 24 July 2026'
};

var RATE_DATABASE = {

  // ── CHINA → UNITED STATES ───────────────────────────────────
  'cn-us-apparel': {
    id: 'cn-us-apparel',
    origin: 'China', destination: 'United States',
    category: 'Apparel & Textiles',
    dutyRate: 10.6, vatRate: 0, deMinimis: 0,
    currency: 'USD',
    thresholdBase: 'fob',
    deMinimisStatus: 'suspended',
    deMinimisNote: 'No duty de minimis. The $800 Section 321 exemption was suspended for all countries on 29 Aug 2025 (E.O. 14324) and made indefinite by CBP rule in June 2026 (E.O. 14388). Bona fide gifts of $100 or less and personal articles accompanying travellers remain exempt.',
    dutyLayers: [
      { name: 'Section 301 - forced-labour action', rate: 12.5,
        origin: 'China', tier: 'additive', basis: 'MFN', effective: '2026-07-24',
        rule: 'Stacks on top of MFN. Stacks with the existing Section 301 China lists; does not stack with Section 232 duties.',
        source: 'USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
        extraLayerNote: 'The Section 301 China lists add a further 7.5% (List 4A) or 25% (Lists 1-3) depending on the HTS line, and those duties stack with this one. This site tracks them in the Section 301 guide rather than per corridor.' }
    ],
    detailPage: '/china-to-us-clothing',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'USITC HTS 2026, full-chapter enumeration on 2 Jan 2027: every rated line of HS 61 and 62 (579 of 647 lines; 47 compound specific-plus-ad-valorem lines and 21 cross-references excluded) read at the general (MFN) rate; USTR Section 301 exclusion list (June 2026); CBP de minimis suspension, E.O. 14324 / 14388, 91 FR 120 (24 Jun 2026); USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
    riskNote: 'The 10.6% is the mean over the 579 rated lines of HS 61 and 62 in the 2026 HTSUS - a measurement, not a legal rate: median 8.5%, 33 lines Free, top band 32.0% on 6105.20, 6106.20, 6109.90 and 6110.30. By chapter: knitted (61) 11.8%, woven (62) 9.9%. A further 47 lines carry a compound specific-plus-ad-valorem duty (e.g. 38.6 cents/kg + 10%) and sit outside the mean. Section 301 China list rates stack on top by HTS line, and the exclusion review is still open.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 10.6, note: 'Full-chapter enumeration of HTS chapters 61 and 62 replaces the line reading: 647 lines, 579 rated (33 Free, 47 compound, 21 cross-references); mean 10.65% -> 10.6%, median 8.5%, top band 32.0%. Chapter means 11.80 (61) / 9.91 (62). The old 16.5% was the cotton-knit line rate on 6109.10 and 6110.20, not an average. No rate changed - this is a better measurement of the same schedule.' },
      { date: '2026-12-25', dutyRate: 16.5, note: 'Re-checked 6109.10 and 6110.20 in the USITC HTS: both still 16.5%, with 6204.62 at 8.9% and 6205.20 spanning 8.7-19.7%. Unchanged.' },
      { date: '2026-12-02', dutyRate: 16.5, note: 'Re-checked the MFN line against the USITC HTS database. 16.5% is the general rate on 6109.10 (cotton T-shirts) and 6110.20 (cotton sweaters); 6204.62 (women’s cotton trousers) sits at 8.9% and 6205.20 (cotton shirts) at 8.7-19.7%. The recorded 16.5% is a line rate, not an average. Unchanged.' },
      { date: '2026-10-16', dutyRate: 16.5, note: 'Re-verified against CBP and USTR sources. The $800 de minimis was found suspended for all countries (E.O. 14324/14388) and the threshold set to none. The forced-labour Section 301 layer effective 24 Jul 2026 was added to dutyLayers. MFN rate itself unchanged.' },
      { date: '2026-07-15', dutyRate: 16.5, note: 'Verified against USITC 2026 HTS Revision 6. No change.' },
      { date: '2025-09-15', dutyRate: 16.5, note: 'Section 301 exclusions for certain cotton knit tops reinstated; net rate unchanged for most categories.' },
      { date: '2024-01-01', dutyRate: 16.0, note: 'MFN rate adjusted upward 0.5 pp on woven cotton garments (HTS 6205.20).' }
    ]
  },

  'cn-us-electronics': {
    id: 'cn-us-electronics',
    origin: 'China', destination: 'United States',
    category: 'Electronics & Gadgets',
    dutyRate: 1.1, vatRate: 0, deMinimis: 0,
    currency: 'USD',
    thresholdBase: 'fob',
    deMinimisStatus: 'suspended',
    deMinimisNote: 'No duty de minimis. The $800 Section 321 exemption was suspended for all countries on 29 Aug 2025 (E.O. 14324) and made indefinite by CBP rule in June 2026 (E.O. 14388). Bona fide gifts of $100 or less and personal articles accompanying travellers remain exempt.',
    dutyLayers: [
      { name: 'Section 301 - forced-labour action', rate: 12.5,
        origin: 'China', tier: 'additive', basis: 'MFN', effective: '2026-07-24',
        rule: 'Stacks on top of MFN. Stacks with the existing Section 301 China lists; does not stack with Section 232 duties.',
        source: 'USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
        extraLayerNote: 'The Section 301 China lists add a further 7.5% (List 4A) or 25% (Lists 1-3) depending on the HTS line, and those duties stack with this one. This site tracks them in the Section 301 guide rather than per corridor.' }
    ],
    detailPage: '/china-to-us-electronics',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'USITC HTS 2026, full enumeration of headings 8471, 8504, 8517, 8518 and 8528 on 2 Jan 2027: all 136 rated lines (no compound or specific lines), 100% of 8471/8517/8518 Free, 8504 averaging 0.84%, 8528 averaging 1.87%, line mean 1.10%; WTO ITA Annex (1996); CBP de minimis suspension, E.O. 14324 / 14388, 91 FR 120 (24 Jun 2026); USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
    riskNote: 'Computers (8471), phones (8517) and audio (8518) are 100% Free at MFN under the ITA. The 1.1% is the mean over all 136 rated lines of the five headings - a measurement, not a legal rate: 100 lines Free (73.5%), median 0%, top line 6.6% on 8504.31.40. It is pulled up by displays (8528, averaging 1.87% with 41 of 70 lines Free) and power supplies (8504, 0.84%). Section 301 on Chinese electronics is code-specific: networking gear and PCBs sit on the 25% lists, phones and laptops were parked on the suspended List 4B.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 1.1, note: 'Full enumeration of headings 8471, 8504, 8517, 8518 and 8528 confirms the 136-line blend: all 136 rated lines, 100 Free (73.5%), mean 1.10%, median 0%, top line 6.6%. Heading means unchanged: 8471, 8517 and 8518 Free, 8504 0.84%, 8528 1.87%. Re-expressed as an enumeration rather than a line-weighted blend. No rate changed.' },
      { date: '2026-12-25', dutyRate: 1.1, note: 'Re-ran the 136-line blend on USITC: 8471, 8517 and 8518 Free, 8504 averaging 0.84%, 8528 averaging 1.87%, weighted 1.10%. Unchanged.' },
      { date: '2026-12-02', dutyRate: 1.1, note: 'Blended MFN rate recalculated from the tariff itself: 136 declarable lines across 8471, 8504, 8517, 8518 and 8528 pulled from USITC. 8471, 8517 and 8518 are 100% Free; 8504 averages 0.84%; 8528 averages 1.87%. Line-weighted average 1.10%. The previous 2.5% was a planning figure with no published derivation.' },
      { date: '2026-10-16', dutyRate: 2.5, note: 'Re-verified against CBP and USTR sources. The $800 de minimis was found suspended for all countries (E.O. 14324/14388) and the threshold set to none. The forced-labour Section 301 layer effective 24 Jul 2026 was added to dutyLayers. MFN rate itself unchanged.' },
      { date: '2026-07-15', dutyRate: 2.5, note: 'Verified. No change.' },
      { date: '2025-03-01', dutyRate: 2.5, note: 'Routine verification against USITC 2025 HTS.' }
    ]
  },

  'cn-us-furniture': {
    id: 'cn-us-furniture',
    origin: 'China', destination: 'United States',
    category: 'Furniture & Home Goods',
    dutyRate: 2.5, vatRate: 0, deMinimis: 0,
    currency: 'USD',
    thresholdBase: 'fob',
    deMinimisStatus: 'suspended',
    deMinimisNote: 'No duty de minimis. The $800 Section 321 exemption was suspended for all countries on 29 Aug 2025 (E.O. 14324) and made indefinite by CBP rule in June 2026 (E.O. 14388). Bona fide gifts of $100 or less and personal articles accompanying travellers remain exempt.',
    dutyLayers: [
      { name: 'Section 301 - forced-labour action', rate: 12.5,
        origin: 'China', tier: 'additive', basis: 'MFN', effective: '2026-07-24',
        rule: 'Stacks on top of MFN. Stacks with the existing Section 301 China lists; does not stack with Section 232 duties.',
        source: 'USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
        extraLayerNote: 'The Section 301 China lists add a further 7.5% (List 4A) or 25% (Lists 1-3) depending on the HTS line, and those duties stack with this one. This site tracks them in the Section 301 guide rather than per corridor.' },
      { name: 'Section 301 - China List 3', rate: 25,
        origin: 'China', tier: 'additive', basis: 'MFN', effective: '2019-05-10',
        rule: 'Stacks on MFN and on the forced-labour layer. Chapter 94 furniture lines sit on List 3 - heading 9903.88.03 reads "+25%" in the current HTSUS.',
        source: 'USITC HTSUS 9903.88.03 (List 3), retrieved 2 Dec 2026; U.S. note 20(e) to subchapter III of chapter 99',
        extraLayerNote: 'Folded into this corridor because the Chapter 94 list assignment is settled for essentially the whole chapter. Other corridors leave the China list out and treat it as code-specific.' }
    ],
    detailPage: '/china-to-us-furniture',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'USITC HTS 2026, full enumeration of headings 9401-9406 on 2 Jan 2027: all 110 rated lines (no compound, specific or cross-reference lines), 59 Free, mean 2.54%; HTSUS 9903.88.03, US Department of Commerce AD/CVD orders A-570-890; CBP de minimis suspension, E.O. 14324 / 14388, 91 FR 120 (24 Jun 2026); USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
    riskNote: 'The 2.5% is the mean over all 110 rated lines of headings 9401-9406 - a measurement, not a legal rate: 59 lines Free (53.6%), median 0%, top band 12.8% on 9404.40.90. Chairs (9401, 29 lines), medical furniture (9402, 2) and other furniture (9403, 25) are Free throughout, 56 lines in all; the rate comes from mattresses and bedding (9404, averaging 5.5% with 11 of 12 lines dutiable), lighting (9405, 5.3% across 39 lines) and prefabricated buildings (9406, 2.8%). The old zero was read from 9401-9404 and missed the 11 dutiable lines in 9404. Wooden bedroom furniture from China carries separate anti-dumping duties (up to 216% for some manufacturers).',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 2.5, note: 'Full enumeration of headings 9401-9406 replaces the 0% baseline: 110 rated lines, 59 Free (53.6%), mean 2.54% -> 2.5%, median 0%, top band 12.8%. Headings 9401, 9402 and 9403 are Free on all 56 lines; 9404 carries 11 dutiable lines out of 12 (mean 5.5%), 9405 39 lines at 5.3%, 9406 3 lines at 2.8%. The previous zero was read from 9401-9404 and missed the dutiable lines in 9404. No rate changed.' },
      { date: '2026-12-25', dutyRate: 0, note: 'USITC check on 9401-9406: 59 of 107 declarable lines Free, median 0%; 9405 lighting remains the exception at a 5.3% average. Unchanged.' },
      { date: '2026-12-02', dutyRate: 0.0, note: 'MFN baseline corrected from 8.0 to 0.0. Pulled all 107 declarable lines in 9401-9406 from USITC: 59 read Free, the median is 0%, and no line in 9401-9404 carries any duty at all. The 8.0 figure could not be sourced to any heading. Lighting (9405) averages 5.3% and is noted as the exception. Section 301 List 3 at 25% added to dutyLayers after HTSUS 9903.88.03 confirmed as +25%.' },
      { date: '2026-10-16', dutyRate: 8, note: 'Re-verified against CBP and USTR sources. The $800 de minimis was found suspended for all countries (E.O. 14324/14388) and the threshold set to none. The forced-labour Section 301 layer effective 24 Jul 2026 was added to dutyLayers. MFN rate itself unchanged.' },
      { date: '2026-07-15', dutyRate: 8.0, note: 'Verified. AD/CVD on wooden bedroom sets unchanged since 2024 review.' }
    ]
  },

  'cn-us-machinery': {
    id: 'cn-us-machinery',
    origin: 'China', destination: 'United States',
    category: 'Industrial Machinery & Parts',
    dutyRate: 1.5, vatRate: 0, deMinimis: 0,
    currency: 'USD',
    thresholdBase: 'fob',
    deMinimisStatus: 'suspended',
    deMinimisNote: 'No duty de minimis. The $800 Section 321 exemption was suspended for all countries on 29 Aug 2025 (E.O. 14324) and made indefinite by CBP rule in June 2026 (E.O. 14388). Bona fide gifts of $100 or less and personal articles accompanying travellers remain exempt.',
    dutyLayers: [
      { name: 'Section 301 - forced-labour action', rate: 12.5,
        origin: 'China', tier: 'additive', basis: 'MFN', effective: '2026-07-24',
        rule: 'Stacks on top of MFN. Stacks with the existing Section 301 China lists; does not stack with Section 232 duties.',
        source: 'USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
        extraLayerNote: 'The Section 301 China lists add a further 7.5% (List 4A) or 25% (Lists 1-3) depending on the HTS line, and those duties stack with this one. This site tracks them in the Section 301 guide rather than per corridor.',
        caveat: 'Industrial machinery lines with steel or aluminium content may fall under Section 232, which this action does not stack with.' }
    ],
    detailPage: '/china-to-us-machinery',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'USITC HTS 2026, full enumeration of chapters 84 and 85 on 2 Jan 2027: 1,447 rated lines of 1,448 (1 compound line excluded), 860 Free, mean 1.46%; USTR Section 301 machinery exclusion list; CBP de minimis suspension, E.O. 14324 / 14388, 91 FR 120 (24 Jun 2026); USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
    riskNote: 'The 1.5% is the mean over the 1,447 rated lines of chapters 84 and 85 - a measurement, not a legal rate: 860 lines Free (59.4%), median 0%, top line 15.0% on 8540.11. Machinery (84) averages 1.4% over 823 rated lines, electrical (85) 1.5% over 624; the mechanical headings this page covers run higher - 8482 bearings to 9.9%, 8483 gears to 5.7%. One compound line (8483.40.70) sits outside the mean. Section 301 tariffs (7.5%-25%) may stack on top for non-excluded CNC machines, pumps and bearings; check the latest USTR machinery exclusion list before quoting.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 1.5, note: 'Full enumeration of chapters 84 and 85 replaces the 4.2% planning figure: 1,448 lines, 1,447 rated (860 Free, 1 compound); mean 1.46% -> 1.5%, median 0%, top line 15.0%. Chapter means 1.41 (84) / 1.51 (85). The old 4.2% was a mid-band planning number with no published derivation; the MFN schedule is the same for every origin. No rate changed.' },
      { date: '2026-12-25', dutyRate: 4.2, note: 'USITC check: 8414.51 fans 4.7%, 8481.80 valves 4.0-5.6%, 8479.89 machines 0%. The 4.2% planning rate sits inside that band and the underlying lines have not moved.' },
      { date: '2026-12-02', dutyRate: 4.2, note: 'Re-checked against the USITC HTS database: 8414.51 fans 4.7%, 8481.80 valves 4.0-5.6%, 8479.89 machines 0%. The recorded 4.2% sits inside that band rather than on a single line. Unchanged.' },
      { date: '2026-10-16', dutyRate: 4.2, note: 'Re-verified against CBP and USTR sources. The $800 de minimis was found suspended for all countries (E.O. 14324/14388) and the threshold set to none. The forced-labour Section 301 layer effective 24 Jul 2026 was added to dutyLayers. MFN rate itself unchanged.' },
      { date: '2026-07-15', dutyRate: 4.2, note: 'Verified. Section 301 machinery exclusion review ongoing.' },
      { date: '2025-11-20', dutyRate: 3.8, note: 'MFN rate revised upward 0.4 pp for certain industrial pumps (HTS 8413).' }
    ]
  },

  'cn-us-plastics': {
    id: 'cn-us-plastics',
    origin: 'China', destination: 'United States',
    category: 'Plastics & Toys',
    dutyRate: 3.9, vatRate: 0, deMinimis: 0,
    currency: 'USD',
    thresholdBase: 'fob',
    deMinimisStatus: 'suspended',
    deMinimisNote: 'No duty de minimis. The $800 Section 321 exemption was suspended for all countries on 29 Aug 2025 (E.O. 14324) and made indefinite by CBP rule in June 2026 (E.O. 14388). Bona fide gifts of $100 or less and personal articles accompanying travellers remain exempt.',
    dutyLayers: [
      { name: 'Section 301 - forced-labour action', rate: 12.5,
        origin: 'China', tier: 'additive', basis: 'MFN', effective: '2026-07-24',
        rule: 'Stacks on top of MFN. Stacks with the existing Section 301 China lists; does not stack with Section 232 duties.',
        source: 'USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
        extraLayerNote: 'The Section 301 China lists add a further 7.5% (List 4A) or 25% (Lists 1-3) depending on the HTS line, and those duties stack with this one. This site tracks them in the Section 301 guide rather than per corridor.' }
    ],
    detailPage: '/china-to-us-plastics',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'USITC HTS 2026, full enumeration of chapters 39 and 95 on 2 Jan 2027: 320 rated lines of 321 (1 specific line excluded), 80 Free, mean 3.86%; CPSC regulations; CBP de minimis suspension, E.O. 14324 / 14388, 91 FR 120 (24 Jun 2026); USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
    riskNote: 'The 3.9% is the mean over the 320 rated lines of chapters 39 and 95 - a measurement, not a legal rate: 80 lines Free (25.0%), median 4.2%, top band 9.2% on 9507.30. Plastics (39) average 4.6% over 236 lines, with 6.5% the most common line (66 of them); toys and games (95) 1.9% over 84 lines, with 9503 toys Free. The old 6.5% was the top of the Chapter 39 band, not an average. CPSIA testing certificates are mandatory for children\'s products - CBP will detain non-compliant shipments regardless of correct duty payment.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 3.9, note: 'Full enumeration of chapters 39 and 95 replaces the 6.5% top-of-band figure: 321 lines, 320 rated (80 Free, 1 specific); mean 3.86% -> 3.9%, median 4.2%, top band 9.2%. Chapter means 4.56 (39) / 1.89 (95), with 9503 toys Free. The old 6.5% was the most common Chapter 39 line, not an average. No rate changed.' },
      { date: '2026-12-25', dutyRate: 6.5, note: 'USITC check: 3924.10.20 tableware 6.5%, 3923.21 sacks 3.0%, 9503.00 toys Free, 3926.90 at 3.4%. Top-of-band rate unchanged.' },
      { date: '2026-12-02', dutyRate: 6.5, note: 'Re-checked against the USITC HTS database: 3924.10.20 tableware 6.5%, 3926.90 other plastic articles 3.4%, 3923.21 sacks 3.0%, 9503.00 toys Free. The recorded 6.5% is the top of that band. Unchanged.' },
      { date: '2026-10-16', dutyRate: 6.5, note: 'Re-verified against CBP and USTR sources. The $800 de minimis was found suspended for all countries (E.O. 14324/14388) and the threshold set to none. The forced-labour Section 301 layer effective 24 Jul 2026 was added to dutyLayers. MFN rate itself unchanged.' },
      { date: '2026-07-15', dutyRate: 6.5, note: 'Verified. No change.' }
    ]
  },

  // ── CHINA → UNITED KINGDOM ──────────────────────────────────
  'cn-uk-electronics': {
    id: 'cn-uk-electronics',
    origin: 'China', destination: 'United Kingdom',
    category: 'Electronics',
    dutyRate: 0.8, vatRate: 20, deMinimis: 135,
    currency: 'GBP',
    thresholdBase: 'cif',
    detailPage: '/china-to-uk-electronics',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    deMinimisNote: 'The £135 duty relief is still in force. Its repeal was legislated by the HMT/HMRC low value imports policy paper of 13 July 2026, but commencement is left to Treasury regulations and must happen no later than October 2028 — so the relief applies today and is scheduled to end, not already ended.',
    rateSource: 'UK Trade Tariff API (UK Global Tariff), full-chapter enumeration on 2 Jan 2027: every declarable 10-digit line of HS 84 and 85 (2,174 lines, 2,173 rated) read at third-country duty; HMT/HMRC low value imports policy paper (13 Jul 2026)',
    riskNote: 'The 0.8% is the mean over all 2,173 rated 10-digit lines of chapters 84 and 85 - a measurement, not a legal rate: 1,532 lines (70.5%) are 0.00%, 514 are 2.00%, 92 are 4.00%, 16 are 8.00%, 13 are 14.00% (video and display apparatus in 8528) and 4 are 6.00%. By chapter: machinery (84) 0.77% over 1,288 rated lines, electricals (85) 0.86% over 885. One line (8483508070) carries no third-country duty of its own. 20% VAT applies from the first pound - no de minimis for VAT on commercial imports. The £135 threshold is for customs duty only.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 0.8, note: 'Full-chapter enumeration of the UK Global Tariff replaces the 4-heading sample: every rated 10-digit line of chapters 84 and 85 (2,173 of 2,174) read at third-country duty; mean 0.80% -> 0.8%, median 0.00%, 1,532 lines (70.5%) at 0.00%. Chapter means 0.77 / 0.86. The old 2.5% was a planning figure above the 2% band on 8507, 8544 and 8536, not a measured average. No rate changed - this is a better measurement of the same schedule.' },
      { date: '2026-12-25', dutyRate: 2.5, note: 'UK Trade Tariff API: 8517, 8471 and 8504 still 0.00%; the low band on 8507, 8544 and 8536 is confirmed at 2.0%. The recorded 2.5% is a planning figure above that band, not a single line.' },
      { date: '2026-12-02', dutyRate: 2.5, note: 'Re-checked against the UK Trade Tariff API: third-country duty is 0.00% on 8517, 8471 and 8504, with the 2% band on 8507 batteries, 8544 cables and 8536 connectors. The recorded 2.5% tracks that lower band. Unchanged.' },
      { date: '2026-07-15', dutyRate: 2.5, note: 'Verified against UK Global Tariff. No changes since 2024.' }
    ]
  },

  'cn-uk-apparel': {
    id: 'cn-uk-apparel',
    origin: 'China', destination: 'United Kingdom',
    category: 'Apparel & Fashion',
    dutyRate: 11.1, vatRate: 20, deMinimis: 135,
    currency: 'GBP',
    thresholdBase: 'cif',
    detailPage: '/china-to-uk-apparel',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    deMinimisNote: 'The £135 duty relief is still in force. Its repeal was legislated by the HMT/HMRC low value imports policy paper of 13 July 2026, but commencement is left to Treasury regulations and must happen no later than October 2028 — so the relief applies today and is scheduled to end, not already ended.',
    rateSource: 'UK Trade Tariff API (UK Global Tariff), full-chapter enumeration on 2 Jan 2027: every declarable 10-digit line of HS 61, 62 and 63 (584 lines) read at third-country duty; HMT/HMRC, Reforming the customs treatment of low value imports into the UK (13 Jul 2026)',
    riskNote: 'The 11.1% is the mean over all 584 declarable 10-digit lines of chapters 61, 62 and 63 in the UK Global Tariff - a measurement, not a legal rate: 475 lines sit at 12.0%, 54 at 6.0% (other made-up textile articles in 63), 32 at 8.0%, 17 at 10.0%, four at 0% and one at 2.0%. By chapter: knitted (61) 11.5%, woven (62) 11.4%, made-up textiles (63) 9.7%. No line in the three chapters exceeds 12.0%. The UK\'s Developing Countries Trading Scheme (DCTS) does not apply to China-origin goods. 20% VAT is calculated on CIF + duty.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 11.1, note: 'Full-chapter enumeration of the UK Global Tariff replaces the 4-heading sample: every declarable 10-digit line of chapters 61, 62 and 63 (584 lines) read at third-country duty; mean 11.06% -> 11.1%, median 12.0%, 475 of 584 lines at 12.0%. Chapter means 11.53 / 11.38 / 9.73. The old 12% was a line rate on 6109, 6203 and 6204, which are indeed 12.00%, not an average. No rate changed - this is a better measurement of the same schedule.' },
      { date: '2026-12-25', dutyRate: 12, note: 'UK Trade Tariff API: 6109, 6203 and 6204 at 12.00%, 6110 at 10-12%, VAT 20%. Unchanged.' },
      { date: '2026-12-02', dutyRate: 12, note: 'Re-checked against the UK Trade Tariff API: third-country duty is 12.00% on 6109, 6203 and 6204 (10-12% on 6110), and VAT is 20%. Recorded rate stands. Unchanged.' },
      { date: '2026-07-15', dutyRate: 12.0, note: 'Verified. UK apparel tariff rates unchanged since post-Brexit transition.' }
    ]
  },

  'cn-uk-homeware': {
    id: 'cn-uk-homeware',
    origin: 'China', destination: 'United Kingdom',
    category: 'Homeware & Decor',
    dutyRate: 3.2, vatRate: 20, deMinimis: 135,
    currency: 'GBP',
    thresholdBase: 'cif',
    detailPage: '/china-to-uk-homeware',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    deMinimisNote: 'The £135 duty relief is still in force. Its repeal was legislated by the HMT/HMRC low value imports policy paper of 13 July 2026, but commencement is left to Treasury regulations and must happen no later than October 2028 — so the relief applies today and is scheduled to end, not already ended.',
    rateSource: 'UK Trade Tariff API (UK Global Tariff), full-chapter enumeration on 2 Jan 2027: every declarable 10-digit line of HS 69, 70 and 94 (483 lines) read at third-country duty; HMT/HMRC low value imports policy paper (13 Jul 2026)',
    riskNote: 'The 3.2% is the mean over all 483 declarable 10-digit lines of chapters 69, 70 and 94 - a measurement, not a legal rate: 169 lines (35.0%) are 0.00%, 137 are 6.00%, 74 are 4.00%, 73 are 2.00%, 24 are 10.00% (7013 glassware) and 3 are 12.00% (porcelain tableware in 6911). By chapter: ceramics (69) 3.91% over 66 lines, glass (70) 3.78% over 284, furniture and lighting (94) 1.76% over 133. Anti-dumping duties on Chinese ceramic tableware were extended through 2028 and sit on top of these rates.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 3.2, note: 'Full-chapter enumeration of the UK Global Tariff replaces the 4-heading sample: every declarable 10-digit line of chapters 69, 70 and 94 (483 lines) read at third-country duty; mean 3.24% -> 3.2%, median 2.0%, 169 lines (35.0%) at 0.00%. Chapter means 3.91 / 3.78 / 1.76. The old 6% was a mid-band planning figure. No rate changed - this is a better measurement of the same schedule.' },
      { date: '2026-12-25', dutyRate: 6, note: 'UK Trade Tariff API: 6912 ceramics 4-8%, 6911 12%, 7013 glassware 10%, 9405 lamps 2-4%. The 6% mid-band figure stands.' },
      { date: '2026-12-02', dutyRate: 6, note: 'Re-checked against the UK Trade Tariff API: 6912 ceramics 4-8%, 6911 12%, 7013 glassware 10%, 9405 lamps 2-4%. The recorded 6% sits mid-band. Unchanged.' },
      { date: '2026-07-15', dutyRate: 6.0, note: 'Verified. Ceramic AD duty extension confirmed.' }
    ]
  },

  // ── US → CANADA ────────────────────────────────────────────
  'us-canada': {
    id: 'us-canada',
    origin: 'United States', destination: 'Canada',
    category: 'General Cargo',
    dutyRate: 5.0, vatRate: 5, deMinimis: 20, vatDeMinimis: 20,
    currency: 'CAD',
    thresholdBase: 'fob',
    detailPage: '/us-to-canada-duty',
    lastVerified: '2026-12-16',
    rateStatus: 'changed-recently',
    deMinimisNote: 'Canada\'s counter-tariffs apply even below the de minimis threshold: goods on the United States Surtax Order list owe the surtax regardless of the CAD $20 / CAD $40 courier relief (CBSA Customs Notice 26-23, effective 8 Sep 2026).',
    rateSource: 'Canada Customs Tariff T2026 (in force 1 Jan 2026), CBSA; CBSA Customs Notice 26-23, United States Surtax Order (2026), eff. 8 Sep 2026; CBSA Memorandum D8-2-16 (Courier Imports Remission)',
    riskNote: 'USMCA eliminates duty on most US-origin goods — the 5.0% rate shown here applies to non-USMCA-qualifying items only. GST (5%) applies from CAD $20. Provincial sales taxes may apply on top. Canada added surtaxes of 15%, 25% and 50% on listed US-origin goods from 8 Sep 2026 (CBSA Customs Notice 26-23); the surtax is owed even on shipments below the de minimis threshold. Rates apply only to goods on the order list — check the list for your HS code rather than assuming a flat rate.',
    rateHistory: [
      { date: '2026-12-16', dutyRate: 5, note: 'Re-verified from the source notices: CBSA Customs Notice 26-23 (United States Surtax Order 2026, 15/25/50% on listed US-origin goods from 8 Sep 2026, owed below the CAD 20 de minimis) and the updated Customs Notice 25-11, which raised the steel and aluminium surtax on Schedules 1.1 and 2.1 from 25% to 50% on the same date. Lane percentage unchanged.' },
      { date: '2026-10-16', dutyRate: 5, note: 'Source record rebuilt, percentage carried over rather than re-derived: the citation now points at the Canada Customs Tariff T2026 and CBSA Customs Notice 26-23 (United States Surtax Order, in force 8 Sep 2026), and the de minimis note records that the surtaxes reach below the CAD 20 threshold.' },
      { date: '2026-09-08', dutyRate: 5.0, note: 'Canada imposed 15/25/50% surtaxes on listed US-origin goods (United States Surtax Order 2026, CBSA Customs Notice 26-23). The surtax applies even below the de minimis threshold.' },
      { date: '2026-07-15', dutyRate: 5.0, note: 'Verified. USMCA preference rules unchanged.' }
    ]
  },

  // ── CHINA → CANADA ─────────────────────────────────────────
  'cn-canada': {
    id: 'cn-canada',
    origin: 'China', destination: 'Canada',
    category: 'General Cargo',
    dutyRate: 6.5, vatRate: 5, deMinimis: 20, vatDeMinimis: 20,
    currency: 'CAD',
    thresholdBase: 'fob',
    detailPage: '/china-to-canada-freight',
    lastVerified: '2026-12-16',
    rateStatus: 'changed-recently',
    deMinimisNote: 'Canada\'s surtaxes reach below the de minimis threshold. A 25% surtax on steel derivatives from any country has applied since 26 Dec 2025, and a 25% temporary safeguard on wood cabinets and vanities since 31 Jul 2026 (Customs Notice 26-17).',
    rateSource: 'Canada Customs Tariff T2026 (in force 1 Jan 2026), CBSA; China Surtax Orders (steel and aluminium, 25%); CBSA Customs Notice 26-17, Wood Cabinet and Vanity Goods Surtax Order (eff. 31 Jul 2026)',
    riskNote: 'Vancouver port entry is the most common clearance point. China is not an FTA partner — full MFN rates apply. GST calculated on duty-paid value. Surtaxes on steel and aluminium derivatives (25% since 26 Dec 2025) and the 25% safeguard on wood cabinets and vanities (since 31 Jul 2026, for up to 200 days, CITT report due 15 Jan 2027) sit on top of MFN and apply below the de minimis threshold — verify your HS code against the order lists before quoting a landed cost.',
    rateHistory: [
      { date: '2026-12-16', dutyRate: 6.5, note: 'Re-verified against CBSA Customs Notice 26-17 and the Certain Wood Cabinet and Vanity Goods Surtax Order (SOR/2026-169, P.C. 2026-727): the 25% provisional safeguard runs for up to 200 days from 31 July 2026, the CITT report is due by 15 January 2027, and China is not among the exempt origins. MFN 6.5% unchanged.' },
      { date: '2026-10-16', dutyRate: 6.5, note: 'Source record rebuilt, percentage carried over rather than re-derived: the citation now points at the Canada Customs Tariff T2026, CBSA Customs Notice 26-17 (wood cabinets and vanities, 25% safeguard) and the steel-derivative surtax in force since 26 Dec 2025.' },
      { date: '2026-07-31', dutyRate: 6.5, note: '25% temporary safeguard on wood cabinets and vanities took effect (Customs Notice 26-17). The 25% surtax on steel derivatives has applied since 26 Dec 2025.' },
      { date: '2026-07-15', dutyRate: 6.5, note: 'Verified. No tariff changes for Chinese general cargo.' }
    ]
  },

  // ── UK → US ────────────────────────────────────────────────
  'uk-us': {
    id: 'uk-us',
    origin: 'United Kingdom', destination: 'United States',
    category: 'General Trade',
    dutyRate: 7.3, vatRate: 0, deMinimis: 0,
    currency: 'USD',
    thresholdBase: 'fob',
    deMinimisStatus: 'suspended',
    deMinimisNote: 'No duty de minimis. The $800 Section 321 exemption was suspended for all countries on 29 Aug 2025 (E.O. 14324) and made indefinite by CBP rule in June 2026 (E.O. 14388). Bona fide gifts of $100 or less and personal articles accompanying travellers remain exempt.',
    dutyLayers: [
      { name: 'Section 301 - forced-labour action', rate: 10,
        origin: 'the United Kingdom', tier: 'additive', basis: 'MFN', effective: '2026-07-24',
        rule: 'Stacks on top of MFN. Stacks with the existing Section 301 China lists; does not stack with Section 232 duties.',
        source: 'USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)' }
    ],
    detailPage: '/uk-to-us-duty',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'USITC HTS, full-chapter enumeration on 2 Jan 2027: every rated line of HS 22, 30, 49, 61, 62, 87 and 88 (945 of 1,052 lines; 49 compound, 35 specific and 23 cross-reference lines excluded) read at the general (MFN) rate; no US-UK free trade agreement in force; CBP de minimis suspension, E.O. 14324 / 14388, 91 FR 120 (24 Jun 2026); USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
    riskNote: 'The 7.3% is the mean over the 945 rated lines of the seven chapters this page covers - a measurement, not a legal rate: median 4.4%, 276 lines Free. It is carried by apparel: chapter 61 averages 11.8% on 227 lines and chapter 62 9.9% on 352. Books (49) are Free on all 29 lines, pharmaceuticals (30) average 0.4% with 54 of 58 lines Free, aerospace (88) 0.1% with 27 of 28 Free, vehicles and parts (87) 3.1%, and spirits (22) 1.4% across the 39 ad valorem lines before 34 specific-rated lines. No US-UK free trade agreement is in force: UK goods pay MFN, plus the additive 10% layer.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 7.3, note: 'Full-chapter enumeration of HS 22, 30, 49, 61, 62, 87 and 88 replaces the 3.5% planning figure: 1,052 lines, 945 rated (276 Free, 49 compound, 35 specific, 23 cross-references); mean 7.30% -> 7.3%, median 4.4%. Chapter means 1.45 / 0.36 / 0.00 / 11.80 / 9.91 / 3.09 / 0.11. The old 3.5% was a mid-band planning number with no published derivation; the MFN schedule is the same for every origin, so this is a better measurement of it.' },
      { date: '2026-12-25', dutyRate: 3.5, note: 'USITC check: 3926.90 at 3.1-3.4%, 8471.30 Free, 7326.90 Free, 9403.60 Free. No US-UK FTA, so MFN applies; the 3.5% planning figure is unchanged.' },
      { date: '2026-12-02', dutyRate: 3.5, note: 'Re-checked against the USITC HTS database: 3926.90 plastic articles 3.1-3.4%, 8471.30 computers Free, 7326.90 steel articles Free, 9403.60 wooden furniture Free. The recorded 3.5% is a mid-band planning figure. Unchanged.' },
      { date: '2026-10-16', dutyRate: 3.5, note: 'Re-verified against CBP and USTR sources. The $800 de minimis was found suspended for all countries (E.O. 14324/14388) and the threshold set to none. The forced-labour Section 301 layer effective 24 Jul 2026 was added to dutyLayers. MFN rate itself unchanged.' },
      { date: '2026-07-15', dutyRate: 3.5, note: 'Verified. MFN rates unchanged.' }
    ]
  },

  // ── EU → US ────────────────────────────────────────────────
  'eu-us': {
    id: 'eu-us',
    origin: 'European Union', destination: 'United States',
    category: 'General Cargo',
    dutyRate: 2.1, vatRate: 0, deMinimis: 0,
    currency: 'USD',
    thresholdBase: 'fob',
    deMinimisStatus: 'suspended',
    deMinimisNote: 'No duty de minimis. The $800 Section 321 exemption was suspended for all countries on 29 Aug 2025 (E.O. 14324) and made indefinite by CBP rule in June 2026 (E.O. 14388). Bona fide gifts of $100 or less and personal articles accompanying travellers remain exempt.',
    dutyLayers: [
      { name: 'Section 301 - forced-labour action', rate: 7.9,
        origin: 'the European Union', tier: 'fill', basis: 'MFN', effective: '2026-07-24',
        rule: 'Fill-to rule: MFN plus this duty totals 10%. The duty is nil where the MFN rate is already 10% or higher. Does not stack with Section 232 duties.',
        source: 'USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)' }
    ],
    detailPage: '/eu-to-us-duty',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'USITC HTS, full-chapter enumeration on 2 Jan 2027: every rated line of HS 22, 30, 42, 71, 84, 85, 87 and 91 (2,000 of 2,167 lines; 115 compound, 48 specific and 4 cross-reference lines excluded) read at the general (MFN) rate; CBP de minimis suspension, E.O. 14324 / 14388, 91 FR 120 (24 Jun 2026); USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
    riskNote: 'The 2.1% is the mean over the 2,000 rated lines of the eight chapters this page covers - a measurement, not a legal rate: median 0, 1,124 of the 2,000 lines Free. Machinery (84, 1.4%) and electricals (85, 1.5%) dominate the line count and carry the average; leather goods (42) average 8.9% with 9 Free lines of 88; vehicles and parts (87) 3.1% with trucks in 8704 at 25%; jewellery (71) 3.0%; watches (91) 3.8% across the 48 ad valorem lines, with 124 compound or specific lines outside the mean; food and drink (22) 1.4% across 39 ad valorem lines before 34 specific lines; pharmaceuticals (30) 0.4%. EU goods sit in the fill-to-10 band - 10% total where MFN is lower, nil where MFN already reaches 10%. No Section 301 China-list duty applies; Section 232 steel and aluminium sit outside this schedule.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 2.1, note: 'Full-chapter enumeration of HS 22, 30, 42, 71, 84, 85, 87 and 91 replaces the 4% basket figure: 2,167 lines, 2,000 rated (1,124 Free, 115 compound, 48 specific, 4 cross-references); mean 2.07% -> 2.1%, median 0. Chapter means 1.45 / 0.36 / 8.93 / 3.00 / 1.41 / 1.51 / 3.09 / 3.77. No rate changed - the old 4% was a mid-basket planning number.' },
      { date: '2026-12-25', dutyRate: 4, note: 'USITC basket re-checked: 8471.30 and 7326.90 Free, 3926.90 3.1-3.4%, 6204.62 8.9%. 4% remains inside the range.' },
      { date: '2026-12-02', dutyRate: 4, note: 'Re-checked against the USITC HTS database across a mixed basket: 8471.30 and 7326.90 Free, 3926.90 3.1-3.4%, 6204.62 8.9%. The recorded 4% sits inside that range. Unchanged.' },
      { date: '2026-10-16', dutyRate: 4, note: 'Re-verified against CBP and USTR sources. The $800 de minimis was found suspended for all countries (E.O. 14324/14388) and the threshold set to none. The forced-labour Section 301 layer effective 24 Jul 2026 was added to dutyLayers. MFN rate itself unchanged.' },
      { date: '2026-07-15', dutyRate: 4.0, note: 'Verified. Section 232 on EU steel/aluminum unchanged.' }
    ]
  },

  // ── GERMANY → US ───────────────────────────────────────────
  'de-us-auto': {
    id: 'de-us-auto',
    origin: 'Germany', destination: 'United States',
    category: 'Automotive Parts',
    dutyRate: 1.4, vatRate: 0, deMinimis: 0,
    currency: 'USD',
    thresholdBase: 'fob',
    deMinimisStatus: 'suspended',
    deMinimisNote: 'No duty de minimis. The $800 Section 321 exemption was suspended for all countries on 29 Aug 2025 (E.O. 14324) and made indefinite by CBP rule in June 2026 (E.O. 14388). Bona fide gifts of $100 or less and personal articles accompanying travellers remain exempt.',
    dutyLayers: [
      { name: 'Section 301 - forced-labour action', rate: 8.6,
        origin: 'the European Union', tier: 'fill', basis: 'MFN', effective: '2026-07-24',
        rule: 'Fill-to rule: MFN plus this duty totals 10%. The duty is nil where the MFN rate is already 10% or higher. Does not stack with Section 232 duties.',
        source: 'USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
        caveat: 'Auto parts are Section 232 goods in most cases and are exempt from this action; confirm the specific part.' }
    ],
    detailPage: '/germany-to-us-automotive',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'USITC HTS 2026, full enumeration of headings 8703 and 8708 on 2 Jan 2027: all 100 rated lines, 46 Free, mean 1.35%; US-EU auto sector agreement (no formal FTA); CBP de minimis suspension, E.O. 14324 / 14388, 91 FR 120 (24 Jun 2026); USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
    riskNote: 'The 1.4% is the mean over all 100 rated lines of 8703 and 8708 - a measurement, not a legal rate: 46 Free (46.0%), median 2.5%, top band 2.5%. Passenger cars (8703) are 2.5% on all 15 lines; parts (8708) average 1.1% over 85 lines because 46 of them are Free. The fill-to 10% layer tops any line below 10% up to 10% anyway, so the MFN schedule does not move the total on this lane. Engine blocks, transmissions and electronic control units sit under separate HTS headings - verify each part\'s 10-digit code.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 1.4, note: 'Full enumeration of headings 8703 and 8708 replaces the 2.5% headline line rate: 100 rated lines, 46 Free, mean 1.35% -> 1.4%, median 2.5%, max 2.5%. 8703 is 2.5% on all 15 lines; 8708 averages 1.15% with 46 of 85 Free. The fill-to top-up moves with the base (7.5 -> 8.6) so the 10% charged rate is unchanged. No rate changed.' },
      { date: '2026-12-25', dutyRate: 2.5, note: 'USITC check: 8708.40 gearboxes 2.5%, 8708.30 brakes and 8708.99 parts Free, 8483.20 housings 4.5%. Headline 2.5% stands.' },
      { date: '2026-12-02', dutyRate: 2.5, note: 'Re-checked against the USITC HTS database: 8708.40 gearboxes 2.5% is the general rate, 8708.30 brakes and 8708.99 parts Free, 8483.20 housings 4.5%. Recorded rate is the headline line rate. Unchanged.' },
      { date: '2026-10-16', dutyRate: 2.5, note: 'Re-verified against CBP and USTR sources. The $800 de minimis was found suspended for all countries (E.O. 14324/14388) and the threshold set to none. The forced-labour Section 301 layer effective 24 Jul 2026 was added to dutyLayers. MFN rate itself unchanged.' },
      { date: '2026-07-15', dutyRate: 2.5, note: 'Verified. No change.' }
    ]
  },

  // ── FRANCE → US ────────────────────────────────────────────
  'fr-us-luxury': {
    id: 'fr-us-luxury',
    origin: 'France', destination: 'United States',
    category: 'Cosmetics & Luxury Goods',
    dutyRate: 4.9, vatRate: 0, deMinimis: 0,
    currency: 'USD',
    thresholdBase: 'fob',
    deMinimisStatus: 'suspended',
    deMinimisNote: 'No duty de minimis. The $800 Section 321 exemption was suspended for all countries on 29 Aug 2025 (E.O. 14324) and made indefinite by CBP rule in June 2026 (E.O. 14388). Bona fide gifts of $100 or less and personal articles accompanying travellers remain exempt.',
    dutyLayers: [
      { name: 'Section 301 - forced-labour action', rate: 5.1,
        origin: 'the European Union', tier: 'fill', basis: 'MFN', effective: '2026-07-24',
        rule: 'Fill-to rule: MFN plus this duty totals 10%. The duty is nil where the MFN rate is already 10% or higher. Does not stack with Section 232 duties.',
        source: 'USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)' }
    ],
    detailPage: '/france-to-us-luxury',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'USITC HTS 2026, full enumeration of chapters 33, 42 and 71 on 2 Jan 2027: 237 rated lines of 240 (3 compound lines excluded), 84 Free, mean 4.93%; CBP de minimis suspension, E.O. 14324 / 14388, 91 FR 120 (24 Jun 2026); USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
    riskNote: 'The 4.9% is the mean over the 237 rated lines of chapters 33, 42 and 71 - a measurement, not a legal rate: 84 lines Free (35.4%), median 3.5%, top band 20% on 4202.12 and 4202.19. Leather goods (42) average 8.9% with only 9 of 88 lines Free; cosmetics (33) 1.4% with 26 of 41 Free; jewellery (71) 3.0% over 108 lines. Three compound lines (two in 3302, one in 4202) sit outside the mean. The fill-to 10% layer tops the total up to 10% anyway.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 4.9, note: 'Full enumeration of chapters 33, 42 and 71 replaces the 5.2% blended figure: 240 lines, 237 rated (84 Free, 3 compound); mean 4.93% -> 4.9%, median 3.5%, top band 20%. Chapter means 1.45 / 8.93 / 3.00. The fill-to top-up moves with the base (4.8 -> 5.1) so the 10% charged rate is unchanged. No rate changed.' },
      { date: '2026-12-25', dutyRate: 5.2, note: 'USITC check: 4202.21 handbags 5.3%, 7113.19 jewellery 5-7%, 3304.99 Free, 7013.37 12.5%. 5.2% tracks the handbag and jewellery lines. Unchanged.' },
      { date: '2026-12-02', dutyRate: 5.2, note: 'Re-checked against the USITC HTS database: 4202.21 handbags 5.3%, 7113.19 jewellery 5-7%, 3304.99 cosmetics Free, 7013.37 glassware 12.5%. The recorded 5.2% tracks the handbag and jewellery lines. Unchanged.' },
      { date: '2026-10-16', dutyRate: 5.2, note: 'Re-verified against CBP and USTR sources. The $800 de minimis was found suspended for all countries (E.O. 14324/14388) and the threshold set to none. The forced-labour Section 301 layer effective 24 Jul 2026 was added to dutyLayers. MFN rate itself unchanged.' },
      { date: '2026-07-15', dutyRate: 5.2, note: 'Verified. No changes to luxury goods classifications.' }
    ]
  },

  // ── ITALY → US ─────────────────────────────────────────────
  'it-us-industrial': {
    id: 'it-us-industrial',
    origin: 'Italy', destination: 'United States',
    category: 'Industrial Hardware',
    dutyRate: 1.4, vatRate: 0, deMinimis: 0,
    currency: 'USD',
    thresholdBase: 'fob',
    deMinimisStatus: 'suspended',
    deMinimisNote: 'No duty de minimis. The $800 Section 321 exemption was suspended for all countries on 29 Aug 2025 (E.O. 14324) and made indefinite by CBP rule in June 2026 (E.O. 14388). Bona fide gifts of $100 or less and personal articles accompanying travellers remain exempt.',
    dutyLayers: [
      { name: 'Section 301 - forced-labour action', rate: 8.6,
        origin: 'the European Union', tier: 'fill', basis: 'MFN', effective: '2026-07-24',
        rule: 'Fill-to rule: MFN plus this duty totals 10%. The duty is nil where the MFN rate is already 10% or higher. Does not stack with Section 232 duties.',
        source: 'USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
        caveat: 'Steel and aluminium articles are Section 232 goods and are exempt from this action.' }
    ],
    detailPage: '/italy-to-us-machinery',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'USITC HTS 2026, full enumeration of chapters 84, 82 and 90 on 2 Jan 2027: 1,214 rated lines of 1,261 (39 compound and 8 cross-reference lines excluded), 754 Free, mean 1.44%; CBP de minimis suspension, E.O. 14324 / 14388, 91 FR 120 (24 Jun 2026); USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
    riskNote: 'The 1.4% is the mean over the 1,214 rated lines of chapters 84, 82 and 90 - a measurement, not a legal rate: 754 lines Free (62.1%), median 0%, top line 16.0% on 9013.90. Machinery (84) averages 1.4% over 823 lines, tools and cutlery (82) 3.1% over 95, optical and medical instruments (90) 1.0% over 296 with 217 Free. 47 compound or cross-reference lines sit outside the mean. The fill-to 10% layer tops any line below 10% up to 10%.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 1.4, note: 'Full enumeration of chapters 84, 82 and 90 replaces the 3.8% planning figure: 1,261 lines, 1,214 rated (754 Free, 39 compound, 8 cross-references); mean 1.44% -> 1.4%, median 0%, top line 16.0%. Chapter means 1.41 / 3.07 / 1.00. The fill-to top-up moves with the base (6.2 -> 8.6) so the 10% charged rate is unchanged. No rate changed.' },
      { date: '2026-12-25', dutyRate: 3.8, note: 'USITC check: 8302.41 hardware 3.9%, 8207.30 tools 2.9-5.7%, 8205.59 7.2%, 7318.15 screws Free. 3.8% inside the band. Unchanged.' },
      { date: '2026-12-02', dutyRate: 3.8, note: 'Re-checked against the USITC HTS database: 8302.41 hardware 3.9%, 8207.30 tools 2.9-5.7%, 8205.59 hand tools 7.2%, 7318.15 screws Free. The recorded 3.8% sits inside that band. Unchanged.' },
      { date: '2026-10-16', dutyRate: 3.8, note: 'Re-verified against CBP and USTR sources. The $800 de minimis was found suspended for all countries (E.O. 14324/14388) and the threshold set to none. The forced-labour Section 301 layer effective 24 Jul 2026 was added to dutyLayers. MFN rate itself unchanged.' },
      { date: '2026-07-15', dutyRate: 3.8, note: 'Verified. No change.' }
    ]
  },

  // ── US → UK ────────────────────────────────────────────────
  'us-uk': {
    id: 'us-uk',
    origin: 'United States', destination: 'United Kingdom',
    category: 'General Cargo',
    dutyRate: 2.5, vatRate: 20, deMinimis: 135,
    currency: 'GBP',
    thresholdBase: 'cif',
    detailPage: '/us-to-uk-duty',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    deMinimisNote: 'The £135 duty relief is still in force. Its repeal was legislated by the HMT/HMRC low value imports policy paper of 13 July 2026, but commencement is left to Treasury regulations and must happen no later than October 2028 — so the relief applies today and is scheduled to end, not already ended.',
    rateSource: 'UK Trade Tariff API (UK Global Tariff), full-chapter enumeration on 2 Jan 2027: every declarable 10-digit line of HS 84, 94, 87 and 39 (2,389 lines, 2,388 rated) read at third-country duty; no US-UK FTA in force; HMT/HMRC low value imports policy paper (13 Jul 2026)',
    riskNote: 'The 2.5% is the mean over all 2,388 rated 10-digit lines of the four chapters this lane covers - a measurement, not a legal rate: 1,117 lines (46.8%) are 0.00%, 488 are 6.00% (plastics, 39), 440 are 2.00%, 208 are 4.00%, 99 are 10.00% (cars, 8703) and 20 are 8.00%. By chapter: machinery (84) 0.77%, furniture (94) 1.76%, vehicles (87) 5.07%, plastics (39) 4.89%; equal-weighted by chapter the figure is 3.1%. No US-UK free trade agreement is active, so MFN applies. 20% VAT on CIF + duty from the first pound. £135 threshold for customs duty only; VAT applies regardless.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 2.5, note: 'Full-chapter enumeration of the UK Global Tariff replaces the 4-heading sample: every rated 10-digit line of chapters 84, 94, 87 and 39 (2,388 of 2,389) read at third-country duty; mean 2.52% -> 2.5%, median 2.0%, 1,117 lines (46.8%) at 0.00%. Chapter means 0.77 / 1.76 / 5.07 / 4.89. The old 4.5% was a mid-band figure. No rate changed - this is a better measurement of the same schedule.' },
      { date: '2026-12-25', dutyRate: 4.5, note: 'UK Trade Tariff API: 8708 0-4%, 9403 0-4%, 3926 0-6%, 8471 0%. No US-UK agreement; 4.5% remains a mid-band figure.' },
      { date: '2026-12-02', dutyRate: 4.5, note: 'Re-checked against the UK Trade Tariff API: 8708 parts 0-4%, 9403 furniture 0-4%, 3926 0-6%, 8471 0%. No US-UK agreement exists, so the MFN rate applies in full. The recorded 4.5% sits inside that band. Unchanged.' },
      { date: '2026-07-15', dutyRate: 4.5, note: 'Verified. UK Global Tariff unchanged.' }
    ]
  },

  // ── EU → UK (POST-BREXIT) ──────────────────────────────────
  'eu-uk-brexit': {
    id: 'eu-uk-brexit',
    origin: 'European Union', destination: 'United Kingdom',
    category: 'General Cargo (Post-Brexit)',
    dutyRate: 2.8, vatRate: 20, deMinimis: 135,
    currency: 'GBP',
    thresholdBase: 'cif',
    detailPage: '/eu-to-uk-post-brexit',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    deMinimisNote: 'The £135 duty relief is still in force. Its repeal was legislated by the HMT/HMRC low value imports policy paper of 13 July 2026, but commencement is left to Treasury regulations and must happen no later than October 2028 — so the relief applies today and is scheduled to end, not already ended.',
    rateSource: 'UK-EU Trade and Cooperation Agreement (in force 1 May 2021); UK Trade Tariff API (UK Global Tariff), full-chapter enumeration on 2 Jan 2027: every declarable 10-digit line of HS 87, 39, 73 and 84 (2,694 lines, 2,693 rated) read at third-country duty - the rate a consignment pays without TCA preference; HMT/HMRC low value imports policy paper (13 Jul 2026)',
    riskNote: 'Zero tariff applies to goods meeting TCA rules of origin. The 2.8% is what a consignment pays when preference is not claimed or not supported - the mean third-country duty over the 2,693 rated 10-digit lines of chapters 87, 39, 73 and 84, a measurement rather than a legal rate: 1,419 lines (52.7%) are 0.00%, 488 at 6.00% (plastics), 431 at 2.00%, 184 at 4.00%, 99 at 10.00% (cars) and 34 steel tube lines in 7304-7306 at 50.00% since 1 Oct 2026. By chapter: vehicles (87) 5.07%, plastics (39) 4.89%, steel (73) 4.17%, machinery (84) 0.77%; equal-weighted by chapter the figure is 3.7%. £135 threshold for consignment-level VAT collection - above this, VAT is collected at import; below it, the seller must register for UK VAT.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 2.8, note: 'Full-chapter enumeration of the UK Global Tariff replaces the 4-heading sample: every rated 10-digit line of chapters 87, 39, 73 and 84 (2,693 of 2,694) read at third-country duty, the rate a consignment pays without TCA preference; mean 2.83% -> 2.8%, median 0.00%, 1,419 lines (52.7%) at 0.00%. The 50% third-country duty on 34 steel tube lines took effect 1 Oct 2026 and is included. The old 2.0% was a single-line reading on 7326.90, which is still 2.00%. No rate changed - this is a better measurement of the same schedule.' },
      { date: '2026-12-25', dutyRate: 2, note: 'UK Trade Tariff API: 7326.90 steel 2.00%; 8708 0-4%, 3926 0-6%. The 2% steel line is confirmed.' },
      { date: '2026-12-02', dutyRate: 2, note: 'Re-checked against the UK Trade Tariff API: 7326.90 steel articles 2.00%, 8708 parts 0-4%, 3926 0-6%. The recorded 2% is the steel line rate and the mode of the basket. Unchanged.' },
      { date: '2026-07-15', dutyRate: 2.0, note: 'TCA verification review complete. No changes to preference rules.' }
    ]
  },

  // ── CHINA → GERMANY ────────────────────────────────────────

  'vn-de-apparel': {
    id: 'vn-de-apparel',
    origin: 'Vietnam', destination: 'Germany',
    category: 'Apparel & Footwear',
    dutyRate: 0.0, vatRate: 19, deMinimis: 0,
    currency: 'EUR',
    thresholdBase: 'cif',
    deMinimisStatus: 'abolished',
    deMinimisNote: 'The 150 EUR customs duty relief was removed on 1 July 2026 (Council Regulation (EU) 2026/382). Consignments valued up to 150 EUR now pay a flat 3 EUR duty per item, per tariff heading, until 1 July 2028, after which normal tariff rates apply. VAT has been due from the first euro since 2021. The 3 EUR duty has applied since 1 July 2026; from 1 November 2026 a separate 2 EUR Union handling fee (2026/2152) is charged per item on distance sales, whatever the consignment value, so a single-line low-value parcel now clears at about 5 EUR before VAT.',
    lowValueDuty: { flat: 3, currency: 'EUR', appliesUpTo: 150, effective: '2026-07-01', until: '2028-07-01', fee: 2, feeEffective: '2026-11-01' },
    detailPage: '/vietnam-to-germany-apparel',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'EU TARIC measures_details, Area=VN, full-chapter enumeration at SimDate 20270102: all 596 CN8 lines of HS 61, 62, 64, 42 and 52 (832 ten-digit codes) carry a Viet Nam tariff preference under the EU-Vietnam FTA; 595 read 0% and 61044300 reads 3%, a code-weighted mean of 0.005% against a 9.66% ERGA OMNES mean.',
    riskNote: 'Zero is conditional on a statement of origin. EVFTA uses a fabric-forward rule for Chapters 61 and 62 - cloth woven or knitted in Vietnam or the EU - so garments cut and sewn from imported fabric do not qualify. Without origin proof the ERGA OMNES schedule applies: 12% on most garments, 8% on leather footwear, 16.8-17% on synthetic footwear, averaging 9.66% over the 596 lines. One line stays above zero: 61044300, knitted dresses of synthetic fibres, at 3%. The 62046231 trouser line the December sample put at 1.5% reads 0% on the 1 January 2027 schedule.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 0, note: 'Full-chapter enumeration at SimDate 20270102 replaces the 10-line sample: all 596 CN8 lines of chapters 61/62/64/42/52 carry a Viet Nam preference, 595 at 0% and 61044300 at 3% (mean 0.005%, ERGA OMNES mean 9.66%). 62046231, at 1.5% in December, reads 0% on the 1 January 2027 schedule.' },
      { date: '2026-12-25', dutyRate: 0, note: 'Re-queried TARIC at SimDate 20261225 with VN as origin: nine of ten lines return 0% under the EU-Vietnam FTA, 62046231 returns 1.5%, mean 0.15% rounding to 0.0.' },
      { date: '2026-12-02', dutyRate: 0.0, note: 'New corridor. Ten codes sampled through TARIC with Vietnam as origin; nine return a 0% preference and 62046231 returns 1.5%, giving a basket mean of 0.15% rounded to zero. MFN on the same lines averages 10.85%.' }
    ]
  },
  'bd-de-apparel': {
    id: 'bd-de-apparel',
    origin: 'Bangladesh', destination: 'Germany',
    category: 'Apparel & Home Textiles',
    dutyRate: 0.0, vatRate: 19, deMinimis: 0,
    currency: 'EUR',
    thresholdBase: 'cif',
    deMinimisStatus: 'abolished',
    deMinimisNote: 'The 150 EUR customs duty relief was removed on 1 July 2026 (Council Regulation (EU) 2026/382). Consignments valued up to 150 EUR now pay a flat 3 EUR duty per item, per tariff heading, until 1 July 2028, after which normal tariff rates apply. VAT has been due from the first euro since 2021. The 3 EUR duty has applied since 1 July 2026; from 1 November 2026 a separate 2 EUR Union handling fee (2026/2152) is charged per item on distance sales, whatever the consignment value, so a single-line low-value parcel now clears at about 5 EUR before VAT.',
    lowValueDuty: { flat: 3, currency: 'EUR', appliesUpTo: 150, effective: '2026-07-01', until: '2028-07-01', fee: 2, feeEffective: '2026-11-01' },
    detailPage: '/bangladesh-to-germany-apparel',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'EU TARIC measures_details, Area=BD, full-chapter enumeration at SimDate 20270102: all 412 CN8 lines of HS 61, 62 and 63 (584 ten-digit codes) carry a GSP-EBA preference at 0% (TARIC legal basis R2613952) against an ERGA OMNES third country duty averaging 11.26%.',
    riskNote: 'The preference is complete on this lane - 412 of 412 CN8 lines at 0% - but it rests on least-developed-country status, not on a treaty: the EU grants a three-year transition after graduation, then the standard GSP rate applies. Origin is documented with a REX statement. The LDC rules allow a single transformation, so imported fabric does not disqualify a Bangladeshi garment, unlike the EVFTA fabric-forward test. Without the statement the ERGA OMNES rate applies: 12% on 347 of the 412 lines, 11.26% averaged across the chapters.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 0, note: 'Full-chapter enumeration at SimDate 20270102 replaces the 8-line sample: all 412 CN8 lines of chapters 61/62/63 carry a 0% Bangladesh preference under EBA (legal basis R2613952) against an ERGA OMNES schedule averaging 11.26% (12% on 347 lines). Zero confirmed.' },
      { date: '2026-12-25', dutyRate: 0, note: 'Re-queried TARIC at SimDate 20261225: all eight lines carry a 0% Bangladesh preference under EBA against 12% MFN. Zero confirmed.' },
      { date: '2026-12-02', dutyRate: 0.0, note: 'New corridor. Eight codes across Chapters 61, 62 and 63 sampled with Bangladesh as origin; every one returns a 0% preference against 12% MFN, so the basket mean is zero with no gaps.' }
    ]
  },
  'in-de-textiles': {
    id: 'in-de-textiles',
    origin: 'India', destination: 'Germany',
    category: 'Textiles & Home Textiles',
    dutyRate: 8.3, vatRate: 19, deMinimis: 0,
    currency: 'EUR',
    thresholdBase: 'cif',
    deMinimisStatus: 'abolished',
    deMinimisNote: 'The 150 EUR customs duty relief was removed on 1 July 2026 (Council Regulation (EU) 2026/382). Consignments valued up to 150 EUR now pay a flat 3 EUR duty per item, per tariff heading, until 1 July 2028, after which normal tariff rates apply. VAT has been due from the first euro since 2021. The 3 EUR duty has applied since 1 July 2026; from 1 November 2026 a separate 2 EUR Union handling fee (2026/2152) is charged per item on distance sales, whatever the consignment value, so a single-line low-value parcel now clears at about 5 EUR before VAT.',
    lowValueDuty: { flat: 3, currency: 'EUR', appliesUpTo: 150, effective: '2026-07-01', until: '2028-07-01', fee: 2, feeEffective: '2026-11-01' },
    detailPage: '/india-to-germany-textiles',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'EU TARIC measures_details, Area=IN, full-chapter enumeration at SimDate 20270102: every CN8 line of HS 52, 61, 62 and 63 (561 lines, 810 ten-digit codes). 410 lines carry the standard-GSP preference (legal basis R2613951) - 20% off MFN, so 9.6% on garments against 12% - while all 149 lines of Chapter 52 and two Chapter 63 lines carry no preference; code-weighted mean 8.30%.',
    riskNote: 'The 8.3% is the mean over all 561 CN8 lines in the four chapters this lane covers, not a legal rate: garments (61) average 9.28%, woven garments (62) 9.23% and made-up textiles (63) 7.95%, while all 149 lines of woven cotton fabric (52) carry no preference and pay MFN, averaging 6.36%. 410 of the 561 lines carry the preference; 151 are MFN-only. Claiming it needs a REX statement of origin and the GSP manufacture test, which is stricter than the LDC rule - Indian garments made from imported cloth generally do not qualify. Equal-weighted by chapter the lane figure is 8.2%. The replacement GSP Regulation has applied since 1 January 2027 (TARIC legal basis R2613951).',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 8.3, note: 'Full-chapter enumeration at SimDate 20270102 replaces the 5-line sample: all 561 CN8 lines of chapters 52/61/62/63 average 8.30% (8.2% chapter-equal). 410 lines carry the GSP preference - 9.6% on the 12% garment lines, 20% off MFN - while all 149 lines of chapter 52 are MFN-only (93 at 8%, 46 at 4%, 6 at 0%). The 5-line sample had put the lane at 9.28%.' },
      { date: '2026-12-25', dutyRate: 9.3, note: 'Re-queried TARIC at SimDate 20261225: 61091000, 62052000, 62046231 and 63023100 at the 9.6% GSP preference, 52094200 with no preference at 8% MFN; mean 9.28%, rounding to 9.3%.' },
      { date: '2026-12-02', dutyRate: 9.3, note: 'New corridor. Five textile codes sampled with India as origin: 61091000, 62052000, 62046231 and 63023100 return a 9.6% preference against 12% MFN, 52094200 returns none at 8% MFN. Basket mean 9.28% rounded to 9.3%.' }
    ]
  },

  'jp-de-machinery': {
    id: 'jp-de-machinery',
    origin: 'Japan', destination: 'Germany',
    category: 'Machinery & Auto Parts',
    dutyRate: 0.1, vatRate: 19, deMinimis: 0,
    currency: 'EUR',
    thresholdBase: 'cif',
    deMinimisStatus: 'abolished',
    deMinimisNote: 'The 150 EUR customs duty relief was removed on 1 July 2026 (Council Regulation (EU) 2026/382). Consignments valued up to 150 EUR now pay a flat 3 EUR duty per item, per tariff heading, until 1 July 2028, after which normal tariff rates apply. VAT has been due from the first euro since 2021. The 3 EUR duty has applied since 1 July 2026; from 1 November 2026 a separate 2 EUR Union handling fee (2026/2152) is charged per item on distance sales, whatever the consignment value, so a single-line low-value parcel now clears at about 5 EUR before VAT.',
    lowValueDuty: { flat: 3, currency: 'EUR', appliesUpTo: 150, effective: '2026-07-01', until: '2028-07-01', fee: 2, feeEffective: '2026-11-01' },
    detailPage: '/japan-to-germany-machinery',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'EU TARIC measures_details, Area=JP, full-chapter enumeration at SimDate 20270102: every CN8 line of HS 84, 85, 87 and 90 (1,839 lines, 2,817 ten-digit codes). 1,364 lines carry a Japan tariff preference under the EU-Japan EPA (1,341 at 0%, 23 at 2.7-6.2%); 466 lines are already at 0% without a preference (465 at an ERGA OMNES rate of 0%, plus 84439110 under a 0% end-use suspension), seven 8708 parts subheadings carry a 3% non-preferential duty under end-use (EU001), and 2 hybrid-car lines carry a 10% third-country duty under the provisional HEV safeguard (R1618210). Code-weighted mean 0.08%, rounded to 0.1%, against a 2.52% ERGA OMNES mean.',
    riskNote: 'Zero is conditional on an origin declaration from the exporter, which the EPA puts on the invoice rather than an EUR.1 - no certificate to chase, and no excuse for shipping without one. The zero is not quite total: 23 lines carry a positive preference, 21 of them in Chapter 87 - road tractors and six bus lines at 6.2%, five bus lines at 3.8%, five tractor lines at 2.7% - plus 85285900 and 85286980 at 3.8%. Two hybrid-car lines, 87034010 and 87036010, pay 10% under the provisional safeguard (R1618210) and have no preference row at all. Seven 8708 parts subheadings (87081010, 87082110, 87087010, 87088020, 87089120, 87089310, 87089910) sit outside the preference as well and pay a 3% non-preferential duty under end-use (EU001). Machinery is total: all 897 lines of Chapter 84 and all 215 of Chapter 90 read 0%. Without a valid declaration the corridor pays ERGA OMNES, 2.52% averaged and 22% on 8704 goods vehicles. Chapters 84 and 85 are judged on where the parts were made, so a Japanese machine built from Chinese modules can miss the rule even with Japanese final labour.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 0.1, note: 'Full-chapter enumeration at SimDate 20270102 replaces the 12-line sample: all 1,839 CN8 lines of chapters 84/85/87/90 average 0.08% (0.1% at one decimal). 1,364 lines carry a Japan preference - 1,341 at 0%, 23 at 2.7-6.2% (road tractors, buses, tractors, two video-apparatus lines) - 466 are already at 0% without a preference (465 at a 0% ERGA OMNES rate, plus 84439110 under end-use), seven 8708 parts subheadings pay 3% under a non-preferential end-use duty (EU001) and 2 hybrid-car lines pay 10% under the HEV safeguard (R1618210). Chapters 84 and 90 are 0% on every line; ERGA OMNES averages 2.52%, max 22%.' },
      { date: '2026-12-07', dutyRate: 0.0, note: 'New corridor. Twelve codes across Chapters 84, 85, 87 and 90 sampled with Japan as origin; every one returns 0%, either as a Japan tariff preference (ten lines) or because MFN is already zero (85176200, 90273000). MFN on the same basket averages 3.14%, topping out at 10% on passenger cars.' }
    ]
  },
  'kr-de-electronics': {
    id: 'kr-de-electronics',
    origin: 'South Korea', destination: 'Germany',
    category: 'Electronics & Auto Parts',
    dutyRate: 0.0, vatRate: 19, deMinimis: 0,
    currency: 'EUR',
    thresholdBase: 'cif',
    deMinimisStatus: 'abolished',
    deMinimisNote: 'The 150 EUR customs duty relief was removed on 1 July 2026 (Council Regulation (EU) 2026/382). Consignments valued up to 150 EUR now pay a flat 3 EUR duty per item, per tariff heading, until 1 July 2028, after which normal tariff rates apply. VAT has been due from the first euro since 2021. The 3 EUR duty has applied since 1 July 2026; from 1 November 2026 a separate 2 EUR Union handling fee (2026/2152) is charged per item on distance sales, whatever the consignment value, so a single-line low-value parcel now clears at about 5 EUR before VAT.',
    lowValueDuty: { flat: 3, currency: 'EUR', appliesUpTo: 150, effective: '2026-07-01', until: '2028-07-01', fee: 2, feeEffective: '2026-11-01' },
    detailPage: '/korea-to-germany-electronics',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'EU TARIC measures_details, Area=KR, full-chapter enumeration at SimDate 20270102: every CN8 line of HS 39, 84, 85, 87 and 90 (2,055 lines, 3,398 ten-digit codes). 1,783 lines carry a Korea tariff preference at 0% under the EU-Korea FTA, 270 are already 0% at MFN, and 2 hybrid-car lines (87034010, 87036010) carry a 10% third-country duty under the provisional HEV safeguard (R1618210); code-weighted mean 0.01% against a 2.83% ERGA OMNES mean.',
    riskNote: 'The oldest of the EU agreements with Asia, in force since July 2011, and the one most often taken for granted: the zero is claimed with an origin declaration, and a shipment that loses it pays MFN - 8% on bearings, 6.5% on plastic parts, 3.5% on auto parts, 10% on cars, 22% on 8704 goods vehicles. On this lane the zero holds on every line but two: all 2,055 CN8 lines read 0% except 87034010 and 87036010, hybrid passenger cars, which carry a 10% third-country duty under the provisional HEV safeguard (R1618210). Origin is a value test: non-originating materials have to stay at or below 45% of the ex-works price, or the parts have to change heading. That is a different test from the product-specific rules of the EPA, so a bill of materials cleared under one agreement does not automatically clear under the other. Transhipment through a third country only keeps the preference with evidence that the goods stayed under customs supervision.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 0, note: 'Full-chapter enumeration at SimDate 20270102 replaces the 10-line sample: all 2,055 CN8 lines of chapters 39/84/85/87/90 read 0% - 1,783 through a Korea preference, 270 already free at MFN - for a mean of 0.01%. The only duty on the lane is the 10% provisional HEV safeguard on 87034010 and 87036010 (R1618210). ERGA OMNES duty averages 2.83% and reaches 22% on 8704.' },
      { date: '2026-12-07', dutyRate: 0.0, note: 'New corridor. Ten codes across Chapters 39, 84, 85, 87 and 90 sampled with Korea as origin; every one returns 0%, either as a Korea tariff preference (nine lines) or because MFN is already zero (85176200). MFN on the same basket averages 3.95%, topping out at 10% on passenger cars.' }
    ]
  },
  'tw-de-industrial': {
    id: 'tw-de-industrial',
    origin: 'Taiwan', destination: 'Germany',
    category: 'Electronics, Machinery & Bicycles',
    dutyRate: 2.8, vatRate: 19, deMinimis: 0,
    currency: 'EUR',
    thresholdBase: 'cif',
    deMinimisStatus: 'abolished',
    deMinimisNote: 'The 150 EUR customs duty relief was removed on 1 July 2026 (Council Regulation (EU) 2026/382). Consignments valued up to 150 EUR now pay a flat 3 EUR duty per item, per tariff heading, until 1 July 2028, after which normal tariff rates apply. VAT has been due from the first euro since 2021. The 3 EUR duty has applied since 1 July 2026; from 1 November 2026 a separate 2 EUR Union handling fee (2026/2152) is charged per item on distance sales, whatever the consignment value, so a single-line low-value parcel now clears at about 5 EUR before VAT.',
    lowValueDuty: { flat: 3, currency: 'EUR', appliesUpTo: 150, effective: '2026-07-01', until: '2028-07-01', fee: 2, feeEffective: '2026-11-01' },
    detailPage: '/taiwan-to-germany-machinery',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'EU TARIC measures_details, Area=TW, full-chapter enumeration at SimDate 20270102: every CN8 line of HS 39, 84, 85, 87 and 90 (2,055 lines, 3,398 ten-digit codes). No line carries a Taiwan preference row. 599 lines read 0%; the code-weighted mean is 2.82%, rounded to 2.8%, against a 2.81% mean over the 2,053 lines with an ad valorem duty row; range 0% (84713000 laptops, 84733020 computer parts, 85176200 routers) to 22% (20 lines of heading 8704 goods vehicles). The 3% duty on seven 8708 subheadings is booked as a non-preferential duty under end-use (EU001); 87034010 and 87036010 carry a 10% third-country duty under the provisional HEV safeguard (R1618210).',
    riskNote: 'There is no agreement to claim and no GSP: Taiwan does not sit in the EU preference schemes, so the tariff schedule is simply the price. That removes the origin-paperwork lever and moves the work to classification and valuation - a bicycle clears at 14% while a bicycle part clears at 4.7%, and the two are one heading apart; a finished car pays 10% and a goods vehicle 22%. Across the 2,055 CN8 lines enumerated the mean is 2.82%, but 599 lines are already 0% (all 8471, 8473, 8517, 8541 and 8542 lines among them) while Chapter 87 averages 7.59%. Anti-dumping is line-specific rather than corridor-wide: this enumeration covers duty and preference rows only, not trade-defence measures, so a product in an area under investigation needs its own check against the TARIC measures list.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 2.8, note: 'Full-chapter enumeration at SimDate 20270102 replaces the 9-line sample: all 2,055 CN8 lines of chapters 39/84/85/87/90 carry no Taiwan preference, so the mean is the MFN mean: 2.82%, rounded to 2.8% (was 4.56% from nine lines). 599 lines read 0% (29.1%); range 0% on laptops, computer parts and routers to 22% on 20 lines of 8704 goods vehicles, 16% on buses and tractors, 14% on 87120030 bicycles. MFN averages 2.81% across the 2,053 lines with an ad valorem row.' },
      { date: '2026-12-07', dutyRate: 4.6, note: 'New corridor. Nine codes across Chapters 39, 84, 85, 87 and 90 sampled with Taiwan as origin; none returns a preference, so the basket mean is the MFN mean: 4.56%, rounded to 4.6%. Range 0% (computer parts, routers) to 14% (bicycles).' }
    ]
  },
  'pk-de-textiles': {
    id: 'pk-de-textiles',
    origin: 'Pakistan', destination: 'Germany',
    category: 'Textiles & Home Textiles',
    dutyRate: 0.0, vatRate: 19, deMinimis: 0,
    currency: 'EUR',
    thresholdBase: 'cif',
    deMinimisStatus: 'abolished',
    deMinimisNote: 'The 150 EUR customs duty relief was removed on 1 July 2026 (Council Regulation (EU) 2026/382). Consignments valued up to 150 EUR now pay a flat 3 EUR duty per item, per tariff heading, until 1 July 2028, after which normal tariff rates apply. VAT has been due from the first euro since 2021. The 3 EUR duty has applied since 1 July 2026; from 1 November 2026 a separate 2 EUR Union handling fee (2026/2152) is charged per item on distance sales, whatever the consignment value, so a single-line low-value parcel now clears at about 5 EUR before VAT.',
    lowValueDuty: { flat: 3, currency: 'EUR', appliesUpTo: 150, effective: '2026-07-01', until: '2028-07-01', fee: 2, feeEffective: '2026-11-01' },
    detailPage: '/pakistan-to-germany-textiles',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'EU TARIC measures_details, Area=PK, full-chapter enumeration at SimDate 20270102: every CN8 line of HS 52, 55, 57, 61, 62 and 63 (745 lines, 1,018 ten-digit codes). All 745 lines carry a GSP+ tariff preference at 0%, booked in TARIC as "GSP+ 2027" under legal basis R2613953. The ERGA OMNES third country duty averages 9.15% over the 744 lines with a simple ad valorem row - 12% on 347 lines, 8% on 225, 4% on 101 - and 57011090 carries 8% capped at 2.80 EUR/m2. No line returns a positive binding rate.',
    riskNote: 'GSP+ is a conditional concession, not a treaty rate: the renewed GSP Regulation, signed 18 June 2026, applies from 1 January 2027 with 32 conventions instead of 27, and TARIC already books the preference as "GSP+ 2027" (R2613953). Existing beneficiaries keep preferences only through a transition to 31 December 2028 while they reapply with an action plan; Pakistan must reapply, and the Commission 2023-2025 assessment raised compliance concerns. The 0% is claimed with a REX statement of origin, not an EUR.1; textile product-specific rules generally require manufacture from yarn for fabric and from fabric for garments. Group III regional cumulation with India, Bangladesh and Sri Lanka can help only where the input country is still a beneficiary at export.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 0, note: 'Full-chapter enumeration at SimDate 20270102 replaces the 10-line sample: all 745 CN8 lines of chapters 52/55/57/61/62/63 carry a GSP+ preference at 0%, now booked as "GSP+ 2027" (R2613953). ERGA OMNES duty averages 9.15% over 744 lines - 12% on 347 lines, 8% on 225, 4% on 101; 57011090 is 8% capped at 2.80 EUR/m2.' },
      { date: '2026-12-10', dutyRate: 0.0, note: 'New corridor. Ten codes across Chapters 52, 55, 57, 61, 62 and 63 sampled with Pakistan as origin; all ten return a GSP+ tariff preference at 0%. ERGA OMNES third country duty is 8% on fabric, synthetic staple and carpets and 12% on garments and made-up textiles, averaging 10.40%.' }
    ]
  },
  'kh-de-apparel': {
    id: 'kh-de-apparel',
    origin: 'Cambodia', destination: 'Germany',
    category: 'Apparel, Footwear & Travel Goods',
    dutyRate: 2.8, vatRate: 19, deMinimis: 0,
    currency: 'EUR',
    thresholdBase: 'cif',
    deMinimisStatus: 'abolished',
    deMinimisNote: 'The 150 EUR customs duty relief was removed on 1 July 2026 (Council Regulation (EU) 2026/382). Consignments valued up to 150 EUR now pay a flat 3 EUR duty per item, per tariff heading, until 1 July 2028, after which normal tariff rates apply. VAT has been due from the first euro since 2021. The 3 EUR duty has applied since 1 July 2026; from 1 November 2026 a separate 2 EUR Union handling fee (2026/2152) is charged per item on distance sales, whatever the consignment value, so a single-line low-value parcel now clears at about 5 EUR before VAT.',
    lowValueDuty: { flat: 3, currency: 'EUR', appliesUpTo: 150, effective: '2026-07-01', until: '2028-07-01', fee: 2, feeEffective: '2026-11-01' },
    detailPage: '/cambodia-to-germany-apparel',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'EU TARIC measures_details, Area=KH, full-chapter enumeration at SimDate 20270102: every CN8 line of HS 42, 61, 62, 63 and 64 (526 lines, 738 ten-digit codes). 355 lines carry a GSP-EBA preference at 0% (legal basis R2613952); 171 lines have no preference row and pay ERGA OMNES third country duty - 12% on 77 lines of Chapters 61 and 62, 8% on 46 lines of footwear, up to 17%. Code-weighted binding mean 2.84%, rounded to 2.8%, against a 10.64% MFN mean; 67.5% of lines read 0%.',
    riskNote: 'The EU partially withdrew Cambodia EBA preferences effective 12 August 2020, and TARIC at SimDate 20270102 still shows the withdrawal line by line: 171 of the 526 CN8 lines in Chapters 42, 61, 62, 63 and 64 have no preference row - all 36 lines of Chapter 42, 29 of 147 in Chapter 61 (headings 6103, 6105, 6107, 6109, 6115), 53 of 186 in Chapter 62 (6203, 6205, 6207, 6211, 6212) and 53 of 78 in Chapter 64 (6403, 6405, 6406). The withdrawal is by CN code, not by country, so a single shipment can mix 0% and MFN lines. The 2.8% is a weighted mean and is not a rate any shipment pays: a T-shirt at 61091000 pays 12%, bed linen at 63026000 pays 0%, leather footwear at 64039996 pays 8% while plastic footwear at 64029998 pays 0%. A valid REX statement is necessary but cannot restore a preference that the withdrawal removed. EBA ends after LDC graduation, expected around 2029, following a three-year transition.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 2.8, note: 'Full-chapter enumeration at SimDate 20270102 replaces the 8-line sample: of 526 CN8 lines in chapters 42/61/62/63/64, 355 carry a GSP-EBA preference at 0% (R2613952) and 171 have no preference row - all 36 lines of chapter 42, 29 of 147 in 61 (6103/6105/6107/6109/6115), 53 of 186 in 62 (6203/6205/6207/6211/6212), 53 of 78 in 64 (6403/6405/6406). Binding mean 2.84%, rounded to 2.8% (was 4.34%), against a 10.64% MFN mean.' },
      { date: '2026-12-10', dutyRate: 4.3, note: 'New corridor. Eight codes sampled with Cambodia as origin; four return a GSP-EBA preference at 0% and four return no preference row and pay MFN (12%, 12%, 8%, 2.7%). The binding basket mean is 4.34%, rounded to 4.3%, against an MFN mean of 10.94%. The 2020 partial withdrawal is visible line by line.' }
    ]
  },
  'lk-de-apparel': {
    id: 'lk-de-apparel',
    origin: 'Sri Lanka', destination: 'Germany',
    category: 'Apparel, Tea & Rubber',
    dutyRate: 0.0, vatRate: 19, deMinimis: 0,
    currency: 'EUR',
    thresholdBase: 'cif',
    deMinimisStatus: 'abolished',
    deMinimisNote: 'The 150 EUR customs duty relief was removed on 1 July 2026 (Council Regulation (EU) 2026/382). Consignments valued up to 150 EUR now pay a flat 3 EUR duty per item, per tariff heading, until 1 July 2028, after which normal tariff rates apply. VAT has been due from the first euro since 2021. The 3 EUR duty has applied since 1 July 2026; from 1 November 2026 a separate 2 EUR Union handling fee (2026/2152) is charged per item on distance sales, whatever the consignment value, so a single-line low-value parcel now clears at about 5 EUR before VAT.',
    lowValueDuty: { flat: 3, currency: 'EUR', appliesUpTo: 150, effective: '2026-07-01', until: '2028-07-01', fee: 2, feeEffective: '2026-11-01' },
    detailPage: '/sri-lanka-to-germany-apparel',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'EU TARIC measures_details, Area=LK, full-chapter enumeration at SimDate 20270102: every CN8 line of HS 09, 40, 61, 62 and 63 (553 lines, 751 ten-digit codes). 521 lines carry a GSP+ tariff preference at 0%, booked in TARIC as "GSP+ 2027" under legal basis R2613953; the other 32 carry no preference row because the ERGA OMNES duty is already 0% (black tea 09024000 among them). Every line binds at 0%. The ERGA OMNES schedule displaced averages 9.06%: 11.60% on Chapter 61, 11.55% on 62, 9.95% on 63, 2.50% on 40 and 2.84% on 09.',
    riskNote: 'GSP+ was restored to Sri Lanka in 2017 and is conditional on implementing the international conventions; the renewed Regulation applies from 1 January 2027 with 32 conventions instead of 27, TARIC already books the preference as "GSP+ 2027" (R2613953), and existing beneficiaries keep preferences through a transition to 31 December 2028 while they reapply. Across the 553 CN8 lines enumerated every line binds at 0%: 521 through the preference, 32 because MFN is already 0%. The preference is worth 12 points on apparel and exactly zero on black tea at 09024000, which is already free at MFN; other tea, coffee and spice lines do rely on it, against MFN rates up to 12.5%. Tea carries food-law obligations (traceability under Regulation (EC) 178/2002 and pesticide residue limits under 396/2005) that a 0% duty does not waive. Claims use a REX statement, not an EUR.1.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 0, note: 'Full-chapter enumeration at SimDate 20270102 replaces the 9-line sample: all 553 CN8 lines of chapters 09/40/61/62/63 bind at 0% - 521 through a GSP+ preference now booked as "GSP+ 2027" (R2613953) and 32 already 0% at MFN. ERGA OMNES averages 9.06% (12% on 347 lines of chapters 61/62/63; 2.50% on rubber, 2.84% on coffee, tea and spices).' },
      { date: '2026-12-10', dutyRate: 0.0, note: 'New corridor. Nine codes sampled with Sri Lanka as origin; seven carry a GSP+ preference at 0% against 12% MFN on Chapters 61, 62 and 63 and 2.7% on 40151900, while 09024000 black tea is 0% at MFN with no preference row. The MFN basket averages 9.63%.' }
    ]
  },

  'cn-de': {
    id: 'cn-de',
    origin: 'China', destination: 'Germany',
    category: 'Industrial & Automation',
    dutyRate: 2.6, vatRate: 19, deMinimis: 0,
    currency: 'EUR',
    thresholdBase: 'cif',
    deMinimisStatus: 'abolished',
    deMinimisNote: 'The 150 EUR customs duty relief was removed on 1 July 2026 (Council Regulation (EU) 2026/382). Consignments valued up to 150 EUR now pay a flat 3 EUR duty per item, per tariff heading, until 1 July 2028, after which normal tariff rates apply. VAT has been due from the first euro since 2021. The 3 EUR duty has applied since 1 July 2026; from 1 November 2026 a separate 2 EUR Union handling fee (2026/2152) is charged per item on distance sales, whatever the consignment value, so a single-line low-value parcel now clears at about 5 EUR before VAT.',
    lowValueDuty: { flat: 3, currency: 'EUR', appliesUpTo: 150, effective: '2026-07-01', until: '2028-07-01', fee: 2, feeEffective: '2026-11-01' },
    detailPage: '/china-to-germany-customs',
    lastVerified: '2026-12-27',
    rateStatus: 'changed-recently',
    rateSource: 'EU TARIC measures_details (Third country duty, ERGA OMNES) full-chapter enumeration at SimDate 20261226: every CN8 line of HS 84, 85, 90, 73, 76 and 87 (2,132 lines, 2,101 with an MFN row), code-weighted mean 2.56%; Council Regulation (EU) 2026/382 for the low-value charge',
    riskNote: 'The 2.6% is the mean over all 2,101 rated CN8 lines in the six chapters this lane covers, not a legal rate: by chapter, machinery (84) 1.9%, electricals (85) 2.0%, instruments (90) 1.1%, steel articles (73) 1.7%, aluminium (76) 6.5% and vehicles (87) 7.9%. 31% of the lines are duty-free and the range runs 0% to 22.0% (a lorry). Equal-weighted by chapter the figure is 3.5%. 19% EUSt sits on CIF + duty.',
    rateHistory: [
      { date: '2026-12-27', dutyRate: 2.6, note: 'Full-chapter enumeration at SimDate 20261226 replaces the 12-line sample: all 2,101 rated CN8 lines of chapters 84/85/90/73/76/87 average 2.56% (3.5% if the six chapters are weighted equally). The 12-line sample had put it at 2.97%. No schedule change - this is a better measurement of the same schedule.' },
      { date: '2026-12-25', dutyRate: 3, note: 'TARIC re-query at SimDate 20261225: 12 of 14 sampled codes returned a rate (85044090 and 90278080 are retired), mean 2.97% rounding to 3.0%. No schedule change.' },
      { date: '2026-12-02', dutyRate: 3.0, note: 'Basket re-measured against TARIC. The old 4.2% was never tied to a set of lines; sampling 12 codes across chapters 84/85/90/73/76/87 gives a mean of 2.97%, rounded to 3.0%. Nothing in the schedule moved today - this is a correction of the estimate, not a change in the law.' },
      { date: '2026-10-16', dutyRate: 4.2, note: 'Re-verified. The 150 EUR customs duty relief was removed on 1 Jul 2026 (Council Regulation (EU) 2026/382); consignments up to 150 EUR now pay a flat 3 EUR duty per item until 1 Jul 2028. Duty rate unchanged.' },
      { date: '2026-07-15', dutyRate: 4.2, note: 'EU TARIC verification complete. No changes.' }
    ]
  },

  // ── CHINA → FRANCE ─────────────────────────────────────────
  'cn-fr': {
    id: 'cn-fr',
    origin: 'China', destination: 'France',
    category: 'General E-Commerce Cargo',
    dutyRate: 5.0, vatRate: 20, deMinimis: 0,
    currency: 'EUR',
    thresholdBase: 'cif',
    deMinimisStatus: 'abolished',
    deMinimisNote: 'The 150 EUR customs duty relief was removed on 1 July 2026 (Council Regulation (EU) 2026/382). Consignments valued up to 150 EUR now pay a flat 3 EUR duty per item, per tariff heading, until 1 July 2028, after which normal tariff rates apply. VAT has been due from the first euro since 2021. The 3 EUR duty has applied since 1 July 2026; from 1 November 2026 a separate 2 EUR Union handling fee (2026/2152) is charged per item on distance sales, whatever the consignment value, so a single-line low-value parcel now clears at about 5 EUR before VAT.',
    lowValueDuty: { flat: 3, currency: 'EUR', appliesUpTo: 150, effective: '2026-07-01', until: '2028-07-01', fee: 2, feeEffective: '2026-11-01' },
    detailPage: '/china-to-france-customs',
    lastVerified: '2026-12-27',
    rateStatus: 'changed-recently',
    rateSource: 'EU TARIC measures_details (Third country duty, ERGA OMNES) full-chapter enumeration at SimDate 20261226: every CN8 line of HS 42, 61, 62, 64, 39, 95, 85, 73 and 94 (1,552 lines, 1,547 with an MFN row), code-weighted mean 5.00%; Council Regulation (EU) 2026/382 for the low-value charge',
    riskNote: 'The 5.0% is the mean over all 1,547 rated CN8 lines in the nine chapters this lane covers, not a legal rate: knitwear (61) 11.6%, woven garments (62) 11.5%, footwear (64) 9.9%, plastics (39) 5.5%, leather goods (42) 5.0%, furniture (94) 2.5%, toys (95) 2.1%, electricals (85) 2.0% and steel articles (73) 1.7%. A quarter of the lines are duty-free and the range runs 0% to 17.0%; equal-weighted by chapter the figure is 5.8%. French TVA (20%) applies from the first euro.',
    rateHistory: [
      { date: '2026-12-27', dutyRate: 5.0, note: 'Full-chapter enumeration at SimDate 20261226 replaces the 9-line sample: all 1,547 rated CN8 lines of chapters 42/61/62/64/39/95/85/73/94 average 5.00% (5.8% if the nine chapters are weighted equally). The 9-line sample had put it at 5.46%. No schedule change.' },
      { date: '2026-12-25', dutyRate: 5.5, note: 'TARIC re-query at SimDate 20261225: all 9 codes returned, mean 5.46% rounding to 5.5%. Unchanged.' },
      { date: '2026-12-02', dutyRate: 5.5, note: 'Basket re-measured against TARIC. Sampling 9 codes across chapters 42/61/62/64/39/95/85/73/94 gives a mean of 5.46%, rounded to 5.5% - the old 4.5% was too low because it ignored that apparel lines sit at 12%.' },
      { date: '2026-10-16', dutyRate: 4.5, note: 'Re-verified. The 150 EUR customs duty relief was removed on 1 Jul 2026 (Council Regulation (EU) 2026/382); consignments up to 150 EUR now pay a flat 3 EUR duty per item until 1 Jul 2028. Duty rate unchanged.' },
      { date: '2026-07-15', dutyRate: 4.5, note: 'Verified. EU TARIC uniform external tariff unchanged.' }
    ]
  },

  // ── US → GERMANY ───────────────────────────────────────────
  'us-de-industrial': {
    id: 'us-de-industrial',
    origin: 'United States', destination: 'Germany',
    category: 'Industrial Machinery & Parts',
    dutyRate: 0.0, vatRate: 19, deMinimis: 0,
    currency: 'EUR',
    thresholdBase: 'cif',
    deMinimisStatus: 'abolished',
    deMinimisNote: 'The 150 EUR customs duty relief was removed on 1 July 2026 (Council Regulation (EU) 2026/382). Consignments valued up to 150 EUR now pay a flat 3 EUR duty per item, per tariff heading, until 1 July 2028, after which normal tariff rates apply. VAT has been due from the first euro since 2021. The 3 EUR duty has applied since 1 July 2026; from 1 November 2026 a separate 2 EUR Union handling fee (2026/2152) is charged per item on distance sales, whatever the consignment value, so a single-line low-value parcel now clears at about 5 EUR before VAT.',
    lowValueDuty: { flat: 3, currency: 'EUR', appliesUpTo: 150, effective: '2026-07-01', until: '2028-07-01', fee: 2, feeEffective: '2026-11-01' },
    detailPage: '/us-to-germany-machinery',
    lastVerified: '2026-12-27',
    rateStatus: 'changed-recently',
    rateSource: 'EU TARIC measures_details, Area=US, full-chapter enumeration at SimDate 20261226. MFN column: every CN8 line of HS 84, 85, 90, 87 and 73 (2,067 lines, 2,036 with an MFN row) averages 2.43%, range 0-22.0%. Preference: the United States tariff preference of 0% under Regulation (EU) 1455/2026, in force 1 July 2026, requiring document code CD01100 as proof of origin, covered every line checked.',
    riskNote: 'Zero applies only with proof of US origin (document code CD01100). Without that proof German customs falls back to TARIC MFN, which across the 2,036 rated CN8 lines of the five chapters this lane covers runs 0% to 22.0% and averages 2.4%: machinery (84) 1.9%, electricals (85) 2.0%, instruments (90) 1.1%, steel articles (73) 1.7%, vehicles (87) 7.9% (a car 10%, a lorry 22%). Equal-weighted by chapter the MFN figure is 2.9%. The preference covers industrial goods, not agri-food - wine 22042179 still pays its specific duty. 19% EUSt applies either way and is the dominant line for an importer that cannot recover it.',
    rateHistory: [
      { date: '2026-12-27', dutyRate: 0, note: 'Full-chapter enumeration at SimDate 20261226: the MFN column across all 2,036 rated CN8 lines of chapters 84/85/90/87/73 averages 2.43% (2.9% chapter-equal), range 0-22.0%, against 2.99% from the 7-line sample. The US preference at 0% (R1455/26) covered every line checked, so the effective rate stays 0%.' },
      { date: '2026-12-25', dutyRate: 0, note: 'TARIC re-query at SimDate 20261225: MFN averages 2.99%, but all seven lines with an MFN rate carry the United States preference at 0% (R1455/26, from 1 Jul 2026). The effective rate stays 0%.' },
      { date: '2026-12-02', dutyRate: 0.0, note: 'Preference layer found and applied. TARIC carries a United States tariff preference at 0% under Regulation (EU) 1455/2026 from 1 Jul 2026, and all seven sampled lines with an MFN rate qualify. The 3.0% recorded earlier the same day was the ERGA OMNES MFN column alone, so it described a shipment that cannot prove origin rather than the normal case.' },
      { date: '2026-12-02', dutyRate: 3.0, note: 'Basket re-measured against TARIC. The old 1.7% was a single line value (84798997), not an average - quoting it as the lane average overstated how cheap the lane is. Seven sampled codes average 2.99%, rounded to 3.0%.' },
      { date: '2026-10-16', dutyRate: 1.7, note: 'Re-verified. The 150 EUR customs duty relief was removed on 1 Jul 2026 (Council Regulation (EU) 2026/382); consignments up to 150 EUR now pay a flat 3 EUR duty per item until 1 Jul 2028. Duty rate unchanged.' },
      { date: '2026-07-15', dutyRate: 1.7, note: 'Verified against EU TARIC 2026. Rate corrected from 3.0% to 1.7% to match actual industrial machinery MFN rates.' },
      { date: '2026-07-15', dutyRate: 3.0, note: 'Prior verification. Rate was incorrect — 3.0% reflected medical devices, not industrial machinery.' }
    ]
  },

  // ── CHINA → NETHERLANDS ────────────────────────────────────
  'cn-nl': {
    id: 'cn-nl',
    origin: 'China', destination: 'Netherlands',
    category: 'Rotterdam Hub Bulk Cargo',
    dutyRate: 2.1, vatRate: 21, deMinimis: 0,
    currency: 'EUR',
    thresholdBase: 'cif',
    deMinimisStatus: 'abolished',
    deMinimisNote: 'The 150 EUR customs duty relief was removed on 1 July 2026 (Council Regulation (EU) 2026/382). Consignments valued up to 150 EUR now pay a flat 3 EUR duty per item, per tariff heading, until 1 July 2028, after which normal tariff rates apply. VAT has been due from the first euro since 2021. The 3 EUR duty has applied since 1 July 2026; from 1 November 2026 a separate 2 EUR Union handling fee (2026/2152) is charged per item on distance sales, whatever the consignment value, so a single-line low-value parcel now clears at about 5 EUR before VAT.',
    lowValueDuty: { flat: 3, currency: 'EUR', appliesUpTo: 150, effective: '2026-07-01', until: '2028-07-01', fee: 2, feeEffective: '2026-11-01' },
    detailPage: '/china-to-netherlands-hub',
    lastVerified: '2026-12-27',
    rateStatus: 'changed-recently',
    rateSource: 'EU TARIC measures_details (Third country duty, ERGA OMNES) full-chapter enumeration at SimDate 20261226: every CN8 line of HS 39, 48, 72, 73, 76 and 94 (1,099 lines, 1,094 with an MFN row), code-weighted mean 2.10%; Council Regulation (EU) 2026/382 for the low-value charge',
    riskNote: 'The 2.1% is the mean over all 1,094 rated CN8 lines in the six bulk chapters this lane covers, and the spread is the widest of any EU lane: paper and board (48) is 0% on all 149 lines, flat steel (72) averages 0.2% (321 of 344 lines free), steel articles (73) 1.7%, furniture (94) 2.5%, plastics (39) 5.5% and aluminium (76) 6.5%. 58% of the lines carry no duty at all and the range runs 0% to 10.0%; equal-weighted by chapter the figure is 2.7%. Rotterdam duty is deferred further if goods go into bonded warehousing. Dutch BTW (21%) applies.',
    rateHistory: [
      { date: '2026-12-27', dutyRate: 2.1, note: 'Full-chapter enumeration at SimDate 20261226 replaces the 6-code sample: all 1,094 rated CN8 lines of chapters 39/48/72/73/76/94 average 2.10% (2.7% chapter-equal), with 58% of the lines at 0%. The 6-code sample had put it at 2.33%. No schedule change.' },
      { date: '2026-12-25', dutyRate: 2.3, note: 'TARIC re-query at SimDate 20261225: six bulk codes average 2.33%, rounding to 2.3%. Four of the six lines carry no duty at all.' },
      { date: '2026-12-02', dutyRate: 2.3, note: 'Basket re-measured against TARIC. Six sampled bulk codes average 2.33%, rounded to 2.3% - the old 3.5% overstated a basket where four of six lines are duty-free.' },
      { date: '2026-10-16', dutyRate: 3.5, note: 'Re-verified. The 150 EUR customs duty relief was removed on 1 Jul 2026 (Council Regulation (EU) 2026/382); consignments up to 150 EUR now pay a flat 3 EUR duty per item until 1 Jul 2028. Duty rate unchanged.' },
      { date: '2026-07-15', dutyRate: 3.5, note: 'Verified. No changes to Netherlands-specific procedures.' }
    ]
  },

  // ── CHINA → ITALY ──────────────────────────────────────────
  'cn-it-textiles': {
    id: 'cn-it-textiles',
    origin: 'China', destination: 'Italy',
    category: 'Textiles & Leather',
    dutyRate: 9.0, vatRate: 22, deMinimis: 0,
    currency: 'EUR',
    thresholdBase: 'cif',
    deMinimisStatus: 'abolished',
    deMinimisNote: 'The 150 EUR customs duty relief was removed on 1 July 2026 (Council Regulation (EU) 2026/382). Consignments valued up to 150 EUR now pay a flat 3 EUR duty per item, per tariff heading, until 1 July 2028, after which normal tariff rates apply. VAT has been due from the first euro since 2021. The 3 EUR duty has applied since 1 July 2026; from 1 November 2026 a separate 2 EUR Union handling fee (2026/2152) is charged per item on distance sales, whatever the consignment value, so a single-line low-value parcel now clears at about 5 EUR before VAT.',
    lowValueDuty: { flat: 3, currency: 'EUR', appliesUpTo: 150, effective: '2026-07-01', until: '2028-07-01', fee: 2, feeEffective: '2026-11-01' },
    detailPage: '/china-to-italy-textiles',
    lastVerified: '2026-12-27',
    rateStatus: 'changed-recently',
    rateSource: 'EU TARIC measures_details (Third country duty, ERGA OMNES) full-chapter enumeration at SimDate 20261226: every CN8 line of HS 61, 62, 42, 64, 52 and 55 (740 lines, all rated), code-weighted mean 9.03%; Council Regulation (EU) 2026/382 for the low-value charge',
    riskNote: 'The 9.0% is the mean over all 740 CN8 lines in the six chapters this lane covers. Apparel-only shipments should read 12.0%: 295 of the 333 lines in chapters 61 and 62 sit at 12.0%, the rest run 6.3-10.5%. Knitted and man-made fabrics (52, 55) average 6.4% (8% or 4% per line), leather goods (42) 5.0% (leather bags 3.0-3.7%, some textile-surface bags 9.7%), footwear (64) 9.9% and runs 8.0% on leather uppers to 17.0% on rubber, plastic and textile uppers. Equal-weighted by chapter the figure is 8.5%. Italian IVA is 22%.',
    rateHistory: [
      { date: '2026-12-27', dutyRate: 9.0, note: 'Full-chapter enumeration at SimDate 20261226 replaces the 10-code sample: all 740 CN8 lines of chapters 61/62/42/64/52/55 average 9.03% (8.5% chapter-equal); 295 of the 333 lines in 61-62 are 12.0%. The sample had put the lane at 9.45%. No schedule change.' },
      { date: '2026-12-25', dutyRate: 9.5, note: 'TARIC re-query at SimDate 20261225: ten codes average 9.45%, rounding to 9.5%; chapters 61 and 62 remain 12.00% throughout.' },
      { date: '2026-12-02', dutyRate: 9.5, note: 'Basket re-measured against TARIC. Ten sampled codes average 9.45%, rounded to 9.5%: chapters 61 and 62 are uniformly 12.00%, but the leather and bag lines the lane label also covers clear far lower. Apparel-only shipments should still read this lane at 12.0%.' },
      { date: '2026-10-16', dutyRate: 12.0, note: 'Re-verified. The 150 EUR customs duty relief was removed on 1 Jul 2026 (Council Regulation (EU) 2026/382); consignments up to 150 EUR now pay a flat 3 EUR duty per item until 1 Jul 2028. Duty rate unchanged.' },
      { date: '2026-07-15', dutyRate: 12.0, note: 'Verified. EU textile safeguard measures unchanged.' }
    ]
  },

  // ── CHINA → AUSTRALIA ──────────────────────────────────────
  'cn-au': {
    id: 'cn-au',
    origin: 'China', destination: 'Australia',
    category: 'General Cargo',
    dutyRate: 1.8, vatRate: 10, deMinimis: 1000, vatDeMinimis: 1000,
    currency: 'AUD',
    thresholdBase: 'fob',
    detailPage: '/china-to-australia-duty',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    deMinimisNote: 'This lane shows the mean of the Working Tariff general rate across all of Schedule 3, not a legal rate and not the ChAFTA rate. Goods that qualify under ChAFTA may be nil, subject to meeting the rules of origin.',
    rateSource: 'ABF current tariff, Customs Tariff Act 1995 Sch. 3 general rates, full enumeration of all 96 chapters on 2 Jan 2027: 6,532 ad valorem lines, 4,133 Free, 2,392 at 5%, 7 at 4%, mean 1.8% (39 compound and 72 specific-rate lines excluded); ChAFTA Sch. 12 (in force 20 Dec 2015) leaves 144 specific-rate items',
    riskNote: 'The 1.8% is the mean general rate over the 6,532 ad valorem lines of Schedule 3 - a measurement, not a legal rate: 4,133 lines (63.3%) are Free and 2,392 are 5%, with 7 at 4%; 39 compound lines (wine, spirits, some juices) and 72 specific-rate lines sit outside the mean. Under ChAFTA (Sch. 12) every ad valorem line is Free for Chinese-origin goods with origin proof; only 144 specific-rate items (alcohol, tobacco, fuel and a few chemicals) still pay. AUD $1,000 FOB de minimis for duty; 10% GST runs from the first dollar through seller registration.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 1.8, note: 'Full enumeration of Schedule 3 (all 96 chapters, 6,532 ad valorem lines; 39 compound and 72 specific lines excluded) replaces the flat 5% general rate: 4,133 Free (63.3%), 2,392 at 5%, 7 at 4%, mean 1.84% -> 1.8%. ChAFTA Schedule 12 read in full: 144 items, all specific rates, every other rate Free. The 5% was the standard Working Tariff rate, not an average. No rate changed - this is a better measurement of the same schedule.' },
      { date: '2026-12-16', dutyRate: 5, note: 'Re-verified: the 5% Working Tariff general rate and ChAFTA Schedule 12 (free for most Chinese-origin goods, subject to origin proof) are unchanged; no ABF reduction notice since 2025/36 touches Chinese-origin lines. Rate unchanged.' },
      { date: '2026-10-16', dutyRate: 5, note: 'Source record rebuilt, percentage carried over rather than re-derived: the citation now points at Schedule 3 to the Australian Customs Tariff Act 1995 (Working Tariff general rate), and the lane states that 5% is the MFN figure, not the ChAFTA rate.' },
      { date: '2026-07-15', dutyRate: 5.0, note: 'ChAFTA tariff elimination verified. Most Chinese goods enter duty-free under FTA preference.' }
    ]
  },

  // ── US → AUSTRALIA ─────────────────────────────────────────
  'us-au': {
    id: 'us-au',
    origin: 'United States', destination: 'Australia',
    category: 'General Trade (FTA)',
    dutyRate: 0.0, vatRate: 10, deMinimis: 1000, vatDeMinimis: 1000,
    currency: 'AUD',
    thresholdBase: 'fob',
    detailPage: '/us-to-australia-commerce',
    lastVerified: '2027-01-02',
    rateStatus: 'stable',
    deMinimisNote: 'Unlike the China and UK lanes, this one shows the preferential rate: under AUSFTA every ad valorem line is Free and only 144 specific-rate items are dutiable. The data layer uses MFN baselines elsewhere, so compare accordingly.',
    rateSource: 'ABF current tariff, AUSFTA Schedule 5 (Australian Customs Tariff Act 1995, in force 1 Jan 2005) read in full on 2 Jan 2027: 144 items, all specific rates (chs 22, 24, 27, 29, 34, 38); every other rate Free',
    riskNote: 'AUSFTA: Schedule 5 lists 144 items - specific rates on alcohol, tobacco, fuel, flavours and a few chemicals - and states that every other rate is Free, so the 0% holds across all 6,571 ad valorem lines of Schedule 3. 10% GST applies on CIF + duty. A signed origin statement on the invoice is required to claim preference.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 0, note: 'Schedule 5 read in full: 144 items, every one a specific rate (chs 22, 24, 27, 29, 34, 38), and the schedule states that all other rates are Free. Confirms the 0% ad valorem preference. No rate changed.' },
      { date: '2026-12-16', dutyRate: 0, note: 'Re-verified: AUSFTA preference (Schedule 5, Australian Customs Tariff Act 1995) stands, and ABF Customs Notice 2025/36 lists no AUSFTA lines among the preferential cuts taking effect on 1 January 2026. The 0% preference is unchanged.' },
      { date: '2026-10-16', dutyRate: 0, note: 'Source record rebuilt, percentage carried over rather than re-derived: the citation now points at Schedule 5 to the Australian Customs Tariff Act 1995 (AUSFTA), and the lane states that this row shows the preferential rate rather than MFN.' },
      { date: '2026-07-15', dutyRate: 0.0, note: 'Verified. AUSFTA preference unchanged since entry into force.' }
    ]
  },

  // ── UK → AUSTRALIA ─────────────────────────────────────────
  'uk-au': {
    id: 'uk-au',
    origin: 'United Kingdom', destination: 'Australia',
    category: 'Retail & Consumer Goods',
    dutyRate: 2.9, vatRate: 10, deMinimis: 1000, vatDeMinimis: 1000,
    currency: 'AUD',
    thresholdBase: 'fob',
    detailPage: '/uk-to-australia-retail',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    deMinimisNote: 'This lane shows the mean of the Working Tariff general rate over the five retail chapters (33, 49, 61, 62, 69), not a legal rate. Most UK-origin goods enter nil under A-UKFTA, subject to the rules of origin.',
    rateSource: 'ABF current tariff, Customs Tariff Act 1995 Sch. 3 general rates, chapters 33, 49, 61, 62 and 69 enumerated on 2 Jan 2027: 340 ad valorem lines, 140 Free, 199 at 5%, 1 at 4%, mean 2.9%; A-UKFTA Sch. 15 (in force 31 May 2023)',
    riskNote: 'The 2.9% is the mean general rate over the 340 ad valorem lines of chapters 33, 49, 61, 62 and 69 - a measurement, not a legal rate: 140 lines (41.2%) are Free and 199 are 5%. Under A-UKFTA, Schedule 15 lists 238 items: 89 steel lines reached Free on 1 Jan 2027, five cheese lines sit at $0.20/kg until 1 Jan 2028, and 144 specific-rate items (alcohol, tobacco, fuel) remain; every other rate is Free with origin proof. 10% GST on CIF + duty.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 2.9, note: 'Full enumeration of the five retail chapters (33, 49, 61, 62, 69: 340 ad valorem lines, 140 Free, 199 at 5%, 1 at 4%) replaces the flat 5% general rate: mean 2.94% -> 2.9%. Schedule 15 read in full: 89 steel lines reached Free on 1 Jan 2027, 5 cheese lines run to 1 Jan 2028, 144 specific-rate items remain. The 5% was the standard Working Tariff rate, not an average. No rate changed.' },
      { date: '2026-12-16', dutyRate: 5, note: 'Re-verified: A-UKFTA staging continues under ABF Customs Notice 2025/36 (cuts from 1 January 2026; DFAT\'s schedule moves to Year 5 on 1 January 2027). The 5% MFN baseline shown for this lane is unchanged; nil rates still depend on origin.' },
      { date: '2026-10-16', dutyRate: 5, note: 'Source record rebuilt, percentage carried over rather than re-derived: the citation now points at Schedule 15 to the Australian Customs Tariff Act 1995 (A-UKFTA, in force 31 May 2023), and the note records that many consumer goods already carry nil duty under the agreement.' },
      { date: '2026-07-15', dutyRate: 5.0, note: 'UK-Australia FTA implementation progressing. Further reductions expected 2027.' }
    ]
  },

  // ── VIETNAM → US ───────────────────────────────────────────
  'vn-us-textiles': {
    id: 'vn-us-textiles',
    origin: 'Vietnam', destination: 'United States',
    category: 'Apparel & Textiles',
    dutyRate: 10.6, vatRate: 0, deMinimis: 0,
    currency: 'USD',
    thresholdBase: 'fob',
    deMinimisStatus: 'suspended',
    deMinimisNote: 'No duty de minimis. The $800 Section 321 exemption was suspended for all countries on 29 Aug 2025 (E.O. 14324) and made indefinite by CBP rule in June 2026 (E.O. 14388). Bona fide gifts of $100 or less and personal articles accompanying travellers remain exempt.',
    dutyLayers: [
      { name: 'Section 301 - forced-labour action', rate: 12.5,
        origin: 'Vietnam', tier: 'additive', basis: 'MFN', effective: '2026-07-24',
        rule: 'Stacks on top of MFN. Stacks with the existing Section 301 China lists; does not stack with Section 232 duties.',
        source: 'USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)' }
    ],
    detailPage: '/vietnam-to-us-textiles',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'USITC HTS 2026, full-chapter enumeration on 2 Jan 2027: every rated line of HS 61, 62, 63 and 64 (808 of 893 lines; 63 compound specific-plus-ad-valorem lines, one specific line and 21 cross-references excluded) read at the general (MFN) rate; US-Vietnam Bilateral Trade Agreement; CBP de minimis suspension, E.O. 14324 / 14388, 91 FR 120 (24 Jun 2026); USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
    riskNote: 'The 10.6% is the mean over the 808 rated lines of HS 61, 62, 63 and 64 in the 2026 HTSUS - a measurement, not a legal rate: median 8.5%, 66 lines Free. By chapter: knitted (61) 11.8%, woven (62) 9.9%, made-up textiles (63) 6.8%, footwear (64) 13.5% with 17 lines at 37.5%. A further 63 lines carry a compound specific-plus-ad-valorem duty and sit outside the mean. Vietnam pays MFN - no FTA exists with the US - and carries the 12.5% forced-labour layer but no China-list duty.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 10.6, note: 'Full-chapter enumeration of HTS chapters 61-64 replaces the 14.5% blended planning rate: 893 lines, 808 rated (66 Free, 63 compound, one specific, 21 cross-references); mean 10.64% -> 10.6%, median 8.5%. Chapter means 11.80 / 9.91 / 6.78 / 13.46. The MFN schedule is the same for every origin - the China lane reads the same mean over 61-62 - so the China-Vietnam gap is the China list rate alone. No rate changed.' },
      { date: '2026-12-25', dutyRate: 14.5, note: 'USITC check: 6109.10 and 6110.20 16.5%, 6204.62 8.9%, 6403.99 footwear 8%. The 14.5% blend sits below the garment lines as designed. Unchanged.' },
      { date: '2026-12-02', dutyRate: 14.5, note: 'Re-checked against the USITC HTS database: 6109.10 T-shirts 16.5%, 6110.20 sweaters 16.5%, 6204.62 8.9%, 6403.99 footwear 8%. The recorded 14.5% is a blended planning rate below the garment lines. Unchanged.' },
      { date: '2026-10-16', dutyRate: 14.5, note: 'Re-verified against CBP and USTR sources. The $800 de minimis was found suspended for all countries (E.O. 14324/14388) and the threshold set to none. The forced-labour Section 301 layer effective 24 Jul 2026 was added to dutyLayers. MFN rate itself unchanged.' },
      { date: '2026-07-15', dutyRate: 14.5, note: 'Verified. No changes to Vietnam MFN apparel rates.' }
    ]
  },

  // ── INDIA → US ─────────────────────────────────────────────
  'in-us-jewelry': {
    id: 'in-us-jewelry',
    origin: 'India', destination: 'United States',
    category: 'Gems & Jewelry',
    dutyRate: 3.0, vatRate: 0, deMinimis: 0,
    currency: 'USD',
    thresholdBase: 'fob',
    deMinimisStatus: 'suspended',
    deMinimisNote: 'No duty de minimis. The $800 Section 321 exemption was suspended for all countries on 29 Aug 2025 (E.O. 14324) and made indefinite by CBP rule in June 2026 (E.O. 14388). Bona fide gifts of $100 or less and personal articles accompanying travellers remain exempt.',
    dutyLayers: [
      { name: 'Section 301 - forced-labour action', rate: 10,
        origin: 'India', tier: 'additive', basis: 'MFN', effective: '2026-07-24',
        rule: 'Stacks on top of MFN. Stacks with the existing Section 301 China lists; does not stack with Section 232 duties.',
        source: 'USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)' }
    ],
    detailPage: '/india-to-us-jewelry',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'USITC HTS 2026, full enumeration of chapter 71 on 2 Jan 2027: all 108 rated lines (no compound, specific or cross-reference lines), 49 Free, mean 3.00%; US-India trade (no FTA); CBP de minimis suspension, E.O. 14324 / 14388, 91 FR 120 (24 Jun 2026); USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
    riskNote: 'The 3.0% is the mean over all 108 rated lines of chapter 71 - a measurement, not a legal rate: 49 lines Free (45.4%), median 3.0%, top band 13.5% on 7113.11.20. Jewellery and parts (7113-7117) run 4.7% over 53 lines with only 8 Free; diamonds and coloured stones are largely Free. India is not a GSP beneficiary and has no FTA with the US, so MFN applies plus the additive 10% layer. Cut and polished diamonds still enter Free on their own line.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 3.0, note: 'Full enumeration of chapter 71 replaces the 6% mid-band figure: 108 rated lines, 49 Free (45.4%), mean 3.00% -> 3.0%, median 3.0%, max 13.5%. Headings 7113-7117 average 4.7% over 53 lines (8 Free), with 7113.11.20 at 13.5% the top line. The old 6% was a mid-band planning figure. No rate changed.' },
      { date: '2026-12-25', dutyRate: 6, note: 'USITC check: 7113.19.10 7%, 7113.19.21 5%, 7116.20.15 6.5%, 7114.19 7.9%. 6% remains a mid-band planning figure.' },
      { date: '2026-12-02', dutyRate: 6, note: 'Re-checked against the USITC HTS database: 7113.19.10 jewellery 7%, 7113.19.21 5%, 7116.20.15 6.5%, 7114.19 7.9%. The recorded 6% is a mid-band planning figure. Unchanged.' },
      { date: '2026-10-16', dutyRate: 6, note: 'Re-verified against CBP and USTR sources. The $800 de minimis was found suspended for all countries (E.O. 14324/14388) and the threshold set to none. The forced-labour Section 301 layer effective 24 Jul 2026 was added to dutyLayers. MFN rate itself unchanged.' },
      { date: '2026-07-15', dutyRate: 6.0, note: 'Verified. US GSP renewal still pending in Congress; MFN rates apply until renewed.' }
    ]
  },

  // ── CHINA → MEXICO ─────────────────────────────────────────
  'cn-mx': {
    id: 'cn-mx',
    origin: 'China', destination: 'Mexico',
    category: 'Manufacturing & Maquila',
    dutyRate: 15.0, vatRate: 16, deMinimis: 50, vatDeMinimis: 50,
    currency: 'MXN',
    thresholdBase: 'cif',
    deMinimisCurrency: 'USD',
    deMinimisStatus: 'conditional',
    deMinimisNote: 'Mexico sets its low-value threshold in US dollars, not pesos: USD 50, available to postal shipments from any country and to courier shipments from the US or Canada only. Chinese-origin courier parcels therefore get no de minimis - since 15 Aug 2025 a 33.5% flat global rate applies from the first dollar. Commercial entries have no de minimis at all.',
    dutyLayers: [
      { name: 'Courier global rate (non-treaty origin)', rate: 33.5,
        origin: 'China', tier: 'alternative-regime', basis: 'value', effective: '2025-08-15', replaces: 'IGI and IVA',
        rule: 'A flat 33.5% global rate applies to courier consignments from non-USMCA origins from the first dollar, in place of general import tax and IVA.',
        source: 'Mexico RGCE 2026, rules 3.7.2 and 3.7.35' }
    ],
    detailPage: '/china-to-mexico-maquila',
    lastVerified: '2026-12-16',
    rateStatus: 'under-review',
    rateSource: 'Mexico SAT, TIGIE 2026; Mexico RGCE 2026 rules 3.7.2 & 3.7.35',
    riskNote: 'Mexico has been raising tariffs on Chinese imports since 2024 — the 15% shown is a conservative estimate. Many categories now face 15%-35% duties. Maquiladora (IMMEX) program allows duty deferral for re-export manufacturing. The USD 50 low-value threshold is available to postal shipments and to courier shipments from the US or Canada only; Chinese-origin courier parcels get no de minimis and face a 33.5% flat global rate from the first dollar',
    rateHistory: [
      { date: '2026-12-16', dutyRate: 15, note: 'Re-verified against RGCE 2026 rule 3.7.35 and the 2026 TIGIE changes: USD 50 stays for postal and for US/Canada courier only, the 33.5% flat rate on other-origin courier parcels under USD 2,500 has applied since 15 August 2025, and the 1 January 2026 increases across roughly 1,463 tariff lines (5-50%) are in force. Duty percentage unchanged.' },
      { date: '2026-10-16', dutyRate: 15, note: 'Re-verified. The low-value threshold is USD-denominated (USD 50), not MXN 50 as recorded, and does not apply to Chinese-origin courier parcels, which face a 33.5% flat global rate from 15 Aug 2025. Duty rate unchanged.' },
      { date: '2026-07-15', dutyRate: 15.0, note: 'Mexico\'s 2026 tariff increases on Chinese textiles and steel products confirmed. Some categories now at 25-35%.' },
      { date: '2025-04-01', dutyRate: 10.0, note: 'Mexico imposed temporary 35% tariff on certain Chinese textile imports.' }
    ]
  },

  // ── JAPAN → US ─────────────────────────────────────────────
  'jp-us-auto': {
    id: 'jp-us-auto',
    origin: 'Japan', destination: 'United States',
    category: 'Auto Parts & OEM Components',
    dutyRate: 1.5, vatRate: 0, deMinimis: 0,
    currency: 'USD',
    thresholdBase: 'fob',
    deMinimisStatus: 'suspended',
    deMinimisNote: 'No duty de minimis. The $800 Section 321 exemption was suspended for all countries on 29 Aug 2025 (E.O. 14324) and made indefinite by CBP rule in June 2026 (E.O. 14388). Bona fide gifts of $100 or less and personal articles accompanying travellers remain exempt.',
    dutyLayers: [
      { name: 'Section 301 - forced-labour action', rate: 11,
        origin: 'Japan', tier: 'fill', basis: 'MFN', effective: '2026-07-24',
        rule: 'Fill-to rule: MFN plus this duty totals 12.5%. The duty is nil where the MFN rate is already 12.5% or higher. Does not stack with Section 232 duties.',
        source: 'USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
        caveat: 'Auto parts are Section 232 goods in most cases and are exempt from this action.' }
    ],
    detailPage: '/japan-to-us-auto-parts',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'USITC HTS 2026, full enumeration of headings 8708, 8409, 8483, 8511, 8421 and 4011 on 2 Jan 2027: 157 rated lines of 158 (1 compound line excluded), 72 Free, mean 1.55%; US-Japan Trade Agreement (2019); CBP de minimis suspension, E.O. 14324 / 14388, 91 FR 120 (24 Jun 2026); USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
    riskNote: 'The 1.5% is the mean over the 157 rated lines of the six listed headings - a measurement, not a legal rate: 72 lines Free (45.9%), median 2.5%, top band 5.7% on 8483.50. Parts (8708) average 1.1% over 85 lines with 46 Free; gearboxes and engine parts (8483, 8409) run 3.1% and 1.5%; tyres (4011) 2.1%. One compound line (8483.40.70) sits outside the mean. The fill-to 12.5% layer tops the total up to 12.5%, so the charged rate does not move with the base. Section 321 de minimis is suspended for all origins.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 1.5, note: 'Full enumeration of headings 8708, 8409, 8483, 8511, 8421 and 4011 replaces the 2.5% line rate: 158 lines, 157 rated (72 Free, 1 compound); mean 1.55% -> 1.5%, median 2.5%, top band 5.7%. The fill-to top-up moves with the base (10 -> 11) so the 12.5% charged rate is unchanged. No rate changed.' },
      { date: '2026-12-25', dutyRate: 2.5, note: 'USITC check: 8708.40 gearboxes 2.5%; 8708.29 and 8708.94 body parts 2.5% where dutiable. Confirmed.' },
      { date: '2026-12-02', dutyRate: 2.5, note: 'Re-checked against the USITC HTS database: 8708.40 gearboxes 2.5%, 8708.29 and 8708.94 body parts 2.5% where dutiable. Recorded rate confirmed. Unchanged.' },
      { date: '2026-10-16', dutyRate: 2.5, note: 'Re-verified against CBP and USTR sources. The $800 de minimis was found suspended for all countries (E.O. 14324/14388) and the threshold set to none. The forced-labour Section 301 layer effective 24 Jul 2026 was added to dutyLayers. MFN rate itself unchanged.' },
      { date: '2026-07-15', dutyRate: 2.5, note: 'Verified. US-Japan Trade Agreement terms unchanged.' }
    ]
  },

  // ── KOREA → US ─────────────────────────────────────────────
  'kr-us-electronics': {
    id: 'kr-us-electronics',
    origin: 'South Korea', destination: 'United States',
    category: 'Electronics & Semiconductors',
    dutyRate: 1.5, vatRate: 0, deMinimis: 0,
    currency: 'USD',
    thresholdBase: 'fob',
    deMinimisStatus: 'suspended',
    deMinimisNote: 'No duty de minimis. The $800 Section 321 exemption was suspended for all countries on 29 Aug 2025 (E.O. 14324) and made indefinite by CBP rule in June 2026 (E.O. 14388). Bona fide gifts of $100 or less and personal articles accompanying travellers remain exempt.',
    dutyLayers: [
      { name: 'Section 301 - forced-labour action', rate: 11,
        origin: 'South Korea', tier: 'fill', basis: 'MFN', effective: '2026-07-24',
        rule: 'Fill-to rule: MFN plus this duty totals 12.5%. The duty is nil where the MFN rate is already 12.5% or higher. Does not stack with Section 232 duties.',
        source: 'USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
        caveat: 'Semiconductors are Section 232 goods and are exempt from this action. The fill-to rule keys off the MFN rate, not an FTA preferential rate.' }
    ],
    detailPage: '/korea-to-us-electronics',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'USITC HTS 2026, full enumeration of chapter 85 on 2 Jan 2027: all 624 rated lines (no compound, specific or cross-reference lines), 362 Free, mean 1.51%; KORUS FTA (entered force 2012); CBP de minimis suspension, E.O. 14324 / 14388, 91 FR 120 (24 Jun 2026); USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
    riskNote: 'The 1.5% is the MFN mean over all 624 rated lines of chapter 85 - a measurement of the general rate, not what a KORUS-qualified shipment pays: 362 lines Free (58.0%), median 0%, top band 15.0% on 8540.11. Semiconductors and phones are Free outright; KORUS still gives qualified Korean goods 0% on the MFN line, and the fill-to 12.5% layer then sets the charged rate at 12.5% either way. The old zero described the KORUS treatment, not the schedule. Section 321 de minimis is suspended for all origins.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 1.5, note: 'Full enumeration of chapter 85 replaces the 0% KORUS figure with the MFN mean: 624 rated lines, 362 Free (58.0%), mean 1.51% -> 1.5%, median 0%, top band 15.0%. KORUS still zeroes the MFN line for qualified Korean goods; the fill-to top-up moves with the base (12.5 -> 11) so the 12.5% charged rate is unchanged. No rate changed.' },
      { date: '2026-12-25', dutyRate: 0, note: 'USITC check: 8517.62, 8542.31 and 8528.52 Free; 8544.42.10 and 8544.42.20 Free, while 8544.42.90 sits at 2.6% under the general rate. KORUS keeps the corridor at 0%.' },
      { date: '2026-12-02', dutyRate: 0, note: 'Re-checked against the USITC HTS database: 8517.62, 8542.31, 8528.52 and 8544.42 all Free. KORUS keeps the general rate at zero for these lines and the recorded 0% holds. Unchanged.' },
      { date: '2026-10-16', dutyRate: 0, note: 'Re-verified against CBP and USTR sources. The $800 de minimis was found suspended for all countries (E.O. 14324/14388) and the threshold set to none. The forced-labour Section 301 layer effective 24 Jul 2026 was added to dutyLayers. MFN rate itself unchanged.' },
      { date: '2026-07-15', dutyRate: 0.0, note: 'Verified. KORUS FTA preference rules unchanged.' }
    ]
  },

  // ── CHINA → JAPAN ──────────────────────────────────────────
  'cn-jp': {
    id: 'cn-jp',
    origin: 'China', destination: 'Japan',
    category: 'General Cargo & E-Commerce',
    dutyRate: 2.5, vatRate: 10, deMinimis: 10000, vatDeMinimis: 10000,
    currency: 'JPY',
    thresholdBase: 'cif',
    detailPage: '/china-to-japan-cargo',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    deMinimisNote: 'The ¥10,000 exemption still covers both duty and consumption tax today. From 1 Apr 2028 the FY2026 tax reform removes the consumption-tax side only — the ¥10,000 customs-duty exemption stays. Showing this as historical context rather than a current rate change.',
    rateSource: 'Japan Customs Tariff Schedule (1 January 2027 edition), all 808 statistical lines of chapters 61, 62, 85 and 94 enumerated at 9-digit level: chapter 61 (n=158) RCEP mean 5.37% against 8.68% MFN, chapter 62 (n=211) 5.27% against 9.13%, chapter 85 (n=365) 0.02% against 0.07% (361 lines Free), chapter 94 (n=74) 0.35% against 0.69% (63 lines Free). The 2.5% is the mean of the binding rate (China RCEP where it beats MFN, else MFN) = 2.47%, rounded; the MFN-only mean is 4.18%. RCEP (in force 1 Jan 2022); NTA/MOF FY2026 tax reform, cross-border e-commerce consumption tax (eff. 1 Apr 2028)',
    riskNote: 'No Japanese tariff line reads 2.5%. The 808 statistical lines average 2.47% once the China RCEP rate is taken wherever it beats MFN, and 4.18% at MFN without a preferential claim; 429 lines (53.1%) are Free. Chapters 85 and 94 are 96.6% free (361 of 365 electrical lines, 63 of 74 furniture lines); the mean is carried by chapters 61 and 62, where 369 lines average 5.31% under RCEP against 8.94% MFN, ceilings 10.9% and 13.4%. RCEP beats MFN on 383 lines, matches on 408, reads higher on 16 (ignored) and is absent on 1 (9404.90-000, 3.8%). RCEP preference needs origin proof - without a certificate or approved-exporter declaration the same basket pays the 4.18% MFN mean; the ¥10,000 de minimis covers duty and JCT alike; JCT 10% on CIF + duty above it.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 2.5, note: 'Full-chapter enumeration of the 1 January 2027 Japan Customs schedule replaces the four-chapter sample: all 808 statistical lines of chapters 61 (158), 62 (211), 85 (365) and 94 (74) read at 9-digit level, binding rate = China RCEP where lower than applied MFN (lower of General and WTO), else MFN. Mean 2.47% -> 2.5%; MFN-only mean 4.18%; 429 lines Free (53.1%); chapter means 5.37 / 5.27 / 0.02 / 0.35. RCEP beats MFN on 383 lines (MFN mean 8.80 -> 5.20), equals on 408, higher on 16, absent on 1. The 2027 edition merges 6215.10 and 8517.62 and splits the 8505 magnets; no rate changed against 2026-10-31. Earlier 3.5% was a value blend from General-column sample rates, which also overstate MFN where the WTO rate is bound lower.' },
      { date: '2026-12-25', dutyRate: 3.5, note: 'Re-counted the 2026-10-31 Japan Customs schedule: chapter 61 mean 10.10% / median 10.90% (n=79), chapter 62 mean 8.17% (n=25), chapter 85 290 of 295 lines Free, chapter 94 34 of 44 Free. The 3.5% lane blend is unchanged.' },
      { date: '2026-12-02', dutyRate: 3.5, note: 'Rate held at 3.5%, but the basis is now documented. Sampled the 2026-10-31 Japan Customs schedule line by line: chapter 61 knitwear mean 10.10% / median 10.90% (n=79), chapter 62 woven garments mean 8.17% (n=25), chapter 85 electronics 289 of 295 lines Free with a 5.8% ceiling, chapter 94 furniture 78% Free. No line anywhere in those chapters carries 3.5%, so the figure is a lane blend that assumes apparel at roughly one third of value (0.35 x 9.63 + 0.65 x 0.20 = 3.50). Copy wording updated to say so instead of claiming "3.5% across most categories".' },
      { date: '2026-07-15', dutyRate: 3.5, note: 'RCEP tariff reductions progressing. Japan Customs 2026 tariff schedule verified.' }
    ]
  },

  // ── GLOBAL TOOLS ───────────────────────────────────────────
  'hscode-global': {
    id: 'hscode-global',
    origin: 'Global', destination: 'Global',
    category: 'HS Code Baseline Estimator',
    dutyRate: 5.5, vatRate: 15, deMinimis: 50, vatDeMinimis: 50,
    currency: 'USD',
    thresholdBase: 'fob',
    detailPage: '/hscode-duty-estimator',
    lastVerified: '2026-10-16',
    rateStatus: 'stable',
    rateSource: 'WTO World Tariff Profiles 2025, UNCTAD TRAINS database; cross-checked 16 Oct 2026 against the official corridor sources used elsewhere in this file',
    riskNote: '5.5% duty and 15% VAT are global median values — use for first-pass estimates only. Actual rates vary by country, product classification, and trade agreements. Always verify against the importing country\'s official tariff schedule.',
    rateHistory: [
      { date: '2026-07-15', dutyRate: 5.5, note: 'Global median rates recalibrated against WTO 2025 Tariff Profiles.' }
    ]
  },

  'deminimis-checker': {
    id: 'deminimis-checker',
    origin: 'Global', destination: 'Global',
    category: 'De Minimis Threshold Checker',
    dutyRate: 5.0, vatRate: 10, deMinimis: 50, vatDeMinimis: 50,
    currency: 'USD',
    thresholdBase: 'fob',
    detailPage: '/de-minimis-value-guide',
    lastVerified: '2026-10-16',
    rateStatus: 'under-review',
    rateSource: 'Multiple national customs authorities; re-checked 16 Oct 2026 against the CBP de minimis suspension (E.O. 14324 / E.O. 14388), Council Regulation (EU) 2026/382, Dubai Customs Notice 16/2026 and CBSA Notice 26-23',
    riskNote: 'De minimis thresholds are under active legislative review in multiple jurisdictions. The EU is debating lowering the €150 threshold. The US Congress has proposed reducing Section 321 from $800 to $200. The UK is considering raising its £135 consignment threshold. Monitor developments closely.',
    rateHistory: [
      { date: '2026-07-15', dutyRate: 5.0, note: 'Global de minimis reform proposals tracked. US, EU, and UK all have active legislative proceedings.' }
    ]
  },

  // ── CANADA → UNITED STATES ─────────────────────────────────────
  'ca-us': {
    id: 'ca-us',
    origin: 'Canada', destination: 'United States',
    category: 'Energy, Lumber, Auto & General Merchandise',
    dutyRate: 1.8, vatRate: 0, deMinimis: 0,
    currency: 'USD',
    thresholdBase: 'fob',
    deMinimisStatus: 'suspended',
    deMinimisNote: 'No duty de minimis. The $800 Section 321 exemption was suspended for all countries on 29 Aug 2025 (E.O. 14324) and made indefinite by CBP rule in June 2026 (E.O. 14388). Bona fide gifts of $100 or less and personal articles accompanying travellers remain exempt.',
    dutyLayers: [
      { name: 'Section 301 - forced-labour action', rate: 10,
        origin: 'Canada', tier: 'additive', basis: 'MFN', effective: '2026-07-24',
        rule: 'Stacks on top of MFN. Stacks with the existing Section 301 China lists; does not stack with Section 232 duties.',
        source: 'USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
        caveat: 'Lumber, autos, steel and aluminium are Section 232 goods and are exempt from this action.' }
    ],
    detailPage: '/canada-to-us-duty',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'USITC HTS, full-chapter enumeration on 2 Jan 2027: every rated line of HS 27, 44, 84 and 87 (1,338 of 1,375 lines; 10 compound and 27 specific lines excluded) read at the general (MFN) rate; USMCA Annex 4-B, DOC AD/CVD orders (softwood lumber); CBP de minimis suspension, E.O. 14324 / 14388, 91 FR 120 (24 Jun 2026); USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
    riskNote: 'The 1.8% is the mean over the 1,338 rated lines of HS 27, 44, 84 and 87 - the MFN schedule that applies when USMCA origin fails or is not claimed, not the USMCA rate itself. Median 0, 794 lines Free. Machinery (84) 1.4%; vehicles and parts (87) 3.1% with trucks in 8704 at 25%; wood and softwood lumber (44) 2.1% across 257 rated lines before the AD/CVD orders, which stack on top and are company-specific; fuels (27) 0.7% across 46 ad valorem lines, 41 of them Free, with 30 specific lines outside the mean. Most Canadian goods enter duty-free under USMCA. Section 232 steel/aluminium relief for Canada is quota-based, and re-exported non-North American goods from Canadian warehouses do not qualify for USMCA preference.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 1.8, note: 'Full-chapter enumeration of HS 27, 44, 84 and 87 replaces the 3.5% planning figure: 1,375 lines, 1,338 rated (794 Free, 10 compound, 27 specific); mean 1.78% -> 1.8%, median 0. Chapter means 0.71 / 2.06 / 1.41 / 3.09. This is the MFN fallback for goods that miss USMCA origin; no rate changed.' },
      { date: '2026-12-25', dutyRate: 3.5, note: 'USITC check: 4407.11 and 4412.31 Free to 8%, 8708.30 Free, 8471.30 Free; USMCA-origin goods clear at zero. 3.5% unchanged.' },
      { date: '2026-12-02', dutyRate: 3.5, note: 'Re-checked against the USITC HTS database: 4407.11 and 4412.31 softwood and plywood Free to 8%, 8708.30 Free, 8471.30 Free. Recorded 3.5% sits inside the band and USMCA qualifying goods clear at zero. Unchanged.' },
      { date: '2026-10-16', dutyRate: 3.5, note: 'Re-verified against CBP and USTR sources. The $800 de minimis was found suspended for all countries (E.O. 14324/14388) and the threshold set to none. The forced-labour Section 301 layer effective 24 Jul 2026 was added to dutyLayers. MFN rate itself unchanged.' },
      { date: '2026-07-26', dutyRate: 3.5, note: 'Verified. 3.5% default MFN. USMCA-qualifying goods: 0%. Softwood lumber AD/CVD unchanged in latest DOC review.' },
      { date: '2025-01-01', dutyRate: 3.5, note: 'USMCA Year 5 — full auto RVC rules now in effect.' }
    ]
  },

  // ── MEXICO → UNITED STATES ─────────────────────────────────────
  'mx-us': {
    id: 'mx-us',
    origin: 'Mexico', destination: 'United States',
    category: 'Auto Parts, Electronics Assembly, Fresh Produce & Medical Devices',
    dutyRate: 1.9, vatRate: 0, deMinimis: 0,
    currency: 'USD',
    thresholdBase: 'fob',
    deMinimisStatus: 'suspended',
    deMinimisNote: 'No duty de minimis. The $800 Section 321 exemption was suspended for all countries on 29 Aug 2025 (E.O. 14324) and made indefinite by CBP rule in June 2026 (E.O. 14388). Bona fide gifts of $100 or less and personal articles accompanying travellers remain exempt.',
    dutyLayers: [
      { name: 'Section 301 - forced-labour action', rate: 10,
        origin: 'Mexico', tier: 'additive', basis: 'MFN', effective: '2026-07-24',
        rule: 'Stacks on top of MFN. Stacks with the existing Section 301 China lists; does not stack with Section 232 duties.',
        source: 'USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
        caveat: 'Auto parts are Section 232 goods in most cases and are exempt from this action.' }
    ],
    detailPage: '/mexico-to-us-duty',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'USITC HTS, full-chapter enumeration on 2 Jan 2027: every rated line of HS 39, 84, 85, 87, 90 and 94 (2,301 of 2,308 lines; 4 compound and 3 cross-reference lines excluded) read at the general (MFN) rate; USMCA Annex 4-B, USDA/AMS seasonal produce tariffs; CBP de minimis suspension, E.O. 14324 / 14388, 91 FR 120 (24 Jun 2026); USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
    riskNote: 'The 1.9% is the mean over the 2,301 rated lines of HS 39, 84, 85, 87, 90 and 94 - the MFN schedule that applies when USMCA origin fails or is not claimed, not the USMCA rate itself. Median 0, 1,265 lines Free. Plastics (39) carry the highest chapter mean at 4.6%; furniture and bedding (94) 2.5%; vehicles and parts (87) 3.1% with trucks in 8704 at 25% and passenger cars at 2.5%; electricals (85) 1.5%; machinery (84) 1.4%; medical instruments (90) 1.0% across 296 lines, 217 of them Free. USMCA zero-duty applies to most Mexican goods meeting origin rules, and fresh produce runs on seasonal USDA/AMS calendars outside this schedule.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 1.9, note: 'Full-chapter enumeration of HS 39, 84, 85, 87, 90 and 94 replaces the 4.0% planning figure: 2,308 lines, 2,301 rated (1,265 Free, 4 compound, 3 cross-references); mean 1.92% -> 1.9%, median 0. Chapter means 4.56 / 1.41 / 1.51 / 3.09 / 1.00 / 2.54. This is the MFN fallback for goods that miss USMCA origin; no rate changed.' },
      { date: '2026-12-25', dutyRate: 4, note: 'USITC check: 3926.90 3.1-3.4%, 8708.30, 8544.42 and 9403.60 Free; USMCA-origin goods at zero. 4% remains a planning figure.' },
      { date: '2026-12-02', dutyRate: 4, note: 'Re-checked against the USITC HTS database: 3926.90 3.1-3.4%, 8708.30, 8544.42 and 9403.60 Free under the general rate, with USMCA qualifying goods at zero either way. Recorded 4% is a planning figure inside the band. Unchanged.' },
      { date: '2026-10-16', dutyRate: 4, note: 'Re-verified against CBP and USTR sources. The $800 de minimis was found suspended for all countries (E.O. 14324/14388) and the threshold set to none. The forced-labour Section 301 layer effective 24 Jul 2026 was added to dutyLayers. MFN rate itself unchanged.' },
      { date: '2026-07-26', dutyRate: 4.0, note: 'Verified. 4.0% default MFN. USMCA auto RVC rules fully phased. Seasonal produce rates unchanged for 2026.' },
      { date: '2025-06-01', dutyRate: 4.0, note: 'CBP intensified Mexico nearshoring origin audits. Enforcement actions on electronics and solar products.' }
    ]
  },

  // ── TAIWAN → UNITED STATES ─────────────────────────────────────
  'tw-us': {
    id: 'tw-us',
    origin: 'Taiwan', destination: 'United States',
    category: 'Semiconductors, Electronics, IT Components & Bicycles',
    dutyRate: 0.2, vatRate: 0, deMinimis: 0,
    currency: 'USD',
    thresholdBase: 'fob',
    deMinimisStatus: 'suspended',
    deMinimisNote: 'No duty de minimis. The $800 Section 321 exemption was suspended for all countries on 29 Aug 2025 (E.O. 14324) and made indefinite by CBP rule in June 2026 (E.O. 14388). Bona fide gifts of $100 or less and personal articles accompanying travellers remain exempt.',
    dutyLayers: [
      { name: 'Section 301 - forced-labour action', rate: 9.8,
        origin: 'Taiwan, China', tier: 'fill', basis: 'MFN', effective: '2026-07-24',
        rule: 'Fill-to rule: MFN plus this duty totals 10%. The duty is nil where the MFN rate is already 10% or higher. Does not stack with Section 232 duties.',
        source: 'USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
        caveat: 'Semiconductors are Section 232 goods and are exempt from this action.' }
    ],
    detailPage: '/taiwan-to-us-semiconductors',
    lastVerified: '2027-01-02',
    rateStatus: 'changed-recently',
    rateSource: 'USITC HTS 2026, full enumeration of headings 8471, 8517, 8541, 8542 and 8543 on 2 Jan 2027: all 75 rated lines (no compound, specific or cross-reference lines), 68 Free, mean 0.22%; WTO ITA Annex A & B (1996 & 2015), DOC AD/CVD orders; CBP de minimis suspension, E.O. 14324 / 14388, 91 FR 120 (24 Jun 2026); USTR Section 301 forced-labour action, FR 2026-15181 (28 Jul 2026)',
    riskNote: 'The 0.2% is the mean over all 75 rated lines of the five headings - a measurement, not a legal rate: 68 Free (90.7%), median 0%, top line 2.6% on 8543.30.90. Semiconductors (8541), ICs (8542), computers (8471) and telecoms gear (8517) are Free on all 49 lines; the seven dutiable lines are all in 8543 (1.9-2.6%). The fill-to 10% layer tops the total up to 10%, and the old entry understated that because the top-up had not moved with the base. No China-specific Section 301: Taiwan is not subject to those lists. Bicycles (8712) are the exception in this corridor at 8-11%. Steel and solar cells face separate AD orders.',
    rateHistory: [
      { date: '2027-01-02', dutyRate: 0.2, note: 'Full enumeration of headings 8471, 8517, 8541, 8542 and 8543 replaces the 0% reading: 75 rated lines, 68 Free (90.7%), mean 0.22% -> 0.2%, median 0%, top line 2.6%. All 49 lines in 8541, 8542, 8471 and 8517 are Free; the 7 dutiable lines sit in 8543 (1.9-2.6%). Also corrects the fill-to top-up (8.5 -> 9.8) so the layer reaches its stated 10% total. No rate changed.' },
      { date: '2026-12-25', dutyRate: 0, note: 'USITC pull of 8541-8543: 8541 (15 lines) and 8542 (5 lines) are all Free, but 8543 carries 26 lines, 7 of them dutiable at 1.9-2.6%, so the "20 declarable lines in 8541-8543" phrasing in the earlier entry was wrong. 8471 (20) and 8517 (9) are Free. The corridor stays 0%; bicycles on 8712 run 3.7-11%.' },
      { date: '2026-12-02', dutyRate: 0.0, note: 'MFN baseline corrected from 1.5 to 0.0. All 20 declarable lines in 8541-8543, all 20 in 8471 and all 9 in 8517 read Free in the 2026 HTSUS. No heading in this corridor carries a 1.5% rate; bicycles (8712, 8-11%) are the one exception and are noted separately.' },
      { date: '2026-10-16', dutyRate: 1.5, note: 'Re-verified against CBP and USTR sources. The $800 de minimis was found suspended for all countries (E.O. 14324/14388) and the threshold set to none. The forced-labour Section 301 layer effective 24 Jul 2026 was added to dutyLayers. MFN rate itself unchanged.' },
      { date: '2026-07-26', dutyRate: 1.5, note: 'Verified. ITA zero rates on chips/ICs/PCBs unchanged. 1.5% blended default for non-ITA electronics.' },
      { date: '2025-03-01', dutyRate: 1.5, note: 'ITA-II expansion products confirmed at zero. Taiwan steel AD orders unchanged.' }
    ]
  },

  // ── CHINA → GULF (GCC) ──────────────────────────────────────
  'cn-sa': {
    id: 'cn-sa',
    origin: 'China', destination: 'Saudi Arabia',
    category: 'General Cargo & E-Commerce',
    dutyRate: 6.5, vatRate: 15, deMinimis: 1000,
    currency: 'SAR',
    thresholdBase: 'cif',
    detailPage: '/china-to-gcc-duty',
    lastVerified: '2027-01-03',
    rateStatus: 'changed-recently',
    deMinimisNote: 'The SAR 1,000 threshold follows GCC common practice and published ZATCA statements rather than a single consolidated instrument. Confirm the threshold and any excluded categories with ZATCA or your broker before pricing a low-value shipment.',
    rateSource: 'GCC Common External Tariff; Saudi 12-digit schedule counted line by line: 13,947 lines, 8,592 at 5% (61.6%), 1,523 free (10.9%), 1,296 at 15% (9.3%), 569 at 12%, 487 at 6.5%, 485 at 10%, 43 tobacco lines at 100%; mean 6.5%, median 5% (Transinaut count of the ZATCA integrated tariff, loaded 27 Sep 2026, published 15 Dec 2026); ZATCA SAR 1,000 de minimis, 15% VAT',
    riskNote: 'The GCC 5% is the standard line (61.6% of the 13,947), but the Saudi schedule averages 6.5%: 1,296 lines sit at 15%, 569 at 12%, 485 at 10%, 130 at 20% and 43 tobacco lines at 100%. 7,519 lines require a SABER/SASO conformity certificate before arrival. 15% VAT (highest in the GCC) applies from the first riyal even under the SAR 1,000 duty-free threshold.',
    rateHistory: [
      { date: '2027-01-03', dutyRate: 6.5, note: 'Saudi 12-digit schedule counted line by line (13,947 lines, ZATCA integrated tariff loaded 27 Sep 2026, via Transinaut): 8,592 at 5% (61.6%), 1,523 free (10.9%), 1,296 at 15% (9.3%), 569 at 12%, 487 at 6.5%, 485 at 10%, 191 at 8%, 175 at 6%, 151 at 7%, 130 at 20%, 43 tobacco lines at 100%; mean 6.5%, median 5%. Replaces the flat 5% reading as a measurement of the same tariff: 5% is still the standard line. No rate changed.' },
      { date: '2026-12-16', dutyRate: 5, note: 'Re-verified: GCC common external tariff 5% unchanged, and the ZATCA/Federation practice stands — duty-free below SAR 1,000 (goods, shipping and insurance together), 15% VAT from the first riyal, flat SAR 15 parcel fee reported unchanged. Rate percentage unchanged; threshold remains GCC practice rather than one consolidated instrument.' },
      { date: '2026-10-16', dutyRate: 5, note: 'Source record rebuilt, percentage carried over rather than re-derived: the citation now points at the GCC Common External Tariff and ZATCA, with the SAR 1,000 threshold flagged as GCC practice rather than a single instrument. Status moved to under review.' },
      { date: '2026-09-14', dutyRate: 5, note: 'Verified. GCC 5% tariff and 15% VAT unchanged. SABER requirement confirmed for consumer goods.' },
      { date: '2025-07-01', dutyRate: 5, note: 'Saudi VAT stable at 15% since July 2020 increase.' }
    ]
  },

  'cn-ae': {
    id: 'cn-ae',
    origin: 'China', destination: 'United Arab Emirates',
    category: 'General Cargo & E-Commerce',
    dutyRate: 4.8, vatRate: 5, deMinimis: 1000,
    currency: 'AED',
    thresholdBase: 'cif',
    detailPage: '/china-to-gcc-duty',
    lastVerified: '2027-01-03',
    rateStatus: 'changed-recently',
    deMinimisStatus: 'conditional',
    deMinimisCurrency: 'AED',
    deMinimisNote: 'Dubai Customs Notice 16/2026 raised the cross-border e-commerce duty-free threshold from AED 300 to AED 1,000 effective 3 Aug 2026. This is a Dubai emirate rule, not a UAE federal threshold, and tobacco, alcohol and vaping products are excluded. Other emirates follow their own rules.',
    rateSource: 'GCC Common External Tariff; UAE 12-digit schedule counted line by line: 13,449 lines, 11,770 at 5% (87.5%), 1,596 free (11.9%), 83 above 5% (48 tobacco at 100%, 17 alcohol at 50%, 18 iron and steel at 10%), mean 4.8%, median 5% (Transinaut count of the UAE integrated tariff, loaded 2 Oct 2026, published 17 Dec 2026); Dubai Customs Notice No. 16/2026 (eff. 3 Aug 2026), AED 1,000 e-commerce duty exemption; 5% VAT',
    riskNote: 'Five rates only (0%, 5%, 10%, 50%, 100%): 87.5% of the 13,449 lines are 5% and 11.9% are free, so the mean is 4.8% and the median 5%; nothing in machinery, electronics, clothing, furniture or toys exceeds 5%. 4,148 lines (30.8%) need an authority permit before release and 124 are prohibited. Jebel Ali (JAFZA) free zone suspends duty for re-export; goods merely shipped via a free zone without genuine GCC origin do not qualify for intra-GCC duty exemption.',
    rateHistory: [
      { date: '2027-01-03', dutyRate: 4.8, note: 'UAE 12-digit schedule counted line by line (13,449 lines, UAE integrated tariff loaded 2 Oct 2026, via Transinaut): 11,770 at 5% (87.5%), 1,596 free (11.9%), 83 lines above 5% (48 tobacco at 100%, 17 alcohol at 50%, 18 iron and steel at 10%); mean 4.8%, median 5%. Replaces the flat 5% reading as a measurement of the same tariff: 5% is still the standard line. No rate changed.' },
      { date: '2026-12-16', dutyRate: 5, note: 'Re-verified against Dubai Customs Notice 16/2026 and the customs practice around it: the AED 1,000 cross-border e-commerce duty exemption (in force 3 August 2026, tobacco, alcohol and vaping excluded) still stands, Abu Dhabi is aligned at the same figure, and 5% VAT still applies to every parcel. Rate unchanged.' },
      { date: '2026-10-16', dutyRate: 5, note: 'Source record rebuilt, percentage carried over rather than re-derived: the citation now points at Dubai Customs Notice 16/2026 for the AED 1,000 e-commerce exemption, and the record is marked conditional because it is an emirate rule, not a federal threshold.' },
      { date: '2026-09-14', dutyRate: 5, note: 'Verified. 5% duty and 5% VAT unchanged. AED 1,000 Dubai e-commerce de minimis confirmed.' },
      { date: '2026-08-03', dutyRate: 5, note: 'Dubai Customs Notice 16/2026 raised the cross-border e-commerce duty-free threshold from AED 300 to AED 1,000.' },
      { date: '2023-03-01', dutyRate: 5, note: 'De minimis reverted to GCC-wide AED 980 after the brief AED 300 period.' }
    ]
  }

};

// ── INTELLIGENCE FEED ─────────────────────────────────────
// Curated tariff policy updates. Add new entries at the top.
// Each entry can link to a calculator corridor via `relatedCorridor`.

var INTEL_FEED = [
  {
    date: '2026-07-24',
    title: 'CBP Issues Guidance on USMCA Nearshoring Origin Verification — Auto Parts and Electronics Under Heightened Review',
    summary: 'US Customs has released updated enforcement guidelines for USMCA origin claims on goods assembled in Mexico and Canada from non-North American components. Importers must now maintain detailed bills of materials and manufacturing process records for any USMCA claim where the assembly operation involves inputs from outside the USMCA region. CBP can request these records during entry or post-entry audit.',
    relatedCorridor: 'mx-us',
    tags: ['USMCA', 'CBP', 'nearshoring', 'origin verification', 'enforcement'],
    urgency: 'warning'
  },
  {
    date: '2026-07-15',
    title: 'CBP Tightens De Minimis Cargo Scrutiny — T86 Entry Processing Times Double at LAX/LGB',
    summary: 'US Customs has increased manifest holds on Section 321 (Type 86) entries, particularly for Chinese e-commerce parcels. Average clearance time has risen from 4 hours to 8-12 hours at major West Coast ports. No change to the $800 threshold itself, but the administrative burden on importers is real.',
    relatedCorridor: 'cn-us-apparel',
    tags: ['de minimis', 'CBP', 'e-commerce', 'enforcement'],
    urgency: 'warning'
  },
  {
    date: '2026-07-15',
    title: 'USTR Opens 2026 Section 301 Exclusion Review for Chinese Textiles — Public Comment Period Through July 15',
    summary: 'The US Trade Representative is accepting public comments on whether to renew, modify, or terminate Section 301 tariff exclusions for specific apparel and textile categories from China. This affects HTS Chapters 61, 62, and 63. Importers should submit comments for categories critical to their supply chains.',
    relatedCorridor: 'cn-us-apparel',
    tags: ['Section 301', 'USTR', 'textiles', 'exclusions'],
    urgency: 'critical'
  },
  {
    date: '2026-07-15',
    title: 'Mexico Raises Tariffs on Chinese Steel and Textiles — New Rates Hit 25-35%',
    summary: 'Mexico\'s SAT has published new tariff rates on 544 HS tariff lines from China — predominantly steel products and synthetic textiles. The increases range from 25% to 35% and took effect June 1, 2026. Importers should verify their HS codes against the updated TIGIE schedule.',
    relatedCorridor: 'cn-mx',
    tags: ['Mexico', 'tariff increase', 'textiles', 'steel'],
    urgency: 'critical'
  },
  {
    date: '2026-07-15',
    title: 'EU Considering Lowering De Minimis from €150 to €50 for E-Commerce Imports',
    summary: 'The European Commission has published a proposal to reduce the customs duty de minimis threshold from €150 to €50, citing a 400% increase in low-value e-commerce parcels from non-EU countries since 2020. If adopted, it would take effect January 2027. This would significantly impact Chinese DTC sellers shipping to EU consumers.',
    relatedCorridor: 'cn-de',
    tags: ['EU', 'de minimis', 'e-commerce', 'regulatory'],
    urgency: 'warning'
  },
  {
    date: '2026-07-15',
    title: 'RCEP Tariff Reductions: China-Japan Industrial Goods Hit Year 4 of Phase-Down',
    summary: 'The RCEP tariff elimination schedule for China-Japan trade enters its fourth year. An additional 8% of industrial tariff lines — mostly machinery, chemicals, and plastics — now face reduced or zero rates. Importers should re-check their HS codes against the 2026 Japan Customs Tariff Schedule to capture newly eligible preferences.',
    relatedCorridor: 'cn-jp',
    tags: ['RCEP', 'Japan', 'FTA', 'tariff reduction'],
    urgency: 'info'
  },
  {
    date: '2026-07-15',
    title: 'UK-Australia FTA: Further Tariff Cuts on Consumer Goods Take Effect',
    summary: 'The third annual tranche of UK-Australia FTA tariff reductions is now in force. Most remaining consumer goods categories have moved to zero or near-zero rates. UK exporters to Australia should file FTA preference claims to capture the new rates.',
    relatedCorridor: 'uk-au',
    tags: ['UK', 'Australia', 'FTA', 'tariff reduction'],
    urgency: 'info'
  }
];

// ── HELPER: Determine freshness tier from lastVerified date ──
function getFreshnessTier(lastVerified) {
  var days = Math.floor((Date.now() - new Date(lastVerified).getTime()) / 86400000);
  if (days <= 30) return 'fresh';     // green
  if (days <= 90) return 'stale';     // yellow
  return 'expired';                    // red
}
