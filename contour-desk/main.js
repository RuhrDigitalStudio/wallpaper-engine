(() => {
  "use strict";

  const Art = window.ContourArt;
  const Copy = window.ContourDisplay;
  const SettingsUI = window.SettingsUI;
  const byId = id => document.getElementById(id);
  const layer = byId("settings-layer");
  const dialog = byId("settings");
  const panel = byId("panel");
  const nav = byId("sections");
  const dock = byId("dock");
  const trigger = byId("open-settings");
  const displayNode = byId("display");
  const artCanvas = byId("art");
  const renderer = Art.create(artCanvas);
  const display = Copy.create(displayNode);
  const previewOnly = new URLSearchParams(location.search).has("preview");
  const mediaMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let reducedMotion = mediaMotion.matches;

  const registry = Object.keys(Art.palettes);
  const layoutKeys = Object.keys(Art.layouts);
  const formats = ["auto", "16:9", "21:9", "32:9", "9:16"];
  const families = ["cool", "warm", "muted", "contrast", "night"];
  const customKeys = registry.concat("custom");
  const storageKey = "contour-desk.settings.v1";
  const playbackKey = storageKey + ".playback";
  const textLimits = { headline: 100, caption: 72, note: 90 };
  const profileLimit = { eco: 24, balanced: 60, detail: 60 };
  const frameRates = ["auto", "12", "18", "24", "30", "45", "60"];
  const cycleCurves = { smooth: "Smooth", linear: "Linear", "ease-in": "Ease in", "ease-out": "Ease out" };
  const defaults = {
    layout: "contour", aspect: "auto", independentLines: true, grid: true, gridOpacity: .16,
    lineColorMode: "palette", lineColor: "#bfe5ff", lineOpacity: 1, lineWeight: 1, surfaceShade: 1, solidContours: false,
    gridWave: false, gridWavePattern: "single", gridWaveWrap: true, gridWaveSpeed: 1, gridWaveStrength: .6, gridWaveAngle: 35, gridWaveSize: 2,
    marker: "none", markerSpacing: 42, markerSize: 4, markerOpacity: .64, markerColor: "#a7e8d7",
    palette: "fjord", customColors: ["#10232b", "#326765", "#8bddc8"], solidColor: "#132a35",
    cycleMode: "blend", cycleCurve: "smooth", cycleMinutes: 30, fadeSeconds: 3, cycleScope: "all", playlist: ["fjord", ...registry.filter(k => k !== "fjord").slice(0, 4)],
    language: "en", clockMode: "hover", clockFormat: "auto", ampm: true, seconds: false, date: false,
    phrase: "focus", headline: "", caption: "", note: "", textScale: 1, ink: "#eef8f3", placement: "left",
    oled: true, oledPixels: 4, oledInterval: 1, theme: "glass", anchor: "top", autoHide: true, hideAfter: 6,
    quality: "balanced", frameRate: "auto", artScale: 1, drift: .38, motionStyle: "drift", motionSpeed: 1
  };
  const enums = {
    layout: layoutKeys, aspect: formats, marker: ["none", "plus", "diagonal", "rings"],
    palette: customKeys.concat("solid"), cycleMode: ["fixed", "step", "blend"], cycleCurve: Object.keys(cycleCurves),
    cycleScope: ["all", ...families, "custom"], language: ["auto", ...Object.keys(Copy.languages)],
    clockMode: ["off", "hover", "click", "always"], clockFormat: ["auto", "12", "24"],
    phrase: ["focus", "space", "pace", "quiet", "step"], placement: ["left", "center", "right"],
    theme: ["dark", "light", "glass"], anchor: ["top", "bottom"], quality: Object.keys(profileLimit),
    frameRate: frameRates, gridWavePattern: ["single", "double"],
    motionStyle: ["drift", "reverse", "breathe", "still"], lineColorMode: ["palette", "custom"]
  };
  const ranges = {
    gridOpacity: [0, 1], gridWaveSpeed: [.25, 3], gridWaveStrength: [.1, 1], gridWaveAngle: [0, 359], gridWaveSize: [1, 5],
    markerOpacity: [0, 1], markerSize: [2, 16], markerSpacing: [20, 200],
    cycleMinutes: [1, 480], fadeSeconds: [.5, 20], textScale: [.65, 1.55], oledPixels: [2, 8], oledInterval: [1, 10],
    hideAfter: [2, 30], artScale: [.4, 1.25], drift: [0, 1], motionSpeed: [.25, 3],
    lineOpacity: [0, 1], lineWeight: [.5, 2.5], surfaceShade: [0, 2]
  };
  const integral = new Set(["gridWaveAngle", "gridWaveSize", "markerSize", "markerSpacing", "cycleMinutes", "oledPixels", "oledInterval", "hideAfter"]);
  const textKeys = new Set(Object.keys(textLimits));
  const appearanceKeys = ["lineColorMode","lineColor","lineOpacity","lineWeight","surfaceShade","solidContours"];
  const surfaceKeys = ["layout","aspect","independentLines","grid","gridOpacity","gridWave","gridWavePattern",
    "gridWaveWrap","gridWaveSpeed","gridWaveStrength","gridWaveAngle","gridWaveSize",
    "marker","markerSpacing","markerSize","markerOpacity","markerColor",...appearanceKeys];
  const geometryChanges = new Set(["layout","aspect","grid","gridWave","gridWavePattern","marker","solidContours","lineColorMode"]);
  function restoreSurface(keys) {
    patch(Object.fromEntries(keys.map(key => [key,defaults[key]])),"reset");
  }
  const colorKeys = new Set(["ink", "markerColor", "solidColor", "lineColor"]);
  const sectionIcons = { surface: "surface", colors: "palette", clock: "clock", texts: "text", general: "display" };
  const subpages = {
    surface: [["composition", "Composition", "layout"], ["artwork", "Artwork", "image"], ["appearance", "Appearance", "contrast"], ["grid", "Grid", "grid"], ["wave", "Grid Wave", "wave"]],
    colors: [["palettes", "Palettes", "palette"], ["timing", "Timing", "clock"], ["order", "Palette order", "repeat"], ["playlist", "Playlist", "grip"]],
    clock: [["visibility", "Visibility", "calendar"], ["format", "Time format", "clock"]],
    texts: [["content", "Content", "text"], ["style", "Style", "layout"], ["templates", "Templates", "save"]],
    general: [["panel", "Panel", "settings"], ["performance", "Performance", "motion"], ["oled", "OLED", "shield"], ["language", "Language", "language"]]
  };
  const subpageBySection = Object.fromEntries(Object.entries(subpages).map(([section, [[first]]]) => [section, first]));
  const controlIcons = {
    layout: "image", aspect: "ratio", independentLines: "layout",
    lineColorMode: "palette", lineOpacity: "sliders", lineWeight: "sliders", surfaceShade: "contrast", solidContours: "surface",
    grid: "grid", gridOpacity: "grid", gridWave: "wave", gridWaveWrap: "repeat", gridWavePattern: "wave",
    gridWaveSpeed: "motion", gridWaveStrength: "sliders", gridWaveAngle: "wave", gridWaveSize: "grid",
    marker: "crosshair", markerSize: "crosshair", markerSpacing: "grid", markerOpacity: "sliders",
    cycleMode: "repeat", cycleCurve: "wave", cycleMinutes: "clock", fadeSeconds: "wave", cycleScope: "palette",
    clockMode: "clock", clockFormat: "clock", date: "calendar", seconds: "clock",
    placement: "layout", textScale: "sliders", language: "language",
    theme: "glass", anchor: "ratio", autoHide: "pause", hideAfter: "clock",
    quality: "display", frameRate: "motion", artScale: "ratio", drift: "wave", motionSpeed: "motion", motionStyle: "motion",
    oled: "shield", oledPixels: "grid", oledInterval: "clock"
  };
  const optionIcons = {
    layout: { contour: "surface", tide: "wave", prism: "layout", atlas: "grid" },
    cycleMode: { fixed: "pause", step: "skip", blend: "wave" },
    theme: { glass: "glass", dark: "moon", light: "sun" },
    anchor: { top: "up", bottom: "down" },
    clockMode: { off: "pause", always: "clock" }
  };
  const hex = v => typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v);
  const rgb = color => [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
  const asHex = color => "#" + color.map(x => Math.round(x).toString(16).padStart(2, "0")).join("");
  function clean(source) {
    const result = {};
    for (const [k, fallback] of Object.entries(defaults)) {
      const v = source[k];
      if (enums[k]) result[k] = enums[k].includes(v) ? v : fallback;
      else if (ranges[k]) {
        const [low, high] = ranges[k];
        const n = Number.isFinite(v) ? Math.min(high, Math.max(low, v)) : fallback;
        result[k] = integral.has(k) ? Math.round(n) : n;
      } else if (typeof fallback === "boolean") result[k] = typeof v === "boolean" ? v : fallback;
      else if (textKeys.has(k)) result[k] = typeof v === "string" ? Copy.limitText(v, textLimits[k]) : "";
      else if (colorKeys.has(k)) result[k] = hex(v) ? v : fallback;
      else if (k === "customColors") result[k] = Array.isArray(v) && v.length === 3 && v.every(hex) ? v.slice() : fallback.slice();
      else if (k === "playlist") {
        const valid = Array.isArray(v) ? [...new Set(v.filter(x => customKeys.includes(x)))] : [];
        result[k] = valid.length ? valid : fallback.slice();
      }
    }
    return result;
  }
  function load() {
    if (previewOnly) return clean(defaults);
    try { return clean(JSON.parse(localStorage.getItem(storageKey) || "{}") || {}); }
    catch (error) { return clean(defaults); }
  }
  let state = load();
  function t(en,de) {
    if (typeof en !== "string") return en;
    const language = Copy.languageId(Copy.locale(state));
    if (language === "de" && de) return de;
    const key = en.trim();
    const table = window.ContourLocale?.[language];
    return table && Object.hasOwn(table,key) ? en.replace(key,() => table[key]) : en;
  }
  let saveTimer = 0;
  function save() {
    clearTimeout(saveTimer);
    if (previewOnly) return;
    try { localStorage.setItem(storageKey, JSON.stringify(state)); }
    catch (error) { /* The wallpaper also works without storage. */ }
  }
  function saveLater() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { save(); savePlayback(); }, 160);
  }
  window.addEventListener("pagehide", () => { save(); savePlayback(); });

  let page = "surface", subpanel, cycleStatus = null, renderInfo = null;
  let colorFamily = Art.palettes[state.palette]?.family || "custom";
  let playlistFamily = colorFamily, playlistView = "order", playlistPage = 0;
  const playlistPageSize = 5;
  let enginePause = false, fps = 0, paintTimer = 0, frame = 0, dirty = true;
  let runningFrom = performance.now(), suspended = null, nextPaint = 0;
  const artClock = { origin: 0, elapsed: 0 }, waveClock = { origin: 0, elapsed: 0 };
  let epoch = 0, startPalette = state.palette, lastScene = null, statusAt = -1;
  let paletteTransition = null;
  const paletteLab = new Map();

  function toLab(color) {
    if (paletteLab.has(color)) return paletteLab.get(color);
    const [r,g,b] = rgb(color).map(channel => {
      const t = channel/255;
      return t <= .04045 ? t/12.92 : ((t+.055)/1.055)**2.4;
    });
    const l = Math.cbrt(.4122214708*r + .5363325363*g + .0514459929*b);
    const m = Math.cbrt(.2119034982*r + .6806995451*g + .1073969566*b);
    const s = Math.cbrt(.0883024619*r + .2817188376*g + .6299787005*b);
    const lab = [
      .2104542553*l + .793617785*m - .0040720468*s,
      1.9779984951*l - 2.428592205*m + .4505937099*s,
      .0259040371*l + .7827717662*m - .808675766*s
    ];
    // Custom colors can change on every color-picker event.
    if (paletteLab.size >= 256) paletteLab.clear();
    paletteLab.set(color,lab);
    return lab;
  }
  function fromLab([light, a, b]) {
    const l = (light + .3963377774*a + .2158037573*b)**3;
    const m = (light - .1055613458*a - .0638541728*b)**3;
    const s = (light - .0894841775*a - 1.291485548*b)**3;
    return asHex([
      4.0767416621*l - 3.3077115913*m + .2309699292*s,
      -1.2684380046*l + 2.6097574011*m - .3413193965*s,
      -.0041960863*l - .7034186147*m + 1.707614701*s
    ].map(channel => {
      const t = Math.max(0,Math.min(1,channel));
      return 255*(t <= .0031308 ? 12.92*t : 1.055*t**(1/2.4)-.055);
    }));
  }
  function blendColors(from, to, amount) {
    if (amount <= 0) return from;
    if (amount >= 1) return to;
    return from.map((color,i) => {
      if (color === to[i]) return color;
      const a = toLab(color), b = toLab(to[i]);
      return fromLab(a.map((value,j) => value+(b[j]-value)*amount));
    });
  }
  function fadeFrom(colors, stamp = time()) {
    paletteTransition = colors ? { colors, stamp, duration: state.fadeSeconds*1000 } : null;
  }
  let oledTimer = 0, oledIndex = 0, oledDue = null, shift = [0, 0];
  let shiftFrom = shift, shiftStart = null, checkpointAt = -Infinity;
  const shiftDuration = 1600;
  const offsets = [[0, 0], [1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, -1], [-1, 1], [1, -1]];
  const paletteKeys = () => {
    if (state.cycleScope === "custom") return state.playlist;
    if (state.cycleScope === "all") return registry;
    return registry.filter(key => Art.palettes[key].family === state.cycleScope);
  };
  const paletteColors = key => key === "custom" ? state.customColors : key === "solid" ? Array(3).fill(state.solidColor) : Art.palettes[key].colors;
  function nameOf(key) {
    if (key === "custom") return t("Custom colors", "Eigene Farben");
    if (key === "solid") return t("Solid color", "Vollfarbe");
    const p = Art.palettes[key];
    return t(p.en, p.de);
  }
  const paused = () => enginePause || document.hidden;
  const contoursVisible = () => state.palette !== "solid" || state.solidContours;
  const motion = () => reducedMotion || state.motionStyle === "still" || !state.lineOpacity || !contoursVisible() ? 0 : state.drift;
  const time = (stamp = performance.now()) => (suspended ?? stamp) - runningFrom;
  const phaseAt = (clock, rate, stamp) => clock.elapsed + (stamp - clock.origin) * rate / 1000;
  function retime(clock, rate, stamp) {
    clock.elapsed = phaseAt(clock, rate, stamp);
    clock.origin = stamp;
  }
  function effectiveFps() {
    const pixels = artCanvas.width * artCanvas.height;
    const requested = state.frameRate === "auto"
      ? pixels > 9_000_000 ? 18 : pixels > 5_000_000 ? 24 : 30
      : Number(state.frameRate);
    return Math.min(requested, profileLimit[state.quality], fps || Infinity);
  }
  const paintCadence = () => 1000 / effectiveFps();
  const paintTolerance = 1;
  function showRenderInfo() {
    if (renderInfo?.isConnected) renderInfo.textContent = artCanvas.width + " × " + artCanvas.height + " px · " + t("Up to","Bis zu") + " " + effectiveFps() + " FPS";
  }
  function paletteScene(stamp) {
    const queue = paletteKeys();
    if (state.cycleMode === "fixed" || state.palette === "solid" || !queue.length) {
      return { from: state.palette, to: null, current: state.palette, progress: 0, remaining: 0, colors: paletteColors(state.palette) };
    }
    const segment = state.cycleMinutes * 60000;
    const total = Math.max(0, time(stamp) - epoch) / segment;
    const index = Math.floor(total);
    const progress = total - index;
    const initial = Math.max(0, queue.indexOf(startPalette));
    const from = queue[(initial + index) % queue.length], to = queue.length > 1 ? queue[(initial + index + 1) % queue.length] : null;
    const remaining = (1-progress)*segment;
    const a = paletteColors(from);
    if (!to) return { from, to, current: from, progress, remaining, colors: a };

    const continuous = state.cycleMode === "blend";
    const fadeWindow = Math.min(state.fadeSeconds*1000,segment/2);
    const fadeProgress = continuous ? progress : Math.max(0,1-remaining/fadeWindow);
    const mix = SettingsUI.easeCycle?.(fadeProgress,state.cycleCurve) ?? fadeProgress*fadeProgress*(3-2*fadeProgress);
    return {
      from, to, current: mix >= .5 ? to : from, progress, remaining,
      fadeBeginsIn: continuous ? 0 : Math.max(0,remaining-fadeWindow),
      fading: continuous || fadeProgress > 0,
      colors: blendColors(a,paletteColors(to),mix)
    };
  }
  function scene(stamp) {
    const sample = paletteScene(stamp);
    if (!paletteTransition) return sample;
    const progress = (time(stamp)-paletteTransition.stamp)/paletteTransition.duration;
    if (progress >= 1) {
      paletteTransition = null;
      return sample;
    }
    const p = Math.max(0,progress);
    const eased = p*p*(3-2*p);
    return { ...sample, colors: blendColors(paletteTransition.colors,sample.colors,eased), transitioning: true };
  }
  function restartPalette(key = state.palette) {
    startPalette = paletteKeys().includes(key) ? key : paletteKeys()[0] || state.palette;
    epoch = time();
    statusAt = -1;
  }
  function playbackSignature() {
    return JSON.stringify([state.palette,state.cycleMode,state.cycleScope,state.cycleMinutes,state.playlist]);
  }
  function savePlayback() {
    if (previewOnly) return;
    const elapsed = time();
    try {
      localStorage.setItem(playbackKey,JSON.stringify({
        signature:playbackSignature(), startPalette,
        cycleAt:Math.max(0,elapsed-epoch),
        artAt:phaseAt(artClock,state.motionSpeed,elapsed)%8,
        waveAt:phaseAt(waveClock,state.gridWaveSpeed,elapsed)%5.2,
        oledKey:[state.oled,state.oledPixels,state.oledInterval].join(":"),
        oledIndex, oledRemaining:oledDue === null ? null : Math.max(0,oledDue-elapsed),
        shift:shiftAt(elapsed)
      }));
    } catch { /* Storage can be unavailable in the preview renderer. */ }
  }
  function restorePlayback() {
    if (previewOnly) return;
    try {
      const previous = JSON.parse(localStorage.getItem(playbackKey) || "null");
      if (!previous) return;
      const elapsed = time();
      const queue = paletteKeys();
      if (previous.signature === playbackSignature() && queue.includes(previous.startPalette) && Number.isFinite(previous.cycleAt)) {
        startPalette = previous.startPalette;
        const cycleLength = Math.max(1,queue.length)*state.cycleMinutes*60000;
        epoch = elapsed-(Math.max(0,previous.cycleAt)%cycleLength);
      }
      if (Number.isFinite(previous.artAt)) { artClock.elapsed = previous.artAt%8; artClock.origin = elapsed; }
      if (Number.isFinite(previous.waveAt)) { waveClock.elapsed = previous.waveAt%5.2; waveClock.origin = elapsed; }
      if (!state.oled || previous.oledKey !== [state.oled,state.oledPixels,state.oledInterval].join(":")) return;
      if (Number.isInteger(previous.oledIndex) && offsets[previous.oledIndex]) oledIndex = previous.oledIndex;
      if (Array.isArray(previous.shift) && previous.shift.length === 2 &&
          previous.shift.every(n => Number.isFinite(n) && Math.abs(n) <= state.oledPixels)) shift = previous.shift;
      if (Number.isFinite(previous.oledRemaining)) {
        oledDue = elapsed+Math.max(0,Math.min(state.oledInterval*60000,previous.oledRemaining));
      }
    } catch { /* A missing or unreadable checkpoint starts a fresh rotation. */ }
  }
  restartPalette();
  restorePlayback();
  function skipPalette() {
    const current = scene();
    if (!current.to) return;
    restartPalette(current.to);
    fadeFrom(lastScene?.colors || current.colors);
    updatePaletteStatus(scene());
    invalidate();
  }
  function draw(stamp) {
    frame = 0;
    if (paused()) return;
    if (reducedMotion !== mediaMotion.matches) {
      syncMotionPreference();
      return;
    }
    if (stamp + paintTolerance < nextPaint) {
      queuePaint();
      return;
    }
    const sample = scene(stamp);
    const intensity = motion();
    const solid = state.palette === "solid";
    const waveMoving = state.gridWave && state.grid && !reducedMotion;
    const elapsed = time(stamp);
    const oledMoving = shiftStart !== null;
    const renderShift = shiftAt(elapsed);
    if (oledMoving && elapsed-shiftStart >= shiftDuration) shiftStart = null;
    const moving = intensity > 0 || waveMoving || shiftStart !== null;
    const colorChange = !lastScene || sample.current !== lastScene.current || sample.colors.join() !== lastScene.colors.join();
    if (dirty || moving || oledMoving || colorChange) {
      if (dirty || oledMoving) display.setShift(...renderShift);
      renderer.render({
        ...state, drift: intensity, paintSolid: solid, oledX: renderShift[0], oledY: renderShift[1],
        gridWaveTime: waveMoving ? phaseAt(waveClock, state.gridWaveSpeed, elapsed) : null
      }, sample.colors, phaseAt(artClock, state.motionSpeed, elapsed));
      if (dirty) showRenderInfo();
      dirty = false;
      const cadence = paintCadence();
      nextPaint = nextPaint && stamp - nextPaint < cadence ? nextPaint + cadence : stamp + cadence;
    }
    lastScene = sample;
    if ((moving || sample.to) && elapsed-checkpointAt >= 5000) {
      checkpointAt = elapsed;
      savePlayback();
    }
    if (cycleStatus && !layer.hidden && (statusAt < 0 || stamp - statusAt >= 500)) {
      updatePaletteStatus(sample);
      statusAt = stamp;
    }
    if (moving || sample.transitioning) queuePaint();
    else {
      if (sample.fading) queue(Math.min(100,Math.max(20,sample.remaining)));
      else if (sample.to) {
        const nextFade = sample.fadeBeginsIn ?? sample.remaining;
        queue(Math.max(20,!layer.hidden && page === "colors" ? Math.min(600,nextFade) : nextFade));
      }
    }
  }
  function queue(delay) {
    if (frame || paintTimer || paused()) return;
    if (delay > 0) paintTimer = setTimeout(() => { paintTimer = 0; frame = requestAnimationFrame(draw); }, Math.min(delay, 60000));
    else frame = requestAnimationFrame(draw);
  }
  function queuePaint() {
    // Let draw apply the FPS cap on the browser's repaint clock.
    queue(0);
  }
  function invalidate() {
    dirty = true;
    clearTimeout(paintTimer);
    paintTimer = 0;
    nextPaint = 0;
    queuePaint();
  }
  function refreshDisplay() {
    displayNode.dataset.placement = state.placement;
    const [oledX,oledY] = shiftAt(time());
    display.update({ ...state, oledX, oledY });
  }
  function shiftAt(elapsed) {
    if (shiftStart === null) return shift;
    const p = Math.max(0,Math.min(1,(elapsed-shiftStart)/shiftDuration));
    const eased = p*p*(3-2*p);
    return shiftFrom.map((value,i) => value+(shift[i]-value)*eased);
  }
  function moveShift(target) {
    const elapsed = time();
    shiftFrom = shiftAt(elapsed);
    shift = target;
    shiftStart = reducedMotion || shift.every((value,i) => value === shiftFrom[i]) ? null : elapsed;
    invalidate();
  }
  function scheduleOled() {
    clearTimeout(oledTimer);
    if (!state.oled || paused()) return;
    oledDue ??= time()+state.oledInterval*60000;
    oledTimer = setTimeout(() => {
      oledIndex = (oledIndex + 1) % offsets.length;
      moveShift(offsets[oledIndex].map(value => value*state.oledPixels));
      oledDue = null;
      scheduleOled();
      savePlayback();
    }, Math.max(1,oledDue-time()));
  }
  function syncPause() {
    if (paused()) {
      if (suspended === null) { suspended = performance.now(); savePlayback(); }
      renderer.clearTransition();
      cancelAnimationFrame(frame);
      frame = 0;
      clearTimeout(paintTimer);
      paintTimer = 0;
    } else {
      if (suspended !== null) runningFrom += performance.now() - suspended;
      suspended = null;
      invalidate();
    }
    if (display.pause) display.pause(paused() || !layer.hidden);
    if (cycleStatus && !layer.hidden) updatePaletteStatus(scene());
    scheduleOled();
  }
  document.addEventListener("visibilitychange", syncPause);
  window.addEventListener("resize", () => { renderer.resize(); invalidate(); });
  function syncMotionPreference() {
    if (reducedMotion === mediaMotion.matches) return;
    reducedMotion = mediaMotion.matches;
    if (reducedMotion) shiftStart = null;
    if (!layer.hidden && (page === "general" || page === "surface")) renderPanel(true);
    else invalidate();
  }
  mediaMotion.addEventListener("change", syncMotionPreference);

  let hideTimer = 0;
  function showDock() {
    dock.classList.remove("idle");
    clearTimeout(hideTimer);
    if (state.autoHide && layer.hidden) {
      hideTimer = setTimeout(() => {
        if (!trigger.matches(":hover, :focus-visible")) dock.classList.add("idle");
      }, state.hideAfter * 1000);
    }
  }
  trigger.addEventListener("pointerenter", showDock);
  trigger.addEventListener("pointerleave", showDock);
  trigger.addEventListener("focus", showDock);
  trigger.addEventListener("blur", showDock);
  function chrome() {
    const locale = Copy.locale(state);
    document.documentElement.lang = locale;
    document.documentElement.dataset.contourLanguage = Copy.languageId(locale);
    dialog.dir = document.documentElement.dataset.contourLanguage === "ar" ? "rtl" : "ltr";
    dock.dataset.anchor = state.anchor;
    dialog.dataset.theme = state.theme;
    trigger.querySelector(".dock-label").textContent = t("Settings", "Einstellungen");
    trigger.setAttribute("aria-label", t("Open Contour Desk settings", "Contour Desk Einstellungen öffnen"));
    byId("dialog-title-label").textContent = t("Settings", "Einstellungen");
    byId("close-label").textContent = t("Close", "Schließen");
    byId("scrim").setAttribute("aria-label", t("Close settings", "Einstellungen schließen"));
    nav.setAttribute("aria-label", t("Settings sections", "Einstellungsbereiche"));
    dock.hidden = previewOnly || !layer.hidden;
  }
  function patch(changes, source = "panel", repaintPanel = true) {
    if (!changes || typeof changes !== "object") return;
    const combined = { ...state, ...changes };
    if (changes.cycleMode === "fixed" && state.cycleMode !== "fixed" && !("palette" in changes)) combined.palette = scene().current;
    const next = clean(combined);
    const keys = Object.keys(next).filter(key => Array.isArray(next[key]) ? next[key].join() !== state[key].join() : next[key] !== state[key]);
    if (!keys.length) return;
    const resetCycle = ["palette", "cycleMode", "cycleScope", "playlist"].some(key => keys.includes(key));
    const colorsChanged = resetCycle || ["cycleCurve", "customColors", "solidColor"].some(key => keys.includes(key));
    const old = state;
    const newScene = source === "reset" || keys.some(key => geometryChanges.has(key)) ||
      (old.palette === "solid") !== (next.palette === "solid");
    const crossfading = newScene && source !== "input" && !paused() && !reducedMotion &&
      renderer.prepareTransition(colorsChanged ? next.fadeSeconds*1000 : 900);
    const stamp = time();
    if (old.motionSpeed !== next.motionSpeed) retime(artClock, old.motionSpeed, stamp);
    if (old.gridWaveSpeed !== next.gridWaveSpeed) retime(waveClock, old.gridWaveSpeed, stamp);
    const visibleColors = colorsChanged && source !== "input" ? lastScene?.colors : null;
    const currentPalette = resetCycle && !("palette" in changes) ? paletteScene().current : next.palette;
    state = next;
    if (resetCycle) restartPalette(currentPalette);
    else if (old.cycleMinutes !== next.cycleMinutes) {
      // Keep the current position in the cycle when changing only its duration.
      epoch = stamp-(stamp-epoch)*next.cycleMinutes/old.cycleMinutes;
    }
    if (colorsChanged) fadeFrom(crossfading ? null : visibleColors,stamp);
    if (old.oled !== state.oled || old.oledPixels !== state.oledPixels || old.oledInterval !== state.oledInterval) {
      if (!state.oled) { oledIndex = 0; moveShift([0,0]); }
      else if (old.oledPixels !== state.oledPixels) moveShift(offsets[oledIndex].map(value => value*state.oledPixels));
      oledDue = null;
      scheduleOled();
    }
    if (keys.some(key => ["language", "clockMode", "clockFormat", "ampm", "seconds", "date", "phrase", "headline", "caption", "note", "textScale", "ink", "placement", "oled", "oledPixels"].includes(key))) refreshDisplay();
    if (keys.some(key => ["language", "theme", "anchor"].includes(key))) chrome();
    if (old.autoHide !== state.autoHide || old.hideAfter !== state.hideAfter || old.anchor !== state.anchor) showDock();
    if (!layer.hidden && (source === "native" || repaintPanel)) renderPanel(true);
    saveLater();
    invalidate();
  }
  const app = {
    patch,
    setFps(value) { fps = Number.isFinite(value) && value > 0 ? Math.min(240, value) : 0; invalidate(); },
    setPaused(value) { enginePause = Boolean(value); syncPause(); },
    getSettings() { return clean(state); }
  };
  window.ContourApp = app;

  function el(tag, className = "", text, icon) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = t(text);
    if (icon) SettingsUI.setIcon(node, icon);
    return node;
  }
  function button(label, fn, className = "button", focusKey, icon) {
    const node = el("button", className, label, icon);
    node.type = "button";
    if (focusKey) node.dataset.focus = focusKey;
    node.addEventListener("click", fn);
    return node;
  }
  function card(grid, title, icon) {
    const node = el("section", "card");
    node.append(el("h3", "", title, icon));
    grid.append(node);
    return node;
  }
  function grid(parent = subpanel, className = "card-grid") {
    const node = el("div", className);
    parent.append(node);
    return node;
  }
  function row(parent, label, icon) {
    const node = el("div", "row");
    const heading = el("div", "row-label");
    heading.append(el("span", "", label, icon));
    node.append(heading);
    parent.append(node);
    return { node, heading };
  }
  function choices(parent, key, label, entries, disabled = false, sample) {
    const { node } = row(parent, label, controlIcons[key]);
    const group = el("div", "choices");
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", t(label));
    for (const [value, title] of entries) {
      const b = button(title, () => patch({ [key]: value }), "choice", key + ":" + value, optionIcons[key]?.[value]);
      b.disabled = disabled;
      b.setAttribute("aria-pressed", String(state[key] === value));
      if (sample) {
        const type = value === "9:16" ? " portrait" : ["21:9", "32:9"].includes(value) ? " ultrawide" : "";
        const diagram = el("span", "format-preview" + type);
        diagram.setAttribute("aria-hidden", "true");
        b.prepend(diagram);
      }
      group.append(b);
    }
    node.append(group);
    return group;
  }
  function toggle(parent, key, label, disabled = false) {
    const wrap = el("label", "switch-row");
    const input = el("input", "switch");
    input.type = "checkbox";
    input.checked = state[key];
    input.disabled = disabled;
    input.dataset.focus = key;
    input.addEventListener("change", () => patch({ [key]: input.checked }));
    wrap.append(el("span", "", label, controlIcons[key]), input);
    parent.append(wrap);
  }
  const pct = n => Math.round(n * 100) + "%";
  const number = n => String(n);
  const speed = n => Number(n.toFixed(2)) + "×";
  const minutes = n => n < 60 ? n + " min" : Math.floor(n / 60) + " h" + (n % 60 ? " " + n % 60 + " min" : "");
  function slider(parent, key, label, step, format = number, disabled = false) {
    const { node, heading } = row(parent, label, controlIcons[key] || "sliders");
    const output = el("output", "", format(state[key]));
    const input = el("input");
    const [min, max] = ranges[key];
    input.type = "range"; input.min = min; input.max = max; input.step = step; input.value = state[key];
    input.disabled = disabled;
    input.setAttribute("aria-label", t(label));
    input.dataset.focus = key;
    const line = el("div", "slider-line");
    const track = el("div", "slider-track");
    function set(value) {
      if (disabled) return;
      const v = +Math.min(max, Math.max(min, min + Math.round((value - min) / step) * step)).toFixed(4);
      input.value = v;
      output.textContent = format(v);
      patch({ [key]: v }, "input", false);
    }
    SettingsUI.bindRangePointer(track, input, x => {
      const bounds = input.getBoundingClientRect();
      if (bounds.width) set(min + (max - min) * (x - bounds.left) / bounds.width);
    });
    input.addEventListener("input", () => set(+input.value));
    const less = button("", () => set(+input.value - step), "button", key + ":minus", "minus");
    const more = button("", () => set(+input.value + step), "button", key + ":plus", "plus");
    less.setAttribute("aria-label", t("Decrease ", "Verringern ") + label);
    more.setAttribute("aria-label", t("Increase ", "Erhöhen ") + label);
    less.disabled = more.disabled = disabled;
    track.append(input); line.append(less, track, more); heading.append(output); node.append(line);
  }
  function color(parent, label, value, fn, focusKey) {
    const wrap = el("label", "", label);
    const input = el("input");
    input.type = "color";
    input.value = value;
    input.dataset.focus = focusKey;
    input.addEventListener("input", () => fn(input.value));
    wrap.append(input);
    parent.append(wrap);
  }
  function title(text, desc) {
    subpanel.append(el("h2", "panel-title", text, sectionIcons[page]));
    if (desc) subpanel.append(el("p", "lead", desc));
  }

  function surface(view) {
    title(t("Surface", "Fläche"), t("Choose a composition, framing and grid.", "Wähle Komposition, Bildformat und Raster."));
    const g = grid();
    if (view === "artwork") {
      artworkControls(g);
      return;
    }
    if (view === "composition") {
      const shapes = card(g, t("Composition", "Komposition"), "layout");
      choices(shapes, "layout", t("Artwork", "Motiv"), layoutKeys.map(k => [k, t(Art.layouts[k].en, Art.layouts[k].de)]));
      if (state.layout === "contour") toggle(shapes, "independentLines", "Independent lines");
      const frame = card(g, "Framing", "ratio");
      choices(frame, "aspect", t("Screen format", "Bildformat"), formats.map(k => [k, k === "auto" ? t("Automatic", "Automatisch") : k]), false, true);
      frame.append(button("Reset surface",() => restoreSurface(surfaceKeys),"button secondary","reset-surface","reset"));
      return;
    }
    if (view === "appearance") {
      const outlines = card(g, "Contour lines", "surface");
      choices(outlines,"lineColorMode","Line color source",[["palette","Follow palette"],["custom","Custom color"]]);
      if (state.lineColorMode === "custom") {
        color(grid(outlines,"color-row"),"Line color",state.lineColor,value => patch({lineColor:value},"input",false),"lineColor");
      }
      slider(outlines,"lineWeight","Line thickness",.05,pct);
      slider(outlines,"lineOpacity","Line opacity",.01,pct);
      const shading = card(g,"Surface shading","contrast");
      slider(shading,"surfaceShade","Tint between lines",.05,pct,state.palette === "solid");
      toggle(shading,"solidContours","Show contours on a solid background");
      shading.append(button("Reset appearance",() => restoreSurface(appearanceKeys),"button secondary","reset-appearance","reset"));
      return;
    }
    if (view === "wave") {
      const wave = card(g, "Grid Wave", "wave");
      toggle(wave, "grid", t("Show grid", "Raster anzeigen"));
      toggle(wave, "gridWave", "Grid point wave", !state.grid);
      if (!state.gridWave) return;
      const waveDisabled = !state.grid || reducedMotion;
      choices(wave, "gridWavePattern", "Wave pattern", [["single","Single wave"],["double","Double wave"]], waveDisabled);
      toggle(wave, "gridWaveWrap", "Overflow at edges", waveDisabled);
      if (state.grid && reducedMotion) wave.append(el("p", "lead", "Reduced motion is on. Grid points stay still."));
      const tuning = card(g, "Wave controls", "sliders");
      slider(tuning, "gridWaveSpeed", "Wave speed", .05, speed, waveDisabled);
      slider(tuning, "gridWaveStrength", "Wave strength", .01, pct, waveDisabled);
      slider(tuning, "gridWaveAngle", "Wave direction", 1, n => n + "°", waveDisabled);
      slider(tuning, "gridWaveSize", "Point size", 1, n => n + " px", !state.grid);
      return;
    }
    const gridSettings = card(g, "Grid lines", "grid");
    toggle(gridSettings, "grid", t("Show grid", "Raster anzeigen"));
    slider(gridSettings, "gridOpacity", t("Grid intensity", "Rasterstärke"), .01, pct, !state.grid);
    const detail = card(g, "Markers", "crosshair");
    choices(detail, "marker", t("Marker shape", "Markerform"), [["none",t("None","Keine")],["plus",t("Crosses","Kreuze")],["diagonal",t("Diagonal","Diagonal")],["rings",t("Rings","Ringe")]]);
    if (state.marker !== "none") {
      slider(detail, "markerSize", t("Size", "Größe"), 1, n => n + " px");
      slider(detail, "markerSpacing", t("Spacing", "Abstand"), 1, n => n + " px");
      slider(detail, "markerOpacity", t("Opacity", "Deckkraft"), .01, pct);
      color(grid(detail, "color-row"), t("Marker color","Markerfarbe"), state.markerColor, value => patch({ markerColor: value },"input",false), "markerColor");
    }
  }
  function updatePaletteStatus(sample) {
    if (!cycleStatus) return;
    cycleStatus.update({
      current: nameOf(sample.current),
      from: nameOf(sample.from),
      to: sample.to ? nameOf(sample.to) : null,
      mode: sample.to ? state.cycleMode : "fixed",
      progress: sample.progress,
      remaining: sample.remaining,
      colors: sample.colors,
      canSkip: Boolean(sample.to),
      paused: paused()
    });
    panel.querySelectorAll("[data-palette]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.palette === sample.current)));
  }
  const familyNames = () => ({ cool:t("Cool","Kühl"),warm:t("Warm","Warm"),muted:t("Muted","Gedämpft"),contrast:t("Contrast","Kontrast"),night:t("Night","Nacht") });
  const familyIcons = { cool: "moon", warm: "sun", muted: "glass", contrast: "contrast", night: "moon", custom: "palette" };
  function familyFilter(parent, selected, change) {
    const filter = grid(parent, "choices palette-family-filter");
    const names = { ...familyNames(), custom: "Custom" };
    filter.setAttribute("role", "group");
    filter.setAttribute("aria-label", t("Palette family"));
    for (const [family, label] of Object.entries(names)) {
      const option = button(label, () => { change(family); renderPanel(true); }, "choice", "family:" + family, familyIcons[family]);
      option.setAttribute("aria-pressed", String(family === selected));
      filter.append(option);
    }
  }
  function swatch(parent, key) {
    const b = button(nameOf(key), () => patch({ palette: key, cycleMode: "fixed" }), "swatch-button", "palette:" + key);
    b.dataset.palette = key;
    const bar = el("span", "swatch-bar");
    bar.style.background = "linear-gradient(100deg,"+paletteColors(key).join(",")+")";
    b.prepend(bar);
    parent.append(b);
  }
  function movePalette(key, target) {
    const items = state.playlist.slice();
    const a = items.indexOf(key);
    if (a < 0 || target < 0 || target >= items.length || target === a) return;
    items.splice(a, 1);
    items.splice(target, 0, key);
    playlistPage = Math.floor(target / playlistPageSize);
    patch({ playlist: items });
    if (document.activeElement === document.body) focusByKey("drag:" + key);
  }
  function playlist(g) {
    const views = grid(subpanel, "subnav playlist-views");
    views.setAttribute("role", "group");
    views.setAttribute("aria-label", t("Playlist settings"));
    for (const [key,label,icon] of [["order","Order","grip"],["pick","Select palettes","palette"]]) {
      const b = button(label, () => { playlistView = key; renderPanel(true); }, "choice", "playlist-view:" + key, icon);
      b.setAttribute("aria-pressed", String(playlistView === key));
      views.append(b);
    }
    if (playlistView === "pick") {
      const pick = card(g, "Select palettes", "palette");
      familyFilter(pick, playlistFamily, family => { playlistFamily = family; });
      const options = grid(pick, "choices");
      const available = playlistFamily === "custom" ? ["custom"] : registry.filter(key => Art.palettes[key].family === playlistFamily);
      for (const key of available) {
        const selected = state.playlist.includes(key);
        const b = button(nameOf(key), () => {
          const next = selected ? state.playlist.filter(k => k !== key) : state.playlist.concat(key);
          if (next.length) patch({ playlist: next });
        }, "choice", "list:" + key, selected ? "check" : undefined);
        b.setAttribute("aria-pressed", String(selected));
        b.disabled = selected && state.playlist.length === 1;
        options.append(b);
      }
      return;
    }
    const order = card(g, t("Playlist order", "Reihenfolge"), "grip");
    order.append(el("p", "lead", t("Drag the handle or use the arrow buttons.", "Ziehe den Griff oder nutze die Pfeile.")));
    const list = el("ol", "playlist");
    order.append(list);
    const lastPage = Math.ceil(state.playlist.length / playlistPageSize) - 1;
    playlistPage = Math.min(playlistPage, lastPage);
    const start = playlistPage * playlistPageSize, end = start + playlistPageSize;
    list.start = start + 1;
    state.playlist.slice(start, end).forEach((key, rowIndex) => {
      const index = start + rowIndex;
      const li = el("li");
      const label = nameOf(key);
      const handle = button("", () => {}, "button icon drag-handle", "drag:" + key, "grip");
      handle.setAttribute("aria-label", t("Reorder ", "Sortieren ") + label);
      handle.addEventListener("keydown", e => {
        if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); movePalette(key, index + (e.key === "ArrowUp" ? -1 : 1)); }
      });
      handle.addEventListener("pointerdown", e => {
        if (e.button !== 0) return;
        const id = e.pointerId;
        const y = e.clientY;
        let target = index, dragging = false;
        const events = new AbortController();
        const listeners = { signal: events.signal };
        try { handle.setPointerCapture(id); } catch (error) {}
        function marker(evt) {
          if (evt.pointerId !== id) return;
          if (evt.pointerType === "mouse" && !(evt.buttons & 1)) { finish(evt, false); return; }
          if (!dragging && Math.abs(evt.clientY - y) < 4) return;
          dragging = true;
          const box = list.getBoundingClientRect();
          const withinWidth = evt.clientX >= box.left && evt.clientX <= box.right;
          const nodes = [...list.children];
          const at = withinWidth ? nodes.findIndex(row => evt.clientY < row.getBoundingClientRect().bottom) : rowIndex;
          target = start + (at < 0 ? nodes.length - 1 : at);
          nodes.forEach((row, i) => {
            if (start + i === target && target !== index) row.dataset.target = "true";
            else row.removeAttribute("data-target");
          });
        }
        function finish(evt, commit) {
          if (evt.pointerId !== undefined && evt.pointerId !== id) return;
          events.abort();
          [...list.children].forEach(row => row.removeAttribute("data-target"));
          const box = list.getBoundingClientRect();
          if (commit && dragging && evt.clientX >= box.left && evt.clientX <= box.right &&
              evt.clientY >= box.top && evt.clientY <= box.bottom) movePalette(key, target);
        }
        document.addEventListener("pointermove", marker, listeners);
        document.addEventListener("pointerup", e => finish(e, true), listeners);
        document.addEventListener("pointercancel", e => finish(e, false), listeners);
        handle.addEventListener("lostpointercapture", e => finish(e, false), listeners);
        window.addEventListener("blur", e => finish(e, false), listeners);
      });
      const up = button("", () => movePalette(key, index - 1), "button icon", "up:" + key, "up");
      const down = button("", () => movePalette(key, index + 1), "button icon", "down:" + key, "down");
      up.disabled = index === 0;
      down.disabled = index === state.playlist.length - 1;
      up.setAttribute("aria-label", t("Move up ", "Nach oben ") + label);
      down.setAttribute("aria-label", t("Move down ", "Nach unten ") + label);
      li.append(handle, el("span", "", label), up, down);
      list.append(li);
    });
    if (lastPage > 0) {
      const pages = grid(order, "playlist-pages");
      const previous = button("Previous", () => { playlistPage--; renderPanel(true); }, "button secondary", "playlist-prev", "left");
      const next = button("Next", () => { playlistPage++; renderPanel(true); }, "button secondary", "playlist-next", "right");
      previous.disabled = playlistPage === 0;
      next.disabled = playlistPage === lastPage;
      const count = el("span", "", (start + 1) + "–" + Math.min(end, state.playlist.length) + " of " + state.playlist.length);
      count.setAttribute("aria-live", "polite");
      pages.append(previous, count, next);
    }
  }
  function colors(view) {
    title(t("Colors", "Farben"));
    cycleStatus = SettingsUI.createCycleStatus({ onSkip: skipPalette, translate: t });
    subpanel.append(cycleStatus.element);
    if (view === "palettes") {
      familyFilter(subpanel, colorFamily, family => { colorFamily = family; });
      const g = grid(), groups = familyNames();
      const group = card(g, groups[colorFamily] || "Your colors", familyIcons[colorFamily]);
      const swatches = grid(group, "palette-swatch-grid");
      if (colorFamily === "custom") {
        swatch(swatches,"custom"); swatch(swatches,"solid");
        const pick = grid(group,"color-row");
        state.customColors.forEach((value,i) => color(pick,t("Color ","Farbe ") + (i + 1),value,nextColor => {
          const nextColors = state.customColors.slice(); nextColors[i] = nextColor;
          patch({customColors: nextColors, palette:"custom", cycleMode:"fixed"},"input",false);
        },"custom:" + i));
        color(grid(group,"color-row"),t("Solid color","Vollfarbe"),state.solidColor,value => patch({solidColor:value,palette:"solid",cycleMode:"fixed"},"input",false),"solid");
      } else {
        registry.filter(key => Art.palettes[key].family === colorFamily).forEach(key => swatch(swatches,key));
      }
    } else if (view === "timing") {
      const g = grid();
      const mode = card(g,"Transition timing","clock");
      choices(mode,"cycleMode",t("Mode","Modus"),[["fixed","Fixed"],["step","Timed fade"],["blend","Continuous fade"]]);
      if (state.palette === "solid" && state.cycleMode !== "fixed") {
        mode.append(el("p","lead",t("Select a preset or your custom colors to start cycling.","Wähle eine Palette oder eigene Farben, um den Wechsel zu starten.")));
        mode.append(button(t("Start cycling","Farbwechsel starten"), () => patch({palette:paletteKeys()[0] || "fjord"}), "button primary", undefined, "play"));
      }
      const duration = card(g,"Fade duration","wave");
      slider(duration,"fadeSeconds","Short fade length",.5,n => n + " s");
      duration.append(el("p","lead","Used when choosing a palette, skipping to the next one, or using Timed fade."));
      if (state.cycleMode !== "fixed") {
        mode.append(el("p","lead",state.cycleMode === "blend"
          ? "Colors blend over the whole interval."
          : "Each palette holds, then blends into the next at the end of the interval."));
        slider(mode,"cycleMinutes",t("Time per palette","Zeit pro Palette"),1,minutes);
        const samples = grid(mode,"choices");
        [1,5,15,30,60,120].forEach(n => samples.append(button(minutes(n),() => patch({cycleMinutes:n}),"choice","interval:" + n)));
        choices(mode, "cycleCurve", "Fade curve", Object.entries(cycleCurves));
      }
    } else if (view === "order") {
      const g = grid();
      const scope = card(g,"Palette order","repeat");
      choices(scope,"cycleScope",t("Included palettes","Paletten im Wechsel"),[["all",t("All","Alle")],...Object.entries(familyNames()),["custom",t("My list","Eigene Liste")]]);
      if (state.cycleScope === "custom") {
        scope.append(button("Edit playlist", () => selectSubpage("playlist"), "button secondary playlist-link", "edit-playlist", "grip"));
      }
      const preview = card(g,"Cycle sequence","palette");
      preview.append(el("p","lead",paletteKeys().map(nameOf).join(" → ")));
    } else {
      const g = el("div", "card-grid");
      playlist(g);
      subpanel.append(g);
    }
    updatePaletteStatus(scene());
  }
  function clock(view) {
    title(t("Clock & date","Uhr & Datum"),t("Decide when the time replaces your headline.","Lege fest, wann die Uhr deinen Haupttext ersetzt."));
    const example = el("div", "clock-preview");
    const text = el("div");
    const now = new Date();
    const locale = Copy.locale(state);
    const opts = { hour: "2-digit", minute: "2-digit" };
    if (state.seconds) opts.second = "2-digit";
    if (state.clockFormat === "12") opts.hourCycle = "h12";
    if (state.clockFormat === "24") opts.hourCycle = "h23";
    const format = new Intl.DateTimeFormat(locale, opts);
    const parts = [];
    if (state.clockMode !== "off") {
      parts.push(state.ampm ? format.format(now) : format.formatToParts(now).filter(part => part.type !== "dayPeriod").map(part => part.value).join("").trim());
    }
    if (state.date) parts.push(new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(now));
    text.append(el("small", "", t("Format preview", "Formatvorschau"), "clock"),
      el("strong", "", parts.length ? parts.join(" · ") : t("Clock and date are off", "Uhr und Datum sind aus")));
    example.append(text);
    subpanel.append(example);
    const g = grid();
    if (view === "visibility") {
      const mode = card(g,t("Visibility","Sichtbarkeit"),"calendar");
      choices(mode,"clockMode",t("Show time","Uhr anzeigen"),[["off",t("Off","Aus")],["hover",t("Hover","Bei Mauszeiger")],["click",t("Click","Per Klick")],["always",t("Always","Immer")]]);
      toggle(mode,"date",t("Show date","Datum anzeigen"));
      return;
    }
    const settings = card(g,t("Time format","Uhrformat"),"clock");
    choices(settings,"clockFormat",t("Hours","Stundenformat"),[["auto",t("Automatic","Automatisch")],["12","12 h"],["24","24 h"]],state.clockMode === "off");
    if (state.clockFormat !== "24") toggle(settings,"ampm","AM/PM",state.clockMode === "off");
    toggle(settings,"seconds",t("Show seconds","Sekunden anzeigen"),state.clockMode === "off");
  }
  function textField(parent, key, label) {
    const { heading, node } = row(parent,label);
    const value = el("output"), inp = el("input","text-field");
    inp.type = "text";
    inp.setAttribute("dir","auto");
    inp.autocomplete = "off";
    inp.value = state[key];
    inp.setAttribute("aria-label",label);
    inp.dataset.focus = key;
    const hint = el("div","text-source"), mode = el("span");
    const clear = button(t("Use default","Standard verwenden"),() => {inp.value="";write();inp.focus();},"button secondary","clear:" + key,"reset");
    const clusters = typeof Intl.Segmenter === "function" ? new Intl.Segmenter(Copy.locale(state), { granularity: "grapheme" }) : null;
    function refresh() {
      const length = clusters ? [...clusters.segment(inp.value)].length : [...inp.value].length;
      value.textContent = (textLimits[key] - length) + " " + t("left","frei");
      clear.hidden = !inp.value;
      mode.textContent = inp.value.trim() ? t("Custom text","Eigener Text") : t("Localized default","Lokale Vorlage");
    }
    function write() {
      const safe = Copy.limitText(inp.value,textLimits[key],Copy.locale(state));
      if (inp.value !== safe) inp.value = safe;
      patch({[key]:safe},"input",false);
      refresh();
    }
    inp.addEventListener("input",e => { if (!e.isComposing) write(); });
    inp.addEventListener("compositionend",write);
    heading.append(value);hint.append(mode,clear);node.append(inp,hint);
    refresh();
  }
  function texts(view) {
    title(t("Text & placement","Texte und Position"),t("Long text is fitted to the available space.","Lange Texte passen sich dem verfügbaren Platz an."));
    const g = grid();
    if (view === "content") {
      const fields = card(g,t("Your text","Deine Texte"),"text");
      textField(fields,"caption",t("Small label","Kleine Überschrift"));
      textField(fields,"headline",t("Main line","Haupttext"));
      textField(fields,"note",t("Note underneath","Notiz darunter"));
      return;
    }
    if (view === "templates") {
      const template = card(g, "Headline templates", "text");
      choices(template,"phrase",t("Used when the main field is blank","Wird bei leerem Haupttext verwendet"),Copy.phrases(state).map(x => [x.id,x.text]));
      return;
    }
    const look = card(g,t("Position and style","Position und Stil"),"layout");
    choices(look,"placement",t("Text position","Textposition"),[["left",t("Left","Links")],["center",t("Center","Mitte")],["right",t("Right","Rechts")]]);
    slider(look,"textScale",t("Text scale","Textgröße"),.05,pct);
    color(grid(look,"color-row"),t("Text color","Textfarbe"),state.ink,value => patch({ink:value},"input",false),"ink");
  }
  function artworkControls(g) {
    const artwork = card(g,"Artwork","image");
    const motionDisabled = reducedMotion || !contoursVisible();
    slider(artwork,"artScale","Artwork scale",.05,pct,!contoursVisible());
    const movement = card(g,"Contour movement","motion");
    choices(movement,"motionStyle","Motion style",[["drift","Drift"],["reverse","Reverse"],["breathe","Breathe"],["still","Still"]],motionDisabled);
    const active = !motionDisabled && state.motionStyle !== "still";
    slider(movement,"drift","Motion intensity",.01,pct,!active);
    slider(movement,"motionSpeed","Motion speed",.05,speed,!active);
    if (reducedMotion) movement.append(el("p","lead","Your system's reduced motion setting is on."));
  }
  function general(view) {
    title(t("Display & settings","Anzeige & Verhalten"),t("Make Contour Desk fit the way you work.","Passe Contour Desk an deinen Arbeitsplatz an."));
    const g = grid();
    if (view === "panel") {
      const toolbar = card(g,"Settings panel","settings");
      choices(toolbar,"theme","Appearance",[["glass","Blue glass"],["dark","Deep blue"],["light","Light"]]);
      choices(toolbar,"anchor",t("Position","Position"),[["top",t("Top","Oben")],["bottom",t("Bottom","Unten")]]);
      toggle(toolbar,"autoHide",t("Collapse after inactivity","Bei Nichtbenutzung einklappen"));
      if (state.autoHide) slider(toolbar,"hideAfter",t("Collapse after","Einklappen nach"),1,n => n + " s");
      return;
    }
    if (view === "performance") {
      const artwork = card(g,"Render settings","display");
      choices(artwork,"quality","Render quality",[["eco","Eco"],["balanced","Sharp"],["detail","Maximum"]]);
      choices(artwork, "frameRate", "Frame rate", frameRates.map(rate => [rate, rate === "auto" ? "Automatic" : rate + " FPS"]));
      renderInfo = el("p","lead");
      artwork.append(renderInfo);
      showRenderInfo();
      return;
    }
    if (view === "oled") {
      const protect = card(g,"OLED pixel shift","shield");
      toggle(protect,"oled",t("Shift artwork and text","Bild und Text verschieben"));
      if (state.oled) {
        slider(protect,"oledPixels",t("Shift distance","Verschiebung"),1,n => n + " px");
        slider(protect,"oledInterval",t("Shift interval","Intervall"),1,minutes);
      }
      return;
    }
    const lang = card(g,t("Language","Sprache"),"language");
    lang.append(el("p","lead", t("Active locale: ","Aktive Sprache: ") + Copy.locale(state)));
    choices(lang,"language",t("Browser language or manual selection","Browsersprache oder eigene Auswahl"),
      [["auto",t("Automatic","Automatisch")],...Object.keys(Copy.languages).map(k => [k,Copy.languages[k].label])]);
  }
  function focusByKey(key) {
    if (!key) return;
    const target = [...layer.querySelectorAll("[data-focus]")].find(node => node.dataset.focus === key && !node.disabled && node.getClientRects().length);
    if (target) target.focus({preventScroll:true});
  }
  function selectSubpage(key) {
    subpageBySection[page] = key;
    renderPanel();
    focusByKey("subpage:" + key);
  }
  function renderPanel(keep = false) {
    const focus = keep ? document.activeElement?.dataset.focus : null;
    const scroll = keep ? panel.scrollTop : 0;
    nav.replaceChildren();
    cycleStatus = null;
    for (const [key,label] of [["surface",t("Surface","Fläche")],["colors",t("Colors","Farben")],["clock",t("Clock & date","Uhr & Datum")],["texts",t("Texts","Texte")],["general",t("Display","Anzeige")]]) {
      const b = button(label,() => { page = key; renderPanel(); focusByKey("nav:" + key); },"tab","nav:" + key,sectionIcons[key]);
      b.id = "section-" + key;
      b.setAttribute("role","tab");
      b.setAttribute("aria-controls","panel");
      b.setAttribute("aria-selected",String(key === page));
      b.tabIndex = key === page ? 0 : -1;
      nav.append(b);
    }
    panel.setAttribute("aria-labelledby","section-" + page);
    panel.replaceChildren();
    const activeSubpage = subpageBySection[page];
    const tabs = el("div", "subnav contour-subnav");
    tabs.setAttribute("role", "tablist");
    tabs.setAttribute("aria-label", nav.querySelector('[aria-selected="true"]').textContent + " pages");
    tabs.style.setProperty("--subpage-count", subpages[page].length);
    for (const [key,label,icon] of subpages[page]) {
      const b = button(label, () => selectSubpage(key), "tab", "subpage:" + key, icon);
      b.id = "subpage-" + key;
      b.setAttribute("role", "tab");
      b.setAttribute("aria-controls", "section-content");
      b.setAttribute("aria-selected", String(key === activeSubpage));
      b.tabIndex = key === activeSubpage ? 0 : -1;
      tabs.append(b);
    }
    SettingsUI.bindTabs(tabs);
    subpanel = el("div");
    subpanel.id = "section-content";
    subpanel.setAttribute("role", "tabpanel");
    subpanel.setAttribute("aria-labelledby", "subpage-" + activeSubpage);
    panel.append(tabs, subpanel);
    ({surface,colors,clock,texts,general})[page](activeSubpage);
    panel.scrollTop = scroll;
    if (focus) focusByKey(focus);
    invalidate();
  }
  SettingsUI.decorateIcons();
  SettingsUI.bindTabs(nav);
  SettingsUI.createDialog({
    layer,
    dialog,
    trigger,
    close: byId("close-settings"),
    scrim: byId("scrim"),
    background: displayNode,
    canOpen: () => !previewOnly,
    onOpen() {
      if (display.pause) display.pause(true);
      chrome();
      renderPanel();
    },
    onClose() {
      cycleStatus = null;
      if (display.pause) display.pause(paused());
      chrome();
      showDock();
      invalidate();
    }
  });
  window.ContourNative.bind(app);
  chrome();
  refreshDisplay();
  showDock();
  syncPause();
})();
