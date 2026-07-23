// Dev-only tweak panel for the CSS custom properties listed under
// "ADJUSTABLE VALUES" in css/style.css. Delete this file and its <script>
// tag in index.html / products.html when you're done tuning and ready to
// ship — nothing else in the site depends on it.
(function () {
  const STORAGE_KEY = "blueshop-debug-panel-values";

  // [cssVar, label, input type, min, max, step, unit]
  const CONTROLS = [
    { group: "Buttons", vars: [
      ["--btn-padding-y", "Vertical padding", "range", 0.5, 2, 0.05, "em"],
    ]},
    { group: "Hero — left image", vars: [
      ["--hero-img-left-x", "Horizontal offset", "range", -100, 50, 1, "%"],
      ["--hero-img-left-y", "Vertical offset", "range", -100, 100, 1, "px"],
      ["--hero-img-left-scale", "Scale", "range", 0.5, 2, 0.05, ""],
    ]},
    { group: "Hero — right image", vars: [
      ["--hero-img-right-x", "Horizontal offset", "range", -50, 100, 1, "%"],
      ["--hero-img-right-y", "Vertical offset", "range", -100, 100, 1, "px"],
      ["--hero-img-right-scale", "Scale", "range", 0.5, 2, 0.05, ""],
    ]},
    { group: "Custom Products card", vars: [
      ["--custom-desc-margin-top", "Description top margin", "range", 0, 3, 0.1, "rem"],
    ]},
    { group: "Process steps", vars: [
      ["--process-text-size", "Text size", "range", 0.8, 2, 0.05, "rem"],
      ["--process-text-weight", "Text weight", "range", 300, 900, 100, ""],
    ]},
    { group: "Company section", vars: [
      ["--company-heading-gap", "Heading-to-paragraph gap", "range", 0, 4, 0.1, "rem"],
    ]},
    { group: "Badges & social icons", vars: [
      ["--social-badge-height", "Icon/badge height", "range", 24, 80, 2, "px"],
      ["--badge-row-padding", "Badge row padding", "range", 0, 3, 0.1, "rem"],
      ["--social-row-padding", "Social row padding", "range", 0, 3, 0.1, "rem"],
    ]},
    { group: "FAQ", vars: [
      ["--faq-answer-gap", "Question-answer gap", "range", 0, 2, 0.05, "rem"],
      ["--faq-question-weight", "Question weight", "range", 300, 900, 100, ""],
    ]},
    { group: "Footer contact", vars: [
      ["--footer-contact-text-weight", "Text weight", "range", 300, 900, 100, ""],
      ["--footer-contact-line-height", "Line height", "range", 1, 2.5, 0.05, ""],
    ]},
  ];

  // Hero transforms are stored as three separate pieces so they're easy to
  // drag around, then recombined into the single transform CSS var.
  const HERO_DEFAULTS = {
    "--hero-img-left-x": -35, "--hero-img-left-y": 0, "--hero-img-left-scale": 1,
    "--hero-img-right-x": 35, "--hero-img-right-y": 0, "--hero-img-right-scale": 1,
  };

  const root = document.documentElement;
  const rootStyle = getComputedStyle(root);

  function currentValue(cssVar) {
    if (cssVar in HERO_DEFAULTS) {
      const saved = loadSaved();
      if (saved && cssVar in saved) return saved[cssVar];
      return HERO_DEFAULTS[cssVar];
    }
    const raw = rootStyle.getPropertyValue(cssVar).trim();
    const num = parseFloat(raw);
    return Number.isNaN(num) ? 0 : num;
  }

  function loadSaved() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function saveAll(values) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(values)); } catch (e) {}
  }

  function applyHeroTransform(values, side) {
    const x = values[`--hero-img-${side}-x`];
    const y = values[`--hero-img-${side}-y`];
    const s = values[`--hero-img-${side}-scale`];
    root.style.setProperty(`--hero-img-${side}-transform`, `translate(${x}%, ${y}px) scale(${s})`);
  }

  const values = {};
  CONTROLS.flatMap((g) => g.vars).forEach(([cssVar]) => { values[cssVar] = currentValue(cssVar); });
  Object.keys(HERO_DEFAULTS).forEach((cssVar) => { values[cssVar] = currentValue(cssVar); });

  function applyAll() {
    CONTROLS.flatMap((g) => g.vars).forEach(([cssVar, , , , , , unit]) => {
      if (cssVar in HERO_DEFAULTS) return;
      root.style.setProperty(cssVar, values[cssVar] + unit);
    });
    applyHeroTransform(values, "left");
    applyHeroTransform(values, "right");
  }

  const saved = loadSaved();
  if (saved) Object.assign(values, saved);
  applyAll();

  // ---- UI ----
  const style = document.createElement("style");
  style.textContent = `
    #debug-panel { position: fixed; top: 0; right: 0; bottom: 0; width: 320px; max-width: 90vw;
      background: #14122e; color: #f2f1fb; font: 13px/1.4 system-ui, sans-serif; z-index: 9999;
      box-shadow: -4px 0 24px rgba(0,0,0,0.35); transform: translateX(100%); transition: transform 0.25s ease;
      display: flex; flex-direction: column; }
    #debug-panel.is-open { transform: translateX(0); }
    #debug-toggle { position: fixed; top: 50%; right: 0; transform: translateY(-50%); z-index: 10000;
      background: #251ab2; color: #fff; border: none; padding: 10px 8px; border-radius: 8px 0 0 8px;
      cursor: pointer; font: 12px/1 system-ui, sans-serif; writing-mode: vertical-rl; }
    #debug-panel-scroll { overflow-y: auto; padding: 16px; flex: 1; }
    #debug-panel h2 { font-size: 15px; margin: 0 0 4px; }
    #debug-panel .dp-note { opacity: 0.65; font-size: 11px; margin-bottom: 14px; }
    #debug-panel .dp-group { margin-bottom: 18px; }
    #debug-panel .dp-group h3 { font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em;
      opacity: 0.6; margin: 0 0 8px; border-bottom: 1px solid rgba(255,255,255,0.12); padding-bottom: 4px; }
    #debug-panel label { display: block; margin-bottom: 10px; }
    #debug-panel .dp-row { display: flex; justify-content: space-between; margin-bottom: 3px; }
    #debug-panel .dp-value { opacity: 0.75; font-variant-numeric: tabular-nums; }
    #debug-panel input[type="range"] { width: 100%; }
    #debug-panel-footer { padding: 12px 16px; border-top: 1px solid rgba(255,255,255,0.12);
      display: flex; gap: 8px; }
    #debug-panel-footer button { flex: 1; padding: 9px; border-radius: 6px; border: none;
      cursor: pointer; font: 12px/1 system-ui, sans-serif; font-weight: 600; }
    #dp-copy { background: #fffefa; color: #0b0836; }
    #dp-reset { background: transparent; color: #f2f1fb; border: 1px solid rgba(255,255,255,0.3) !important; }
    #dp-toast { position: fixed; bottom: 76px; right: 16px; background: #0b0836; color: #fffefa;
      padding: 8px 14px; border-radius: 6px; font: 12px system-ui, sans-serif; z-index: 10001;
      opacity: 0; pointer-events: none; transition: opacity 0.2s ease; }
    #dp-toast.show { opacity: 1; }
  `;
  document.head.appendChild(style);

  const toggle = document.createElement("button");
  toggle.id = "debug-toggle";
  toggle.textContent = "ADJUST";
  document.body.appendChild(toggle);

  const panel = document.createElement("div");
  panel.id = "debug-panel";
  panel.innerHTML = `
    <div id="debug-panel-scroll">
      <h2>Adjustment panel</h2>
      <p class="dp-note">Drag to tweak. Changes save automatically in this browser. When you're happy with it, hit "Copy settings" and paste the result back into chat.</p>
    </div>
    <div id="debug-panel-footer">
      <button id="dp-reset">Reset</button>
      <button id="dp-copy">Copy settings</button>
    </div>
    <div id="dp-toast">Copied to clipboard</div>
  `;
  document.body.appendChild(panel);

  const scroll = panel.querySelector("#debug-panel-scroll");
  CONTROLS.forEach(({ group, vars }) => {
    const groupEl = document.createElement("div");
    groupEl.className = "dp-group";
    const heading = document.createElement("h3");
    heading.textContent = group;
    groupEl.appendChild(heading);

    vars.forEach(([cssVar, label, type, min, max, step, unit]) => {
      const wrap = document.createElement("label");
      const row = document.createElement("div");
      row.className = "dp-row";
      const span = document.createElement("span");
      span.textContent = label;
      const valueSpan = document.createElement("span");
      valueSpan.className = "dp-value";
      valueSpan.textContent = values[cssVar] + unit;
      row.appendChild(span);
      row.appendChild(valueSpan);

      const input = document.createElement("input");
      input.type = type;
      input.min = min;
      input.max = max;
      input.step = step;
      input.value = values[cssVar];
      input.addEventListener("input", () => {
        values[cssVar] = parseFloat(input.value);
        valueSpan.textContent = values[cssVar] + unit;
        if (cssVar in HERO_DEFAULTS) {
          const side = cssVar.includes("left") ? "left" : "right";
          applyHeroTransform(values, side);
        } else {
          root.style.setProperty(cssVar, values[cssVar] + unit);
        }
        saveAll(values);
      });

      wrap.appendChild(row);
      wrap.appendChild(input);
      groupEl.appendChild(wrap);
    });
    scroll.appendChild(groupEl);
  });

  toggle.addEventListener("click", () => panel.classList.toggle("is-open"));

  panel.querySelector("#dp-reset").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  });

  panel.querySelector("#dp-copy").addEventListener("click", () => {
    const lines = [":root {"];
    CONTROLS.flatMap((g) => g.vars).forEach(([cssVar, , , , , , unit]) => {
      if (cssVar in HERO_DEFAULTS) return;
      lines.push(`  ${cssVar}: ${values[cssVar]}${unit};`);
    });
    lines.push(`  --hero-img-left-transform: translate(${values["--hero-img-left-x"]}%, ${values["--hero-img-left-y"]}px) scale(${values["--hero-img-left-scale"]});`);
    lines.push(`  --hero-img-right-transform: translate(${values["--hero-img-right-x"]}%, ${values["--hero-img-right-y"]}px) scale(${values["--hero-img-right-scale"]});`);
    lines.push("}");
    const text = lines.join("\n");
    const toast = panel.querySelector("#dp-toast");
    const showToast = () => { toast.classList.add("show"); setTimeout(() => toast.classList.remove("show"), 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showToast).catch(() => window.prompt("Copy this:", text));
    } else {
      window.prompt("Copy this:", text);
    }
  });
})();
