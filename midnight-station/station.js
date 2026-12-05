(() => {
  "use strict";

  const byId = id => document.getElementById(id);
  const defaults = { scene: "storm", transition: 30, rain: 64, wind: 32, splash: 68, waves: 55,
    clouds: 55, stars: 45, light: 60, volume: 35, energy: 62, quality: "balanced", framing: "auto", clock: true, clockdate: true,
    clockstyle: "analog", calendarstyle: "match", format: "auto", oled: false, branch: true, panorama: true, language: "auto",
    wavespeed: 50, cloudspeed: 50, mist: 50, grassmotion: 50, branchmotion: 50, canopymotion: 55, canopy: true, fallingleaves: true };
  const { languages, messages } = MidnightLocale;
  const presets = {
    eco: { fps: 24, ratio: .7, pixels: 1850000, detail: 1, drops: 180, spray: 42 },
    balanced: { fps: 30, ratio: 1, pixels: 4300000, detail: 1.45, drops: 390, spray: 82 },
    high: { fps: 60, ratio: 1.4, pixels: 7800000, detail: 2, drops: 720, spray: 117 }
  };
  const ratios = { "16:9": 16 / 9, "16:10": 16 / 10, "21:9": 21 / 9, "32:9": 32 / 9, "9:16": 9 / 16 };
  const rangeKeys = new Set(["transition", "rain", "wind", "splash", "waves", "clouds", "stars", "light", "volume", "energy", "wavespeed", "cloudspeed", "mist", "grassmotion", "branchmotion", "canopymotion"]);
  const booleanKeys = new Set(["clock", "clockdate", "oled", "branch", "panorama", "canopy", "fallingleaves"]);
  const key = "rds.midnight-station.v1";
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const state = { ...defaults };

  function setValue(name, value) {
    if (rangeKeys.has(name) && typeof value === "number" && Number.isFinite(value)) {
      state[name] = Math.min(100, Math.max(0, value));
    } else if (booleanKeys.has(name) && typeof value === "boolean") {
      state[name] = value;
    } else if (name === "framing" && (value === "auto" || Object.hasOwn(ratios, value))) {
      state.framing = value;
    } else if (name === "quality" && Object.hasOwn(presets, value)) {
      state.quality = value;
    } else if (name === "scene" && ["auto", "day", "night", "storm"].includes(value)) {
      state.scene = value;
    } else if (name === "clockstyle" && ["analog", "digital"].includes(value)) {
      state.clockstyle = value;
    } else if (name === "calendarstyle" && ["match", "paper"].includes(value)) {
      state.calendarstyle = value;
    } else if (name === "language" && (value === "auto" || Object.hasOwn(languages, value))) {
      state.language = value;
    } else if (name === "format" && ["auto", "12", "24"].includes(value)) {
      state.format = value;
    }
  }

  try {
    for (const [name, value] of Object.entries(JSON.parse(localStorage.getItem(key)) || {})) {
      setValue(name, value);
    }
  } catch { /* Defaults apply when browser storage is unavailable. */ }

  function preferredLanguage() {
    for (const locale of navigator.languages?.length ? navigator.languages : [navigator.language]) {
      const lower = (locale || "").toLowerCase();
      const key = lower.startsWith("zh-") && /hant|-(tw|hk|mo)$/.test(lower) ? "zh-hant" : lower.split("-")[0];
      if (Object.hasOwn(languages, key)) return key;
    }
    return "en";
  }
  const systemLanguage = preferredLanguage();
  const language = () => state.language === "auto" ? systemLanguage : state.language;
  const locale = () => languages[language()][0];
  const tr = original => messages[language()]?.[original] || original;

  const width = 1672;
  const height = 941;
  const wallpaper = byId("wallpaper");
  const sceneFrame = byId("scene-frame");
  const composition = byId("composition");
  const settingsLayer = byId("settings-layer");
  const clearStation = byId("clear-station");
  const clearDay = byId("clear-day");
  const wideCoast = byId("wide-coast");
  const wideBank = byId("wide-bank");
  const wideClear = byId("wide-clear");
  const wideDay = byId("wide-day");
  const sidePlates = [...composition.querySelectorAll("img[data-plate]")];
  let wideState = "unloaded";
  let wide = false;
  const rainArt = byId("rain-art");
  const scenePlates = [...composition.querySelectorAll("img[data-detailed]")].map(node => ({
    node, standard: node.getAttribute("src"), detailed: node.dataset.detailed
  }));
  let useDetailedPlates;
  const cloudsHigh = byId("clouds-high");
  const cloudsLow = byId("clouds-low");
  const cirrus = byId("cirrus");
  const coastalClouds = byId("coastal-clouds");
  const lamps = byId("lamps");
  const clock = byId("clock");
  const digitalDate = byId("digital-date");
  const analogDate = byId("analog-date");
  const calendarMonth = byId("calendar-month");
  const calendarDay = byId("calendar-day");
  const calendarWeekday = byId("calendar-weekday");
  let dateDisplayKey;
  const sign = byId("sign");
  const branch = byId("branch");
  const canopy = byId("canopy-leaves");
  const fallingLeaf = byId("falling-leaf");
  const settingsTrigger = byId("open-settings");
  let nextLeaf = 36 + Math.random() * 48;
  let currentLeaf = null;
  const leafVariants = [
    { source: "art/ginkgo-fall-1.webp", x: 986, y: 82 },
    { source: "art/ginkgo-fall-2.webp", x: 1027, y: 83 },
    { source: "art/ginkgo-fall-3.webp", x: 1123, y: 45 }
  ];
  const rain = byId("rain");
  const rainAudio = MidnightAudio.createRainAudio(window.MidnightRainRecording);
  const extraLayers = [...composition.querySelectorAll(".motion-layer")].map(node => {
    const [pace, phase, dx, dy, opacity] = node.dataset.cycle.split(" ").map(Number);
    return { node, flow: node.dataset.flow, pace, phase, dx, dy, opacity };
  });
  const blend = MidnightScenes.createBlend(state.scene);
  const wetSurfaces = MidnightCoast.createWetSurfaces(state.scene === "storm" ? state.rain / 100 : 0);
  let rainAmount = 0;
  let viewWidth = 0;
  let viewHeight = 0;
  let scale = 1;
  let originX = 0;
  let originY = 0;
  let canopyOffsetX = 0;
  let canopyOffsetY = 0;
  let hostPaused = false;
  let hostConnected = false;
  let hostFps = Infinity;
  let frame = 0;
  let previous = 0;
  let nextFrame = 0;
  let elapsed = 0;
  let motionTime = 0;
  let cloudTime = 0;
  let waveTime = 0;
  let shiftX = 0;
  let shiftY = 0;
  let lastShift = -1;
  let nativeReady = false;
  const previousNative = new Map();

  let seed = 12013;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const weather = MidnightWeather.createWeather({ rain, ground: byId("ground"), stars: byId("stars"), random });
  const coast = MidnightCoast.createCoast(byId("ocean"));

  function choosePlates(wanted) {
    if (useDetailedPlates === wanted) return;
    useDetailedPlates = wanted;
    if (!wanted) {
      rainArt.hidden = true;
      rainArt.removeAttribute("src");
      delete composition.dataset.detailedRain;
      for (const { node, standard } of scenePlates) {
        if (standard) node.setAttribute("src", standard);
      }
      return;
    }

    for (const { node, detailed } of scenePlates) {
      const preloaded = new Image();
      preloaded.src = detailed;
      void preloaded.decode().then(() => {
        if (!useDetailedPlates) return;
        node.setAttribute("src", detailed);
        if (node === rainArt) {
          node.hidden = false;
          composition.dataset.detailedRain = "true";
        }
      }).catch(() => { /* Keep the standard plate when a detailed asset cannot be decoded. */ });
    }
  }

  function resize() {
    const ratio = ratios[state.framing];
    viewWidth = ratio ? Math.max(1, Math.min(innerWidth, Math.round(innerHeight * ratio))) : innerWidth;
    viewHeight = ratio ? Math.max(1, Math.min(innerHeight, Math.round(innerWidth / ratio))) : innerHeight;
    const aspect = viewWidth / Math.max(1, viewHeight);
    sceneFrame.classList.toggle("portrait-frame", aspect < 1);
    sceneFrame.style.width = viewWidth + "px";
    sceneFrame.style.height = viewHeight + "px";
    const extension = state.panorama && aspect >= 2 ? Math.min(559, aspect * height - width) : 0;
    if (extension && wideState === "unloaded") {
      wideState = "loading";
      void Promise.all(sidePlates.map(image => {
        image.src = image.dataset.plate;
        return image.decode();
      })).then(() => {
        wideState = "ready";
        resize();
        updateClock();
      }).catch(() => { wideState = "failed"; });
    }
    wide = extension > 0 && wideState === "ready";
    wideCoast.hidden = !wide;
    wideBank.hidden = !wide;
    const extraWidth = wide ? extension : 0;
    const stage = width + extraWidth;
    const overscan = state.oled ? 5 : 0;
    scale = Math.max(Math.max(viewWidth / stage, viewHeight / height) * 1.004,
      (viewWidth + overscan) / stage, (viewHeight + overscan) / height);
    const overflowX = stage * scale - viewWidth;
    const overflowY = height * scale - viewHeight;
    originX = -overflowX / 2 + extraWidth * scale;
    if (aspect < 1) {
      // Frame the coast and near track with enough overscan for pixel shifting.
      const coastCrop = Math.min(225 * scale, 490 * scale - viewWidth / 2);
      originX = -Math.min(overflowX - 2, Math.max(2, coastCrop));
    }
    originY = -overflowY * (aspect >= 2.1 ? .45 : .5);
    // Reanchor the isolated canopy when the crop removes its original attachment.
    canopyOffsetX = aspect < 1 ? Math.min(0, (viewWidth - originX) / scale - 1235) : 0;
    canopyOffsetY = aspect >= 2.1 ? Math.max(0, -originY / scale - 9) : 0;
    canopy.style.setProperty("--canopy-x", canopyOffsetX + "px");
    canopy.style.setProperty("--canopy-y", canopyOffsetY + "px");
    const preset = presets[state.quality];
    const pixelRatio = devicePixelRatio || 1;
    choosePlates(state.quality !== "eco" && scale * pixelRatio >= 1.5);
    const rainRatio = Math.min(devicePixelRatio || 1, preset.ratio,
      Math.sqrt(preset.pixels / Math.max(1, viewWidth * viewHeight)));
    rain.width = Math.max(1, Math.round(viewWidth * rainRatio));
    rain.height = Math.max(1, Math.round(viewHeight * rainRatio));
    weather.rainInk.setTransform(rainRatio, 0, 0, rainRatio, 0, 0);
    const density = Math.min(preset.detail, Math.max(1, scale * pixelRatio));
    weather.resizeDetail(density);
    coast.resize(density);
    paint(elapsed);
  }

  function paint(t) {
    const animate = !motion.matches;
    const time = animate ? motionTime : 0;
    const skyPhase = animate ? cloudTime : 0;
    const seaPhase = animate ? waveTime : 0;
    const scene = blend.at(Date.now());
    const dryNight = Math.max(0, 1 - scene.day - scene.rain);
    const clear = 1 - scene.rain;
    const quality = presets[state.quality];
    rainAmount = state.rain / 100 * scene.rain;
    const wet = wetSurfaces.at(t, rainAmount, scene.day);
    clearStation.style.opacity = String(clear);
    clearDay.style.opacity = String(clear > 0 ? scene.day / clear : 0);
    composition.style.setProperty("--bank-storm", scene.rain);
    composition.style.setProperty("--bank-night", dryNight);
    composition.style.setProperty("--bank-day", scene.day);
    if (wide) {
      wideClear.style.opacity = String(clear);
      wideDay.style.opacity = clearDay.style.opacity;
    }
    const breeze = (state.wind / 100) * (state.grassmotion / 50) * (1.25 + .85 * scene.rain);
    const grass = animate ? breeze * (1.8 * Math.sin(time / 2.45) + .55 * Math.sin(time / .98)) : 0;
    const shrubs = animate ? breeze * (1.25 * Math.sin(time / 4.12 + 1.4) + .42 * Math.sin(time / 1.73)) : 0;
    composition.style.setProperty("--shore-grass-sway", grass + "deg");
    wideBank.style.setProperty("--shore-shrub-sway", shrubs + "deg");
    const shiftSlot = state.oled && animate ? Math.floor(t / 95) : 0;
    if (lastShift !== shiftSlot) {
      const shifts = [[0, 0], [1, -2], [2, 1], [-1, 2], [-2, -1]];
      [shiftX, shiftY] = shifts[shiftSlot % shifts.length];
      lastShift = shiftSlot;
    }
    const offsetX = originX + shiftX;
    const offsetY = originY + shiftY;
    settingsTrigger.style.translate = shiftX + "px " + shiftY + "px";
    composition.style.transform = "translate(" + offsetX + "px," + offsetY + "px) scale(" + scale + ")";
    const cloud = animate ? state.clouds / 100 : 0;
    paintCloud(cloudsHigh, skyPhase, cloud, .26, 122, 70);
    paintCloud(cloudsLow, skyPhase, cloud, .64, 107, 47);
    paintSkyDrift(skyPhase, animate, scene, dryNight);
    paintDetails(time, skyPhase, seaPhase, scene, wet);
    paintExtraLayers(time, skyPhase, seaPhase, scene, wet);
    branch.hidden = !state.branch;
    branch.style.setProperty("--branch-light", .74 + scene.day * .28);
    const leafWetness = Math.min(1, wet.shine * 1.75 * (1 - scene.day));
    branch.style.setProperty("--branch-wet", String(leafWetness));
    branch.style.setProperty("--branch-dry", String(1 - leafWetness));
    const branchSway = animate
      ? state.wind / 100 * (state.branchmotion / 50) * (1 + scene.rain * .52) * (3.15 * Math.sin(time / 3.85) + .65 * Math.sin(time / 1.52))
      : 0;
    branch.style.transform = `translate(${shiftX}px,${shiftY}px) rotate(${branchSway}deg)`;
    paintFallingLeaf(t, animate, scene);
    weather.splashes(time, Math.max(rainAmount, wet.runoff * .12), state.splash / 100, quality.spray);
    coast.paint(seaPhase, state.waves / 100, scene.rain, scene.day, wide);
    weather.nightSky(time, dryNight, state.stars / 100, animate);
    weather.streaks(time * .80, { viewWidth, viewHeight, offsetX, offsetY, scale,
      wind: state.wind / 100, amount: rainAmount, budget: quality.drops });
    syncAudio();
  }

  const wrap = value => value - Math.floor(value);
  const softSpan = progress => Math.min(1, Math.sin(Math.PI * progress) * 1.65) ** 2;

  function paintCloud(node, time, motionStrength, phase, distance, duration) {
    const progress = wrap(time * motionStrength / duration + phase);
    const distanceX = (progress - .5) * distance * motionStrength;
    node.style.transform = "translateX(" + distanceX + "px)";
    node.style.opacity = String(motionStrength ? softSpan(progress) : 1);
  }

  function paintSkyDrift(time, animate, scene, dryNight) {
    const amount = state.clouds / 100;
    const gust = 1 + .3 * scene.rain;
    const first = animate ? amount * gust * (174 * Math.sin(time / 34) + 32 * Math.sin(time / 12.5)) : 0;
    const second = animate ? amount * gust * (142 * Math.sin(time / 21 + 1.7) + 26 * Math.sin(time / 8.3)) : 0;
    const brightness = .32 + .68 * scene.day + .05 * scene.rain;
    cirrus.style.opacity = String(amount * (.50 * scene.day + .19 * dryNight + .34 * scene.rain));
    coastalClouds.style.opacity = String(amount * (.46 * scene.day + .24 * dryNight + .38 * scene.rain));
    const tone = `brightness(${brightness}) saturate(${.82 - scene.rain * .30})`;
    cirrus.style.filter = tone;
    coastalClouds.style.filter = tone;
    cirrus.style.transform = `translateX(${first}px)`;
    coastalClouds.style.transform = `translateX(${second}px)`;
  }

  function paintFallingLeaf(now, animate, scene) {
    if (!animate || !state.canopy || !state.fallingleaves) {
      fallingLeaf.hidden = true;
      if (currentLeaf) nextLeaf = now + 42 + Math.random() * 58;
      currentLeaf = null;
      return;
    }
    if (!currentLeaf && now >= nextLeaf) {
      const variant = leafVariants[Math.floor(Math.random() * leafVariants.length)];
      currentLeaf = { ...variant, start: now, duration: 7.5 + Math.random() * 4.5,
        spin: (Math.random() < .5 ? -1 : 1) * (140 + Math.random() * 210),
        drift: 42 + Math.random() * 75, phase: Math.random() * Math.PI * 2 };
      fallingLeaf.src = variant.source;
      fallingLeaf.style.setProperty("--leaf-size", 12 + Math.random() * 8 + "px");
    }
    if (!currentLeaf) return;
    const progress = (now - currentLeaf.start) / currentLeaf.duration;
    if (progress >= 1) {
      currentLeaf = null;
      fallingLeaf.hidden = true;
      nextLeaf = now + 42 + Math.random() * 58;
      return;
    }
    const { x, y, spin, drift, phase } = currentLeaf;
    const flutter = Math.sin(progress * 19 + phase);
    const offsetX = progress * drift * (scene.rain * .3 + state.wind / 65) + flutter * Math.min(progress * 70, 21);
    const offsetY = Math.pow(progress, 1.16) * 810;
    fallingLeaf.hidden = false;
    fallingLeaf.style.opacity = String(Math.min(1, progress * 18, (1 - progress) * 14));
    fallingLeaf.style.filter = `brightness(${.48 + .52 * scene.day})`;
    fallingLeaf.style.transform = `translate(${x + canopyOffsetX + offsetX}px,${y + canopyOffsetY + offsetY}px) rotate(${spin * progress + flutter * 26}deg) scaleX(${.64 + .36 * Math.cos(progress * 23 + phase)})`;
  }

  function paintExtraLayers(time, skyPhase, seaPhase, scene, wet) {
    const strengths = {
      fog: state.mist / 50 * state.clouds / 100 * (.25 + scene.rain * .78 + scene.day * .07),
      sea: state.waves / 100 * (.67 + scene.day * .22 + scene.rain * .30),
      rain: rainAmount,
      litMist: rainAmount,
      wet: wet.shine * (.67 - .42 * scene.day) * state.light / 100
    };
    for (const { node, flow, pace, phase, dx, dy, opacity } of extraLayers) {
      const strength = strengths[flow];
      if (flow === "wet" || flow === "litMist") {
        node.style.opacity = String(strength * opacity);
        node.style.transform = "translateX(" + Math.sin(time * .57 + phase) * dx * strength * .43 + "px)";
        continue;
      }
      const speed = flow === "fog" ? .105 : flow === "sea" ? .22 : .39;
      const clock = flow === "fog" ? skyPhase : flow === "sea" ? seaPhase : time;
      const travel = wrap(clock * pace * speed + phase / (Math.PI * 2));
      const offset = (travel - .5) * strength * 2;
      node.style.opacity = String(strength * opacity * softSpan(travel));
      node.style.transform = "translate(" + dx * offset + "px," + dy * offset + "px)";
    }
  }

  function paintDetails(time, skyPhase, seaPhase, scene, wet) {
    const cloud = state.clouds / 100;
    const water = state.waves / 100;
    const light = state.light / 100;
    const wind = state.wind / 100;
    const style = composition.style;
    style.setProperty("--twilight", String(4 * scene.day * (1 - scene.day) * (1 - scene.rain)));
    const mist = state.mist / 50;
    const valley = wrap(skyPhase * cloud * .014 + .28);
    const shore = wrap(skyPhase * cloud * .021 + .54);
    const wash = wrap(seaPhase * water * .18 + .44);
    const breaker = wrap(seaPhase * water * .36 + .29);
    style.setProperty("--valley-slip", (valley - .5) * 70 * cloud + "px");
    style.setProperty("--shore-slip", (shore - .5) * 55 * cloud + "px");
    style.setProperty("--valley-strength", .79 * mist * softSpan(valley));
    style.setProperty("--shore-strength", (.22 + scene.rain * .50) * mist * softSpan(shore));
    style.setProperty("--surf-strength", water * (.07 + scene.rain * .035 + .19 * softSpan(breaker)));
    style.setProperty("--surf-slip", (breaker - .5) * 22 * water + "px");
    style.setProperty("--track-light", light * wet.shine * (.27 - .14 * scene.day));
    style.setProperty("--platform-light", light * wet.shine * (.35 - .22 * scene.day));
    canopy.hidden = !state.canopy;
    const strength = wind * (state.canopymotion / 50) * (1 + scene.rain * .62);
    const sway = motion.matches ? 0 : strength * (3.75 * Math.sin(time / 3.25) + 1.10 * Math.sin(time / 1.35));
    const flex = motion.matches ? 0 : strength * .98 * Math.sin(time / 2.26);
    style.setProperty("--canopy-sway", sway + "deg");
    style.setProperty("--canopy-flex", flex + "deg");
    const vapor = wrap(skyPhase * cloud * .017 + .66);
    const day = wrap(skyPhase * cloud * .016 + .35);
    style.setProperty("--vapor-slip", (vapor - .5) * 86 * cloud + "px");
    style.setProperty("--vapor-lift", (vapor - .5) * -11 * cloud + "px");
    style.setProperty("--vapor-opacity", .62 * mist * softSpan(vapor));
    style.setProperty("--day-cloud-slip", (day - .5) * 112 * cloud + "px");
    style.setProperty("--day-cloud-opacity", scene.day * .88 * softSpan(day));
    style.setProperty("--wash-slip", (wash - .5) * 36 * water + "px");
    style.setProperty("--wash-lift", (wash - .5) * 13 * water + "px");
    style.setProperty("--wash-opacity", water * (.35 + scene.day * .16 + scene.rain * .23) * softSpan(wash));
    style.setProperty("--breaker-slip", (breaker - .5) * 38 * water + "px");
    style.setProperty("--breaker-lift", (breaker - .5) * 15 * water + "px");
    style.setProperty("--breaker-opacity", water * (.38 + scene.day * .19 + scene.rain * .24) * softSpan(breaker));
    style.setProperty("--drip-slip", Math.sin(time * 4.9) * 3 + "px");
    style.setProperty("--drip-opacity", wet.runoff * .55);
    style.setProperty("--clock-light", .79 + scene.day * .34);
    lamps.style.opacity = String(light);
  }

  function syncAudio(gesture = false) {
    const playing = !hostPaused && (hostConnected || !document.hidden);
    rainAudio.setVolume(playing ? rainAmount * state.volume / 100 * .32 : 0, gesture);
  }

  const moving = () => !hostPaused && !document.hidden && !motion.matches && settingsLayer.hidden;
  function tick(now) {
    frame = 0;
    if (!moving()) {
      if (motion.matches) paint(elapsed);
      return;
    }
    frame = requestAnimationFrame(tick);
    if (now + .6 < nextFrame) return;
    const interval = 1000 / Math.min(hostFps, presets[state.quality].fps);
    const seconds = previous ? (now - previous) / 1000 : 0;
    if (!nextFrame || now - nextFrame > interval) nextFrame = now;
    nextFrame += interval;
    previous = now;
    elapsed += seconds;
    const animationDelta = seconds * (.74 + state.energy * .015);
    motionTime += animationDelta;
    cloudTime += animationDelta * state.cloudspeed / 50;
    waveTime += animationDelta * state.wavespeed / 50;
    paint(elapsed);
  }

  function schedule(repaint = true) {
    blend.setPaused(hostPaused || document.hidden || !settingsLayer.hidden, Date.now());
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    previous = 0;
    nextFrame = 0;
    if (moving()) frame = requestAnimationFrame(tick);
    else if (repaint) paint(elapsed);
  }

  const headings = {
    scene: ["Scene", "Choose the lighting and time of day.", "sun"],
    clock: ["Clock & Calendar", "Set the platform clock and date display.", "clock"],
    sky: ["Sky & Sea", "Set clouds, mist, waves and the night sky.", "wave"],
    plants: ["Vegetation", "Adjust the branches, grass and falling leaves.", "foliage"],
    weather: ["Rain", "Set rainfall, wind and surface splashes for Rainy Night.", "moon"],
    audio: ["Audio", "Set how softly the rain patters. Audio follows the scene transition.", "sliders"],
    display: ["Display", "Choose the framing, performance and OLED protection.", "display"],
    language: ["Language", "Choose a language for the settings and clock.", "language"]
  };
  const forms = {
    scene: [["scene", "Scene", [["storm", "Rainy Night"], ["night", "Clear Night"], ["day", "Clear Day"], ["auto", "Automatic · Local clock"]]],
      ["transition", "Transition duration"], ["light", "Lamp glow"]],
    clock: [["clock", "Show clock"], ["clockdate", "Show date"],
      ["clockstyle", "Clock style", [["analog", "Analog"], ["digital", "Digital"]]],
      ["format", "Digital clock format", [["auto", "System"], ["12", "12-hour"], ["24", "24-hour"]]],
      ["calendarstyle", "Calendar style", [["match", "Match clock"], ["paper", "Paper calendar"]]]],
    sky: [["clouds", "Cloud and mist drift"], ["cloudspeed", "Cloud speed"], ["mist", "Mist intensity"],
      ["waves", "Waves and foam"], ["wavespeed", "Wave speed"], ["stars", "Star rotation speed"]],
    plants: [["branch", "Foreground branch"], ["branchmotion", "Left branch sway"],
      ["canopy", "Right branch"], ["canopymotion", "Right branch sway"],
      ["grassmotion", "Grass sway"], ["fallingleaves", "Occasional falling leaves"]],
    weather: [["rain", "Rain intensity"], ["wind", "Wind"], ["splash", "Surface splashes"]],
    audio: [["volume", "Rain volume"]],
    display: [["framing", "Aspect ratio", [["auto", "Automatic"], ...Object.keys(ratios).map(ratio => [ratio, ratio])],
      "ratio", "Auto fills your screen. A fixed format centers the scene."],
      ["panorama", "Ultrawide coast", null, "wave"],
      ["oled", "OLED protection", null, "shield", "Gently shifts the scene and clock by up to 2 pixels."],
      ["quality", "Performance", [["eco", "Eco · 24 FPS"], ["balanced", "Balanced · 30 FPS"], ["high", "High · 60 FPS"]], "display"],
      ["energy", "Animation speed", null, "motion"]],
    language: [["language", "Language", [["auto", "System language"],
      ...Object.entries(languages).map(([id, [, , title]]) => [id, title])]]]
  };
  let section = "scene";
  const nav = byId("sections");
  const panel = byId("panel");

  function updateLanguage() {
    document.documentElement.lang = locale();
    settingsLayer.dir = language() === "ar" ? "rtl" : "ltr";
    byId("settings-text").textContent = tr("Settings");
    settingsTrigger.setAttribute("aria-label", tr("Settings"));
    settingsTrigger.title = tr("Settings");
    byId("dialog-heading-text").textContent = tr("Settings");
    byId("close-text").textContent = tr("Close");
    byId("scrim").setAttribute("aria-label", tr("Close settings"));
    nav.setAttribute("aria-label", tr("Settings"));
    for (const [id, [title]] of Object.entries(headings)) {
      byId("tab-" + id).querySelector(".station-tab-title").textContent = tr(title);
    }
    for (const el of settingsLayer.querySelectorAll("[data-copy]")) el.textContent = tr(el.dataset.copy);
    for (const el of settingsLayer.querySelectorAll("[data-aria-copy]")) el.setAttribute("aria-label", tr(el.dataset.ariaCopy));
  }

  function updateDate(date) {
    const year = String(date.getFullYear()).padStart(4, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const localDate = `${year}-${month}-${day}`;
    const key = `${locale()}:${localDate}`;
    if (dateDisplayKey === key) return;
    dateDisplayKey = key;
    digitalDate.dateTime = localDate;
    digitalDate.textContent = new Intl.DateTimeFormat(locale(), { calendar: "gregory", year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
    analogDate.dateTime = localDate;
    const parts = new Intl.DateTimeFormat(locale(), { calendar: "gregory", month: "short", day: "numeric", weekday: "short" }).formatToParts(date);
    calendarMonth.textContent = parts.find(part => part.type === "month").value;
    calendarDay.textContent = parts.find(part => part.type === "day").value;
    calendarWeekday.textContent = parts.find(part => part.type === "weekday").value;
  }

  // The railing post under the portrait clock is part of the coast artwork.
  const portraitClock = { x: 420, y: 519, postBottom: 635, digitalDrop: 20 };
  sign.style.setProperty("--portrait-clock-x", portraitClock.x + "px");
  sign.style.setProperty("--portrait-clock-y", portraitClock.y + "px");
  sign.style.setProperty("--portrait-clock-digital-drop", portraitClock.digitalDrop + "px");
  sign.style.setProperty("--portrait-clock-mount", (portraitClock.postBottom - portraitClock.y) + "px");
  function updateClock() {
    const date = new Date();
    const format = { hour: "2-digit", minute: "2-digit" };
    if (state.format !== "auto") format.hourCycle = state.format === "12" ? "h12" : "h23";
    const label = new Intl.DateTimeFormat(locale(), format).format(date);
    if (clock.textContent !== label) clock.textContent = label;
    clock.dateTime = date.toISOString();
    sign.dataset.clockStyle = state.clockstyle;
    const digital = state.clockstyle === "digital";
    const paper = state.clockdate && (!digital || state.calendarstyle === "paper");
    sign.dataset.calendarDisplay = !state.clockdate ? "none" : paper ? "paper" : "digital";
    if (state.clockdate) updateDate(date);
    sign.style.setProperty("--hour-hand", (date.getHours() % 12 * 30 + date.getMinutes() * .5) + "deg");
    sign.style.setProperty("--minute-hand", (date.getMinutes() * 6 + date.getSeconds() * .10) + "deg");
    const portrait = viewWidth < viewHeight;
    sign.classList.toggle("portrait-clock", portrait);
    const halfWidth = digital ? 35 : paper ? 28 : 25;
    const left = originX + (portrait ? portraitClock.x - halfWidth : digital ? 1170 : paper ? 1186 : 1190) * scale;
    const right = originX + (portrait ? portraitClock.x + halfWidth : 1254) * scale;
    const top = originY + (portrait ? portraitClock.y + (digital ? portraitClock.digitalDrop : 0) : digital ? 375 : 362) * scale;
    const bottom = originY + (portrait ? portraitClock.postBottom : paper ? (digital ? 458 : 466) : 415) * scale;
    sign.hidden = !state.clock || left < 6 || right > viewWidth - 6 || top < 6 || bottom > viewHeight - 6;
  }

  const durationFor = value => 1.2 + value * .06;
  function update(name) {
    if (["quality", "panorama", "framing", "oled"].includes(name)) {
      resize();
      updateClock();
      schedule();
    } else if (name === "language") {
      updateLanguage();
      renderPanel();
      updateClock();
    } else if (name === "clock" || name === "clockdate" || name === "calendarstyle" || name === "format" || name === "clockstyle") {
      updateClock();
    } else if (name === "scene") {
      blend.choose(state.scene, Date.now(), motion.matches ? 0 : durationFor(state.transition) * 1000);
      paint(elapsed);
    } else {
      paint(elapsed);
    }
  }

  function fieldTitle(card, name, caption, icon, description) {
    const title = document.createElement("span");
    title.className = "station-field-label";
    title.id = "label-" + name;
    if (icon) SettingsUI.setIcon(title, icon);
    title.append(document.createTextNode(tr(caption)));
    card.append(title);
    if (description) {
      const note = document.createElement("span");
      note.className = "station-field-description";
      note.id = "description-" + name;
      note.textContent = tr(description);
      card.append(note);
    }
    return title;
  }

  function field([name, caption, options, icon, description]) {
    if (options) {
      const card = document.createElement("section");
      card.className = "station-field station-choice";
      const title = fieldTitle(card, name, caption, icon, description);
      const choices = document.createElement("div");
      choices.id = "setting-" + name;
      choices.className = "station-options";
      choices.setAttribute("role", "group");
      choices.setAttribute("aria-labelledby", title.id);
      if (description) choices.setAttribute("aria-describedby", "description-" + name);
      for (const [value, label] of options) {
        const choice = document.createElement("button");
        choice.type = "button";
        choice.className = "choice";
        choice.textContent = tr(label);
        if (name === "language" && value !== "auto") choice.lang = languages[value][0];
        choice.setAttribute("aria-pressed", String(state[name] === value));
        choice.addEventListener("click", () => {
          setValue(name, value);
          for (const item of choices.children) item.setAttribute("aria-pressed", String(item === choice));
          try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* Storage is optional. */ }
          update(name);
        });
        choices.append(choice);
      }
      card.append(choices);
      return card;
    }
    const card = document.createElement("label");
    card.className = "station-field";
    const title = fieldTitle(card, name, caption, icon, description);
    const control = document.createElement("input");
      if (booleanKeys.has(name)) {
        control.type = "checkbox";
        control.className = "switch";
        control.checked = state[name];
      } else {
        control.type = "range";
        control.min = "0";
        control.max = "100";
        control.value = state[name];
        const output = document.createElement("output");
        const formatRange = () => name === "transition"
          ? new Intl.NumberFormat(locale(), {minimumFractionDigits: 1, maximumFractionDigits: 1}).format(durationFor(control.valueAsNumber)) + " s"
          : new Intl.NumberFormat(locale(), {style: "percent"}).format(control.valueAsNumber / 100);
        output.textContent = formatRange();
        title.append(output);
        control.addEventListener("input", () => { output.textContent = formatRange(); });
        SettingsUI.bindRangePointer(control, control, clientX => {
          const box = control.getBoundingClientRect();
          if (!box.width) return;
          const progress = Math.max(0, Math.min(1, (clientX - box.left) / box.width));
          control.value = Math.round((settingsLayer.dir === "rtl" ? 1 - progress : progress) * 100);
          control.dispatchEvent(new Event("input", { bubbles: true }));
        });
      }
    control.id = "setting-" + name;
    if (description) {
      control.setAttribute("aria-labelledby", title.id);
      control.setAttribute("aria-describedby", "description-" + name);
    }
    control.addEventListener("input", () => {
      setValue(name, booleanKeys.has(name) ? control.checked : control.valueAsNumber);
      try { localStorage.setItem(key, JSON.stringify(state)); } catch { /* Storage is optional. */ }
      update(name);
      if (name === "volume") syncAudio(true);
    });
    card.append(control);
    return card;
  }

  function renderPanel() {
    const [title, description] = headings[section];
    const heading = document.createElement("h2");
    heading.textContent = tr(title);
    const intro = document.createElement("p");
    intro.className = "station-description";
    intro.textContent = tr(description);
    const fields = document.createElement("div");
    fields.className = "station-fields";
    fields.append(...forms[section].map(field));
    panel.replaceChildren(heading, intro, fields);
    panel.setAttribute("aria-labelledby", "tab-" + section);
  }

  for (const [name, [title, , icon]] of Object.entries(headings)) {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.className = "tab";
    tab.id = "tab-" + name;
    const label = document.createElement("span");
    label.className = "station-tab-title";
    label.textContent = tr(title);
    tab.append(label);
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", "panel");
    tab.setAttribute("aria-selected", String(section === name));
    tab.tabIndex = section === name ? 0 : -1;
    SettingsUI.setIcon(tab, icon);
    tab.addEventListener("click", () => {
      section = name;
      for (const item of nav.children) {
        const selected = item === tab;
        item.setAttribute("aria-selected", String(selected));
        item.tabIndex = selected ? 0 : -1;
      }
      renderPanel();
    });
    nav.append(tab);
  }
  renderPanel();
  SettingsUI.decorateIcons();
  SettingsUI.bindTabs(nav);
  setTimeout(() => settingsTrigger.classList.add("dock-compact"), 4200);
  SettingsUI.createDialog({ layer: settingsLayer, dialog: byId("settings"), trigger: settingsTrigger, translate: tr,
    close: byId("close-settings"), scrim: byId("scrim"), background: wallpaper,
    onOpen() {
      schedule(false);
      renderPanel();
    },
    onClose() { schedule(); }
  });
  updateLanguage();

  window.wallpaperPropertyListener = {
    applyUserProperties(properties) {
      hostConnected = true;
      for (const [name, entry] of Object.entries(properties)) {
        if (!Object.hasOwn(defaults, name) || !entry || previousNative.get(name) === entry.value) continue;
        previousNative.set(name, entry.value);
        if (!nativeReady && defaults[name] === entry.value) continue;
        setValue(name, entry.value);
        update(name);
      }
      nativeReady = true;
      syncAudio();
      if (!settingsLayer.hidden) renderPanel();
    },
    applyGeneralProperties(properties) {
      hostConnected = true;
      if (Number.isFinite(properties.fps) && properties.fps > 0) {
        hostFps = properties.fps;
        schedule();
      }
    },
    setPaused(paused) {
      hostConnected = true;
      hostPaused = Boolean(paused);
      schedule();
    }
  };
  settingsTrigger.addEventListener("click", () => { if (!hostConnected) syncAudio(true); });
  window.addEventListener("resize", () => { resize(); updateClock(); });
  document.addEventListener("visibilitychange", schedule);
  motion.addEventListener("change", () => {
    if (motion.matches) blend.choose(state.scene, Date.now(), 0);
    schedule();
  });
  setInterval(() => {
    updateClock();
    if (motion.matches && !hostPaused && !document.hidden && settingsLayer.hidden) paint(elapsed);
  }, 1000);
  resize();
  updateClock();
  schedule();
})();
