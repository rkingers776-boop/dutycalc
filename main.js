// dutycalc.online — Production Grade Pure Static Client-Side Tariff Engine
// v3.0 — Rate verification timestamps, intelligence cross-linking,
//        risk notes, newsletter handler, freshness indicators.

(function () {
    'use strict';

    var MAX_INPUT_VALUE = 99999999;

    // ── POLICY-LAYER LINE ────────────────────────────────
    // Shared by both calculator paths. The row is created on demand instead of
    // requiring placeholder markup on every page, and it only ever appears when a
    // policy layer (Section 301 forced-labour, or the EU low-value flat charge)
    // actually moved the number. Otherwise the result list is left untouched.
    function renderLayerNote(root, host, note) {
        var el = root.querySelector('.res-layer');
        if (!el) {
            if (!note || !host) return;
            var row = document.createElement(host.tagName === 'UL' ? 'li' : 'p');
            row.className = 'res-layer-row';
            el = document.createElement('span');
            el.className = 'res-layer';
            row.appendChild(el);
            host.appendChild(row);
        }
        var rowEl = el.closest('li') || el.closest('p') || el.parentElement;
        if (note) {
            el.innerText = note;
            if (rowEl) rowEl.style.display = '';
        } else if (rowEl) {
            rowEl.style.display = 'none';
        }
    }

    // ── UNION HANDLING FEE ROW ──────────────────────
    // The EU charges a separate €2 per declared item from 1 Nov 2026, on top of
    // the €3 low-value duty and inside the VAT base. Only rendered when the
    // low-value branch actually fires, so ad valorem consignments stay clean.
    function renderFeeRow(root, host, sym, fee) {
        if (!host) return;
        var existing = root.querySelector('.res-fee-row');
        if (!fee || fee <= 0) {
            if (existing) existing.parentNode.removeChild(existing);
            return;
        }
        if (!existing) {
            var isList = host.tagName === 'UL';
            var row = document.createElement(isList ? 'li' : 'div');
            row.className = isList ? 'res-fee-row' : 'result-line res-fee-row';
            var label = document.createElement('span');
            if (!isList) label.className = 'result-label';
            label.textContent = 'Union handling fee (\u20ac2 per item):';
            var value = document.createElement('span');
            value.className = isList ? 'res-fee' : 'result-value res-fee';
            row.appendChild(label);
            row.appendChild(value);
            var anchor = isList ? host.querySelector('.res-total-tax') : host.querySelector('.result-total');
            if (anchor) {
                if (isList) anchor = anchor.closest('li') || anchor;
                anchor.parentNode.insertBefore(row, anchor);
            } else {
                host.appendChild(row);
            }
            existing = row;
        }
        var span = existing.querySelector('.res-fee');
        if (span) span.textContent = sym + fee.toFixed(2);
    }

    // ── CORE DUTY CALCULATION ENGINE ─────────────────────
    function globalDutyCalc(buttonElement) {
        var card = buttonElement.closest('.calculator-card');
        if (!card) return;

        // Rate config sits on the card on most pages, but a few older pages put it
        // on a wrapping .calculator-section. Walk up to the nearest element that
        // actually carries data-duty-rate, so both layouts calculate.
        var cfg = card;
        while (cfg && !cfg.hasAttribute('data-duty-rate') && cfg.parentElement) {
            cfg = cfg.parentElement;
        }
        if (!cfg || !cfg.hasAttribute('data-duty-rate')) cfg = card;

        var dutyRate   = parseFloat(cfg.getAttribute('data-duty-rate')) || 0;
        var vatRate    = parseFloat(cfg.getAttribute('data-vat-rate')) || 0;
        var deMinimis  = parseFloat(cfg.getAttribute('data-deminimis')) || 0;
        var vatDeMinimis = 0;
        if (cfg.hasAttribute('data-vat-deminimis')) {
            vatDeMinimis = parseFloat(cfg.getAttribute('data-vat-deminimis')) || 0;
        }
        // Section 301 forced-labour layer (in force 24 July 2026). Two shapes:
        // 'additive' economies add percentage points on top of the rate,
        // 'fill-to' economies are topped up to a floor. The rate in data-duty-rate
        // stays the MFN/composite base so the layer can be shown as its own line.
        var surcharge  = parseFloat(cfg.getAttribute('data-duty-surcharge')) || 0;
        var floorRate  = parseFloat(cfg.getAttribute('data-duty-floor')) || 0;
        // Low-value consignment rule: the EU replaced its €150 duty exemption with a
        // flat per-item charge (Council Regulation (EU) 2026/382) on 1 July 2026, and from
        // 1 November 2026 a €2 Union handling fee per item (Delegated Reg (EU) 2026/2152)
        // sits on top of it, inside the VAT base. Charging the full ad valorem rate on a
        // €40 parcel would overstate it badly.
        var lowValueFlat    = parseFloat(cfg.getAttribute('data-low-value-flat'));
        var lowValueCeiling = parseFloat(cfg.getAttribute('data-low-value-ceiling'));
        var lowValueFee     = parseFloat(cfg.getAttribute('data-low-value-fee'));
        if (isNaN(lowValueFlat)) lowValueFlat = 0;
        if (isNaN(lowValueCeiling)) lowValueCeiling = 0;
        if (isNaN(lowValueFee)) lowValueFee = 0;
        var layerNote = cfg.getAttribute('data-layer-note') || '';
        // Valuation basis: 'fob' (goods value only — United States, Canada,
        // Australia) or 'cif' (goods plus international freight and insurance —
        // UK, EU, Japan, Saudi Arabia, UAE, Mexico). Drives the ad valorem base
        // and the de minimis test alike, because a market that adds freight to
        // its duty base also adds it to whatever threshold it applies.
        var thresholdBase = cfg.getAttribute('data-threshold-base') || 'fob';

        var itemValue    = parseFloat(card.querySelector('.item-value').value);
        var shippingCost = parseFloat(card.querySelector('.shipping-cost').value) || 0;

        if (isNaN(itemValue) || itemValue <= 0) {
            alert("Please enter a valid item value greater than zero.");
            return;
        }
        if (itemValue > MAX_INPUT_VALUE) {
            alert("Please enter an item value no larger than " + MAX_INPUT_VALUE.toLocaleString() + ".");
            return;
        }
        if (shippingCost > MAX_INPUT_VALUE) {
            alert("Please enter a shipping cost no larger than " + MAX_INPUT_VALUE.toLocaleString() + ".");
            return;
        }

        var totalCIF       = itemValue + shippingCost;
        var calculatedDuty = 0;
        var calculatedFee  = 0;
        var calculatedVAT  = 0;
        // The dutiable base, which is not the same number as the landed cost.
        // On an FOB market the rate lands on the goods value and the freight rides
        // along in the landed cost without attracting duty.
        var valueBase = thresholdBase === 'cif' ? totalCIF : itemValue;

        // The rate the duty line actually lands on: base rate, plus any additive
        // Section 301 layer, floored at the fill-to level where one applies.
        var effectiveRate = dutyRate + surcharge;
        if (floorRate > 0 && effectiveRate < floorRate) effectiveRate = floorRate;

        var layerApplied = '';

        if (lowValueFlat > 0 && lowValueCeiling > 0 && valueBase <= lowValueCeiling) {
            // Below the ceiling the flat charge replaces duty outright — it is not
            // added on top. It is charged per consignment item; one item is assumed here.
            calculatedDuty = lowValueFlat;
            calculatedFee  = lowValueFee;
            layerApplied = layerNote;
        } else if (valueBase > deMinimis) {
            calculatedDuty = valueBase * (effectiveRate / 100);
            if (effectiveRate > dutyRate) layerApplied = layerNote;
        }
        if (valueBase > vatDeMinimis) {
            calculatedVAT = (totalCIF + calculatedDuty + calculatedFee) * (vatRate / 100);
        }

        var totalTax        = calculatedDuty + calculatedFee + calculatedVAT;
        var finalLandedCost = totalCIF + totalTax;

        var sym = getCurrencySymbol(card);
        var resultBox = card.querySelector('.result-display');
        if (resultBox && !resultBox.hasAttribute('role')) {
            resultBox.setAttribute('role', 'status');
            resultBox.setAttribute('aria-live', 'polite');
        }
        // Null-safe result fill — some corridor cards expose only a subset of fields
        function setRes(sel, val) {
            var el = card.querySelector(sel);
            if (el) el.innerText = val;
        }
        setRes('.res-duty',      sym + calculatedDuty.toFixed(2));
        setRes('.res-vat',       sym + calculatedVAT.toFixed(2));
        setRes('.res-total-tax', sym + totalTax.toFixed(2));
        setRes('.res-landed',    sym + finalLandedCost.toFixed(2));
        renderFeeRow(cfg, resultBox ? resultBox.querySelector('ul') : null, sym, calculatedFee);

        // Policy-layer line, created on demand under the result list.
        renderLayerNote(card, resultBox ? resultBox.querySelector('ul') : null, layerApplied);

        resultBox.classList.remove('result-hidden');

        // Show relevant intelligence cross-link after calculation
        renderResultIntel(card);
    }

    // ── CURRENCY SYMBOL RESOLUTION ────────────────────
    function getCurrencySymbol(card) {
        var data = findCorridorData(card);
        var currency = (data && data.currency) ? data.currency : 'USD';
        var map = { USD:'$', GBP:'£', EUR:'€', CAD:'CA$', AUD:'A$', MXN:'MX$', JPY:'¥' };
        return map[currency] || '$';
    }

    // ── LEGACY CALCULATOR HANDLER (class="calculator" blocks) ──
    // Several corridor pages ship their own markup (unique input/result ids) and
    // previously had no wiring, leaving the Calculate button dead. This generic
    // handler reads the data-* attributes + known element ids and fills results.
    var LEGACY_SYMBOLS = { USD:'$', GBP:'£', EUR:'€', CAD:'CA$', AUD:'A$', MXN:'MX$', JPY:'¥', AED:'AED ', SAR:'SR ' };

    function legacyFirst(root, candidates) {
        for (var i = 0; i < candidates.length; i++) {
            var el = root.querySelector(candidates[i]);
            if (el) return el;
        }
        return null;
    }

    function legacyUnhide(startEl, stopEl) {
        var node = startEl.parentElement;
        while (node && node !== stopEl) {
            if (node.style && node.style.display === 'none') node.style.display = 'block';
            node = node.parentElement;
        }
    }

    function runLegacyCalc(root) {
        var goodsEl = legacyFirst(root, ['#goods-value', '#goodsValue', '#machinery-value', '#cargo-value', '.calc-goods', '.item-value']);
        var shipEl  = legacyFirst(root, ['#shipping-cost', '#shippingCost', '.calc-ship', '.shipping-cost']);
        if (!goodsEl) return;

        var dutyRate  = parseFloat(root.getAttribute('data-duty-rate')) || 0;
        var vatRate   = parseFloat(root.getAttribute('data-vat-rate')) || 0;
        var deMinimis = parseFloat(root.getAttribute('data-deminimis')) || 0;
        var vatDeMin  = parseFloat(root.getAttribute('data-vat-deminimis'));
        if (isNaN(vatDeMin)) vatDeMin = 0;
        var thresholdBase = root.getAttribute('data-threshold-base') || 'fob';

        // Same two policy layers as the card path — see the comments there.
        var surcharge  = parseFloat(root.getAttribute('data-duty-surcharge')) || 0;
        var floorRate  = parseFloat(root.getAttribute('data-duty-floor')) || 0;
        var lowValueFlat    = parseFloat(root.getAttribute('data-low-value-flat'));
        var lowValueCeiling = parseFloat(root.getAttribute('data-low-value-ceiling'));
        var lowValueFee     = parseFloat(root.getAttribute('data-low-value-fee'));
        if (isNaN(lowValueFlat)) lowValueFlat = 0;
        if (isNaN(lowValueCeiling)) lowValueCeiling = 0;
        if (isNaN(lowValueFee)) lowValueFee = 0;
        var layerNote = root.getAttribute('data-layer-note') || '';

        var currency = root.getAttribute('data-currency') || 'USD';
        var sym = LEGACY_SYMBOLS[currency] || '$';

        var goods = parseFloat(goodsEl.value);
        var ship  = shipEl ? parseFloat(shipEl.value) : 0;
        if (isNaN(goods) || goods <= 0) {
            alert('Please enter a valid value greater than zero.');
            return;
        }
        if (!isNaN(ship) && ship > MAX_INPUT_VALUE) {
            alert('Please enter shipping no larger than ' + MAX_INPUT_VALUE.toLocaleString() + '.');
            return;
        }

        var cif = goods + (isNaN(ship) ? 0 : ship);
        // Same rule as the main path: the rate lands on the dutiable base, which
        // excludes international freight and insurance on an FOB market.
        var valueBase = thresholdBase === 'cif' ? cif : goods;
        var effectiveRate = dutyRate + surcharge;
        if (floorRate > 0 && effectiveRate < floorRate) effectiveRate = floorRate;
        var layerApplied = '';
        var duty;
        var fee = 0;
        if (lowValueFlat > 0 && lowValueCeiling > 0 && valueBase <= lowValueCeiling) {
            duty = lowValueFlat;
            fee = lowValueFee;
            layerApplied = layerNote;
        } else {
            duty = valueBase > deMinimis ? valueBase * (effectiveRate / 100) : 0;
            if (duty > 0 && effectiveRate > dutyRate) layerApplied = layerNote;
        }
        var vat  = (valueBase > vatDeMin && vatRate > 0) ? (cif + duty + fee) * (vatRate / 100) : 0;
        var total = cif + duty + fee + vat;

        function fill(span, val) {
            if (!span) return;
            span.textContent = sym + val.toFixed(2);
            legacyUnhide(span, root);
        }

        fill(legacyFirst(root, ['#duty-result', '#dutyResult', '#result-duty', '#tariff-result']), duty);
        fill(legacyFirst(root, ['#vat-result', '#vatResult', '#result-vat', '#jctResult']), vat);
        fill(legacyFirst(root, ['#total-result', '#landed-result', '#landedResult', '#result-total']), total);
        renderFeeRow(root,
            legacyFirst(root, ['#calc-results', '.calc-results', '#results', '#calc-result']),
            sym, fee);

        // Policy-layer line, created on demand inside the legacy results block.
        renderLayerNote(root, legacyFirst(root, ['#calc-results', '.calc-results', '#results', '#calc-result']), layerApplied);

        var mpfSpan = legacyFirst(root, ['#result-mpf', '#mpfResult']);
        if (mpfSpan) {
            var mpfCfg = window.MPF_RATES || { rate: 0.003464, min: 34.58, max: 670.86 };
            var mpf = valueBase > deMinimis ? Math.min(mpfCfg.max, Math.max(mpfCfg.min, valueBase * mpfCfg.rate)) : 0;
            fill(mpfSpan, mpf);
        }
    }

    function initLegacyCalculators() {
        // Most of these blocks are class="calculator"; a handful ship as
        // .calculator-card with their own element ids and a .calc-btn button.
        // Accept both, and skip anything already routed through globalDutyCalc
        // (.btn-calc) so no node binds the handler twice.
        var roots = document.querySelectorAll('.calculator, .calculator-card');
        for (var i = 0; i < roots.length; i++) {
            var root = roots[i];
            if (!root.hasAttribute('data-duty-rate')) continue;
            if (root.querySelector('.btn-calc')) continue;
            var btn = root.querySelector('.calc-btn');
            if (!btn) continue;
            (function (r) {
                btn.addEventListener('click', function () { runLegacyCalc(r); });
                // A few pages used to print the numbers on load; keep that behaviour
                // where the page asks for it rather than dropping it silently.
                if (r.hasAttribute('data-autocalc')) runLegacyCalc(r);
            })(root);
        }
    }

    // ── CORRIDOR LOOKUP: match by detail-link href ──────
    function findCorridorData(card) {
        if (!window.RATE_DATABASE) return null;
        var link = card.querySelector('.detail-link');
        if (!link) return null;
        var href = link.getAttribute('href') || '';
        var allData = window.RATE_DATABASE;
        var key;
        for (key in allData) {
            if (allData.hasOwnProperty(key) && allData[key].detailPage === href) {
                return allData[key];
            }
        }
        return null;
    }

    // ── RATE VERIFICATION BADGE (per card) ───────────────
    function renderRateMeta(card) {
        var data = findCorridorData(card);
        if (!data) return;

        // Remove any existing rate-meta to avoid duplicates
        var existing = card.querySelector('.rate-meta');
        if (existing) existing.remove();

        var tier = getFreshnessTier(data.lastVerified);
        var tierLabel = tier === 'fresh' ? 'Verified' : (tier === 'stale' ? 'Due for review' : 'Rates may be outdated');
        // CSS ships .changed, .stable, .under-review — the DB value is 'changed-recently',
        // so map it rather than emitting a class rule that does not exist.
        var statusClass = data.rateStatus === 'changed-recently' ? 'changed' : data.rateStatus;
        var statusLabel = data.rateStatus === 'stable' ? 'Stable' :
                          (data.rateStatus === 'under-review' ? 'Under Review' : 'Recently Changed');

        var meta = document.createElement('div');
        meta.className = 'rate-meta';
        meta.innerHTML =
            '<span class="verified-dot ' + tier + '" title="' + tierLabel + '"></span>' +
            '<span class="verified-label">' + tierLabel + ':</span>' +
            '<span class="verified-date">' + formatDate(data.lastVerified) + '</span>' +
            '<span class="rate-status-badge ' + statusClass + '">' + statusLabel + '</span>' +
            '<a href="' + data.detailPage + '#rate-history" style="font-size:0.7rem;color:var(--accent);margin-left:auto;" title="View rate change history">History →</a>';

        // Insert after the card description, before the first input group
        var firstInput = card.querySelector('.input-group');
        if (firstInput) {
            card.insertBefore(meta, firstInput);
        }
    }

    // ── RISK NOTE (per card) ─────────────────────────────
    function renderRiskNote(card) {
        var data = findCorridorData(card);
        if (!data || !data.riskNote) return;

        // Remove existing risk note
        var existing = card.querySelector('.risk-note');
        if (existing) existing.remove();

        var note = document.createElement('div');
        note.className = 'risk-note visible';
        note.innerHTML = '<span class="risk-icon">⚠️</span><strong>Risk note:</strong> ' + data.riskNote;

        // Insert before the detail link
        var detailLink = card.querySelector('.detail-link');
        if (detailLink) {
            card.insertBefore(note, detailLink);
        } else {
            card.appendChild(note);
        }
    }

    // ── RESULT INTEL CROSS-LINK ──────────────────────────
    function renderResultIntel(card) {
        var data = findCorridorData(card);
        if (!data || !window.INTEL_FEED) return;

        var corridorId = data.id;

        // Find matching intel items for this corridor
        var matches = window.INTEL_FEED.filter(function(item) {
            return item.relatedCorridor === corridorId;
        });

        var resultBox = card.querySelector('.result-display');
        if (!resultBox) return;

        // Remove existing intel note
        var existing = resultBox.querySelector('.result-intel-note');
        if (existing) existing.remove();

        if (matches.length > 0) {
            var latest = matches[0]; // most recent
            var note = document.createElement('div');
            note.className = 'result-intel-note visible';
            note.innerHTML = '📡 <strong>Latest policy alert:</strong> ' +
                '<a href="#intel-' + latest.date + '" onclick="document.querySelector(\'[data-intel-date=' + latest.date + ']\').scrollIntoView({behavior:\'smooth\'});return false;">' +
                latest.title + '</a> — ' + formatDate(latest.date);
            resultBox.appendChild(note);
        }
    }

    // ── INTELLIGENCE FEED RENDERER ────────────────────────
    function renderIntelFeed(container) {
        if (!container || !window.INTEL_FEED) return;

        var html = '';
        window.INTEL_FEED.forEach(function(item, index) {
            var urgencyClass = item.urgency === 'critical' ? ' critical' : '';
            var alertIcon = item.urgency === 'critical' ? '🔴' :
                            (item.urgency === 'warning' ? '🟡' : '🔵');

            html +=
                '<div class="intel-item intel-alert-bar' + urgencyClass + '" data-intel-date="' + item.date + '" id="intel-' + item.date + '">' +
                '  <span class="alert-icon">' + alertIcon + '</span>' +
                '  <div class="alert-body">' +
                '    <div class="alert-date">' + formatDate(item.date) + '</div>' +
                '    <div class="alert-title">' + item.title + '</div>' +
                '    <div class="alert-summary">' + item.summary + '</div>' +
                '    <div class="alert-tags">' +
                        item.tags.map(function(t) { return '<span class="alert-tag">' + t + '</span>'; }).join('') +
                '    </div>' +
                '  </div>' +
                (item.relatedCorridor && window.RATE_DATABASE && window.RATE_DATABASE[item.relatedCorridor]
                    ? '<a class="alert-link" href="' + window.RATE_DATABASE[item.relatedCorridor].detailPage + '">Check your rates →</a>'
                    : '') +
                '</div>';
        });

        container.innerHTML = html;

        // If more than 3 items, wrap in compact mode with toggle
        if (window.INTEL_FEED.length > 3) {
            container.classList.add('intel-feed-compact');
            var toggle = document.createElement('button');
            toggle.className = 'intel-toggle-btn';
            toggle.textContent = 'Show all ' + window.INTEL_FEED.length + ' updates';
            toggle.addEventListener('click', function() {
                container.classList.toggle('expanded');
                toggle.textContent = container.classList.contains('expanded')
                    ? 'Show fewer'
                    : 'Show all ' + window.INTEL_FEED.length + ' updates';
            });
            container.parentNode.insertBefore(toggle, container.nextSibling);
        }
    }

    // ── NEWSLETTER HANDLER ────────────────────────────────
    // ── SUBSCRIBE FORMS (newsletter page + calculator result CTAs) ──
    // The old handler wrote the address into localStorage and showed a tick. That
    // meant no subscriber list ever existed: the data never left the browser. It
    // looked like it worked, which is worse than being visibly broken.
    //
    // Delivery goes through /api/subscribe, not straight to a form provider.
    // Two reasons. The deployed site carries a CSP response header this repo
    // does not own (connect-src 'self', form-action 'self'), and the browser
    // intersects it with the meta tag — so every cross-origin submit is blocked
    // no matter what the meta tag allows. And the provider rate-limits the
    // shared Cloudflare egress IP, which is not ours to fix. A same-origin route
    // satisfies both policies, and the worker forwards server-side where CSP
    // does not apply and the upstream is swappable.
    // data-endpoint carries that URL for the fetch path; the form's own action
    // attribute is the same path, used when fetch is blocked (offline,
    // extension, proxy) so the address is never silently lost.
    var SUBSCRIBE_FALLBACK = '/api/subscribe';

    function initNewsletter() {
        var forms = document.querySelectorAll('[data-subscribe-form]');
        for (var i = 0; i < forms.length; i++) bindSubscribe(forms[i]);

        // A native form POST comes back as /newsletter?subscribe=ok|failed|invalid.
        // Without this the reader lands on a page that looks untouched, which is
        // exactly the failure mode this rewrite was meant to end.
        var state = new URLSearchParams(location.search).get('subscribe');
        if (!state) return;
        var box = document.getElementById('newsletter-confirm');
        if (!box) return;
        var msg = state === 'ok'
            ? 'You are on the list. One email when a rate here changes.'
            : state === 'invalid'
                ? 'That address did not look valid. Try again.'
                : 'That did not go through. Email admin@dutycalc.online and we will add you by hand.';
        box.textContent = msg;
        box.classList.remove('ok', 'pending', 'error');
        box.classList.add(state === 'ok' ? 'ok' : 'error');
        box.style.display = 'block';
        if (state === 'ok') {
            var form = document.getElementById('newsletter-form');
            if (form) form.style.display = 'none';
        }
    }

    function bindSubscribe(form) {
        if (form.getAttribute('data-bound') === '1') return;
        form.setAttribute('data-bound', '1');

        var input   = form.querySelector('input[type="email"]');
        var button  = form.querySelector('button[type="submit"]');
        var surface = form.getAttribute('data-surface') || 'unknown';
        var status  = form.parentNode ? form.parentNode.querySelector('.subscribe-status') : null;
        var settled = false;

        if (!input || !button) return;

        function say(msg, kind) {
            if (!status) return;
            status.textContent = msg;
            // Keep any page-authored class (newsletter-confirm carries the base
            // styling); only the state class is swapped.
            status.classList.remove('ok', 'pending', 'error');
            status.classList.add(kind || 'ok');
            status.style.display = 'block';
        }

        form.addEventListener('submit', function (e) {
            var email = (input.value || '').trim();
            if (!email || email.indexOf('@') < 1) return;

            // Honeypot: a bot that fills the hidden field never reaches the network.
            var trap = form.querySelector('input[name="_honey"]');
            if (trap && trap.value) { e.preventDefault(); return; }

            e.preventDefault();
            var endpoint = form.getAttribute('data-endpoint') || SUBSCRIBE_FALLBACK;
            var label = button.textContent;

            button.disabled = true;
            button.textContent = 'Sending...';
            say('Sending...', 'pending');
            if (window.dcTrack) window.dcTrack('subscribe_submit', { surface: surface });

            function restore() {
                button.disabled = false;
                button.textContent = label;
            }

            fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                body: JSON.stringify({
                    email: email,
                    _subject: 'DutyCalc - new rate-change subscriber',
                    _template: 'table'
                })
            })
            .then(function (r) { return r.json().catch(function () { return {}; }); })
            .then(function (data) {
                var ok = data && (data.success === 'true' || data.success === true);
                if (!ok) throw new Error('rejected');
                settled = true;
                form.style.display = 'none';
                say('You are on the list. One email when a rate here changes.', 'ok');
                if (window.dcTrack) window.dcTrack('subscribe_success', { surface: surface });
            })
            .catch(function () {
                // Do not drop the address. Fall back to the native POST, which the
                // CSP permits via form-action. Calling submit() on the prototype
                // does not re-fire this handler, so there is no loop.
                if (settled) return;
                if (window.dcTrack) window.dcTrack('subscribe_fail', { surface: surface, mode: 'native' });
                restore();
                say('Finishing on the next screen...', 'pending');
                HTMLFormElement.prototype.submit.call(form);
            });
        });
    }

    // ── UTILITY: Format date for display ──────────────────
    function formatDate(isoString) {
        var d = new Date(isoString);
        var months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
        return months[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear();
    }

    // rate-updates.html is pre-rendered so search engines can read the table.
    // Its verification dots must still age in the browser; otherwise a page
    // built today falsely says "checked today" weeks later.
    function refreshStaticVerificationBadges() {
        if (typeof getFreshnessTier !== 'function') return;
        var months = {Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
                      Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11};
        // The status heading labels the table but is not its container.
        // Scope to its repeated row marker instead of relying on that heading
        // being an ancestor of the pre-rendered cells.
        var badges = document.querySelectorAll('.rate-history-table .verified-dot');
        for (var i = 0; i < badges.length; i++) {
            var badge = badges[i];
            var text = badge.parentNode ? badge.parentNode.textContent : '';
            var match = text.match(/(\d{1,2})\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{4})/);
            if (!match) continue;
            var iso = match[3] + '-' + String(months[match[2]] + 1).padStart(2, '0') + '-' + String(match[1]).padStart(2, '0');
            var checkedAt = new Date(iso).getTime();
            if (isNaN(checkedAt)) continue;
            var days = Math.max(0, Math.floor((Date.now() - checkedAt) / 86400000));
            var tier = getFreshnessTier(iso);
            badge.classList.remove('fresh', 'stale', 'expired');
            badge.classList.add(tier);
            badge.title = days === 0 ? 'checked today' : 'checked ' + days + ' days ago';
        }
    }

    // (getFreshnessTier is defined once in rate-data.js — single source of truth)

    // ── BOOTSTRAP: Bind buttons + render meta for all cards
    function initAll() {
        // Bind calculator buttons
        var buttons = document.querySelectorAll('.btn-calc');
        var i;
        for (i = 0; i < buttons.length; i++) {
            buttons[i].addEventListener('click', function () {
                globalDutyCalc(this);
            });
        }

        // Bind legacy (class="calculator") corridor calculators
        initLegacyCalculators();

        // Render rate verification badges on all calculator cards
        var cards = document.querySelectorAll('.calculator-card');
        for (i = 0; i < cards.length; i++) {
            renderRateMeta(cards[i]);
            renderRiskNote(cards[i]);
        }

        // Render intelligence feed if container present
        var intelContainer = document.getElementById('intel-feed');
        if (intelContainer) {
            renderIntelFeed(intelContainer);
        }

        // Init newsletter
        initNewsletter();

        // Add freshness dot to page-meta-line if present
        var metaDot = document.getElementById('page-freshness-dot');
        if (metaDot && metaDot.getAttribute('data-last-verified')) {
            var tier = getFreshnessTier(metaDot.getAttribute('data-last-verified'));
            metaDot.className = 'meta-dot ' + tier;
        }

        refreshStaticVerificationBadges();

        // NOTE: Service Worker registration deliberately lives in sw-register.js only.
        // Every page that loads main.js also loads sw-register.js, and registering the
        // same script twice is a harmless no-op but a confusing duplicate — one owner.
    }

    // Initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAll);
    } else {
        initAll();
    }

})();
