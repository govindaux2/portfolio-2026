(function () {
  var root = typeof __INLINE_ROOT__ !== 'undefined' && __INLINE_ROOT__ ? __INLINE_ROOT__ : document;
  var plant = root.querySelector('#plant') || document.querySelector('#plant');
  if (!plant) return;

  /* Existing illustrative $ from bay pages. Floor insights from functional PM interviews — see sources/bay-impact.html */
  var BAYS = {
    receiving: {
      title: 'Receiving / warehouse',
      path: 'Make line',
      band: 'Receiving',
      phase: 'Source to pay',
      phaseClass: 'stp',
      floor: [
        'Truck hits the dock. We check the ASN against what’s on the pallet.',
        'Put-away into the right bin — kits for the line start here.',
        'If the bin is wrong, Assembly finds out at pick, not at the gate.',
      ],
      challenges: [
        'Paper / EDI says complete; the dock says partial.',
        'Night shift sees the shortage and has nobody to wake.',
        'System still shows “in transit” while the part is already late.',
      ],
      margin: { month: '$380K', year: '$4.6M', note: 'Illustrative estimate · supply-delay scenario — not reported metrics' },
      whyMargin: [
        'Bad put-away burns the next JIS window before anyone escalates.',
        'Idle people show up downstream — the dollar starts at the dock.',
        'Premium freight gets called once the kit is already short.',
      ],
      personas: [
        { name: 'Warehouse lead', friction: 'I can see the hole on the floor. The screen still says the truck is coming.' },
        { name: 'Logistics coordinator', friction: 'Carrier ETA never lands on the work order that will stop.' },
      ],
      impact: [
        'Friday night: half a foam-insert receipt.',
        'Monday kits look green until the picker opens the bin.',
        'That’s when a supplier miss becomes a plant stop.',
      ],
    },
    purchasing: {
      title: 'Purchasing',
      path: 'Make line',
      band: 'Purchasing · Planning',
      phase: 'Source to pay',
      phaseClass: 'stp',
      floor: [
        'POs, releases, expedites — we own the supplier promise date.',
        'When primary slips, we hunt an alternate under a frozen BOM.',
        'We turn a late EDI note into a signal before the line feels it.',
      ],
      challenges: [
        'Promise dates move in email and EDI with no shared impact picture.',
        'Qualify an alternate takes days the frozen zone doesn’t have.',
        'Expedite fees fight the same margin target we’re protecting.',
      ],
      margin: { month: '$1.2M', year: '$15M', note: 'Illustrative estimate · supply-delay scenario — not reported metrics' },
      whyMargin: [
        'The dollar starts when the promise breaks — not when the conveyor stops.',
        'Contracts push line-down and expedite cost back onto the supplier chain.',
        'No shared view of which customer order dies if this SKU slips three days.',
      ],
      personas: [
        { name: 'Buyer', friction: 'I see the slip. I can’t see which VIN set dies if we wait.' },
        { name: 'Commodity manager', friction: 'Contract price vs air freight — we argue without one dollar model.' },
      ],
      impact: [
        'Bracket PO slips six days.',
        'Buyer sees the note today; Planning feels idle time two days later.',
        'By then expedite and overtime are already on the board.',
      ],
    },
    planning: {
      title: 'Planning',
      path: 'Make line',
      band: 'Purchasing · Planning',
      phase: 'Plan to produce',
      phaseClass: 'ptp',
      floor: [
        'Work orders and the frozen zone — mix and sequence, not just volume.',
        'We choose: protect the customer date, pull a lower build, or overtime.',
        'Substitution needs Purchasing and Quality in the same hour.',
      ],
      challenges: [
        'Frozen horizon vs supplier news that arrives after the plan locked.',
        'VP wants one number; we still have five spreadsheets.',
        'Hit volume and still miss OTIF if left/right or trim mix is wrong.',
      ],
      margin: { month: '$1.1M', year: '$13.2M', note: 'Illustrative estimate · supply-delay scenario — not reported metrics' },
      whyMargin: [
        'Wrong call = overtime, scrap, or a moved ship date — each has a different bill.',
        'Premium freight is the quiet leak when the plan can’t see the delay early.',
        'Authority to break the frozen zone is unclear when minutes matter.',
      ],
      personas: [
        { name: 'Production planner', friction: 'Run-out math is clear. Permission to change the freeze isn’t.' },
        { name: 'Scheduler', friction: 'Every reschedule means overtime and a customer call I don’t own.' },
      ],
      impact: [
        'Bracket late → pull a build, burn Line 3 overtime, or tell Sales.',
        'Pick wrong and you pay twice — freight now, scorecard later.',
      ],
    },
    metal: {
      title: 'Metal',
      path: 'Make line · Processing',
      band: 'Raw materials → usable components',
      phase: 'Plan to produce',
      phaseClass: 'ptp',
      floor: [
        'Processing bay: inbound steel and bought-ins become frames Assembly can use.',
        'Die ready, coil on time, mechanisms on the rack.',
        'We feed Foam and Assembly. If we’re late, they wait with WIP spent.',
      ],
      challenges: [
        'Tooling changeover vs a rush order for one bracket family.',
        'Steel lot change → weld scrap spikes.',
        'Paint / coat queue hides a shortage until Final assembly.',
      ],
      margin: { month: '$560K', year: '$6.7M', note: 'Illustrative estimate · supply-delay scenario — not reported metrics' },
      whyMargin: [
        'A cheap bought-in part can stop a whole frame family.',
        'Downstream bays burn labor while weld cells starve.',
        'Rework looks local until Assembly finds fitment hours later.',
      ],
      personas: [
        { name: 'Press supervisor', friction: 'Missing die insert — whole frame family stops.' },
        { name: 'Weld tech lead', friction: 'We fix it here; Assembly calls fitment after the shift.' },
      ],
      impact: [
        'Late coil or recliner mechanism → frames finish late.',
        'Foam and covers sit. Cash is already in the WIP.',
      ],
    },
    foam: {
      title: 'Foam',
      path: 'Make line · Processing',
      band: 'Raw materials → usable components',
      phase: 'Plan to produce',
      phaseClass: 'ptp',
      floor: [
        'Processing bay: chemistry and blanks become pads Assembly can clad.',
        'Pour, cure, trim — the clock is the cure, not the shift.',
        'Pads go to Assembly. No pad, no shippable seat.',
      ],
      challenges: [
        'Cure is fixed; recovery windows aren’t.',
        'Mold maintenance lands on a JIS peak.',
        'Multi-density recipe fails quiet until comfort audit.',
      ],
      margin: { month: '$760K', year: '$9.1M', note: 'Illustrative estimate · supply-delay scenario — not reported metrics' },
      whyMargin: [
        'Chemical lot delay is hours of cure you can’t buy back.',
        'Incomplete seats pile up — labor and floor cash with no OTIF.',
        'Expedite the chemical and you still wait on the mold clock.',
      ],
      personas: [
        { name: 'Foam process engineer', friction: 'Lot delay eats cure hours. Shift minutes don’t help.' },
        { name: 'Mold tech', friction: 'Low-runner changeover blocks the high-volume pad needed today.' },
      ],
      impact: [
        'Isocyanate slips → premium pads run out mid-week.',
        'Assembly builds seats that can’t leave the plant.',
      ],
    },
    'cut-sew': {
      title: 'Cut & sew',
      path: 'Make line · Processing',
      band: 'Raw materials → usable components',
      phase: 'Plan to produce',
      phaseClass: 'ptp',
      floor: [
        'Processing bay: hides and rolls become covers the make line can clad.',
        'Cut kits → sewn covers in sequence for each VIN.',
        'Yield and skill decide if Assembly can close the seat.',
      ],
      challenges: [
        'Late substitute leather swings hide yield.',
        'Trim mix shifts → CNC nests go stale overnight.',
        'Stitch defects show after the cover is already clad.',
      ],
      margin: { month: '$640K', year: '$7.7M', note: 'Illustrative estimate · supply-delay scenario — not reported metrics' },
      whyMargin: [
        'Late leather = nest rewrite + scrap we own.',
        'Frames and foam ready, cover short — line still stops.',
        'Unmatched WIP on the conveyor is cash you can’t ship.',
      ],
      personas: [
        { name: 'Cutting room lead', friction: 'Late lot → new nest and scrap with my name on it.' },
        { name: 'Sewing line lead', friction: 'One cover size missing and cladding stops cold.' },
      ],
      impact: [
        'Perforated insert leather late.',
        'One trim level stalls; mixed builds go unmatched.',
      ],
    },
    assembly: {
      title: 'Final assembly',
      path: 'Make line',
      band: 'Final assembly · Quality',
      phase: 'Plan to produce',
      phaseClass: 'ptp',
      floor: [
        'Frame + foam + cover + harness → a seat that can ship.',
        'This is where a late part becomes idle people.',
        'JIS sequence: one short station breaks the rack order.',
      ],
      challenges: [
        'One missing sub-assembly opens a hole in the sequence.',
        'Andon stop → overtime and air freight the same day.',
        'Incomplete seats eat floor space and cash.',
      ],
      margin: { month: '$1.9M', year: '$22.2M', note: 'Illustrative estimate · supply-delay scenario — not reported metrics' },
      whyMargin: [
        'Highest idle cost on the map — labor sits when the part doesn’t.',
        'Wrong or late sequence is as bad as a missing seat at the OEM.',
        'Overtime + premium freight + scorecard risk stack here.',
      ],
      personas: [
        { name: 'Assembly supervisor', friction: 'We stop for a $12 clip. The bill is labor, recovery, and the customer.' },
        { name: 'Team lead', friction: 'Rework loops hide the real shortage until end of shift.' },
      ],
      impact: [
        'Missing brackets stop two stations.',
        'Seats behind the gap can’t close. Margin walks out the same night.',
      ],
    },
    quality: {
      title: 'Quality',
      path: 'Make line',
      band: 'Final assembly · Quality',
      phase: 'Plan to produce',
      phaseClass: 'ptp',
      floor: [
        'Inspect, contain, release — evidence before it ships.',
        'Any supply-delay substitute has to clear us.',
        'We stop a latent defect from becoming a field claim.',
      ],
      challenges: [
        'Told to contain without a shared shortage story.',
        'Alternate part needs a fast capability check — clock is already late.',
        'Audit evidence lags the “just release” call from upstairs.',
      ],
      margin: { month: '$300K', year: '$3.6M', note: 'Illustrative estimate · supply-delay scenario — not reported metrics' },
      whyMargin: [
        'Escape to the OEM → sort, complaint chargebacks, possible line-down.',
        'Containment after fifty seats ship dwarfs the original expedite fee.',
        'Contracts pass sort / admin / warranty admin back to the supply chain.',
      ],
      personas: [
        { name: 'Quality engineer', friction: '“Just release” the substitute — without the dimensional story.' },
        { name: 'Incoming inspector', friction: 'Suspect lot sits while Purchasing says the dock is empty.' },
      ],
      impact: [
        'Rushed alternate passes fit, fails torque after seats ship.',
        'Containment bill > expedite. Customer trust takes the hit.',
      ],
    },
    shipping: {
      title: 'Shipping / JIS',
      path: 'Customers out',
      band: 'Shipping',
      phase: 'Order to cash',
      phaseClass: 'otc',
      floor: [
        'Sequence the racks. Hit the dock window. ASN out.',
        'Right seat, right bay, OEM order — minutes, not days.',
        'OTIF and chargebacks live on this dock.',
      ],
      challenges: [
        'Upstream shortage → hole in the sequence rack.',
        'Miss the window → premium freight the same night.',
        'Customer service hears from the dock after the truck left late.',
      ],
      margin: { month: '$1.5M', year: '$18.2M', note: 'Illustrative estimate · supply-delay scenario — not reported metrics' },
      whyMargin: [
        'Wrong sequence at the OEM is treated like a miss — stop or off-line rework.',
        'Air freight + scorecard hit turn an upstream delay into order-to-cash damage.',
        'Contracts bill line-down and late delivery back through the chain.',
      ],
      personas: [
        { name: 'Shipping lead', friction: 'Rack leaves incomplete or late. OEM already scheduled the line.' },
        { name: 'Customer service', friction: 'Escalation lands after the truck missed the window.' },
      ],
      impact: [
        'Assembly recovers at 02:00. JIS window was 22:00.',
        'Air freight + scorecard = the bill the plant remembers.',
      ],
    },
    customer: {
      title: 'OEM customer',
      path: 'Customers out',
      band: 'OEM customer',
      phase: 'Order to cash',
      phaseClass: 'otc',
      floor: [
        'Seats land in vehicle sequence at their dock.',
        'Their line builds to that window — not our shift report.',
        'Wrong mix or a hole in the rack = stop or off-line rework on their floor.',
      ],
      challenges: [
        'Upstream delay shows up here as a missed JIS window.',
        'Scorecard and chargebacks hit the plant after their bay feels it.',
        'Plant can hit piece count and still fail this customer.',
      ],
      margin: { month: '$1.5M', year: '$18.2M', note: 'Illustrative estimate · same supply-delay exposure as Shipping / JIS — where the miss lands · not reported metrics' },
      whyMargin: [
        'Most impacted area: every upstream slip ends as their line risk.',
        'Line-down, sort, and OTIF damage bill back through the chain.',
        'Expedite that “saved” the plant still reads as a late promise here.',
      ],
      personas: [
        { name: 'OEM material planner', friction: 'I scheduled the bay to your ASN. The rack has a hole.' },
        { name: 'OEM line lead', friction: 'We stop for a missing seat set. Your recovery call comes after.' },
      ],
      impact: [
        'This is where the supply miss becomes a customer stop.',
        'Red flag on the map: highest impact end of the chain — same illustrative $ as Shipping / JIS.',
      ],
    },
  };

  var CYCLE = [
    'receiving',
    'purchasing',
    'planning',
    'metal',
    'foam',
    'cut-sew',
    'assembly',
    'quality',
    'shipping',
    'customer',
  ];
  var CYCLE_MS = 5200;
  var PAUSE_MS = 14000;

  var mapBox = plant.closest('[data-plant-map-box]');
  var rail = plant.querySelector('[data-bay-rail]');
  if (!rail) {
    rail = document.createElement('aside');
    rail.className = 'bay-rail';
    rail.setAttribute('data-bay-rail', '');
    rail.setAttribute('hidden', '');
    rail.setAttribute('aria-hidden', 'true');
    plant.appendChild(rail);
  }
  if (!rail.querySelector('[data-bay-scroll]')) {
    rail.innerHTML =
      '<div class="bay-rail-panel">' +
      '<div class="bay-rail-head">' +
      '<div class="bay-rail-head-text">' +
      '<h2 class="bay-rail-title" data-bay-title></h2>' +
      '<p class="bay-rail-meta"><span class="phase-cap" data-bay-phase></span></p>' +
      '</div>' +
      '<button type="button" class="bay-rail-close ico-tip" data-bay-close aria-label="Close" title="Close" data-tip="Close">' +
      '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 5.5 14.5 14.5M14.5 5.5 5.5 14.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>' +
      '</button>' +
      '</div>' +
      '<div class="bay-rail-scroll" data-bay-scroll></div>' +
      '<div class="bay-rail-nav" data-bay-nav>' +
      '<button type="button" class="bay-rail-step" data-bay-prev aria-label="Back" title="Back" data-tip="Back">' +
      '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<span>Back</span>' +
      '</button>' +
      '<button type="button" class="bay-rail-step is-next" data-bay-next aria-label="Next" title="Next" data-tip="Next">' +
      '<span>Next</span>' +
      '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4.5 13 10l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '</button>' +
      '</div>' +
      '</div>';
  } else {
    var staleDots = rail.querySelector('[data-bay-dots]');
    if (staleDots) staleDots.remove();
  }

  var panel = rail.querySelector('.bay-rail-panel');
  if (panel && !rail.querySelector('[data-bay-nav]')) {
    var navFoot = document.createElement('div');
    navFoot.className = 'bay-rail-nav';
    navFoot.setAttribute('data-bay-nav', '');
    navFoot.innerHTML =
      '<button type="button" class="bay-rail-step" data-bay-prev aria-label="Back" title="Back" data-tip="Back">' +
      '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<span>Back</span>' +
      '</button>' +
      '<button type="button" class="bay-rail-step is-next" data-bay-next aria-label="Next" title="Next" data-tip="Next">' +
      '<span>Next</span>' +
      '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7.5 4.5 13 10l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '</button>';
    panel.appendChild(navFoot);
  }

  var titleEl = rail.querySelector('[data-bay-title]');
  var phaseEl = rail.querySelector('[data-bay-phase]');
  var scrollEl = rail.querySelector('[data-bay-scroll]');
  var closeBtn = rail.querySelector('[data-bay-close]');
  var prevBtn = rail.querySelector('[data-bay-prev]');
  var nextBtn = rail.querySelector('[data-bay-next]');
  var stalePath = rail.querySelector('[data-bay-path], .bay-rail-path');
  if (stalePath) stalePath.remove();
  var openId = null;
  var lastBayId = 'receiving';
  var scrollHost = null;
  var cycleTimer = null;
  var resumeTimer = null;
  var tapCueTimer = null;
  var tapRoamTimer = null;
  var tapCueEl = null;
  var tapCueId = null;
  var tapHue = 0;
  var tapScrollBound = false;
  var tapScrollHost = null;
  var cycleIndex = 0;
  var userPaused = false;
  var TAP_HUES = ['rose', 'coral', 'amber'];

  /* Plant terms — hover for full form. Reyes is the customer scale; JIS is how seats ship. */
  var GLOSSARY = {
    JIS: 'Just-In-Sequence — seats/parts delivered in the exact order the carmaker builds',
    JIT: 'Just-In-Time — small, frequent deliveries timed to when the line needs them',
    ASN: 'Advanced Shipping Notice — electronic notice of what is on the truck before it arrives',
    OEM: 'Original Equipment Manufacturer — the carmaker (customer plant), not Reyes',
    EDI: 'Electronic Data Interchange — systems exchanging PO and delivery messages',
    OTIF: 'On Time In Full — right part, right quantity, right window',
    BOM: 'Bill of Materials — the approved parts list for the seat',
    PO: 'Purchase Order — the buy commitment to a supplier',
    WIP: 'Work In Progress — seats or parts started but not finished',
    VIN: 'Vehicle Identification Number — the specific car the seat is built for',
    SKU: 'Stock Keeping Unit — a specific part number / variant',
    ETA: 'Estimated Time of Arrival',
    CNC: 'Computer Numerical Control — automated cutting machines',
    PU: 'Polyurethane — the chemistry used for foam pads',
    VP: 'Vice President',
  };
  var PHASE_TIPS = {
    'Source to pay':
      'Buy and receive — purchase order through dock put-away, before the part hits the plan.',
    'Plan to produce':
      'Schedule and make — frozen zone through metal, foam, cut & sew, and assembly.',
    'Order to cash':
      'Ship and bill — finished seats out to the carmaker, then the invoice closes.',
  };
  var GLOSS_RE = new RegExp('\\b(' + Object.keys(GLOSSARY).sort(function (a, b) { return b.length - a.length; }).join('|') + ')\\b', 'g');

  function glossMarkup(token, tip) {
    var safe = String(tip).replace(/"/g, '&quot;');
    return (
      '<abbr class="bay-gloss" tabindex="0" title="' +
      safe +
      '" data-tip="' +
      safe +
      '" aria-label="' +
      token +
      ': ' +
      safe +
      '">' +
      token +
      '</abbr>'
    );
  }

  function tipify(text) {
    return String(text).replace(GLOSS_RE, function (token) {
      var tip = GLOSSARY[token];
      if (!tip) return token;
      return glossMarkup(token, tip);
    });
  }

  /* Real document — InlineHtmlDoc stubs `document`, so tips must use window.document
     to escape scoped CSS + overflow:hidden on the map box. */
  var liveDoc = window.document;

  /* Unscoped tip CSS — embeds scope playbook.css under .inline-partial-root, so body tips need this. */
  function ensureTipStyles() {
    if (liveDoc.getElementById('bay-tip-styles')) return;
    var style = liveDoc.createElement('style');
    style.id = 'bay-tip-styles';
    style.textContent =
      '.bay-gloss-tip,.bay-node-tip{position:fixed;z-index:10050;width:max-content;max-width:min(280px,calc(100vw - 24px));' +
      'padding:8px 11px;border-radius:9px;background:#16181e;color:#f3efe6;border:1px solid rgba(255,255,255,.14);' +
      'font:500 12px/1.4 "IBM Plex Sans",system-ui,sans-serif;letter-spacing:0;text-transform:none;white-space:normal;' +
      'box-shadow:0 12px 28px rgba(0,0,0,.45);pointer-events:none;opacity:0;transform:translateY(4px);' +
      'transition:opacity .14s ease,transform .14s ease}' +
      '.bay-gloss-tip.is-on,.bay-node-tip.is-on{opacity:1;transform:translateY(0)}' +
      '.bay-node-tip{padding:14px 16px 15px;border-radius:12px;text-align:left}' +
      '.bay-node-tip strong{display:block;font:560 15px/1.25 "IBM Plex Sans",system-ui,sans-serif;letter-spacing:-.02em;color:#f0f0ec}' +
      '.bay-node-tip .phase-tag{display:inline;margin-top:6px;padding:0;border:0;background:none;' +
      'font:600 12px/1.2 "IBM Plex Sans",system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase}' +
      '.bay-node-tip .phase-tag.stp{color:#8ec4e6}.bay-node-tip .phase-tag.ptp{color:#e8a878}.bay-node-tip .phase-tag.otc{color:#8fd4ae}' +
      '.bay-node-tip .hot-block{display:block;margin-top:11px}.bay-node-tip .hot-block i{display:block;font:500 11px/1.2 "IBM Plex Sans",system-ui,sans-serif;' +
      'color:#7a8088;font-style:normal;margin-bottom:3px;text-transform:none;letter-spacing:0}' +
      '.bay-node-tip .hot-desc{display:block;font-size:13px;color:#b8bdc6;line-height:1.4}' +
      '.bay-node-tip .hot-block ul{margin:0;padding:0;list-style:none;display:grid;gap:1px}' +
      '.bay-node-tip .hot-block li{font-size:13px;color:#e4e4de}';
    (liveDoc.head || liveDoc.documentElement).appendChild(style);
  }

  var glossTipEl = null;
  var glossTipAnchor = null;
  var nodeTipEl = null;
  var nodeTipAnchor = null;

  function tipMount() {
    return liveDoc.body || plant;
  }

  function makeTipEl(className) {
    var tip = liveDoc.createElement('div');
    tip.className = className;
    tip.setAttribute('role', 'tooltip');
    tip.setAttribute('aria-hidden', 'true');
    tipMount().appendChild(tip);
    return tip;
  }

  function placeFixedTip(tip, anchorRect, preferBelow) {
    tip.style.left = '0px';
    tip.style.top = '0px';
    var tw = tip.offsetWidth;
    var th = tip.offsetHeight;
    var left = anchorRect.left + anchorRect.width / 2 - tw / 2;
    left = Math.max(10, Math.min(left, window.innerWidth - tw - 10));
    var top;
    if (preferBelow) {
      /* Map node tips sit under the cutout so they don't cover the art */
      top = anchorRect.bottom + 10;
      if (top + th > window.innerHeight - 8) {
        top = Math.max(8, anchorRect.top - th - 10);
      }
    } else {
      top = anchorRect.top - th - 10;
      if (top < 8) top = anchorRect.bottom + 10;
    }
    tip.style.left = Math.round(left) + 'px';
    tip.style.top = Math.round(top) + 'px';
  }

  function mapTipBounds() {
    var main = plant.querySelector('[data-plant-map-main]');
    if (main) return main.getBoundingClientRect();
    if (mapBox) return mapBox.getBoundingClientRect();
    return plant.getBoundingClientRect();
  }

  function placeMapNodeTip(tip, node) {
    tip.style.left = '0px';
    tip.style.top = '0px';
    var tw = tip.offsetWidth;
    var th = tip.offsetHeight;
    var anchor = node.getBoundingClientRect();
    var box = mapTipBounds();
    var pad = 8;
    var left = anchor.left + anchor.width / 2 - tw / 2;
    left = Math.max(box.left + pad, Math.min(left, box.right - tw - pad));
    /* Prefer below the bay; flip above if it would leave plant-map-main */
    var top = anchor.bottom + 10;
    if (top + th > box.bottom - pad) {
      top = anchor.top - th - 10;
    }
    if (top < box.top + pad) {
      top = box.top + pad;
    }
    if (top + th > box.bottom - pad) {
      top = Math.max(box.top + pad, box.bottom - th - pad);
    }
    tip.style.left = Math.round(left) + 'px';
    tip.style.top = Math.round(top) + 'px';
  }

  function ensureGlossTip() {
    ensureTipStyles();
    if (glossTipEl) return glossTipEl;
    glossTipEl = makeTipEl('bay-gloss-tip');
    return glossTipEl;
  }

  function hideGlossTip() {
    glossTipAnchor = null;
    if (!glossTipEl) return;
    glossTipEl.classList.remove('is-on');
    glossTipEl.setAttribute('aria-hidden', 'true');
  }

  function placeGlossTip(el) {
    if (!el) return;
    var tip = ensureGlossTip();
    var text = el.getAttribute('data-tip') || el.getAttribute('title') || '';
    if (!text) return;
    hideNodeTip();
    glossTipAnchor = el;
    tip.textContent = text;
    tip.classList.add('is-on');
    tip.setAttribute('aria-hidden', 'false');
    placeFixedTip(tip, el.getBoundingClientRect());
  }

  function ensureNodeTip() {
    ensureTipStyles();
    if (nodeTipEl) return nodeTipEl;
    nodeTipEl = makeTipEl('bay-node-tip');
    return nodeTipEl;
  }

  function hideNodeTip() {
    nodeTipAnchor = null;
    if (!nodeTipEl) return;
    nodeTipEl.classList.remove('is-on');
    nodeTipEl.setAttribute('aria-hidden', 'true');
    nodeTipEl.innerHTML = '';
  }

  function placeNodeTip(node) {
    if (!node || !plant.contains(node)) return;
    var src = node.querySelector('.hot-dialog');
    if (!src) return;
    hideGlossTip();
    var tip = ensureNodeTip();
    nodeTipAnchor = node;
    tip.innerHTML = src.innerHTML;
    tip.classList.add('is-on');
    tip.setAttribute('aria-hidden', 'false');
    /* Keep tip inside plant-map-main — below when space, above near the bottom edge */
    placeMapNodeTip(tip, node);
  }

  function list(items) {
    return (
      '<ul class="bay-rail-list">' +
      items.map(function (t) {
        return '<li>' + tipify(t) + '</li>';
      }).join('') +
      '</ul>'
    );
  }

  function section(label, html) {
    /* Use div — embed CSS hides section:not(.one-flow) when data-embed=map */
    return '<div class="bay-rail-sec"><h3>' + label + '</h3>' + html + '</div>';
  }

  function render(id, bay) {
    titleEl.textContent = bay.title;
    phaseEl.className = 'phase-cap ' + bay.phaseClass;
    var phaseTip = PHASE_TIPS[bay.phase];
    if (phaseTip) {
      phaseEl.innerHTML = glossMarkup(bay.phase, phaseTip);
    } else {
      phaseEl.textContent = bay.phase;
    }

    var personaHtml =
      '<ul class="bay-rail-list bay-rail-personas">' +
      bay.personas
        .map(function (p) {
          return '<li><strong>' + tipify(p.name) + '</strong> — ' + tipify(p.friction) + '</li>';
        })
        .join('') +
      '</ul>';

    var marginHtml =
      '<ul class="bay-rail-list">' +
      '<li>Est. monthly exposure: <strong>' + bay.margin.month + '</strong></li>' +
      '<li>Est. yearly exposure: <strong>' + bay.margin.year + '</strong></li>' +
      '<li class="is-note">' + tipify(bay.margin.note) + '</li>' +
      '</ul>';

    var impactLead =
      id === 'customer'
        ? '<p class="bay-rail-flag">' + tipify('Most impacted area — every upstream slip lands as their line risk and scorecard hit.') + '</p>'
        : '';

    scrollEl.innerHTML =
      impactLead +
      '<p class="bay-rail-cite">' +
      '<span class="bay-rail-cite-ico" aria-hidden="true">' +
      '<svg viewBox="0 0 20 20" width="16" height="16" focusable="false">' +
      '<circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" stroke-width="1.4"/>' +
      '<path d="M10 9.2v4.2M10 6.6h.01" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
      '</svg>' +
      '</span>' +
      '<span class="bay-rail-cite-text">' +
      tipify('Insights from functional PM interviews · illustrative $ only. Hover ') +
      glossMarkup('Source to pay', PHASE_TIPS['Source to pay']) +
      ' / ' +
      glossMarkup('Plan to produce', PHASE_TIPS['Plan to produce']) +
      ' / ' +
      glossMarkup('Order to cash', PHASE_TIPS['Order to cash']) +
      tipify(', plus marked terms (JIS, ASN, OEM). Customer scale: Reyes Automotive Group.') +
      '</span>' +
      '</p>' +
      section('What happens on this floor', list(bay.floor)) +
      section('Challenges for the plant', list(bay.challenges)) +
      section('Personas and friction', personaHtml) +
      section('Margin that can drop', marginHtml) +
      section('Why margin drops here', list(bay.whyMargin)) +
      section('Impact when supply is late', list(bay.impact));

    scrollEl.scrollTop = 0;
    hideGlossTip();
    hideNodeTip();
  }

  function findScrollHost() {
    return (
      plant.querySelector('[data-plant-map-main]') ||
      plant.closest('.work-project-doc-host') ||
      plant.closest('.wrap') ||
      document.scrollingElement ||
      document.documentElement
    );
  }

  function pinRail() {
    if (!openId) return;
    /* Rail is a flex column inside the height-contained map box — no fixed pinning. */
    rail.style.cssText = '';
    rail.style.visibility = 'visible';
  }

  var jumpBtn = document.querySelector('[data-bay-jump]');
  if (!jumpBtn) {
    jumpBtn = document.createElement('button');
    jumpBtn.type = 'button';
    jumpBtn.className = 'bay-jump';
    jumpBtn.setAttribute('data-bay-jump', '');
    jumpBtn.setAttribute('aria-label', 'Show active bay');
    jumpBtn.setAttribute('title', 'Show active bay');
    jumpBtn.setAttribute('data-tip', 'Show active bay');
    jumpBtn.innerHTML =
      '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 8.5 10 13.5 15 8.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    jumpBtn.addEventListener('click', function (e) {
      e.preventDefault();
      pauseCycle();
      centerActiveNode(true, { force: true });
    });
    (document.body || plant).appendChild(jumpBtn);
  }

  function getActiveNode() {
    if (!openId) return null;
    return plant.querySelector('.node[data-id="' + openId + '"]');
  }

  function plantInView() {
    var pr = plant.getBoundingClientRect();
    return pr.bottom > 120 && pr.top < window.innerHeight - 120;
  }

  function nodeVisibility(node) {
    if (!node) return 'missing';
    var r = node.getBoundingClientRect();
    var main = plant.querySelector('[data-plant-map-main]');
    if (main) {
      var mr = main.getBoundingClientRect();
      var inset = 48;
      if (r.bottom < mr.top + inset) return 'above';
      if (r.top > mr.bottom - inset) return 'below';
      if (r.top >= mr.top + inset * 0.35 && r.bottom <= mr.bottom - inset * 0.25) return 'in';
      return 'partial';
    }
    var edge = 72;
    if (r.bottom < edge) return 'above';
    if (r.top > window.innerHeight - edge) return 'below';
    if (r.top >= edge * 0.5 && r.bottom <= window.innerHeight - edge * 0.35) return 'in';
    return 'partial';
  }

  function updateJumpBtn() {
    if (!jumpBtn) return;
    if (!openId) {
      jumpBtn.classList.remove('is-on');
      return;
    }
    var vis = nodeVisibility(getActiveNode());
    if (vis === 'below' || vis === 'above') {
      jumpBtn.classList.add('is-on');
      jumpBtn.setAttribute('data-dir', vis === 'above' ? 'up' : 'down');
      var label = vis === 'above' ? 'Show active bay above' : 'Show active bay below';
      jumpBtn.setAttribute('aria-label', label);
      jumpBtn.setAttribute('title', label);
      jumpBtn.setAttribute('data-tip', label);
    } else {
      jumpBtn.classList.remove('is-on');
    }
  }

  function centerActiveNode(smooth, opts) {
    opts = opts || {};
    var node = getActiveNode();
    if (!node) return;
    /* Reload / first paint: never yank the page to the map. */
    if (!opts.force && !plantInView()) {
      updateJumpBtn();
      return;
    }
    var main = plant.querySelector('[data-plant-map-main]');
    var host = main || findScrollHost();
    var nr = node.getBoundingClientRect();
    var behavior = smooth ? 'smooth' : 'auto';
    if (main && main.scrollHeight > main.clientHeight) {
      var mr = main.getBoundingClientRect();
      var deltaMain = nr.top + nr.height / 2 - (mr.top + mr.height / 2);
      if (Math.abs(deltaMain) >= 12) {
        main.scrollBy({ top: deltaMain, behavior: behavior });
      }
      window.setTimeout(updateJumpBtn, smooth ? 420 : 60);
      return;
    }
    var pr = plant.getBoundingClientRect();
    var target = window.innerHeight * 0.42;
    var delta = nr.top + nr.height / 2 - target;
    /* Stay inside the plant block — don't scroll the rest of the case study. */
    var maxDelta = pr.bottom - 120;
    var minDelta = pr.top - (window.innerHeight - 120);
    if (maxDelta < minDelta) {
      updateJumpBtn();
      return;
    }
    delta = Math.min(maxDelta, Math.max(minDelta, delta));
    if (Math.abs(delta) < 18) {
      updateJumpBtn();
      return;
    }
    if (host && host !== document.documentElement && host !== document.body && host.scrollHeight > host.clientHeight) {
      host.scrollBy({ top: delta, behavior: behavior });
    } else {
      window.scrollBy({ top: delta, behavior: behavior });
    }
    window.setTimeout(updateJumpBtn, smooth ? 420 : 60);
  }

  function onScrollOrResize() {
    pinRail();
    updateJumpBtn();
  }

  function bindPin() {
    scrollHost = findScrollHost();
    window.addEventListener('resize', onScrollOrResize);
    window.addEventListener('scroll', onScrollOrResize, true);
    if (scrollHost && scrollHost !== document.documentElement && scrollHost !== document.body) {
      scrollHost.addEventListener('scroll', onScrollOrResize);
    }
  }

  function unbindPin() {
    window.removeEventListener('resize', onScrollOrResize);
    window.removeEventListener('scroll', onScrollOrResize, true);
    if (scrollHost && scrollHost !== document.documentElement && scrollHost !== document.body) {
      scrollHost.removeEventListener('scroll', onScrollOrResize);
    }
  }

  function clearCycle() {
    if (cycleTimer) {
      clearInterval(cycleTimer);
      cycleTimer = null;
    }
  }

  function clearResume() {
    if (resumeTimer) {
      clearTimeout(resumeTimer);
      resumeTimer = null;
    }
  }

  /* Auto-cycle off — bays only change on map click or Back/Next. */
  function startCycle() {
    clearCycle();
    clearResume();
  }

  function pauseCycle() {
    userPaused = true;
    clearCycle();
    clearResume();
  }

  function updateStepButtons() {
    var idx = openId ? CYCLE.indexOf(openId) : -1;
    if (prevBtn) {
      var atStart = idx <= 0;
      prevBtn.disabled = atStart;
      prevBtn.setAttribute('aria-disabled', atStart ? 'true' : 'false');
    }
    if (nextBtn) {
      var atEnd = idx < 0 || idx >= CYCLE.length - 1;
      nextBtn.disabled = atEnd;
      nextBtn.setAttribute('aria-disabled', atEnd ? 'true' : 'false');
    }
  }

  function stepBay(dir) {
    if (!openId) return;
    var idx = CYCLE.indexOf(openId);
    if (idx < 0) return;
    var next = idx + dir;
    if (next < 0 || next >= CYCLE.length) return;
    open(CYCLE[next], { focusClose: false, center: true });
  }

  function clearTapCueTimer() {
    if (tapCueTimer) {
      clearTimeout(tapCueTimer);
      tapCueTimer = null;
    }
  }

  function clearTapRoam() {
    if (tapRoamTimer) {
      clearInterval(tapRoamTimer);
      tapRoamTimer = null;
    }
  }

  function unbindTapScroll() {
    if (!tapScrollBound) return;
    window.removeEventListener('scroll', onTapScroll, true);
    window.removeEventListener('resize', onTapScroll);
    if (tapScrollHost && tapScrollHost !== document.documentElement && tapScrollHost !== document.body) {
      tapScrollHost.removeEventListener('scroll', onTapScroll);
    }
    tapScrollBound = false;
    tapScrollHost = null;
  }

  function bindTapScroll() {
    if (tapScrollBound) return;
    tapScrollHost = findScrollHost();
    window.addEventListener('scroll', onTapScroll, true);
    window.addEventListener('resize', onTapScroll);
    if (tapScrollHost && tapScrollHost !== document.documentElement && tapScrollHost !== document.body) {
      tapScrollHost.addEventListener('scroll', onTapScroll);
    }
    tapScrollBound = true;
  }

  function hideTapCue() {
    clearTapCueTimer();
    clearTapRoam();
    unbindTapScroll();
    plant.classList.remove('is-tap-prompt');
    plant.removeAttribute('data-tap-hue');
    plant.querySelectorAll('.node.is-tap-target').forEach(function (n) {
      n.classList.remove('is-tap-target');
    });
    if (tapCueEl && tapCueEl.parentNode) tapCueEl.parentNode.removeChild(tapCueEl);
    tapCueEl = null;
    tapCueId = null;
  }

  function cycleBayNodes() {
    return CYCLE.map(function (id) {
      return plant.querySelector('.node[data-id="' + id + '"]');
    }).filter(Boolean);
  }

  function visibleBayNodes() {
    var midPad = 48;
    return cycleBayNodes().filter(function (n) {
      var r = n.getBoundingClientRect();
      return r.bottom > midPad && r.top < window.innerHeight - midPad;
    });
  }

  function nodeNearestViewportCenter(pool) {
    var list = pool && pool.length ? pool : cycleBayNodes();
    if (!list.length) return null;
    var mid = window.innerHeight * 0.46;
    var best = null;
    var bestDist = Infinity;
    list.forEach(function (n) {
      var r = n.getBoundingClientRect();
      var cy = r.top + r.height * 0.55;
      var d = Math.abs(cy - mid);
      if (d < bestDist) {
        bestDist = d;
        best = n;
      }
    });
    return best;
  }

  function ensureTapCueEl() {
    if (tapCueEl) return tapCueEl;
    tapCueEl = document.createElement('span');
    tapCueEl.className = 'bay-tap-cue';
    tapCueEl.setAttribute('aria-hidden', 'true');
    tapCueEl.innerHTML =
      '<span class="bay-tap-sheen"></span>' +
      '<span class="bay-tap-ring"></span>' +
      '<span class="bay-tap-hand">' +
      '<svg viewBox="0 0 32 32" width="28" height="28">' +
      '<path fill="currentColor" d="M14.2 3.4c-.7 0-1.3.6-1.3 1.3v10.1l-2.1-1.5c-.9-.7-2.2-.5-2.8.4-.6.9-.4 2.1.5 2.7l6.2 4.1c.5.3 1 .5 1.6.5h5.4c1.4 0 2.6-1 2.9-2.4l1.1-5.2c.2-1.1-.5-2.2-1.6-2.5l-3.3-.8V4.7c0-.7-.6-1.3-1.3-1.3h-5.3z"/>' +
      '</svg>' +
      '</span>';
    return tapCueEl;
  }

  function applyTapHue() {
    var hue = TAP_HUES[tapHue % TAP_HUES.length];
    plant.setAttribute('data-tap-hue', hue);
    if (tapCueEl) tapCueEl.setAttribute('data-tap-hue', hue);
  }

  function placeTapCue(node, opts) {
    opts = opts || {};
    if (!node || openId) return;
    var id = node.getAttribute('data-id');
    var moving = tapCueId && tapCueId !== id;
    plant.querySelectorAll('.node.is-tap-target').forEach(function (n) {
      if (n !== node) n.classList.remove('is-tap-target');
    });
    var cue = ensureTapCueEl();
    if (moving) {
      cue.classList.remove('is-arriving');
      void cue.offsetWidth;
      cue.classList.add('is-arriving');
    }
    if (cue.parentNode !== node) node.appendChild(cue);
    node.classList.add('is-tap-target');
    plant.classList.add('is-tap-prompt');
    tapCueId = id;
    if (opts.shiftHue) {
      tapHue = (tapHue + 1) % TAP_HUES.length;
    }
    applyTapHue();
    node.setAttribute('data-tip', 'Open bay details');
    if (!node.getAttribute('title')) node.setAttribute('title', 'Open bay details');
  }

  function syncTapCueToView(opts) {
    opts = opts || {};
    if (openId) return;
    var visible = visibleBayNodes();
    var node = nodeNearestViewportCenter(visible.length ? visible : null);
    if (!node) return;
    var same = tapCueId === node.getAttribute('data-id');
    placeTapCue(node, { shiftHue: opts.shiftHue && !same });
  }

  function roamTapCue() {
    if (openId) return;
    var visible = visibleBayNodes();
    if (!visible.length) {
      syncTapCueToView({ shiftHue: true });
      return;
    }
    if (visible.length === 1) {
      placeTapCue(visible[0], { shiftHue: true });
      return;
    }
    var idx = 0;
    if (tapCueId) {
      for (var i = 0; i < visible.length; i++) {
        if (visible[i].getAttribute('data-id') === tapCueId) {
          idx = (i + 1) % visible.length;
          break;
        }
      }
    } else {
      var center = nodeNearestViewportCenter(visible);
      idx = Math.max(0, visible.indexOf(center));
    }
    placeTapCue(visible[idx], { shiftHue: true });
  }

  var tapScrollRaf = 0;
  function onTapScroll() {
    if (openId) return;
    if (tapScrollRaf) return;
    tapScrollRaf = window.requestAnimationFrame(function () {
      tapScrollRaf = 0;
      syncTapCueToView({ shiftHue: false });
    });
  }

  function startTapPrompt() {
    if (openId) return;
    bindTapScroll();
    syncTapCueToView({ shiftHue: true });
    clearTapRoam();
    tapRoamTimer = setInterval(function () {
      if (openId || document.hidden) return;
      roamTapCue();
    }, 3200);
  }

  function scheduleTapCue() {
    clearTapCueTimer();
    tapCueTimer = setTimeout(function () {
      tapCueTimer = null;
      if (openId) return;
      startTapPrompt();
    }, 700);
  }

  function redrawFlowLines() {
    window.dispatchEvent(new Event('resize'));
    window.requestAnimationFrame(function () {
      window.dispatchEvent(new Event('resize'));
      window.setTimeout(function () {
        window.dispatchEvent(new Event('resize'));
      }, 300);
    });
  }

  function open(id, opts) {
    var bay = BAYS[id];
    if (!bay) return;
    opts = opts || {};
    openId = id;
    lastBayId = id;
    hideTapCue();
    var idx = CYCLE.indexOf(id);
    if (idx >= 0) cycleIndex = idx;
    render(id, bay);
    plant.classList.add('is-bay-rail-open');
    if (mapBox) mapBox.classList.add('is-bay-rail-open');
    rail.removeAttribute('hidden');
    rail.setAttribute('aria-hidden', 'false');
    plant.querySelectorAll('a.node[data-id], button.node[data-id]').forEach(function (n) {
      n.classList.toggle('is-bay-focus', n.getAttribute('data-id') === id);
    });
    bindPin();
    pinRail();
    redrawFlowLines();
    updateStepButtons();
    if (opts.center) {
      centerActiveNode(true, { force: true });
    } else {
      updateJumpBtn();
    }
    if (opts.focusClose && closeBtn) closeBtn.focus();
  }

  function close() {
    if (openId) lastBayId = openId;
    openId = null;
    userPaused = true;
    clearCycle();
    clearResume();
    hideGlossTip();
    hideNodeTip();
    plant.classList.remove('is-bay-rail-open');
    if (mapBox) mapBox.classList.remove('is-bay-rail-open');
    rail.setAttribute('hidden', '');
    rail.setAttribute('aria-hidden', 'true');
    rail.style.cssText = '';
    plant.querySelectorAll('.node.is-bay-focus').forEach(function (n) {
      n.classList.remove('is-bay-focus');
    });
    if (jumpBtn) jumpBtn.classList.remove('is-on');
    unbindPin();
    redrawFlowLines();
    /* Recenter map column once the rail frees width. */
    window.requestAnimationFrame(function () {
      if (!lastBayId || !plantInView()) return;
      var node = plant.querySelector('.node[data-id="' + lastBayId + '"]');
      var main = plant.querySelector('[data-plant-map-main]');
      if (!node || !main) return;
      var nr = node.getBoundingClientRect();
      var mr = main.getBoundingClientRect();
      var delta = nr.top + nr.height / 2 - (mr.top + mr.height / 2);
      if (Math.abs(delta) > 12) main.scrollBy({ top: delta, behavior: 'smooth' });
    });
    scheduleTapCue();
  }

  if (!plant.dataset.bayRailBound) {
    plant.dataset.bayRailBound = '1';
    plant.classList.add('is-tip-portaled');
    ensureTipStyles();
    plant.addEventListener(
      'click',
      function (e) {
        var node = e.target && e.target.closest ? e.target.closest('a.node[data-id], button.node[data-id]') : null;
        if (!node || !plant.contains(node)) return;
        var id = node.getAttribute('data-id');
        if (!BAYS[id]) return;
        e.preventDefault();
        e.stopPropagation();
        hideNodeTip();
        pauseCycle();
        open(id, { focusClose: false, center: true });
      },
      true
    );
    plant.addEventListener('pointerover', function (e) {
      var gloss = e.target && e.target.closest ? e.target.closest('.bay-gloss') : null;
      if (gloss && rail.contains(gloss)) return;
      var node = e.target && e.target.closest ? e.target.closest('.node') : null;
      if (!node || !plant.contains(node) || !node.querySelector('.hot-dialog')) return;
      if (nodeTipAnchor === node) return;
      placeNodeTip(node);
    });
    plant.addEventListener('pointerout', function (e) {
      var node = e.target && e.target.closest ? e.target.closest('.node') : null;
      if (!node || nodeTipAnchor !== node) return;
      var next = e.relatedTarget;
      if (next && node.contains(next)) return;
      hideNodeTip();
    });
    plant.addEventListener('focusin', function (e) {
      var node = e.target && e.target.closest ? e.target.closest('.node') : null;
      if (node && plant.contains(node) && node.querySelector('.hot-dialog')) placeNodeTip(node);
    });
    plant.addEventListener('focusout', function (e) {
      var node = e.target && e.target.closest ? e.target.closest('.node') : null;
      if (!node || nodeTipAnchor !== node) return;
      var next = e.relatedTarget;
      if (next && node.contains(next)) return;
      hideNodeTip();
    });
    rail.addEventListener('pointerover', function (e) {
      var gloss = e.target && e.target.closest ? e.target.closest('.bay-gloss') : null;
      if (!gloss || !rail.contains(gloss)) return;
      placeGlossTip(gloss);
    });
    rail.addEventListener('pointerout', function (e) {
      var gloss = e.target && e.target.closest ? e.target.closest('.bay-gloss') : null;
      if (!gloss) return;
      var next = e.relatedTarget;
      if (next && gloss.contains(next)) return;
      if (glossTipAnchor === gloss) hideGlossTip();
    });
    rail.addEventListener('focusin', function (e) {
      var gloss = e.target && e.target.closest ? e.target.closest('.bay-gloss') : null;
      if (gloss && rail.contains(gloss)) placeGlossTip(gloss);
    });
    rail.addEventListener('focusout', function (e) {
      var gloss = e.target && e.target.closest ? e.target.closest('.bay-gloss') : null;
      if (!gloss) return;
      var next = e.relatedTarget;
      if (next && next.closest && next.closest('.bay-gloss') === gloss) return;
      hideGlossTip();
    });
    scrollEl.addEventListener(
      'scroll',
      function () {
        hideGlossTip();
        hideNodeTip();
      },
      { passive: true }
    );
    window.addEventListener(
      'scroll',
      function () {
        hideGlossTip();
        hideNodeTip();
      },
      true
    );
    window.addEventListener(
      'resize',
      function () {
        hideGlossTip();
        hideNodeTip();
      },
      { passive: true }
    );
    var mapMain = plant.querySelector('[data-plant-map-main]');
    if (mapMain) {
      mapMain.addEventListener(
        'scroll',
        function () {
          hideGlossTip();
          hideNodeTip();
        },
        { passive: true }
      );
    }
    closeBtn.addEventListener('click', function (e) {
      e.preventDefault();
      close();
    });
    if (prevBtn) {
      prevBtn.addEventListener('click', function (e) {
        e.preventDefault();
        stepBay(-1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', function (e) {
        e.preventDefault();
        stepBay(1);
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && openId) close();
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) clearCycle();
    });
  }

  open('receiving', { focusClose: false, center: false });
})();
