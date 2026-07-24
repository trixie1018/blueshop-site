// Dev-only panel for repositioning/scaling the LEFT hero image only.
// Delete this file and its <script> tag in index.html / products.html
// once you're happy with the placement — nothing else depends on it.
(function () {
  const STORAGE_KEY = "blueshop-hero-left-panel";
  const DEFAULTS = { x: -35, y: 0, scale: 1 };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? Object.assign({}, DEFAULTS, JSON.parse(raw)) : Object.assign({}, DEFAULTS);
    } catch (e) { return Object.assign({}, DEFAULTS); }
  }
  function saveState(state) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  const state = loadState();

  function apply() {
    document.documentElement.style.setProperty(
      "--hero-img-left-transform",
      `translate(${state.x}%, ${state.y}px) scale(${state.scale})`
    );
  }
  apply();

  const style = document.createElement("style");
  style.textContent = `
    #hero-panel { position: fixed; top: 0; right: 0; bottom: 0; width: 280px; max-width: 90vw;
      background: #14122e; color: #f2f1fb; font: 13px/1.4 system-ui, sans-serif; z-index: 9999;
      box-shadow: -4px 0 24px rgba(0,0,0,0.35); transform: translateX(100%); transition: transform 0.25s ease;
      display: flex; flex-direction: column; }
    #hero-panel.is-open { transform: translateX(0); }
    #hero-panel-toggle { position: fixed; top: 50%; right: 0; transform: translateY(-50%); z-index: 10000;
      background: #251ab2; color: #fff; border: none; padding: 10px 8px; border-radius: 8px 0 0 8px;
      cursor: pointer; font: 12px/1 system-ui, sans-serif; writing-mode: vertical-rl; }
    #hero-panel-scroll { padding: 16px; flex: 1; }
    #hero-panel h2 { font-size: 15px; margin: 0 0 4px; }
    #hero-panel .hp-note { opacity: 0.65; font-size: 11px; margin-bottom: 14px; }
    #hero-panel .hp-row { display: flex; justify-content: space-between; font-size: 10.5px; opacity: 0.7; margin-bottom: 2px; }
    #hero-panel input[type="range"] { width: 100%; height: 14px; margin-bottom: 12px; }
    #hero-panel-footer { padding: 12px 16px; border-top: 1px solid rgba(255,255,255,0.12); }
    #hero-panel-footer button { width: 100%; padding: 10px; border-radius: 6px; border: none;
      cursor: pointer; font: 12px/1 system-ui, sans-serif; font-weight: 600; background: #fffefa; color: #0b0836; }
    #hp-toast { position: fixed; bottom: 76px; right: 16px; background: #0b0836; color: #fffefa;
      padding: 8px 14px; border-radius: 6px; font: 12px system-ui, sans-serif; z-index: 10001;
      opacity: 0; pointer-events: none; transition: opacity 0.2s ease; }
    #hp-toast.show { opacity: 1; }
  `;
  document.head.appendChild(style);

  const toggle = document.createElement("button");
  toggle.id = "hero-panel-toggle";
  toggle.textContent = "HERO";
  document.body.appendChild(toggle);

  const panel = document.createElement("div");
  panel.id = "hero-panel";
  panel.innerHTML = `
    <div id="hero-panel-scroll">
      <h2>Left hero image</h2>
      <p class="hp-note">Position & scale for the left hero image only. Hit "Copy settings" when happy and paste it back into chat.</p>
      <div class="hp-row"><span>Horizontal offset</span><span id="hp-x-val">${state.x}%</span></div>
      <input type="range" id="hp-x" min="-100" max="50" step="1" value="${state.x}">
      <div class="hp-row"><span>Vertical offset</span><span id="hp-y-val">${state.y}px</span></div>
      <input type="range" id="hp-y" min="-150" max="150" step="1" value="${state.y}">
      <div class="hp-row"><span>Scale</span><span id="hp-scale-val">${state.scale}</span></div>
      <input type="range" id="hp-scale" min="0.5" max="2" step="0.02" value="${state.scale}">
    </div>
    <div id="hero-panel-footer">
      <button id="hp-copy">Copy settings</button>
    </div>
    <div id="hp-toast">Copied — paste it in chat</div>
  `;
  document.body.appendChild(panel);

  toggle.addEventListener("click", () => panel.classList.toggle("is-open"));

  function wire(id, key, unit, valId) {
    const input = panel.querySelector("#" + id);
    const valSpan = panel.querySelector("#" + valId);
    input.addEventListener("input", () => {
      state[key] = parseFloat(input.value);
      valSpan.textContent = state[key] + unit;
      apply();
      saveState(state);
    });
  }
  wire("hp-x", "x", "%", "hp-x-val");
  wire("hp-y", "y", "px", "hp-y-val");
  wire("hp-scale", "scale", "", "hp-scale-val");

  panel.querySelector("#hp-copy").addEventListener("click", () => {
    const text = `--hero-img-left-transform: translate(${state.x}%, ${state.y}px) scale(${state.scale});`;
    const toast = panel.querySelector("#hp-toast");
    const showToast = () => { toast.classList.add("show"); setTimeout(() => toast.classList.remove("show"), 1800); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showToast).catch(() => window.prompt("Copy this:", text));
    } else {
      window.prompt("Copy this:", text);
    }
  });
})();
