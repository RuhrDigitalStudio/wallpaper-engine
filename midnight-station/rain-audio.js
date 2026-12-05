(() => {
  "use strict";

  function createRainAudio(recording) {
    let context;
    let gain;
    let target = 0;
    let lastGain = 0;
    let triedResume = false;
    let idleTimer;

    function start() {
      if (context) return;
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context || !recording) return;
      context = new Context({ latencyHint: "playback" });
      context.addEventListener("statechange", () => {
        if (context.state === "running") triedResume = false;
      });
      const { sampleRate, channels, data } = recording;
      const bytes = atob(data);
      const samples = bytes.length / channels;
      const buffer = context.createBuffer(channels, samples, sampleRate);
      const table = Float32Array.from({ length: 256 }, (_, code) => {
        const sample = (code / 255) * 2 - 1;
        return Math.sign(sample) * (256 ** Math.abs(sample) - 1) / 255;
      });
      for (let channel = 0; channel < channels; channel++) {
        const output = buffer.getChannelData(channel);
        for (let i = 0; i < samples; i++) output[i] = table[bytes.charCodeAt(i * channels + channel)];
      }
      gain = context.createGain();
      gain.gain.value = 0;
      gain.connect(context.destination);
      const clip = context.createBufferSource();
      clip.buffer = buffer;
      clip.loop = true;
      clip.connect(gain);
      clip.start();
    }

    function setVolume(value, gesture = false) {
      target = value > .001 ? value : 0;
      if (target > 0) start();
      if (!context) return;
      if (Math.abs(lastGain - target) >= .0014 || (lastGain !== 0 && target === 0)) {
        gain.gain.setTargetAtTime(target, context.currentTime, .052);
        lastGain = target;
      }
      if (!target) {
        if (!idleTimer && context.state === "running") {
          idleTimer = setTimeout(() => {
            idleTimer = undefined;
            if (target !== 0) return;
            triedResume = false;
            void context.suspend().catch(() => {});
          }, 360);
        }
        return;
      }
      clearTimeout(idleTimer);
      idleTimer = undefined;
      // Browsers can defer resume() until a trusted user gesture.
      if (context.state !== "running" && (!triedResume || gesture)) {
        triedResume = true;
        void context.resume().then(() => {
          if (!target) setVolume(0);
        }).catch(() => {});
      }
    }

    return { setVolume };
  }

  window.MidnightAudio = Object.freeze({ createRainAudio });
})();
