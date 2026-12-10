(function () {
  var phone = document.querySelector("[data-phone]");
  if (!phone) return;

  var mounts = [];

  var state = {
    view: "splash",
    family: "",
    mountId: "m50",
    picked: {},
    hz: "5.0",
    count: "6",
    kg: "130",
    db: "",
    method: "phone",
    sort: "isolation",
    reading: false,
    sent: "",
  };
  var timer = 0;

  function esc(value) {
    return String(value).replace(/[&<>"]/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch];
    });
  }

  function byId(id) {
    return mounts.filter(function (item) { return item.id === id; })[0];
  }

  function logo() {
    return '<svg class="proto-logo" viewBox="0 0 36 16" aria-hidden="true"><path d="M1 14 L7 2 L12 9 L16 2 L20 9 L25 2 L31 14" fill="none" stroke="#d4b15a" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  }

  function photo(url, alt) {
    if (!url) return "";
    var src = "/preview/mountfinder/products/" + String(url).replace(/\//g, "__").replace(/ /g, "_");
    return '<img src="' + src + '" alt="' + esc(alt || "") + '" />';
  }

  function back(view) {
    return '<button type="button" class="proto-back" data-go="' + view + '" aria-label="Back" title="Back" data-tip="Back"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M14 6 L8 12 L14 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
  }

  function head(title, backView) {
    return '<header class="proto-head">' + (backView ? back(backView) : "") + "<strong>" + esc(title) + "</strong>" + logo() + "</header>";
  }

  function rings(live) {
    return '<svg class="proto-rings' + (live ? " is-live" : "") + '" viewBox="0 0 148 84" aria-hidden="true"><g fill="none" stroke="#8d7340" stroke-linecap="round"><path d="M74 42 a6 6 0 1 1 0.1 0" stroke-width="3"/><path d="M74 42 m-16 0 a16 16 0 1 1 32 0 a16 16 0 1 1 -32 0" stroke-width="1.4"/><path d="M74 42 m-28 0 a28 28 0 1 1 56 0 a28 28 0 1 1 -56 0" stroke-width="1.2" opacity="0.7"/><path d="M74 42 m-40 0 a40 40 0 1 1 80 0 a40 40 0 1 1 -80 0" stroke-width="1" opacity="0.4"/></g></svg>';
  }

  function spectrum() {
    var bars = [8, 14, 22, 70, 118, 96, 54, 30, 18, 12, 9, 7, 6, 5, 4, 4, 3, 3];
    var shapes = bars.map(function (h, i) {
      var x = 28 + i * 13;
      return '<rect x="' + x + '" y="' + (128 - h) + '" width="8" height="' + h + '" fill="#8d7340"/>';
    }).join("");
    return '<svg class="proto-chart" viewBox="0 0 280 150" role="img" aria-label="Spectrum peaking near 5 hertz"><text x="8" y="14" font-size="10" fill="#4a463f">Amplitude</text><line x1="24" y1="18" x2="24" y2="132" stroke="#d9d3c6"/><line x1="24" y1="132" x2="268" y2="132" stroke="#d9d3c6"/>' + shapes + '<text x="78" y="146" font-size="10" fill="#4a463f">5.0 Hz</text></svg>';
  }

  function families() {
    var map = {};
    mounts.forEach(function (item) {
      map[item.family] = map[item.family] || [];
      map[item.family].push(item);
    });
    return map;
  }

  function visible() {
    var items = state.family ? mounts.filter(function (item) { return item.family === state.family; }) : mounts.slice();
    items.sort(function (a, b) {
      if (state.sort === "name") return a.name.localeCompare(b.name);
      var ai = parseFloat(a.isolation) || 0;
      var bi = parseFloat(b.isolation) || 0;
      return bi - ai;
    });
    return items;
  }

  function pickedIds() {
    return Object.keys(state.picked).filter(function (id) { return state.picked[id]; });
  }

  function bits(item) {
    return [
      item.part ? "Part number: " + item.part : "",
      item.drawing ? "Drawing no.: " + item.drawing : "",
      item.isolation ? "Isolation: " + item.isolation : "",
      item.deflection ? "Deflection: " + item.deflection : "",
      item.freq ? "Natural frequency: " + item.freq : "",
      item.load ? "Max. load: " + item.load : "",
    ].filter(Boolean).join("<br>");
  }

  function specRows(item) {
    return [
      ["Deflection", item.deflection],
      ["Isolation", item.isolation],
      ["Natural frequency", item.freq],
      ["Max. load", item.load],
      ["Drawing no.", item.drawing],
      ["Part no.", item.part],
      ["Hardness", item.hardness],
    ].filter(function (row) { return row[1]; })
      .map(function (row) { return "<tr><th>" + row[0] + "</th><td>" + row[1] + "</td></tr>"; })
      .join("");
  }

  function tabs(which) {
    return '<div class="proto-tabs"><button type="button" data-tab="categories"' + (which === "categories" ? ' class="is-on"' : "") + '>Categories</button><button type="button" data-tab="list"' + (which === "list" ? ' class="is-on"' : "") + '>List of Mounts</button></div>';
  }

  function tools() {
    var sortLabel = state.sort === "name" ? "Sort by isolation" : "Sort by name";
    return '<div class="proto-tools"><span class="proto-chip">Fail Safe <button type="button" data-fail aria-label="About Fail Safe" title="About Fail Safe" data-tip="About Fail Safe"><svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor"/><path d="M8 7 v4 M8 5 h0.01" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg></button></span><button type="button" class="proto-sort" data-sort aria-label="' + sortLabel + '" title="' + sortLabel + '" data-tip="' + sortLabel + '"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 6 h10 M5 12 h14 M9 18 h6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button></div>';
  }

  function viewHtml() {
    if (state.view === "splash") {
      return '<button type="button" class="proto-view proto-splash is-on" data-go="measure" aria-label="Open MountFinder Pro"><span class="proto-mark">' + logo() + "<b>TRELLEBORG</b></span><svg class=\"proto-wave\" viewBox=\"0 0 92 36\" aria-hidden=\"true\"><path d=\"M4 24 C16 4 28 4 40 24 S64 44 88 16\" fill=\"none\" stroke=\"#d7d3cc\" stroke-width=\"1.4\"/></svg><strong>MountFinder Pro</strong></button>";
    }
    if (state.view === "measure") {
      return '<div class="proto-view is-on">' + head("MountFinder Pro") +
        '<div class="proto-body"><h3>Choose your method of measurement</h3>' +
        '<label class="proto-choice">Use your phone’s internal sensor <input type="radio" name="method" value="phone"' + (state.method === "phone" ? " checked" : "") + " /></label>" +
        '<label class="proto-choice">Use external sensor <input type="radio" name="method" value="external"' + (state.method === "external" ? " checked" : "") + " /></label>" +
        '<label class="proto-choice">Skip this step and enter data manually <input type="radio" name="method" value="manual"' + (state.method === "manual" ? " checked" : "") + " /></label>" +
        '<button type="button" class="proto-linkish" data-db-toggle>Add a sound power level (dB) to your result</button>' +
        '<label class="proto-db' + (state.db ? " is-on" : "") + '">Sound power level (dB) <input data-db inputmode="decimal" value="' + esc(state.db) + '" /></label>' +
        '<p class="proto-hold">Hold your phone flat on the machine with the screen facing upwards</p>' +
        rings(state.reading) + "</div>" +
        '<button type="button" class="proto-go" data-start' + (state.reading ? " disabled" : "") + ">" + (state.reading ? "Reading…" : "START") + "</button>" +
        '<div class="proto-sheet" data-sensor><div><strong>External sensor</strong><p>Connecting a Trelleborg sensor asks for location permission. The app can also mail a link if you need to buy one.</p><p><a class="proto-mail" href="mailto:TIAS-design.Enquiries@trelleborg.com">Mail a sensor link</a></p><button type="button" data-use-phone>Use the phone sensor</button></div></div></div>';
    }
    if (state.view === "analysis") {
      return '<div class="proto-view is-on">' + head("Analysis", "measure") +
        '<div class="proto-body"><p class="proto-hint">Your device can measure a maximum of 200 Hz</p>' + spectrum() +
        '<p class="proto-axis">Excitation frequency (Hz)</p>' +
        '<div class="proto-readout"><label>Excitation frequency <input data-hz value="' + esc(state.hz) + '" inputmode="decimal" aria-label="Excitation frequency in hertz" /></label>' +
        '<label>Number of mounts <input data-count value="' + esc(state.count) + '" inputmode="numeric" aria-label="Number of mounts" /></label>' +
        '<label>Weight of the machine <input data-kg value="' + esc(state.kg) + '" inputmode="decimal" aria-label="Weight of the machine in kilograms" /></label></div></div>' +
        '<button type="button" class="proto-go" data-recommend>View Recommendation</button></div>';
    }
    if (state.view === "categories") {
      if (!state.hz || !state.count || !state.kg || Number(state.count) < 1) {
        return '<div class="proto-view is-on">' + head("Categories", "analysis") + tabs("categories") + tools() +
          '<div class="proto-body"><div class="proto-empty"><p>There are no mounts that match your particular search criteria.</p><p>For assistance finding a suitable mount solution please contact us at <a class="proto-mail" href="mailto:TIAS-design.Enquiries@trelleborg.com">TIAS-design.Enquiries@trelleborg.com</a></p></div></div></div>';
      }
      var map = families();
      var cards = Object.keys(map).map(function (name) {
        return '<button type="button" class="proto-card" data-family="' + esc(name) + '"><span class="proto-count">' + map[name].length + "</span>" + photo(map[name][0].familyImg, name) + "<b>" + esc(name) + "</b></button>";
      }).join("");
      return '<div class="proto-view is-on">' + head("Categories", "analysis") + tabs("categories") + tools() +
        '<div class="proto-body"><div class="proto-grid">' + cards + "</div></div></div>";
    }
    if (state.view === "list") {
      var items = visible();
      var allOn = items.length && items.every(function (item) { return state.picked[item.id]; });
      var rows = items.map(function (item) {
        return '<div class="proto-mount" data-mount="' + item.id + '"><input type="checkbox" data-pick value="' + item.id + '"' + (state.picked[item.id] ? " checked" : "") + ' aria-label="Select ' + esc(item.name) + '" /><span>' + photo(item.img, item.name) + '</span><button type="button"><b>' + esc(item.name) + "</b><span>" + bits(item) + "</span></button></div>";
      }).join("");
      return '<div class="proto-view is-on">' + head("List of Mounts", "categories") + tabs("list") + tools() +
        '<div class="proto-body">' + (state.family ? '<p class="proto-filter">' + esc(state.family) + "</p>" : "") +
        '<label class="proto-all"><input type="checkbox" data-all' + (allOn ? " checked" : "") + " /> Select all</label>" + rows + "</div>" +
        '<button type="button" class="proto-go" data-send-list' + (pickedIds().length ? "" : " disabled") + ">Send Results</button></div>";
    }
    if (state.view === "spec") {
      var item = byId(state.mountId) || mounts[0];
      var rowsHtml = specRows(item) || "<tr><td colspan=\"2\">This family is named on the case screen. Its sheet was not included there.</td></tr>";
      return '<div class="proto-view is-on">' + head(item.name, "list") +
        '<div class="proto-body"><div class="proto-hero-art">' + photo(item.img, item.name) + '</div><div class="proto-thumbs"><span class="proto-thumb">' + photo(item.tech, "Technical drawing") + '</span></div><p class="proto-spec-title">Product Specifications</p><table class="proto-spec">' + rowsHtml + "</table></div>" +
        '<button type="button" class="proto-go" data-send-one>Send Results</button></div>';
    }
    if (state.view === "send") {
      var chosen = pickedIds().map(byId).filter(Boolean);
      var summary = chosen.map(function (item) { return item.name; }).join(", ") || "the selected mount";
      return '<div class="proto-view is-on">' + head("Send Results", state.fromList ? "list" : "spec") +
        '<form class="proto-body" data-send-form><p class="proto-hint">' + esc(summary) + " · " + esc(state.hz || "–") + " Hz · " + esc(state.count || "–") + " mounts · " + esc(state.kg || "–") + " kg" + (state.db ? " · " + esc(state.db) + " dB" : "") + "</p>" +
        '<label class="proto-field"><input name="name" placeholder="Your name" autocomplete="name" /></label>' +
        '<label class="proto-field"><input name="email" type="email" placeholder="Your e-mail address" autocomplete="email" /></label>' +
        '<label class="proto-field"><input name="other" type="email" placeholder="Other e-mail address" /></label>' +
        '<label class="proto-field"><textarea name="note" rows="3" placeholder="Add notes / messages"></textarea></label>' +
        '<label class="proto-check"><input type="checkbox" name="copy" checked /> Send a copy of the results to Trelleborg to request further information.</label>' +
        '<label class="proto-check"><input type="checkbox" name="consent" /> I agree to receive communications from Trelleborg Antivibration Solutions.</label>' +
        '<p class="proto-hint">When contacting us you are aware that we will process the personal data you provide to facilitate your request. <button type="button" class="proto-mail" data-privacy>Privacy Notice</button></p></form>' +
        '<button type="submit" class="proto-go" form="unused">Send Results</button>' +
        '<div class="proto-sheet" data-privacy-sheet><div><strong>Privacy Notice</strong><p>Personal details are used to fulfil the request you send from this screen. You can unsubscribe from the communications at any time.</p><button type="button" data-sheet-close>OK</button></div></div></div>';
    }
    return '<div class="proto-view is-on">' + head("Send Results") +
      '<div class="proto-body proto-sent"><strong>Sent</strong><p>' + esc(state.sent) + '</p><button type="button" class="proto-go" data-reset>Start again</button></div></div>';
  }

  function paint() {
    window.clearTimeout(timer);
    phone.innerHTML = viewHtml() + '<div class="proto-alert" data-alert><div><strong>Alert</strong><p data-alert-text></p><button type="button" data-alert-ok>OK</button></div></div>';
    var send = phone.querySelector("[data-send-form]");
    var submit = phone.querySelector("button[type='submit']");
    if (submit && send) {
      send.id = "mf-phone-send";
      submit.setAttribute("form", "mf-phone-send");
    }
    if (state.reading) {
      timer = window.setTimeout(function () {
        state.reading = false;
        state.hz = "5.0";
        state.count = "6";
        state.kg = "130";
        show("analysis");
      }, 1600);
    }
  }

  function show(view) {
    state.view = view;
    paint();
  }

  function dialog(text) {
    var box = phone.querySelector("[data-alert]");
    var copy = phone.querySelector("[data-alert-text]");
    if (!box || !copy) return;
    copy.textContent = text;
    box.classList.add("is-on");
  }

  function readMeasure() {
    var db = phone.querySelector("[data-db]");
    if (db) state.db = db.value.trim();
    var picked = phone.querySelector('input[name="method"]:checked');
    if (picked) state.method = picked.value;
  }

  function readAnalysis() {
    var hz = phone.querySelector("[data-hz]");
    var count = phone.querySelector("[data-count]");
    var kg = phone.querySelector("[data-kg]");
    if (hz) state.hz = hz.value.trim();
    if (count) state.count = count.value.trim();
    if (kg) state.kg = kg.value.trim();
  }

  phone.addEventListener("click", function (event) {
    if (event.target.closest("input, textarea")) return;
    var row = event.target.closest("[data-mount]");
    if (row) {
      state.mountId = row.getAttribute("data-mount");
      show("spec");
      return;
    }
    var target = event.target.closest("button, a");
    if (!target || !phone.contains(target)) return;
    if (target.hasAttribute("data-alert-ok")) {
      phone.querySelector("[data-alert]").classList.remove("is-on");
      return;
    }
    if (target.hasAttribute("data-sheet-close")) {
      var sheet = phone.querySelector("[data-privacy-sheet], [data-sensor].is-on");
      if (target.closest("[data-privacy-sheet]")) phone.querySelector("[data-privacy-sheet]").classList.remove("is-on");
      return;
    }
    if (target.hasAttribute("data-privacy")) {
      event.preventDefault();
      phone.querySelector("[data-privacy-sheet]").classList.add("is-on");
      return;
    }
    if (target.hasAttribute("data-db-toggle")) {
      var row = phone.querySelector(".proto-db");
      row.classList.toggle("is-on");
      if (row.classList.contains("is-on")) row.querySelector("input").focus();
      return;
    }
    if (target.hasAttribute("data-use-phone")) {
      state.method = "phone";
      var sensor = phone.querySelector("[data-sensor]");
      if (sensor) sensor.classList.remove("is-on");
      var radio = phone.querySelector('input[value="phone"]');
      if (radio) radio.checked = true;
      return;
    }
    if (target.hasAttribute("data-fail")) {
      dialog("Fail Safe is the filter on this result. These are the mounts that match the reading.");
      return;
    }
    if (target.hasAttribute("data-sort")) {
      state.sort = state.sort === "isolation" ? "name" : "isolation";
      show("list");
      return;
    }
    if (target.hasAttribute("data-tab")) {
      state.family = "";
      show(target.getAttribute("data-tab"));
      return;
    }
    if (target.hasAttribute("data-reset")) {
      state.family = "";
      state.mountId = "m50";
      state.picked = {};
      state.hz = "5.0";
      state.count = "6";
      state.kg = "130";
      state.db = "";
      state.method = "phone";
      state.reading = false;
      show("splash");
      return;
    }
    if (target.hasAttribute("data-start")) {
      readMeasure();
      if (state.method === "external") {
        phone.querySelector("[data-sensor]").classList.add("is-on");
        return;
      }
      if (state.method === "manual") {
        state.hz = "";
        state.count = "";
        state.kg = "";
        show("analysis");
        return;
      }
      state.reading = true;
      show("measure");
      return;
    }
    if (target.hasAttribute("data-recommend")) {
      readAnalysis();
      state.family = "";
      state.picked = {};
      show("categories");
      return;
    }
    if (target.hasAttribute("data-family")) {
      state.family = target.getAttribute("data-family");
      show("list");
      return;
    }
    if (target.hasAttribute("data-send-list")) {
      var ids = pickedIds();
      if (!ids.length) return;
      state.mountId = ids[0];
      state.fromList = true;
      show("send");
      return;
    }
    if (target.hasAttribute("data-send-one")) {
      state.picked = {};
      state.picked[state.mountId] = true;
      state.fromList = false;
      show("send");
      return;
    }
    if (target.hasAttribute("data-go")) {
      if (state.view === "analysis") readAnalysis();
      if (state.view === "measure") readMeasure();
      state.reading = false;
      show(target.getAttribute("data-go"));
    }
  });

  phone.addEventListener("change", function (event) {
    var target = event.target;
    if (target.hasAttribute("data-pick")) {
      state.picked[target.value] = target.checked;
      var btn = phone.querySelector("[data-send-list]");
      if (btn) btn.disabled = pickedIds().length === 0;
      var all = phone.querySelector("[data-all]");
      if (all) {
        var items = visible();
        all.checked = items.length && items.every(function (item) { return state.picked[item.id]; });
      }
    }
    if (target.hasAttribute("data-all")) {
      visible().forEach(function (item) { state.picked[item.id] = target.checked; });
      phone.querySelectorAll("[data-pick]").forEach(function (box) { box.checked = target.checked; });
      var btn = phone.querySelector("[data-send-list]");
      if (btn) btn.disabled = !target.checked;
    }
  });

  phone.addEventListener("submit", function (event) {
    var form = event.target;
    if (!form || !form.hasAttribute("data-send-form")) return;
    event.preventDefault();
    var data = new FormData(form);
    var name = String(data.get("name") || "").trim();
    var email = String(data.get("email") || "").trim();
    if (!name) {
      dialog("Name is required");
      return;
    }
    if (!email || email.indexOf("@") < 1) {
      dialog("Your e-mail address is required");
      return;
    }
    if (!form.querySelector('[name="consent"]').checked) {
      dialog("Agree to receive communications before the result can be sent");
      return;
    }
    var names = pickedIds().map(byId).filter(Boolean).map(function (item) { return item.name; }).join(", ");
    state.sent = name + " at " + email + " gets " + (names || "this result") + (data.get("copy") ? ", with a copy to Trelleborg." : ".");
    show("sent");
  });

  fetch("/preview/mountfinder/search.json")
    .then(function (res) { return res.json(); })
    .then(function (families) {
      families.forEach(function (family) {
        (family.mountList || []).forEach(function (mount) {
          mounts.push({
            id: String(mount.id),
            family: family.familyName,
            familyImg: family.familyImgURL,
            name: mount.reference ? mount.mountName + " (" + mount.reference + ")" : mount.mountName,
            part: mount.partNumber,
            drawing: mount.drawingNum,
            isolation: mount.isolation + "%",
            deflection: mount.deflection + " mm",
            freq: mount.naturalFrequency + " Hz",
            load: mount.maxStaticLoadKg ? mount.maxStaticLoadKg + " kg" : "",
            hardness: mount.hardnessValue ? mount.hardnessValue + " IRHD" : "",
            img: mount.mountImgURL,
            tech: mount.technicalImgURL,
          });
        });
      });
      if (!byId(state.mountId) && mounts[0]) state.mountId = mounts[0].id;
      paint();
    })
    .catch(function () {
      phone.textContent = "The mount data did not load.";
    });
})();
