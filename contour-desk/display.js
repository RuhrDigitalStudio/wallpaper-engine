(() => {
  "use strict";

  const languages = {
    en: { label: "English", locale: "en-US" },
    de: { label: "Deutsch", locale: "de-DE" },
    fr: { label: "Français", locale: "fr-FR" },
    es: { label: "Español", locale: "es-ES" },
    it: { label: "Italiano", locale: "it-IT" },
    pt: { label: "Português", locale: "pt-BR" },
    nl: { label: "Nederlands", locale: "nl-NL" },
    pl: { label: "Polski", locale: "pl-PL" },
    tr: { label: "Türkçe", locale: "tr-TR" },
    uk: { label: "Українська", locale: "uk-UA" },
    ru: { label: "Русский", locale: "ru-RU" },
    ja: { label: "日本語", locale: "ja-JP" },
    ko: { label: "한국어", locale: "ko-KR" },
    zh: { label: "简体中文", locale: "zh-CN" },
    "zh-hant": { label: "繁體中文", locale: "zh-TW" },
    ar: { label: "العربية", locale: "ar-SA" },
    hi: { label: "हिन्दी", locale: "hi-IN" },
  };
  const phraseIds = ["focus", "space", "pace", "quiet", "step"];
  const words = {
    en: ["Find a point of focus.", "Make room for ideas.", "Move at your own pace.", "Less noise, more signal.", "The next step is enough.", "A moment to focus", "Begin here."],
    de: ["Finde deinen Fokus.", "Schaffe Raum für Ideen.", "Geh in deinem Tempo.", "Weniger Lärm, mehr Klarheit.", "Der nächste Schritt genügt.", "Ein Moment für Fokus", "Fang hier an."],
    fr: ["Trouve ton point d’attention.", "Fais de la place aux idées.", "Avance à ton rythme.", "Moins de bruit, plus de clarté.", "Le prochain pas suffit.", "Un instant pour se concentrer", "Commence ici."],
    es: ["Elige en qué concentrarte.", "Haz sitio para las ideas.", "Avanza a tu ritmo.", "Menos ruido, más claridad.", "Basta con el siguiente paso.", "Un momento de concentración", "Empieza aquí."],
    it: ["Trova il tuo punto di attenzione.", "Fai spazio alle idee.", "Procedi al tuo ritmo.", "Meno rumore, più chiarezza.", "Il prossimo passo basta.", "Un momento per concentrarsi", "Inizia qui."],
    pt: ["Encontre seu ponto de foco.", "Abra espaço para ideias.", "Avance no seu ritmo.", "Menos ruído, mais clareza.", "O próximo passo basta.", "Um momento para se concentrar", "Comece aqui."],
    nl: ["Vind je aandachtspunt.", "Maak ruimte voor ideeën.", "Ga in je eigen tempo.", "Minder ruis, meer helderheid.", "De volgende stap volstaat.", "Een moment van aandacht", "Begin hier."],
    pl: ["Znajdź punkt skupienia.", "Zrób miejsce na pomysły.", "Idź własnym tempem.", "Mniej szumu, więcej jasności.", "Wystarczy kolejny krok.", "Chwila skupienia", "Zacznij tutaj."],
    tr: ["Odak noktanı bul.", "Fikirlere yer aç.", "Kendi hızında ilerle.", "Daha az gürültü, daha çok netlik.", "Bir sonraki adım yeter.", "Odaklanmak için bir an", "Buradan başla."],
    uk: ["Знайди точку зосередження.", "Звільни місце для ідей.", "Рухайся у своєму темпі.", "Менше шуму, більше ясності.", "Наступного кроку достатньо.", "Мить для зосередження", "Почни тут."],
    ru: ["Найди точку внимания.", "Освободи место для идей.", "Двигайся в своём темпе.", "Меньше шума, больше ясности.", "Достаточно следующего шага.", "Минута сосредоточенности", "Начни здесь."],
    ja: ["意識を向ける先を見つけよう。", "アイデアのために余白をつくる。", "自分のペースで進もう。", "雑音を減らし、明瞭さを増やす。", "次の一歩でいい。", "集中するためのひととき", "ここから始めよう。"],
    ko: ["집중할 곳을 찾아보세요.", "아이디어를 위한 여백을 만드세요.", "나만의 속도로 나아가세요.", "소음을 줄이고 더 선명하게.", "다음 한 걸음이면 충분해요.", "집중하는 한순간", "여기서 시작해요."],
    zh: ["找到你的专注点。", "给想法留些空间。", "按自己的节奏前进。", "少一点杂音，多一点清晰。", "下一步就足够。", "留给专注的片刻", "从这里开始。"],
    "zh-hant": ["找到你的專注點。", "給想法留些空間。", "按自己的步調前進。", "少一點雜音，多一點清晰。", "下一步就足夠。", "留給專注的片刻", "從這裡開始。"],
    ar: ["ابحث عن نقطة تركيزك.", "أفسح المجال للأفكار.", "تقدّم بإيقاعك الخاص.", "ضوضاء أقل ووضوح أكثر.", "تكفي الخطوة التالية.", "لحظة للتركيز", "ابدأ هنا."],
    hi: ["ध्यान का एक बिंदु चुनें।", "विचारों के लिए जगह बनाएँ।", "अपनी गति से आगे बढ़ें।", "कम शोर, अधिक स्पष्टता।", "अगला कदम ही काफ़ी है।", "ध्यान के लिए एक पल", "यहाँ से शुरू करें।"],
  };
  const toggleCopy = {
    en: ["Show clock", "Show text"], de: ["Uhr anzeigen", "Text anzeigen"],
    fr: ["Afficher l’heure", "Afficher le texte"], es: ["Mostrar la hora", "Mostrar el texto"],
    it: ["Mostra l’ora", "Mostra il testo"], pt: ["Mostrar relógio", "Mostrar texto"],
    nl: ["Klok tonen", "Tekst tonen"], pl: ["Pokaż zegar", "Pokaż tekst"],
    tr: ["Saati göster", "Metni göster"], uk: ["Показати час", "Показати текст"],
    ru: ["Показать время", "Показать текст"], ja: ["時刻を表示", "文章を表示"],
    ko: ["시계 표시", "텍스트 표시"], zh: ["显示时钟", "显示文本"],
    "zh-hant": ["顯示時鐘", "顯示文字"], ar: ["إظهار الساعة", "إظهار النص"],
    hi: ["घड़ी दिखाएँ", "पाठ दिखाएँ"],
  };

  function supportedLanguage(tag) {
    const normalized = String(tag || "").toLowerCase();
    const base = normalized.split("-")[0];
    if (base === "zh") return /(?:^|-)hant|-(?:tw|hk|mo)(?:-|$)/.test(normalized) ? "zh-hant" : "zh";
    return Object.hasOwn(languages, base) ? base : null;
  }

  function languageId(tag) {
    return supportedLanguage(tag) || "en";
  }

  let autoLanguageKey = "", autoLocale = "";
  function locale(settings = {}) {
    if (Object.hasOwn(languages, settings.language)) return languages[settings.language].locale;
    const candidates = [...(navigator.languages || []), navigator.language];
    const key = candidates.join(",");
    if (key === autoLanguageKey && autoLocale) return autoLocale;
    let first = "";
    for (const candidate of candidates) {
      if (!candidate) continue;
      try {
        if (!Intl.DateTimeFormat.supportedLocalesOf([candidate]).length) continue;
        const canonical = Intl.getCanonicalLocales(candidate)[0];
        if (!first) first = canonical;
        if (supportedLanguage(canonical)) {
          autoLanguageKey = key;
          autoLocale = canonical;
          return canonical;
        }
      } catch {
        // Continue to the next advertised locale.
      }
    }
    autoLanguageKey = key;
    autoLocale = first || Intl.DateTimeFormat().resolvedOptions().locale;
    return autoLocale;
  }

  function label(settings, en, de) {
    return languageId(locale(settings)) === "de" ? de : en;
  }

  function phrases(settings) {
    const vocabulary = words[languageId(locale(settings))];
    return phraseIds.map((id, index) => ({ id, text: vocabulary[index] }));
  }

  function clamped(value, min, max, fallback) {
    return Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
  }

  const segmenters = new Map();
  function limitText(value, length, localeTag) {
    const clean = typeof value === "string" ? value.replace(/[\u0000-\u0020\u007f]+/g, " ").trim() : "";
    if (!clean || clean.length <= length) return clean;
    if (typeof Intl.Segmenter !== "function") return [...clean].slice(0, length).join("");
    if (!segmenters.has(localeTag)) segmenters.set(localeTag, new Intl.Segmenter(localeTag, { granularity: "grapheme" }));
    let result = "";
    let size = 0;
    for (const item of segmenters.get(localeTag).segment(clean)) {
      if (size >= length) break;
      result += item.segment;
      size += 1;
    }
    return result;
  }

  function node(tag, name) {
    const result = document.createElement(tag);
    result.className = name;
    return result;
  }

  function create(root) {
    const hero = node("article", "hero");
    const caption = node("p", "hero-caption");
    const primary = node("div", "hero-primary");
    const message = node("h1", "hero-message");
    const timeSide = node("div", "hero-time");
    const clock = node("time", "hero-clock");
    const date = node("time", "hero-date");
    const note = node("p", "hero-note");
    const trigger = node("button", "hero-trigger");
    timeSide.append(clock, date);
    primary.append(message, timeSide, trigger);
    hero.append(caption, primary, note);
    root.replaceChildren(hero);
    [caption, message, clock, date, note].forEach(element => { element.dir = "auto"; });
    trigger.type = "button";
    trigger.hidden = true;
    trigger.setAttribute("aria-pressed", "false");

    let mode = "off", localeTag = "en-US", copyId = "en";
    let timeFormat, dateFormat, dayPeriod = true, seconds = false, dateEnabled = false;
    let hovered = false, pinned = false, paused = false, destroyed = false;
    let timer = 0, fitFrame = 0, fitNeeded = true;
    let formatKey = "", displayKey = "", lastWidth = 0;

    function fitMessage() {
      fitFrame = 0;
      if (destroyed || message.hidden || !fitNeeded || !message.clientWidth) return;
      fitNeeded = false;
      message.style.removeProperty("font-size");
      const base = Number.parseFloat(getComputedStyle(message).fontSize);
      if (!base) return;
      // Reflow only when the text, configured scale, or available width changes.
      const fits = () => {
        const style = getComputedStyle(message);
        const line = Number.parseFloat(style.lineHeight) || Number.parseFloat(style.fontSize) * 1.18;
        return message.scrollHeight <= line * 3 + 2 && message.scrollWidth <= message.clientWidth + 2;
      };
      if (fits()) return;
      let lower = Math.min(5, base);
      let upper = base;
      for (let count = 0; count < 7; count += 1) {
        const middle = (lower + upper) / 2;
        message.style.fontSize = middle + "px";
        if (fits()) lower = middle;
        else upper = middle;
      }
      message.style.fontSize = lower.toFixed(2) + "px";
    }

    function requestFit() {
      fitNeeded = true;
      if (!fitFrame && !message.hidden && !destroyed) fitFrame = requestAnimationFrame(fitMessage);
    }

    function setText(element, text) {
      if (element.textContent !== text) element.textContent = text;
    }

    function updateClock() {
      clearTimeout(timer);
      timer = 0;
      if (destroyed || paused || document.hidden || (clock.hidden && date.hidden)) return;
      const now = new Date();
      if (!clock.hidden) {
        const formatted = dayPeriod ? timeFormat.format(now) : timeFormat.formatToParts(now)
          .filter(part => part.type !== "dayPeriod").map(part => part.value).join("").trim();
        setText(clock, formatted);
        const fields = [now.getHours(), now.getMinutes()];
        if (seconds) fields.push(now.getSeconds());
        clock.dateTime = fields.map(value => String(value).padStart(2, "0")).join(":");
      }
      if (!date.hidden) {
        setText(date, dateFormat.format(now));
        date.dateTime = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
          .map((value, i) => String(value).padStart(i ? 2 : 4, "0")).join("-");
      }
      if (!clock.hidden) {
        const interval = seconds ? 1000 : 60000;
        timer = setTimeout(updateClock, interval - Date.now() % interval + 18);
      } else {
        const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
        timer = setTimeout(updateClock, Math.max(100, midnight - now + 50));
      }
    }

    function showView() {
      const showClock = mode === "always" || pinned || (mode === "hover" && hovered);
      hero.classList.toggle("show-time", showClock);
      hero.classList.toggle("date-only", mode === "off" && dateEnabled);
      message.hidden = showClock;
      clock.hidden = !showClock;
      date.hidden = !dateEnabled || (!showClock && mode !== "off");
      timeSide.hidden = clock.hidden && date.hidden;
      trigger.hidden = mode !== "click" && mode !== "hover";
      trigger.setAttribute("aria-pressed", String(pinned));
      trigger.setAttribute("aria-label", toggleCopy[copyId][0]);
      trigger.title = toggleCopy[copyId][pinned ? 1 : 0];
      if (fitNeeded && !message.hidden) requestFit();
      updateClock();
    }

    trigger.addEventListener("pointerenter", event => {
      if (event.pointerType === "touch") return;
      hovered = true;
      if (mode === "hover") showView();
    });
    trigger.addEventListener("pointerleave", () => {
      hovered = false;
      if (mode === "hover") showView();
    });
    trigger.addEventListener("click", () => {
      if (mode !== "click" && mode !== "hover") return;
      pinned = !pinned;
      if (!pinned) hovered = false;
      showView();
    });
    trigger.addEventListener("keydown", event => {
      if (event.key !== "Escape" || !pinned) return;
      pinned = false;
      hovered = false;
      showView();
    });
    const observe = typeof ResizeObserver === "function" ? new ResizeObserver(entries => {
      const width = entries[0] && entries[0].contentRect.width;
      if (width && Math.abs(width - lastWidth) > 0.5) {
        lastWidth = width;
        requestFit();
      }
    }) : null;
    if (observe) observe.observe(primary);
    else window.addEventListener("resize", requestFit);
    document.addEventListener("visibilitychange", updateClock);
    if (document.fonts) document.fonts.ready.then(requestFit);

    function setShift(x,y) {
      root.style.setProperty("--oled-x",clamped(x,-16,16,0)+"px");
      root.style.setProperty("--oled-y",clamped(y,-16,16,0)+"px");
    }

    function update(settings = {}) {
      if (destroyed) return;
      const preferredLocale = locale(settings);
      const preferredLanguage = languageId(preferredLocale);
      const newMode = ["off", "hover", "click", "always"].includes(settings.clockMode) ? settings.clockMode : "hover";
      const vocabulary = words[preferredLanguage];
      const phraseIndex = Math.max(0, phraseIds.indexOf(settings.phrase));
      const headline = limitText(settings.headline, 100, preferredLocale) || vocabulary[phraseIndex];
      const kicker = limitText(settings.caption, 72, preferredLocale) || vocabulary[5];
      const footnote = limitText(settings.note, 90, preferredLocale) || vocabulary[6];
      const scale = clamped(settings.textScale, 0.65, 1.55, 1);
      const ink = typeof settings.ink === "string" && /^#[\da-f]{6}$/i.test(settings.ink) ? settings.ink : "#f2fbf8";
      root.style.setProperty("--text-scale", scale);
      root.style.setProperty("--ink", ink);
      setShift(settings.oledX,settings.oledY);
      const visibleContent = JSON.stringify([preferredLocale, headline, kicker, footnote, scale]);
      if (visibleContent !== displayKey) {
        displayKey = visibleContent;
        hero.lang = preferredLocale;
        [message, caption, note].forEach(element => { element.lang = preferredLocale; });
        setText(message, headline);
        setText(caption, kicker);
        setText(note, footnote);
        requestFit();
      }
      const format = settings.clockFormat;
      seconds = settings.seconds === true;
      dayPeriod = settings.ampm !== false;
      dateEnabled = settings.date === true;
      const newFormat = JSON.stringify([preferredLocale, format, seconds, dayPeriod, dateEnabled]);
      const modeChanged = mode !== newMode;
      if (modeChanged) {
        mode = newMode;
        pinned = false;
        hovered = false;
      }
      localeTag = preferredLocale;
      copyId = preferredLanguage;
      if (newFormat !== formatKey) {
        formatKey = newFormat;
        const options = { hour: "numeric", minute: "2-digit" };
        if (seconds) options.second = "2-digit";
        if (format === "24") options.hourCycle = "h23";
        if (format === "12") options.hourCycle = "h12";
        timeFormat = new Intl.DateTimeFormat(localeTag, options);
        dateFormat = new Intl.DateTimeFormat(localeTag, { dateStyle: "full" });
        showView();
      } else if (modeChanged) {
        showView();
      }
    }

    return {
      update,
      setShift,
      pause(value) {
        if (destroyed || paused === Boolean(value)) return;
        paused = Boolean(value);
        updateClock();
      },
      destroy() {
        destroyed = true;
        clearTimeout(timer);
        cancelAnimationFrame(fitFrame);
        if (observe) observe.disconnect();
        else window.removeEventListener("resize", requestFit);
        document.removeEventListener("visibilitychange", updateClock);
        hero.remove();
      },
    };
  }

  window.ContourDisplay = { languages, languageId, locale, label, phrases, create, limitText };
})();
