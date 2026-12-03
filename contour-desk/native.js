// Wallpaper Engine exposes these callbacks before and during property edits.
(function () {
  "use strict";

  const own = (value, key) => Object.prototype.hasOwnProperty.call(value, key);
  const choices = (...values) => value => values.includes(String(value)) ? String(value) : undefined;
  const yesNo = value => value === "on" ? true : value === "off" ? false : undefined;
  const checked = value => value === true || value === "true" || value === 1;
  const text = value => typeof value === "string" ? value : undefined;

  function number(min, max, divisor = 1) {
    return value => {
      if (typeof value !== "number" && (typeof value !== "string" || !value.trim())) return undefined;
      const n = Number(value);
      return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) / divisor : undefined;
    };
  }

  function color(value) {
    if (typeof value !== "string") return undefined;
    if (/^#[0-9a-f]{6}$/i.test(value)) return value.toLowerCase();
    const components = value.trim().split(/\s+/).map(Number);
    if (components.length !== 3 || !components.every(n => Number.isFinite(n) && n >= 0 && n <= 1)) return undefined;
    return "#" + components.map(n => Math.round(n * 255).toString(16).padStart(2, "0")).join("");
  }

  function palette(value) {
    if (typeof value !== "string") return undefined;
    if (value === "custom" || value === "solid") return value;
    const library = window.ContourArt?.palettes;
    return library && own(library, value) ? value : undefined;
  }

  function playlist(value) {
    if (typeof value !== "string") return undefined;
    const library = window.ContourArt?.palettes || {};
    const aliases = new Map([["solid", "solid"], ["custom", "custom"], ["vollfarbe", "solid"], ["eigene farben", "custom"]]);
    Object.entries(library).forEach(([id, entry]) => {
      [id, entry.en, entry.de].filter(Boolean).forEach(name => aliases.set(name.toLowerCase(), id));
    });
    const order = Array.from(new Set(value.slice(0, 800).split(/[,;\n]+/)
      .map(name => aliases.get(name.trim().toLowerCase())).filter(Boolean)));
    return order.length ? order : undefined;
  }

  const controls = [
    ["kdlayout", "layout", choices("contour", "tide", "prism", "atlas")],
    ["kdindependent", "independentLines", yesNo],
    ["kdaspect", "aspect", choices("auto", "16:9", "21:9", "32:9", "9:16")],
    ["kdquality", "quality", choices("eco", "balanced", "detail")],
    ["kdframerate", "frameRate", choices("auto", "12", "18", "24", "30", "45", "60")],
    ["kdpalette", "palette", palette],
    ["kdcycle", "cycleMode", choices("fixed", "step", "blend")],
    ["kdcyclecurve", "cycleCurve", choices("smooth", "linear", "ease-in", "ease-out")],
    ["kdscope", "cycleScope", choices("all", "cool", "warm", "muted", "contrast", "night", "custom")],
    ["kdcycleminutes", "cycleMinutes", number(1, 480), "kdtiming"],
    ["kdfadeseconds", "fadeSeconds", number(5, 200, 10), "kdtiming"],
    ["kdorder", "playlist", playlist, "kdtiming"],
    ["kdsolid", "solidColor", color, "kdcustom"],
    ["kdgrid", "grid", yesNo],
    ["kdsolidcontours", "solidContours", yesNo],
    ["kdlinecolormode", "lineColorMode", choices("palette", "custom")],
    ["kdlinecolor", "lineColor", color, "kdsurfaceappearance"],
    ["kdlineopacity", "lineOpacity", number(0, 100, 100), "kdsurfaceappearance"],
    ["kdlineweight", "lineWeight", number(50, 250, 100), "kdsurfaceappearance"],
    ["kdsurfaceshade", "surfaceShade", number(0, 200, 100), "kdsurfaceappearance"],
    ["kdgridwave", "gridWave", yesNo],
    ["kdgridwavepattern", "gridWavePattern", choices("single", "double")],
    ["kdgridwavewrap", "gridWaveWrap", yesNo],
    ["kdgridwavespeed", "gridWaveSpeed", number(25, 300, 100), "kdgridwavetuning"],
    ["kdgridwavestrength", "gridWaveStrength", number(10, 100, 100), "kdgridwavetuning"],
    ["kdgridwaveangle", "gridWaveAngle", number(0, 359), "kdgridwavetuning"],
    ["kdgridwavesize", "gridWaveSize", number(1, 5), "kdgridwavetuning"],
    ["kdmarker", "marker", choices("none", "plus", "diagonal", "rings")],
    ["kdgridopacity", "gridOpacity", number(0, 100, 100), "kdgeometry"],
    ["kdmarkopacity", "markerOpacity", number(0, 100, 100), "kdgeometry"],
    ["kdmarksize", "markerSize", number(2, 16), "kdgeometry"],
    ["kdmarkspacing", "markerSpacing", number(20, 200), "kdgeometry"],
    ["kdmarkcolor", "markerColor", color, "kdgeometry"],
    ["kddrift", "drift", number(0, 100, 100), "kdgeometry"],
    ["kdmotionstyle", "motionStyle", choices("drift", "reverse", "breathe", "still")],
    ["kdmotionspeed", "motionSpeed", number(25, 300, 100), "kdgeometry"],
    ["kdartscale", "artScale", number(40, 125, 100), "kdgeometry"],
    ["kdlang", "language", choices("auto", "en", "de", "fr", "es", "it", "pt", "nl", "pl", "tr", "uk", "ru", "ja", "ko", "zh", "zh-hant", "ar", "hi")],
    ["kdclock", "clockMode", choices("off", "hover", "click", "always")],
    ["kdclockformat", "clockFormat", choices("auto", "12", "24")],
    ["kdampm", "ampm", yesNo],
    ["kdseconds", "seconds", yesNo],
    ["kddate", "date", yesNo],
    ["kdphrase", "phrase", choices("focus", "space", "pace", "quiet", "step")],
    ["kdplacement", "placement", choices("left", "center", "right")],
    ["kdheadline", "headline", text, "kdtext"],
    ["kdcaption", "caption", text, "kdtext"],
    ["kdnote", "note", text, "kdtext"],
    ["kdink", "ink", color, "kdtextlook"],
    ["kdtextscale", "textScale", number(65, 155, 100), "kdtextlook"],
    ["kdtheme", "theme", choices("dark", "light", "glass")],
    ["kdanchor", "anchor", choices("top", "bottom")],
    ["kdhide", "autoHide", yesNo],
    ["kdhideafter", "hideAfter", number(2, 30), "kdtoolbar"],
    ["kdoled", "oled", yesNo],
    ["kdoledpixels", "oledPixels", number(2, 8), "kdshift"],
    ["kdoledinterval", "oledInterval", number(1, 10), "kdshift"]
  ];
  const customKeys = ["kdcolor1", "kdcolor2", "kdcolor3"];
  const known = new Set(controls.flatMap(([key, , , group]) => group ? [group, key] : [key]).concat(customKeys));

  function bind(app) {
    const values = Object.create(null);
    window.wallpaperPropertyListener = {
      applyUserProperties(properties) {
        if (!properties || typeof properties !== "object") return;
        const changed = new Set();
        Object.entries(properties).forEach(([key, incoming]) => {
          if (!known.has(key) || !incoming || typeof incoming !== "object" || !own(incoming, "value")) return;
          if (!own(values, key) || !Object.is(values[key], incoming.value)) {
            values[key] = incoming.value;
            changed.add(key);
          }
        });
        if (!changed.size) return;

        const patch = {};
        controls.forEach(([key, field, convert, group]) => {
          if (!own(values, key) || (!changed.has(key) && !(group && changed.has(group)))) return;
          if (group && !checked(values[group])) return;
          const value = convert(values[key]);
          if (value !== undefined) patch[field] = value;
        });
        if (checked(values.kdcustom) && (changed.has("kdcustom") || customKeys.some(key => changed.has(key)))) {
          const colors = customKeys.map(key => color(values[key]));
          if (colors.every(Boolean)) patch.customColors = colors;
        }
        if (Object.keys(patch).length) app.patch(patch, "native");
      },
      applyGeneralProperties(properties) {
        const fps = number(0, 240)(properties?.fps);
        if (fps !== undefined) app.setFps(fps);
      },
      setPaused(paused) {
        app.setPaused(checked(paused));
      }
    };
    return window.wallpaperPropertyListener;
  }

  window.ContourNative = Object.freeze({ bind });
})();
