(function () {
  var root = document.querySelector("[data-mf]");
  if (!root) return;

  var SAVED = { kg: "130", rpm: "1500", mounts: "6" };
  var state = {
    nav: "find",
    mode: "categories",
    view: "results",
    kg: SAVED.kg,
    rpm: SAVED.rpm,
    mounts: SAVED.mounts,
    failsafe: false,
    family: "",
    mountId: null,
    picked: {},
    sortKey: "isolation",
    sortDir: -1,
    info: false,
    alert: "",
    sent: "",
  };
  var data = [];

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"]/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch];
    });
  }

  function file(url) {
    if (!url) return "";
    return "/preview/mountfinder/products/" + url.replace(/\//g, "__").replace(/ /g, "_");
  }

  function label(mount) {
    return mount.reference ? mount.mountName + " (" + mount.reference + ")" : mount.mountName;
  }

  function height(value) {
    if (value === "" || value == null) return "";
    var n = Number(value);
    return Number.isNaN(n) ? String(value) : n.toFixed(1);
  }

  function matched() {
    return state.kg === SAVED.kg && state.rpm === SAVED.rpm && state.mounts === SAVED.mounts;
  }

  function families() {
    if (!matched()) return [];
    return data
      .map(function (family) {
        var mounts = family.mountList.filter(function (mount) {
          return !state.failsafe || mount.failSafe;
        });
        return { familyName: family.familyName, familyImgURL: family.familyImgURL, mounts: mounts };
      })
      .filter(function (family) { return family.mounts.length; });
  }

  function mounts() {
    var rows = [];
    families().forEach(function (family) {
      if (state.family && family.familyName !== state.family) return;
      family.mounts.forEach(function (mount) { rows.push(mount); });
    });
    var key = state.sortKey;
    rows.sort(function (a, b) {
      var av = a[key];
      var bv = b[key];
      var an = Number(av);
      var bn = Number(bv);
      if (av !== "" && bv !== "" && !Number.isNaN(an) && !Number.isNaN(bn)) return (an - bn) * state.sortDir;
      return String(av || "").localeCompare(String(bv || "")) * state.sortDir;
    });
    return rows;
  }

  function byId(id) {
    var found = null;
    data.forEach(function (family) {
      family.mountList.forEach(function (mount) {
        if (mount.id === id) found = mount;
      });
    });
    return found;
  }

  function logo() {
    return '<img src="/preview/mountfinder/products/logo.svg" alt="Trelleborg" />';
  }

  function bar() {
    return '<header class="mf-bar">' + logo() + "<span>ANTIVIBRATION SOLUTIONS</span><span class=\"mf-lang\">ENGLISH</span></header>" +
      '<nav class="mf-nav"><button type="button" data-nav="find"' + (state.nav === "find" ? ' class="is-on"' : "") + '>Find Mounts</button><button type="button" data-nav="catalogue"' + (state.nav === "catalogue" ? ' class="is-on"' : "") + ">View Catalogue</button></nav>";
  }

  function foot() {
    return '<footer class="mf-foot"><div><strong>Trelleborg Antivibration Solutions</strong><p>© Trelleborg Group. All rights reserved.</p></div><div>Cookie Policy · Privacy Notice · Terms and Conditions · Contact Us</div></footer>';
  }

  function fields() {
    return '<p class="mf-lead">The following search parameters will select suitable Trelleborg mounts which provide a minimum vibration isolation of 65%</p>' +
      '<div class="mf-fields"><label>Weight of the Machine (kg) <input data-kg inputmode="decimal" value="' + esc(state.kg) + '" /></label>' +
      '<label>Machine Speed (RPM) <input data-rpm inputmode="decimal" value="' + esc(state.rpm) + '" /></label>' +
      '<label>Number of Mounts <input data-mounts inputmode="numeric" value="' + esc(state.mounts) + '" /></label>' +
      '<div class="mf-icons"><button type="button" data-reset aria-label="Reset" title="Reset" data-tip="Reset"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.2-5.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="1.7"/></svg></button>' +
      '<button type="button" data-info aria-label="About this search" title="About this search" data-tip="About this search"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 11v5M12 8h.01" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg></button></div></div>' +
      '<p class="mf-note">Note: All fields are mandatory</p>' +
      (state.info ? '<p class="mf-note">All three fields have to be filled. This result is the live search for 130 kg, 1500 rpm, and 6 mounts.</p>' : "");
  }

  function tools(title) {
    return '<div class="mf-tools"><h3>' + title + '</h3><div class="mf-tools-right"><span>Fail Safe</span><button type="button" class="mf-switch' + (state.failsafe ? " is-on" : "") + '" data-fail aria-label="Fail Safe" title="Fail Safe" data-tip="Fail Safe"><i></i></button>' +
      '<button type="button" data-mode aria-label="' + (state.mode === "categories" ? "List view" : "Category view") + '" title="' + (state.mode === "categories" ? "List view" : "Category view") + '" data-tip="' + (state.mode === "categories" ? "List view" : "Category view") + '"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="' + (state.mode === "categories" ? "M4 6h16M4 12h16M4 18h16" : "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z") + '" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button></div></div>';
  }

  function cards() {
    var items = families();
    if (!items.length) {
      return '<div class="mf-empty"><p>There are no mounts that match your particular search criteria.</p><p>For assistance finding a suitable mount solution please contact us at <a href="mailto:TIAS-design.Enquiries@trelleborg.com">TIAS-design.Enquiries@trelleborg.com</a></p></div>';
    }
    return '<div class="mf-grid">' + items.map(function (family) {
      return '<button type="button" class="mf-card" data-family="' + esc(family.familyName) + '"><img src="' + file(family.familyImgURL) + '" alt="' + esc(family.familyName) + '" /><span>' + esc(family.familyName) + "<b>" + family.mounts.length + "</b></span></button>";
    }).join("") + "</div>";
  }

  function list() {
    var rows = mounts();
    if (!rows.length) return cards();
    var cols = [
      ["mountName", "Mount Name"],
      ["partNumber", "Part Number"],
      ["isolation", "Isolation (%)"],
      ["naturalFrequency", "Natural Frequency (Hz)"],
      ["deflection", "Deflection (mm)"],
      ["hardnessValue", "Hardness (IRHD)"],
      ["mountHeight", "Height (mm)"],
      ["drawingNum", "Drawing Number"],
    ];
    var head = "<tr><th></th>" + cols.map(function (col) {
      return '<th><button type="button" data-sort="' + col[0] + '">' + col[1] + "</button></th>";
    }).join("") + "</tr>";
    var body = rows.map(function (mount) {
      var on = state.picked[mount.id] ? " checked" : "";
      return "<tr><td><input type=\"checkbox\" data-pick=\"" + mount.id + "\"" + on + ' aria-label="Select ' + esc(label(mount)) + '" /></td><td><button type="button" class="mf-name" data-open="' + mount.id + '"><img src="' + file(mount.mountImgURL) + '" alt="" />' + esc(label(mount)) + "</button></td><td>" + esc(mount.partNumber) + "</td><td>" + esc(mount.isolation) + "</td><td>" + esc(mount.naturalFrequency) + "</td><td>" + esc(mount.deflection) + "</td><td>" + esc(mount.hardnessValue) + "</td><td>" + esc(height(mount.mountHeight)) + "</td><td>" + esc(mount.drawingNum) + "</td></tr>";
    }).join("");
    var picked = Object.keys(state.picked).filter(function (id) { return state.picked[id]; });
    return '<div class="mf-table-wrap"><table class="mf-table"><thead>' + head + "</thead><tbody>" + body + "</tbody></table></div>" +
      '<button type="button" class="mf-go" data-send-list' + (picked.length ? "" : " disabled") + ">Send Results</button>";
  }

  function results() {
    var title = state.mode === "categories" ? "Categories" : "List of Mounts";
    if (state.family && state.mode === "list") title = state.family;
    return fields() + tools(title) + (state.mode === "categories" ? cards() : list());
  }

  function detail() {
    var mount = byId(state.mountId);
    if (!mount) return results();
    var rows = [
      ["Mount name", label(mount)],
      ["Part number", mount.partNumber],
      ["Isolation (%)", mount.isolation],
      ["Natural frequency (Hz)", mount.naturalFrequency],
      ["Deflection (mm)", mount.deflection],
      ["Hardness (IRHD)", mount.hardnessValue],
      ["Height (mm)", height(mount.mountHeight)],
      ["Drawing number", mount.drawingNum],
      ["Max. load (kg)", mount.maxStaticLoadKg],
      ["Min. load (kg)", mount.minStaticLoadKg],
      ["Max. bolt torque", mount.maxBoltTorque],
      ["Static stiffness", mount.staticStiffness],
      ["Dynamic stiffness", mount.dynamicStiffness],
    ].filter(function (row) { return row[1] !== "" && row[1] != null; });
    return '<button type="button" class="mf-back" data-back>Back</button><div class="mf-detail"><div><h3>' + esc(label(mount)) + '</h3><p>Product specifications</p><table class="mf-spec">' +
      rows.map(function (row) { return "<tr><th>" + row[0] + "</th><td>" + esc(row[1]) + "</td></tr>"; }).join("") +
      '</table><button type="button" class="mf-go" data-send-one>Send Results</button></div><div class="mf-photos"><img src="' + file(mount.mountImgURL) + '" alt="' + esc(label(mount)) + '" />' +
      (mount.technicalImgURL ? '<img src="' + file(mount.technicalImgURL) + '" alt="Technical drawing" />' : "") + "</div></div>";
  }

  function send() {
    var ids = Object.keys(state.picked).filter(function (id) { return state.picked[id]; }).map(Number);
    if (state.mountId && ids.indexOf(state.mountId) < 0) ids.unshift(state.mountId);
    var names = ids.map(byId).filter(Boolean).map(label);
    return '<button type="button" class="mf-back" data-back>Back</button><h3>Send Results</h3><p class="mf-note">' + esc(names.join(", ")) + " · " + esc(state.kg) + " kg · " + esc(state.rpm) + " rpm · " + esc(state.mounts) + ' mounts</p>' +
      '<form class="mf-form" data-send-form><input name="name" placeholder="Your name" autocomplete="name" /><input name="email" type="email" placeholder="Your e-mail address" autocomplete="email" /><input name="other" type="email" placeholder="Other e-mail address" /><textarea name="note" rows="3" placeholder="Add notes / messages"></textarea>' +
      '<label class="mf-check"><input type="checkbox" name="copy" checked /> Send a copy of the results to Trelleborg to request further information.</label>' +
      '<label class="mf-check"><input type="checkbox" name="consent" /> I agree to receive communications from Trelleborg Antivibration Solutions.</label>' +
      '<button type="submit" class="mf-go">Send Results</button></form>';
  }

  function sent() {
    return "<h3>Sent</h3><p>" + esc(state.sent) + '</p><button type="button" class="mf-go" data-again>Start again</button>';
  }

  function body() {
    if (state.view === "sent") return sent();
    if (state.view === "send") return send();
    if (state.view === "detail") return detail();
    if (state.nav === "catalogue") return tools("Categories") + cards();
    return results();
  }

  function paint() {
    root.classList.toggle("is-alert", !!state.alert);
    root.innerHTML = bar() + '<div class="mf-main">' + body() + '</div>' + foot() +
      '<div class="mf-alert"><div><strong>Alert</strong><p>' + esc(state.alert) + '</p><button type="button" data-ok>OK</button></div></div>';
  }

  function readFields() {
    var kg = root.querySelector("[data-kg]");
    var rpm = root.querySelector("[data-rpm]");
    var mounts = root.querySelector("[data-mounts]");
    if (kg) state.kg = kg.value.trim();
    if (rpm) state.rpm = rpm.value.trim();
    if (mounts) state.mounts = mounts.value.trim();
  }

  root.addEventListener("input", function (event) {
    if (event.target.matches("[data-kg], [data-rpm], [data-mounts]")) {
      readFields();
      state.family = "";
      state.picked = {};
      state.view = "results";
      paint();
      var next = root.querySelector(event.target.hasAttribute("data-kg") ? "[data-kg]" : event.target.hasAttribute("data-rpm") ? "[data-rpm]" : "[data-mounts]");
      if (next) {
        var pos = next.value.length;
        next.focus();
        next.setSelectionRange(pos, pos);
      }
    }
  });

  root.addEventListener("change", function (event) {
    if (event.target.hasAttribute("data-pick")) {
      state.picked[event.target.getAttribute("data-pick")] = event.target.checked;
      var btn = root.querySelector("[data-send-list]");
      if (btn) btn.disabled = !Object.keys(state.picked).some(function (id) { return state.picked[id]; });
    }
  });

  root.addEventListener("click", function (event) {
    var target = event.target.closest("button");
    if (!target || !root.contains(target)) return;
    if (target.hasAttribute("data-ok")) {
      state.alert = "";
      paint();
      return;
    }
    if (target.hasAttribute("data-info")) {
      state.info = !state.info;
      paint();
      return;
    }
    if (target.hasAttribute("data-reset")) {
      state.kg = "";
      state.rpm = "";
      state.mounts = "";
      state.family = "";
      state.picked = {};
      state.view = "results";
      state.nav = "find";
      paint();
      return;
    }
    if (target.hasAttribute("data-fail")) {
      state.failsafe = !state.failsafe;
      state.picked = {};
      paint();
      return;
    }
    if (target.hasAttribute("data-mode")) {
      state.mode = state.mode === "categories" ? "list" : "categories";
      state.view = "results";
      paint();
      return;
    }
    if (target.hasAttribute("data-nav")) {
      state.nav = target.getAttribute("data-nav");
      state.view = "results";
      state.family = "";
      if (state.nav === "catalogue") state.mode = "categories";
      paint();
      return;
    }
    if (target.hasAttribute("data-family")) {
      state.family = target.getAttribute("data-family");
      state.mode = "list";
      state.nav = "find";
      state.view = "results";
      paint();
      return;
    }
    if (target.hasAttribute("data-sort")) {
      var key = target.getAttribute("data-sort");
      state.sortDir = state.sortKey === key ? -state.sortDir : key === "mountName" || key === "partNumber" || key === "drawingNum" ? 1 : -1;
      state.sortKey = key;
      paint();
      return;
    }
    if (target.hasAttribute("data-open")) {
      state.mountId = Number(target.getAttribute("data-open"));
      state.view = "detail";
      paint();
      return;
    }
    if (target.hasAttribute("data-back")) {
      state.view = state.view === "send" ? (state.back || "detail") : "results";
      paint();
      return;
    }
    if (target.hasAttribute("data-send-list") || target.hasAttribute("data-send-one")) {
      state.back = target.hasAttribute("data-send-one") ? "detail" : "results";
      if (target.hasAttribute("data-send-one")) {
        state.picked = {};
        state.picked[state.mountId] = true;
      }
      state.view = "send";
      paint();
      return;
    }
    if (target.hasAttribute("data-again")) {
      state.kg = SAVED.kg;
      state.rpm = SAVED.rpm;
      state.mounts = SAVED.mounts;
      state.picked = {};
      state.family = "";
      state.view = "results";
      state.mode = "categories";
      state.nav = "find";
      state.sent = "";
      paint();
    }
  });

  root.addEventListener("submit", function (event) {
    var form = event.target;
    if (!form || !form.hasAttribute("data-send-form")) return;
    event.preventDefault();
    var dataForm = new FormData(form);
    var name = String(dataForm.get("name") || "").trim();
    var email = String(dataForm.get("email") || "").trim();
    if (!name) {
      state.alert = "Name is required";
      paint();
      return;
    }
    if (!email || email.indexOf("@") < 1) {
      state.alert = "Your e-mail address is required";
      paint();
      return;
    }
    if (!form.querySelector('[name="consent"]').checked) {
      state.alert = "Agree to receive communications before the result can be sent";
      paint();
      return;
    }
    var names = Object.keys(state.picked).filter(function (id) { return state.picked[id]; }).map(function (id) { return byId(Number(id)); }).filter(Boolean).map(label);
    state.sent = name + " at " + email + " gets " + names.join(", ") + (dataForm.get("copy") ? ", with a copy to Trelleborg." : ".");
    state.alert = "";
    state.view = "sent";
    paint();
  });

  fetch("/preview/mountfinder/search.json")
    .then(function (res) { return res.json(); })
    .then(function (json) {
      data = json;
      paint();
    })
    .catch(function () {
      root.innerHTML = "<p>The mount data did not load.</p>";
    });
})();
