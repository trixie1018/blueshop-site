// Dev-only sizing panel: hero image placement + a single shared process
// image size control. Delete this file and its <script> tag in index.html /
// products.html once you're happy with the framing — nothing else in the
// site depends on it.
(function () {
  const STORAGE_KEY = "blueshop-image-manager";

  const HERO_TRANSFORM_DEFAULTS = {
    "hero-left-x": -35, "hero-left-y": 0, "hero-left-scale": 1,
    "hero-right-x": 35, "hero-right-y": 0, "hero-right-scale": 1.4,
  };
  const PROCESS_SIZE_DEFAULT = 0.84;
  const BROWSE_HEIGHT_DEFAULT = 1.8;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) { return {}; }
  }
  function saveState(state) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  const state = loadState();

  function heroTransforms() {
    return Object.assign({}, HERO_TRANSFORM_DEFAULTS, state.heroTransforms || {});
  }
  function applyHeroTransform(side) {
    const t = heroTransforms();
    const x = t[`hero-${side}-x`], y = t[`hero-${side}-y`], s = t[`hero-${side}-scale`];
    document.documentElement.style.setProperty(`--hero-img-${side}-transform`, `translate(${x}%, ${y}px) scale(${s})`);
  }
  applyHeroTransform("left");
  applyHeroTransform("right");

  function processSize() {
    return state.processSize != null ? state.processSize : PROCESS_SIZE_DEFAULT;
  }
  function applyProcessSize() {
    document.documentElement.style.setProperty("--process-size-scale", processSize());
  }
  applyProcessSize();

  function browseHeight() {
    return state.browseHeight != null ? state.browseHeight : BROWSE_HEIGHT_DEFAULT;
  }
  function applyBrowseHeight() {
    document.documentElement.style.setProperty("--browse-card-height-scale", browseHeight());
  }
  applyBrowseHeight();

  // ---- UI ----
  const style = document.createElement("style");
  style.textContent = `
    #img-mgr { position: fixed; top: 0; right: 0; bottom: 0; width: 300px; max-width: 92vw;
      background: #14122e; color: #f2f1fb; font: 13px/1.4 system-ui, sans-serif; z-index: 9999;
      box-shadow: -4px 0 24px rgba(0,0,0,0.35); transform: translateX(100%); transition: transform 0.25s ease;
      display: flex; flex-direction: column; }
    #img-mgr.is-open { transform: translateX(0); }
    #img-mgr-toggle { position: fixed; top: 50%; right: 0; transform: translateY(-50%); z-index: 10000;
      background: #251ab2; color: #fff; border: none; padding: 10px 8px; border-radius: 8px 0 0 8px;
      cursor: pointer; font: 12px/1 system-ui, sans-serif; writing-mode: vertical-rl; }
    #img-mgr-scroll { overflow-y: auto; padding: 16px; flex: 1; }
    #img-mgr h2 { font-size: 15px; margin: 0 0 4px; }
    #img-mgr .im-note { opacity: 0.65; font-size: 11px; margin-bottom: 14px; }
    #img-mgr .im-group-title { font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em;
      opacity: 0.6; margin: 18px 0 8px; border-bottom: 1px solid rgba(255,255,255,0.12); padding-bottom: 4px; }
    #img-mgr .im-card { padding: 10px; border-radius: 8px;
      background: rgba(255,255,255,0.04); margin-bottom: 10px; }
    #img-mgr .im-label { font-size: 12px; font-weight: 600; margin-bottom: 6px; }
    #img-mgr .im-row { display: flex; justify-content: space-between; font-size: 10.5px; opacity: 0.7; margin-bottom: 2px; }
    #img-mgr input[type="range"] { width: 100%; height: 14px; margin-bottom: 6px; }
    #img-mgr-footer { padding: 12px 16px; border-top: 1px solid rgba(255,255,255,0.12); }
    #img-mgr-footer button { width: 100%; padding: 10px; border-radius: 6px; border: none;
      cursor: pointer; font: 12px/1 system-ui, sans-serif; font-weight: 600; background: #fffefa; color: #0b0836; }
    #im-toast { position: fixed; bottom: 76px; right: 16px; background: #0b0836; color: #fffefa;
      padding: 8px 14px; border-radius: 6px; font: 12px system-ui, sans-serif; z-index: 10001;
      opacity: 0; pointer-events: none; transition: opacity 0.2s ease; max-width: 280px; }
    #im-toast.show { opacity: 1; }
  `;
  document.head.appendChild(style);

  const toggle = document.createElement("button");
  toggle.id = "img-mgr-toggle";
  toggle.textContent = "SIZING";
  document.body.appendChild(toggle);

  const panel = document.createElement("div");
  panel.id = "img-mgr";
  panel.innerHTML = `
    <div id="img-mgr-scroll">
      <h2>Image sizing</h2>
      <p class="im-note">Hero image position/scale, one shared size for all 5 process images, and browse card height. Hit "Copy settings" when you're happy and paste it back into chat.</p>
    </div>
    <div id="img-mgr-footer">
      <button id="im-copy">Copy settings</button>
    </div>
    <div id="im-toast"></div>
  `;
  document.body.appendChild(panel);

  const scroll = panel.querySelector("#img-mgr-scroll");

  function buildSlider(container, labelText, get, set, min, max, step, unit) {
    const row = document.createElement("div");
    row.className = "im-row";
    const valueSpan = document.createElement("span");
    valueSpan.textContent = get() + unit;
    row.innerHTML = `<span>${labelText}</span>`;
    row.appendChild(valueSpan);
    const input = document.createElement("input");
    input.type = "range"; input.min = min; input.max = max; input.step = step;
    input.value = get();
    input.addEventListener("input", () => {
      const val = parseFloat(input.value);
      set(val);
      valueSpan.textContent = val + unit;
    });
    container.appendChild(row);
    container.appendChild(input);
  }

  // ---- Hero placement ----
  const heroTitle = document.createElement("div");
  heroTitle.className = "im-group-title";
  heroTitle.textContent = "Hero images — position & scale";
  scroll.appendChild(heroTitle);

  const heroCard = document.createElement("div");
  heroCard.className = "im-card";
  scroll.appendChild(heroCard);

  ["left", "right"].forEach((side) => {
    const label = document.createElement("div");
    label.className = "im-label";
    label.textContent = side === "left" ? "Left image" : "Right image";
    label.style.marginTop = side === "right" ? "12px" : "0";
    heroCard.appendChild(label);

    buildSlider(heroCard, "Horizontal offset",
      () => heroTransforms()[`hero-${side}-x`],
      (v) => { state.heroTransforms = Object.assign({}, heroTransforms(), { [`hero-${side}-x`]: v }); applyHeroTransform(side); saveState(state); },
      side === "left" ? -100 : -50, side === "left" ? 50 : 100, 1, "%");

    buildSlider(heroCard, "Vertical offset",
      () => heroTransforms()[`hero-${side}-y`],
      (v) => { state.heroTransforms = Object.assign({}, heroTransforms(), { [`hero-${side}-y`]: v }); applyHeroTransform(side); saveState(state); },
      -150, 150, 1, "px");

    buildSlider(heroCard, "Scale",
      () => heroTransforms()[`hero-${side}-scale`],
      (v) => { state.heroTransforms = Object.assign({}, heroTransforms(), { [`hero-${side}-scale`]: v }); applyHeroTransform(side); saveState(state); },
      0.5, 2, 0.02, "");
  });

  // ---- Process images: one shared width/height resize for all 5 ----
  const processTitle = document.createElement("div");
  processTitle.className = "im-group-title";
  processTitle.textContent = "Process images — size (all 5 at once)";
  scroll.appendChild(processTitle);

  const processCard = document.createElement("div");
  processCard.className = "im-card";
  scroll.appendChild(processCard);

  buildSlider(processCard, "Size",
    () => processSize(),
    (v) => { state.processSize = v; applyProcessSize(); saveState(state); },
    0.5, 1.6, 0.02, "x");

  // ---- Browse shirt cards: height only (width stays governed by the grid) ----
  const browseTitle = document.createElement("div");
  browseTitle.className = "im-group-title";
  browseTitle.textContent = "Browse cards — height";
  scroll.appendChild(browseTitle);

  const browseCard = document.createElement("div");
  browseCard.className = "im-card";
  scroll.appendChild(browseCard);

  buildSlider(browseCard, "Height",
    () => browseHeight(),
    (v) => { state.browseHeight = v; applyBrowseHeight(); saveState(state); },
    0.5, 1.8, 0.02, "x");

  toggle.addEventListener("click", () => panel.classList.toggle("is-open"));

  panel.querySelector("#im-copy").addEventListener("click", () => {
    const t = heroTransforms();
    const lines = [
      "HERO & PROCESS IMAGE SETTINGS",
      "=============================",
      "",
      "Hero image placement",
      `  left: translate(${t["hero-left-x"]}%, ${t["hero-left-y"]}px) scale(${t["hero-left-scale"]})`,
      `  right: translate(${t["hero-right-x"]}%, ${t["hero-right-y"]}px) scale(${t["hero-right-scale"]})`,
      "",
      "Process images size (all 5)",
      `  size: ${processSize().toFixed(2)}x`,
      "",
      "Browse cards height",
      `  height: ${browseHeight().toFixed(2)}x`,
      "",
    ];
    const text = lines.join("\n");
    const toast = panel.querySelector("#im-toast");
    const showToast = (msg) => { toast.textContent = msg; toast.classList.add("show"); setTimeout(() => toast.classList.remove("show"), 2200); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast("Copied — paste it in chat")).catch(() => window.prompt("Copy this:", text));
    } else {
      window.prompt("Copy this:", text);
    }
  });
})();
