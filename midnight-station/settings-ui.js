(() => {
  "use strict";

  const focusable = 'a[href],button,input,select,textarea,summary,[contenteditable="true"],[tabindex]';
  const usable = node => node.isConnected && !node.matches(":disabled") &&
    !node.closest("[inert]") && node.getClientRects().length &&
    getComputedStyle(node).visibility === "visible";

  const icons = {
    settings: "M5 4v16m7-16v16m7-16v16M3 9h4m3 6h4m3-7h4",
    gear: "M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm8 4.5-2 .5-.6 1.5 1 1.8-1.6 1.6-1.8-1-.9.4-.5 2h-2.2l-.5-2-1.5-.6-1.8 1-1.6-1.6 1-1.8-.5-1.2-2-.5v-2.2l2-.5.6-1.5-1-1.8 1.6-1.6 1.8 1 1.2-.5.5-2h2.2l.5 2 1.5.6 1.8-1 1.6 1.6-1 1.8.5 1.2 2 .5z",
    foliage: "M4.5 19.5c2-3.5 4.7-6.1 8-8.5M7 16c-4-1.5-4-5.8-3.3-8.5 4.6-.5 7.4 1.2 7.7 4.7M10.7 13.7C10 8.7 13 5 20 4.5c.3 7-3 10.1-9.3 9.2z",
    surface: "M3 9l9-5 9 5-9 5-9-5zm1 5 8 4 8-4m-16 4 8 4 8-4",
    palette: "M20.5 11.3c0-4.1-3.7-7.3-8.5-7.3s-8.5 3.5-8.5 8 3.6 8 8 8h1.7c1.2 0 1.8-1 1-2l-.4-.5c-.9-1.2 0-2.6 1.3-2.6h2.3c1.7 0 3.1-1.5 3.1-3.6zM8 10h.01m3.7-2.5h.01m4.2 2.2h.01M7 14h.01",
    clock: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 7.5v5l3 2",
    text: "M4 19l5.5-14L15 19M6 14h7m3.5 5v-6a2.1 2.1 0 0 1 4.2 0v6m-4.2-3.5h4.2",
    display: "M5 5h14a2 2 0 0 1 2 2v9H3V7a2 2 0 0 1 2-2zm7 11v4m-4 0h8",
    close: "M6 6l12 12M18 6 6 18",
    grid: "M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm-1 8h16m-8-8v16",
    crosshair: "M12 3.5v4m0 9v4m-8.5-8.5h4m9 0h4m-8.5-5a5 5 0 1 0 0 10 5 5 0 0 0 0-10z",
    ratio: "M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm9 4h3v3m-7 3H7v-3m0 3 3-3m7-3-3 3",
    layout: "M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm4 0v16m0-7h11",
    sliders: "M4 7h3m4 0h9M4 12h10m4 0h2M4 17h3m4 0h9m-11-8a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm7 5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm-7 5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
    language: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zm0 0c-4.5 4.2-4.5 12.8 0 17m0-17c4.5 4.2 4.5 12.8 0 17M4 12h16",
    motion: "M4 16h4l4-9 3 5h5m-3-3 3 3-3 3M5 8h3m-5 4h2",
    wave: "M3 14c3 0 3-5 6-5s3 5 6 5 3-5 6-5M4 18c2 0 3-3 5-3s3 3 5 3 3-3 5-3",
    repeat: "M19.5 8H8a4.5 4.5 0 0 0-4.5 4.5m13-7.5 3 3-3 3m-12 5H16a4.5 4.5 0 0 0 4.5-4.5m-13 7.5-3-3 3-3",
    shield: "M12 3.5l7 3v5.7c0 3.8-3.2 6.7-7 8.3-3.8-1.6-7-4.5-7-8.3V6.5l7-3zM9 12l2 2 4-4",
    sun: "M12 7.5a4.5 4.5 0 1 0 0 9 4.5 4.5 0 0 0 0-9zM12 3v2m0 14v2M3 12h2m14 0h2M6 6l1.5 1.5m9 9L18 18m0-12-1.5 1.5m-9 9L6 18",
    moon: "M19.7 14.5A8 8 0 0 1 9.5 4.3 8 8 0 1 0 19.7 14.5z",
    glass: "M6 5h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zm2 6 3-3m-3 8 7-7m0 7 2-2",
    minus: "M5 12h14",
    plus: "M5 12h14M12 5v14",
    left: "M19 12H5m6-6-6 6 6 6",
    right: "M5 12h14m-6-6 6 6-6 6",
    up: "M12 19V5m-6 6 6-6 6 6",
    down: "M12 5v14m-6-6 6 6 6-6",
    play: "M8 5.5l10 6.5-10 6.5v-13z",
    pause: "M8 5.5v13m8-13v13",
    skip: "M6 5.5 16 12 6 18.5v-13zm12.5 0v13",
    grip: "M9 6h.01m6 0h.01m-6 6h.01m6 0h.01m-6 6h.01m6 0h.01",
    image: "M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm1 13 4-4 3 3 3-3 2 2m-2-6h.01",
    reset: "M5 8a7.8 7.8 0 1 1 0 8m0-8V4m0 4h4",
    check: "M5 12.5l4.5 4.5 9.5-10",
    info: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 8h.01M12 11.5v4.5",
    calendar: "M5 6h14a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zm3-2v4m8-4v4M4 10h16m-12 4h.01m4 0h.01m4 0h.01",
    save: "M5 4h12l3 3v13H4V5a1 1 0 0 1 1-1zm2 0v6h9V4M8 20v-6h8v6",
    trash: "M4 6.5h16M9 6.5V4h6v2.5M6 7l.8 12.5h10.4L18 7m-8 3v6m4-6v6",
    upload: "M12 15V4m-4 4 4-4 4 4M5 14v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-5",
    contrast: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zm0 0v17m0-7 4.8 4.8M12 8l7.2 7.2M12 4l8.4 8.4"
  };
  const svgNamespace = "http://www.w3.org/2000/svg";

  function setIcon(element, name) {
    const current = element.querySelector(":scope > .settings-ui-icon");
    if (!name || !Object.hasOwn(icons, name)) {
      current?.remove();
      element.classList.remove("settings-ui-icon-host");
      delete element.dataset.settingsIcon;
      return null;
    }

    element.classList.add("settings-ui-icon-host");
    element.dataset.settingsIcon = name;
    if (current?.dataset.icon === name) return current;

    current?.remove();
    const icon = document.createElementNS(svgNamespace, "svg");
    icon.classList.add("settings-ui-icon");
    icon.dataset.icon = name;
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("aria-hidden", "true");
    icon.setAttribute("focusable", "false");
    const path = document.createElementNS(svgNamespace, "path");
    path.setAttribute("d", icons[name]);
    icon.append(path);
    element.prepend(icon);
    return icon;
  }

  function decorateIcons(root = document) {
    if (root.matches?.("[data-settings-icon]")) setIcon(root, root.dataset.settingsIcon);
    root.querySelectorAll("[data-settings-icon]").forEach(node => setIcon(node, node.dataset.settingsIcon));
  }

  function createProfileLink(dialog, translate) {
    const { settingsLink, settingsLogo, settingsLinkLabel } = dialog.dataset;
    if (!settingsLink || !URL.canParse(settingsLink)) return null;
    const url = new URL(settingsLink);
    if (url.origin !== "https://github.com") return null;

    const profileControl = document.createElement("details");
    profileControl.className = "settings-ui-profile";
    const profile = url.pathname.split("/").filter(Boolean)[0];
    const title = settingsLinkLabel || (profile ? profile + " · GitHub" : "GitHub");
    const trigger = document.createElement("summary");
    trigger.className = "settings-ui-profile-trigger";
    trigger.title = title;
    trigger.setAttribute("role", "button");
    trigger.setAttribute("aria-label", title);
    trigger.setAttribute("aria-expanded", "false");
    if (settingsLogo && /^[\w.-]+\.png$/i.test(settingsLogo)) {
      const mark = document.createElement("img");
      mark.src = settingsLogo;
      mark.alt = "";
      mark.width = 22;
      mark.height = 22;
      mark.decoding = "async";
      trigger.append(mark);
    }
    const label = document.createElement("span");
    label.textContent = "GitHub · by RDS";
    trigger.append(label);

    const popover = document.createElement("div");
    popover.className = "settings-ui-profile-popover";
    const heading = document.createElement("strong");
    heading.textContent = title;
    const field = document.createElement("input");
    field.type = "text";
    field.readOnly = true;
    field.value = url.href;
    field.dataset.ariaCopy = "GitHub profile URL";
    field.setAttribute("aria-label", translate(field.dataset.ariaCopy));
    field.addEventListener("click", () => field.select());
    const actions = document.createElement("div");
    actions.className = "settings-ui-profile-actions";
    const copy = document.createElement("button");
    copy.type = "button";
    copy.className = "button";
    copy.dataset.copy = "Copy URL";
    copy.textContent = translate(copy.dataset.copy);
    const feedback = document.createElement("span");
    feedback.className = "settings-ui-profile-feedback";
    feedback.setAttribute("aria-live", "polite");
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(url.href);
        feedback.textContent = translate("URL copied.");
      } catch {
        field.focus({ preventScroll: true });
        field.select();
        feedback.textContent = translate("URL selected. Press Ctrl+C to copy.");
      }
    });

    const link = document.createElement("a");
    link.className = "button secondary";
    link.href = url.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.dataset.copy = "Open on GitHub";
    link.textContent = translate(link.dataset.copy);
    actions.append(copy, link);
    popover.append(heading, field, actions, feedback);
    profileControl.append(trigger, popover);
    profileControl.addEventListener("toggle", () => {
      trigger.setAttribute("aria-expanded", String(profileControl.open));
    });
    profileControl.addEventListener("keydown", event => {
      if (event.key !== "Escape" || !profileControl.open) return;
      event.preventDefault();
      profileControl.open = false;
      trigger.focus({ preventScroll: true });
    });
    return profileControl;
  }

  function easeCycle(progress, curve = "smooth") {
    const t = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0;
    switch (curve) {
      case "linear": return t;
      case "ease-in": return t * t;
      case "ease-out": return 1 - (1 - t) * (1 - t);
      default: return t * t * (3 - 2 * t);
    }
  }

  function createCycleStatus({ onSkip, translate = text => text } = {}) {
    const element = document.createElement("section");
    element.className = "settings-ui-cycle-status";
    element.setAttribute("aria-label", translate("Color cycle status"));
    const currentBlock = document.createElement("div");
    currentBlock.className = "settings-ui-cycle-current";
    const label = document.createElement("div");
    label.className = "settings-ui-cycle-label";
    label.textContent = translate("Active palette");
    setIcon(label, "palette");
    const currentName = document.createElement("strong");
    const preview = document.createElement("span");
    preview.className = "settings-ui-cycle-sample";
    preview.setAttribute("aria-hidden", "true");
    currentBlock.append(label, currentName, preview);

    const action = document.createElement("button");
    action.type = "button";
    action.className = "button settings-ui-cycle-next";
    action.textContent = translate("Next palette");
    action.addEventListener("click", () => onSkip?.());
    setIcon(action, "skip");
    const timeline = document.createElement("div");
    timeline.className = "settings-ui-cycle-timeline";
    const summary = document.createElement("div");
    summary.className = "settings-ui-cycle-summary";
    const detail = document.createElement("span");
    const source = document.createElement("span");
    const destination = document.createElement("strong");
    destination.className = "settings-ui-cycle-destination";
    detail.append(source, destination);
    const countdown = document.createElement("span");
    countdown.className = "settings-ui-cycle-countdown";
    const remainingTime = document.createElement("span");
    countdown.append(remainingTime);
    setIcon(countdown, "clock");
    summary.append(detail, countdown);
    const bar = document.createElement("progress");
    bar.className = "settings-ui-cycle-progress";
    bar.max = 1;
    bar.setAttribute("aria-label", translate("Color cycle progress"));
    timeline.append(summary, bar);
    element.append(currentBlock, action, timeline);

    let previousColors = "";
    function update({ current, from, to, mode, progress, remaining, colors, canSkip, notice, paused } = {}) {
      const active = !notice && Boolean(to) && ["step", "interval", "blend"].includes(mode);
      const activeName = current || from || "—";
      if (currentName.textContent !== activeName) currentName.textContent = activeName;
      const state = active ? (paused ? "paused" : "running") : "fixed";
      if (element.dataset.cycleState !== state) element.dataset.cycleState = state;
      const label = notice || (active ? (mode === "blend" ? (from || activeName) + " → " : translate("Next palette: ")) : translate("Fixed palette"));
      if (source.textContent !== label) source.textContent = label;
      const target = active ? to : "";
      if (destination.textContent !== target) destination.textContent = target;
      action.disabled = !onSkip || !(canSkip ?? active);
      if (bar.hidden === active) bar.hidden = !active;
      if (countdown.hidden === active) countdown.hidden = !active;
      if (active) {
        const seconds = Number.isFinite(remaining) ? Math.max(0, Math.ceil(remaining / 1000)) : 0;
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor(seconds / 60) % 60;
        const time = (hours ? hours + ":" + String(minutes).padStart(2, "0") : minutes) + ":" + String(seconds % 60).padStart(2, "0");
        const text = (paused ? translate("Paused · ") : "") + time + translate(" left");
        if (remainingTime.textContent !== text) remainingTime.textContent = text;
        bar.value = Number.isFinite(progress) ? Math.max(0, Math.min(1, progress)) : 0;
      }
      const valid = Array.isArray(colors) ? colors.filter(color => typeof color === "string" && /^#(?:[\da-f]{3}|[\da-f]{6})$/i.test(color)) : [];
      const key = valid.join(",");
      if (key !== previousColors) {
        preview.style.background = valid.length > 1 ? "linear-gradient(90deg, " + key + ")" : valid[0] || "";
        previousColors = key;
      }
      if (preview.hidden === Boolean(key)) preview.hidden = !key;
    }

    update();
    return { element, update };
  }

  function bindPageControls(dialog, signal, translate) {
    const panel = dialog.querySelector(".settings-ui-panel");
    if (!panel) return null;
    const nav = dialog.querySelector(".settings-ui-nav");
    const shell = document.createElement("div");
    shell.className = "settings-ui-panel-shell";
    const footer = document.createElement("footer");
    footer.className = "settings-ui-footer";
    footer.hidden = true;
    panel.before(shell);
    shell.append(panel, footer);

    const profileBadge = createProfileLink(dialog, translate);
    const sidebar = profileBadge && nav ? document.createElement("div") : null;
    const sidebarSlot = sidebar ? document.createElement("div") : null;
    if (sidebar) {
      sidebar.className = "settings-ui-nav-shell";
      sidebarSlot.className = "settings-ui-profile-slot";
      nav.before(sidebar);
      sidebar.append(nav, sidebarSlot);
    }

    let frame = 0;
    const pages = new Map();
    const targets = new Map();
    const compact = matchMedia("(max-width: 770px)");

    function placeProfile() {
      if (!profileBadge) return;
      const inSidebar = Boolean(sidebarSlot) && !compact.matches;
      if (sidebarSlot) sidebarSlot.hidden = !inSidebar;
      (inSidebar ? sidebarSlot : footer).prepend(profileBadge);
      footer.hidden = inSidebar && (pages.get(panel)?.bar.hidden ?? true);
      schedule();
    }

    if (profileBadge) {
      placeProfile();
      compact.addEventListener("change", placeProfile, { signal });
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(refresh);
    }

    const size = new ResizeObserver(schedule);
    const content = new MutationObserver(schedule);
    size.observe(shell);
    content.observe(panel, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["hidden", "class", "open", "data-settings-scroll"]
    });

    function add(viewport) {
      const bar = document.createElement("div");
      bar.className = "settings-ui-page-tools";
      if (viewport === panel) bar.classList.add("settings-ui-page-tools-main");
      bar.setAttribute("role", "group");
      bar.dataset.ariaCopy = viewport === panel ? "Scroll within settings" : "Scroll within list";
      bar.setAttribute("aria-label", translate(bar.dataset.ariaCopy));
      bar.hidden = true;
      const buttons = ["up", "down"].map(direction => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "button secondary settings-ui-page-step";
        const label = document.createElement("span");
        label.dataset.copy = "Page " + direction;
        label.textContent = translate(label.dataset.copy);
        button.append(label);
        if (viewport.id) button.setAttribute("aria-controls", viewport.id);
        setIcon(button, direction);
        targets.set(button, { viewport, step: direction === "up" ? -1 : 1 });
        bar.append(button);
        return button;
      });
      if (viewport === panel) footer.append(bar);
      else viewport.after(bar);
      pages.set(viewport, { bar, buttons });
      size.observe(viewport);
    }

    function remove(viewport, { bar, buttons }) {
      size.unobserve(viewport);
      for (const button of buttons) targets.delete(button);
      bar.remove();
      pages.delete(viewport);
    }

    function refresh() {
      frame = 0;
      if (!shell.clientHeight) return;
      const viewports = new Set([panel, ...panel.querySelectorAll("[data-settings-scroll]")]);
      for (const [viewport, entry] of pages) {
        if (!viewports.has(viewport)) remove(viewport, entry);
      }
      for (const viewport of viewports) {
        if (!pages.has(viewport)) add(viewport);
        const { bar, buttons: [up, down] } = pages.get(viewport);
        const footerHasBadge = profileBadge?.parentElement === footer;
        let space = 0;
        if (viewport === panel && !footer.hidden) {
          if (!footerHasBadge) space = footer.offsetHeight;
          else if (!bar.hidden && bar.offsetTop + bar.offsetHeight <= profileBadge.offsetTop) {
            space = bar.offsetHeight + parseFloat(getComputedStyle(footer).rowGap);
          }
        }
        const overflowing = viewport.clientHeight > 0 && viewport.scrollHeight > viewport.clientHeight + space + 2;
        if (bar.hidden === overflowing) bar.hidden = !overflowing;
        if (viewport === panel && !footerHasBadge && footer.hidden === overflowing) footer.hidden = !overflowing;
        if (!overflowing) continue;
        up.disabled = viewport.scrollTop < 2;
        down.disabled = viewport.scrollTop >= viewport.scrollHeight - viewport.clientHeight - 2;
      }
    }

    dialog.addEventListener("scroll", schedule, { capture: true, passive: true, signal });
    dialog.addEventListener("click", event => {
      const target = targets.get(event.target.closest("button"));
      if (!target) return;
      const { viewport, step } = target;
      viewport.scrollTop += step * Math.max(24, Math.floor(viewport.clientHeight * .82));
      schedule();
    }, { signal });
    return {
      schedule,
      destroy() {
        cancelAnimationFrame(frame);
        content.disconnect();
        for (const [viewport, entry] of pages) remove(viewport, entry);
        size.disconnect();
        shell.replaceWith(panel);
        sidebar?.replaceWith(nav);
      }
    };
  }

  function createDialog({ layer, dialog, trigger, close, scrim, background, canOpen, onOpen, onClose, translate = text => text }) {
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    const pageControls = bindPageControls(dialog, listeners.signal, translate);
    const backgroundNodes = (Array.isArray(background) ? background : [background])
      .filter(node => node && !node.contains(layer));
    let inertBefore = [];
    let returnTarget = null;
    let destroyed = false;

    function open(detail) {
      if (destroyed || (canOpen && !canOpen())) return false;
      if (!layer.hidden) {
        if (detail !== undefined) onOpen?.(detail);
        return true;
      }

      returnTarget = document.activeElement;
      inertBefore = backgroundNodes.map(node => {
        const wasInert = node.inert;
        node.inert = true;
        return [node, wasInert];
      });
      layer.hidden = false;
      trigger?.setAttribute("aria-expanded", "true");
      onOpen?.(detail);
      pageControls?.schedule();
      if (close && usable(close)) close.focus({ preventScroll: true });
      else {
        if (!dialog.hasAttribute("tabindex")) dialog.tabIndex = -1;
        dialog.focus({ preventScroll: true });
      }
      return true;
    }

    function reset() {
      layer.hidden = true;
      trigger?.setAttribute("aria-expanded", "false");
      inertBefore.forEach(([node, wasInert]) => { node.inert = wasInert; });
      inertBefore = [];
    }

    function closeDialog(detail) {
      if (destroyed || layer.hidden) return;
      reset();
      onClose?.(detail);
      const target = returnTarget && returnTarget !== document.body && usable(returnTarget)
        ? returnTarget : trigger;
      if (target && usable(target)) target.focus({ preventScroll: true });
      returnTarget = null;
    }

    function handleKeys(event) {
      if (layer.hidden || event.defaultPrevented) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeDialog();
        return;
      }
      if (event.key !== "Tab") return;
      const tabs = [...dialog.querySelectorAll(focusable)].filter(node => node.tabIndex >= 0 && usable(node));
      if (!tabs.length) {
        event.preventDefault();
        return;
      }
      const current = document.activeElement;
      const boundary = event.shiftKey ? tabs.at(0) : tabs.at(-1);
      if (!tabs.includes(current) || current === boundary) {
        event.preventDefault();
        tabs.at(event.shiftKey ? -1 : 0).focus();
      }
    }

    trigger?.addEventListener("click", () => open(), options);
    close?.addEventListener("click", () => closeDialog(), options);
    scrim?.addEventListener("click", () => closeDialog(), options);
    document.addEventListener("keydown", handleKeys, options);
    return {
      open,
      close: closeDialog,
      destroy() {
        destroyed = true;
        listeners.abort();
        pageControls?.destroy();
        reset();
        returnTarget = null;
      }
    };
  }

  function bindTabs(tablist) {
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    if (tablist.classList.contains("settings-ui-nav")) {
      const narrow = matchMedia("(max-width: 770px)");
      const orient = () => tablist.setAttribute("aria-orientation", narrow.matches ? "horizontal" : "vertical");
      orient();
      narrow.addEventListener("change", orient, options);
    }
    tablist.addEventListener("keydown", event => {
      if (event.defaultPrevented || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
      const tabs = [...tablist.querySelectorAll('[role="tab"]')].filter(tab => tab.closest('[role="tablist"]') === tablist && usable(tab));
      const index = tabs.indexOf(document.activeElement);
      if (index < 0) return;
      event.preventDefault();
      const step = event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
      const destination = event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1
        : (index + step + tabs.length) % tabs.length;
      const target = tabs[destination];
      target.click();
      const next = target.isConnected ? target : tablist.querySelector('[role="tab"][aria-selected="true"]');
      if (next && usable(next)) next.focus();
    }, options);
    return () => listeners.abort();
  }

  let releaseClick = null;
  document.addEventListener("pointerdown", () => { releaseClick = null; }, true);
  document.addEventListener("click", event => {
    if (!releaseClick || !event.detail || performance.now() > releaseClick.until) return;
    if (Math.abs(event.clientX - releaseClick.x) > 4 || Math.abs(event.clientY - releaseClick.y) > 4) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  }, true);

  function bindRangePointer(track, input, moveTo) {
    let active = null;
    track.addEventListener("pointerdown", event => {
      if (event.button !== 0 || input.disabled) return;
      event.preventDefault();
      active?.abort();
      const listeners = new AbortController();
      active = listeners;
      const options = { capture: true, signal: listeners.signal };
      const id = event.pointerId;
      let moved = false;
      function stop() {
        listeners.abort();
        if (active === listeners) active = null;
      }
      document.addEventListener("pointermove", next => {
        if (next.pointerId !== id) return;
        if (!track.isConnected || input.disabled) { stop(); return; }
        // Wallpaper Engine can interleave hover moves with a held-button drag.
        if (next.pointerType === "mouse" && !(next.buttons & 1) && !track.hasPointerCapture(id)) return;
        next.preventDefault();
        moved ||= Math.abs(next.clientX - event.clientX) > 3 || Math.abs(next.clientY - event.clientY) > 3;
        moveTo(next.clientX);
      }, options);
      document.addEventListener("pointerup", next => {
        if (next.pointerId !== id) return;
        if (track.isConnected && !input.disabled) moveTo(next.clientX);
        if (moved || !track.contains(next.target)) {
          releaseClick = { x: next.clientX, y: next.clientY, until: performance.now() + 220 };
        }
        stop();
      }, options);
      document.addEventListener("pointercancel", next => {
        if (next.pointerId === id) stop();
      }, options);
      track.addEventListener("lostpointercapture", next => {
        if (next.pointerId === id) stop();
      }, options);
      document.addEventListener("pointerdown", stop, options);
      window.addEventListener("blur", stop, { signal: listeners.signal });
      input.focus({ preventScroll: true });
      try { track.setPointerCapture(id); } catch (error) {}
      moveTo(event.clientX);
    });
    track.addEventListener("click", event => {
      if (input.disabled || active || !event.detail) return;
      const frame = track.getBoundingClientRect();
      if (event.clientX >= frame.left && event.clientX <= frame.right &&
          event.clientY >= frame.top && event.clientY <= frame.bottom) moveTo(event.clientX);
    });
  }

  window.SettingsUI = Object.freeze({ createDialog, bindTabs, setIcon, decorateIcons, createCycleStatus, easeCycle, bindRangePointer });
})();
