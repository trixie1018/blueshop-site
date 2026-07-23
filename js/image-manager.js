// Dev-only image manager: lets the client preview their own photos in place
// of the placeholders, nudge zoom/position per photo, then export a manifest
// of what to hand back to Claude. Delete this file and its <script> tag in
// index.html / products.html once every real image is in and confirmed —
// nothing else in the site depends on it.
(function () {
  const STORAGE_KEY = "blueshop-image-manager";

  // Slots where the image sits in a fixed-ratio crop box (category cards,
  // hero art, custom card, process steps, product cards) — these get
  // zoom + position sliders. Everything else (icons, logo, size charts)
  // just gets upload + live preview.
  const PHOTO_SLOTS = [
    ["hero-left", "assets/images/hero-left.png", "Hero — left image"],
    ["hero-right", "assets/images/hero-right.png", "Hero — right image"],
    ["menswear", "assets/images/menswear.svg", "Menswear photo (category card)"],
    ["womenswear", "assets/images/womenswear.svg", "Womenswear photo (category card)"],
    ["childrenswear", "assets/images/childrenswear.svg", "Childrenswear photo (category card)"],
    ["custom-model", "assets/images/custom-model.svg", "Custom Products — model photo"],
    ["process-1", "assets/images/process-1.png", "Our Process — step 1 (Choose Fabric & Color)"],
    ["process-2", "assets/images/process-2.png", "Our Process — step 2 (Send Size & Design)"],
    ["process-3", "assets/images/process-3.png", "Our Process — step 3 (Receive & Approve Mock-up)"],
    ["process-4", "assets/images/process-4.png", "Our Process — step 4 (Down Payment)"],
    ["process-5", "assets/images/process-5.png", "Our Process — step 5 (Get Custom Apparel)"],
    ["product-1", "assets/images/product-1.svg", "Products page — photo 1"],
    ["product-2", "assets/images/product-2.svg", "Products page — photo 2"],
    ["product-3", "assets/images/product-3.svg", "Products page — photo 3"],
    ["product-4", "assets/images/product-4.svg", "Products page — photo 4"],
  ];

  const SIMPLE_SLOTS = [
    ["logo", "assets/icons/logo.png", "Blue Shop logo mark"],
    ["mens-size-chart", "assets/images/mens-size-chart.svg", "FAQ — men's size chart"],
    ["womens-size-chart", "assets/images/womens-size-chart.svg", "FAQ — women's size chart"],
    ["badge-shopee", "assets/icons/badge-shopee.png", "Shopee badge"],
    ["badge-lazada", "assets/icons/badge-lazada.png", "Lazada badge"],
    ["viber", "assets/icons/viber.png", "Viber icon (footer \"Message us!\")"],
    ["tiktok", "assets/icons/tiktok.png", "TikTok icon (social rows)"],
    ["gmail", "assets/icons/gmail.png", "Gmail icon (footer \"Email us!\")"],
    ["googlemaps", "assets/icons/googlemaps.png", "Google Maps icon (footer location)"],
  ];

  // Hero-art boxes are also positioned/scaled as a whole against the
  // viewport edge (independent of the zoom/pan inside the crop box above).
  const HERO_TRANSFORM_DEFAULTS = {
    "hero-left-x": -35, "hero-left-y": 0, "hero-left-scale": 1,
    "hero-right-x": 35, "hero-right-y": 0, "hero-right-scale": 1,
  };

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

  function applyPhotoAdjust(slot) {
    const s = state[slot] || {};
    const scale = s.scale != null ? s.scale : 1;
    const posX = s.posX != null ? s.posX : 50;
    const posY = s.posY != null ? s.posY : 50;
    document.querySelectorAll(`[data-slot="${slot}"]`).forEach((img) => {
      img.style.setProperty("--img-scale", scale);
      img.style.setProperty("--img-pos", `${posX}% ${posY}%`);
    });
  }

  function applyUpload(slot, file) {
    if (!file) return;
    const url = URL.createObjectURL(file);
    document.querySelectorAll(`[data-slot="${slot}"]`).forEach((img) => { img.src = url; });
    state[slot] = Object.assign({}, state[slot], { fileName: file.name });
    saveState(state);
  }

  PHOTO_SLOTS.forEach(([slot]) => applyPhotoAdjust(slot));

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

  // ---- UI ----
  const style = document.createElement("style");
  style.textContent = `
    #img-mgr { position: fixed; top: 0; right: 0; bottom: 0; width: 360px; max-width: 92vw;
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
    #img-mgr .im-card { display: flex; gap: 10px; padding: 10px; border-radius: 8px;
      background: rgba(255,255,255,0.04); margin-bottom: 10px; }
    #img-mgr .im-thumb { width: 52px; height: 52px; border-radius: 6px; object-fit: cover; flex-shrink: 0;
      background: rgba(255,255,255,0.08); }
    #img-mgr .im-body { flex: 1; min-width: 0; }
    #img-mgr .im-label { font-size: 12px; font-weight: 600; margin-bottom: 2px; }
    #img-mgr .im-path { font-family: ui-monospace, monospace; font-size: 10px; opacity: 0.55;
      word-break: break-all; margin-bottom: 6px; }
    #img-mgr .im-filename { font-size: 10.5px; opacity: 0.8; margin-top: 4px; }
    #img-mgr input[type="file"] { font-size: 10.5px; width: 100%; color: #f2f1fb; }
    #img-mgr .im-sliders { margin-top: 8px; }
    #img-mgr .im-row { display: flex; justify-content: space-between; font-size: 10.5px; opacity: 0.7; margin-bottom: 2px; }
    #img-mgr input[type="range"] { width: 100%; height: 14px; }
    #img-mgr-footer { padding: 12px 16px; border-top: 1px solid rgba(255,255,255,0.12); }
    #img-mgr-footer button { width: 100%; padding: 10px; border-radius: 6px; border: none;
      cursor: pointer; font: 12px/1 system-ui, sans-serif; font-weight: 600; background: #fffefa; color: #0b0836; }
    #im-toast { position: fixed; bottom: 76px; right: 16px; background: #0b0836; color: #fffefa;
      padding: 8px 14px; border-radius: 6px; font: 12px system-ui, sans-serif; z-index: 10001;
      opacity: 0; pointer-events: none; transition: opacity 0.2s ease; max-width: 300px; }
    #im-toast.show { opacity: 1; }
  `;
  document.head.appendChild(style);

  const toggle = document.createElement("button");
  toggle.id = "img-mgr-toggle";
  toggle.textContent = "IMAGES";
  document.body.appendChild(toggle);

  const panel = document.createElement("div");
  panel.id = "img-mgr";
  panel.innerHTML = `
    <div id="img-mgr-scroll">
      <h2>Image manager</h2>
      <p class="im-note">Choose a file under each item to preview it live on the page right now. Drag Zoom/Position to frame photos. When you're done, hit "Copy image list" below and paste it back into chat — then drag the matching files into this project's <code>assets/images/</code> or <code>assets/icons/</code> folder.</p>
    </div>
    <div id="img-mgr-footer">
      <button id="im-copy">Copy image list</button>
    </div>
    <div id="im-toast"></div>
  `;
  document.body.appendChild(panel);

  const scroll = panel.querySelector("#img-mgr-scroll");

  function findCurrentSrc(slot) {
    const el = document.querySelector(`[data-slot="${slot}"]`);
    return el ? el.getAttribute("src") : "";
  }

  function buildCard(slot, path, label, isPhoto) {
    const card = document.createElement("div");
    card.className = "im-card";

    const thumb = document.createElement("img");
    thumb.className = "im-thumb";
    const currentSrc = findCurrentSrc(slot);
    if (currentSrc) thumb.src = currentSrc;

    const body = document.createElement("div");
    body.className = "im-body";

    const labelEl = document.createElement("div");
    labelEl.className = "im-label";
    labelEl.textContent = label + (currentSrc ? "" : " (not on this page)");

    const pathEl = document.createElement("div");
    pathEl.className = "im-path";
    pathEl.textContent = path;

    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = "image/*";

    const fileNameEl = document.createElement("div");
    fileNameEl.className = "im-filename";
    const saved = state[slot];
    fileNameEl.textContent = saved && saved.fileName ? `Selected: ${saved.fileName}` : "";

    fileInput.addEventListener("change", () => {
      const file = fileInput.files[0];
      if (!file) return;
      applyUpload(slot, file);
      thumb.src = URL.createObjectURL(file);
      fileNameEl.textContent = `Selected: ${file.name}`;
    });

    body.appendChild(labelEl);
    body.appendChild(pathEl);
    body.appendChild(fileInput);
    body.appendChild(fileNameEl);

    if (isPhoto) {
      const sliders = document.createElement("div");
      sliders.className = "im-sliders";

      const s = state[slot] || {};
      const zoomRow = document.createElement("div");
      zoomRow.className = "im-row";
      zoomRow.innerHTML = `<span>Zoom</span><span class="im-zoom-val">${(s.scale || 1).toFixed(2)}x</span>`;
      const zoom = document.createElement("input");
      zoom.type = "range"; zoom.min = 1; zoom.max = 2; zoom.step = 0.02;
      zoom.value = s.scale != null ? s.scale : 1;

      const posRow = document.createElement("div");
      posRow.className = "im-row";
      posRow.innerHTML = `<span>Position</span><span class="im-pos-val">${s.posX != null ? s.posX : 50}%, ${s.posY != null ? s.posY : 50}%</span>`;
      const posX = document.createElement("input");
      posX.type = "range"; posX.min = 0; posX.max = 100; posX.step = 1;
      posX.value = s.posX != null ? s.posX : 50;
      const posY = document.createElement("input");
      posY.type = "range"; posY.min = 0; posY.max = 100; posY.step = 1;
      posY.value = s.posY != null ? s.posY : 50;

      function updatePhoto() {
        state[slot] = Object.assign({}, state[slot], {
          scale: parseFloat(zoom.value), posX: parseFloat(posX.value), posY: parseFloat(posY.value),
        });
        zoomRow.querySelector(".im-zoom-val").textContent = parseFloat(zoom.value).toFixed(2) + "x";
        posRow.querySelector(".im-pos-val").textContent = `${posX.value}%, ${posY.value}%`;
        applyPhotoAdjust(slot);
        saveState(state);
      }
      zoom.addEventListener("input", updatePhoto);
      posX.addEventListener("input", updatePhoto);
      posY.addEventListener("input", updatePhoto);

      sliders.appendChild(zoomRow);
      sliders.appendChild(zoom);
      sliders.appendChild(posRow);
      sliders.appendChild(posX);
      sliders.appendChild(posY);
      body.appendChild(sliders);
    }

    card.appendChild(thumb);
    card.appendChild(body);
    return card;
  }

  function buildHeroSlider(labelText, key, min, max, step, unit) {
    const row = document.createElement("label");
    const head = document.createElement("div");
    head.className = "im-row";
    const valueSpan = document.createElement("span");
    const t = heroTransforms();
    valueSpan.textContent = t[key] + unit;
    head.innerHTML = `<span>${labelText}</span>`;
    head.appendChild(valueSpan);
    const input = document.createElement("input");
    input.type = "range"; input.min = min; input.max = max; input.step = step;
    input.value = t[key];
    input.addEventListener("input", () => {
      const val = parseFloat(input.value);
      state.heroTransforms = Object.assign({}, heroTransforms(), { [key]: val });
      valueSpan.textContent = val + unit;
      const side = key.includes("left") ? "left" : "right";
      applyHeroTransform(side);
      saveState(state);
    });
    row.appendChild(head);
    row.appendChild(input);
    return row;
  }

  const heroTitle = document.createElement("div");
  heroTitle.className = "im-group-title";
  heroTitle.textContent = "Hero image placement (critical)";
  scroll.appendChild(heroTitle);

  const heroCard = document.createElement("div");
  heroCard.className = "im-card im-hero-card";
  heroCard.innerHTML = `<p class="im-note" style="margin:0 0 8px;">These two images bleed off the viewport edge on purpose — use these to control exactly how far and where. (Zoom/position for what's visible *inside* each image is in the "Hero — left/right image" cards below.)</p>`;
  const heroLeftLabel = document.createElement("div");
  heroLeftLabel.className = "im-label";
  heroLeftLabel.textContent = "Left image box";
  heroCard.appendChild(heroLeftLabel);
  heroCard.appendChild(buildHeroSlider("Horizontal offset", "hero-left-x", -100, 50, 1, "%"));
  heroCard.appendChild(buildHeroSlider("Vertical offset", "hero-left-y", -150, 150, 1, "px"));
  heroCard.appendChild(buildHeroSlider("Scale", "hero-left-scale", 0.5, 2, 0.02, ""));
  const heroRightLabel = document.createElement("div");
  heroRightLabel.className = "im-label";
  heroRightLabel.style.marginTop = "10px";
  heroRightLabel.textContent = "Right image box";
  heroCard.appendChild(heroRightLabel);
  heroCard.appendChild(buildHeroSlider("Horizontal offset", "hero-right-x", -50, 100, 1, "%"));
  heroCard.appendChild(buildHeroSlider("Vertical offset", "hero-right-y", -150, 150, 1, "px"));
  heroCard.appendChild(buildHeroSlider("Scale", "hero-right-scale", 0.5, 2, 0.02, ""));
  scroll.appendChild(heroCard);

  const photoTitle = document.createElement("div");
  photoTitle.className = "im-group-title";
  photoTitle.textContent = "Photos (zoom + position adjustable)";
  scroll.appendChild(photoTitle);
  PHOTO_SLOTS.forEach(([slot, path, label]) => scroll.appendChild(buildCard(slot, path, label, true)));

  const iconTitle = document.createElement("div");
  iconTitle.className = "im-group-title";
  iconTitle.textContent = "Icons & logo (upload only)";
  scroll.appendChild(iconTitle);
  SIMPLE_SLOTS.forEach(([slot, path, label]) => scroll.appendChild(buildCard(slot, path, label, false)));

  toggle.addEventListener("click", () => panel.classList.toggle("is-open"));

  panel.querySelector("#im-copy").addEventListener("click", () => {
    const t = heroTransforms();
    const lines = [
      "IMAGE UPLOAD LIST", "=================", "",
      "Hero image placement",
      `  left: translate(${t["hero-left-x"]}%, ${t["hero-left-y"]}px) scale(${t["hero-left-scale"]})`,
      `  right: translate(${t["hero-right-x"]}%, ${t["hero-right-y"]}px) scale(${t["hero-right-scale"]})`,
      "",
    ];
    const allSlots = PHOTO_SLOTS.concat(SIMPLE_SLOTS);
    allSlots.forEach(([slot, path, label]) => {
      const s = state[slot] || {};
      lines.push(label);
      lines.push(`  target path: ${path}`);
      lines.push(`  your file: ${s.fileName || "(not yet chosen)"}`);
      if (s.scale != null || s.posX != null) {
        lines.push(`  zoom: ${(s.scale || 1).toFixed(2)}x, position: ${s.posX != null ? s.posX : 50}% ${s.posY != null ? s.posY : 50}%`);
      }
      lines.push("");
    });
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
