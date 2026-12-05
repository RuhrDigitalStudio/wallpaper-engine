(() => {
  "use strict";

  const clamp = value => Math.max(0, Math.min(1, value));
  const wrap = value => value - Math.floor(value);
  const smooth = value => {
    const n = clamp(value);
    return n * n * (3 - 2 * n);
  };

  function createCoast(canvas) {
    const ink = canvas.getContext("2d");
    const width = 1038;
    const height = 373;
    const swells = [
      { phase: .04, period: 10.1, y: 242, bend: 1.8 },
      { phase: .28, period: 12.7, y: 189, bend: 2.9 },
      { phase: .52, period: 11.6, y: 141, bend: 3.8 },
      { phase: .78, period: 13.4, y: 100, bend: 5.5 }
    ];
    let density = 1;
    let hasWaves = false;

    function resize(ratio) {
      if (density === ratio) return;
      density = ratio;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ink.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function trace(wave, position, shift, offset) {
      ink.beginPath();
      for (let point = 0; point <= 26; point++) {
        const u = point / 26;
        const x = -44 + u * 1100 + shift;
        const near = 1 - u;
        const y = 9 + near ** 1.34 * (wave.y * (.40 + position * .67)) +
          Math.sin(u * 18 + wave.bend) * (1.3 + 3.7 * position * near) +
          Math.sin(u * 45 + wave.bend) * position * 1.15 + offset;
        if (point === 0) ink.moveTo(x, y);
        else ink.lineTo(x, y);
      }
    }

    function paint(time, strength, storm, daylight, wide) {
      const visible = strength >= .003;
      if (hasWaves || visible) ink.clearRect(0, 0, width, height);
      hasWaves = visible;
      if (!visible) return;
      ink.save();
      if (!wide) {
        ink.beginPath();
        ink.rect(575, 0, 463, height);
        ink.clip();
      }
      ink.lineCap = "round";
      const tint = [139, 194, 201].map((channel, i) => Math.round(channel + [41, 24, 21][i] * daylight)).join(",");
      for (const wave of swells) {
        const phase = wrap(time * (1 + .14 * daylight + .18 * storm) / wave.period + wave.phase);
        const arrival = smooth(phase / .65);
        const finish = smooth((phase - .55) / .16);
        const foam = finish * (1 - smooth((phase - .76) / .24));
        const waveVisibility = Math.sin(Math.PI * phase) * strength * (.58 + .28 * daylight + .42 * storm);
        const retreat = smooth((phase - .70) / .30);
        const progress = arrival - retreat * .13;
        const shift = arrival * 42 - retreat * 24;
        trace(wave, progress, shift, 4.5);
        ink.strokeStyle = "rgba(3,18,31," + waveVisibility * .20 + ")";
        ink.lineWidth = 2.4;
        ink.stroke();
        trace(wave, progress, shift, 0);
        ink.strokeStyle = "rgba(" + tint + "," + waveVisibility * (.13 + daylight * .12 + finish * .19) + ")";
        ink.lineWidth = .78 + daylight * .32 + arrival * .58;
        ink.stroke();
        if (foam < .002) continue;
        ink.fillStyle = "rgba(204,231,227," + foam * strength * (.23 + .11 * daylight + .09 * storm) + ")";
        ink.beginPath();
        for (let bubble = 0; bubble < 123; bubble++) {
          const u = wrap(bubble * .618034 + wave.bend);
          const near = 1 - u;
          const cluster = .51 + .19 * Math.sin(u * 36 + wave.bend) + .11 * Math.sin(u * 91 + wave.phase);
          if (wrap(bubble * .371 + wave.bend) > cluster + storm * .19) continue;
          const x = -44 + u * 1100 + shift + wrap(bubble * .173) * retreat * 20;
          const y = 9 + near ** 1.34 * wave.y * (.40 + progress * .67) +
            Math.sin(u * 18 + wave.bend) * (1.3 + 3.7 * progress * near) +
            Math.sin(u * 45 + wave.bend) * progress * 1.15 + (wrap(bubble * .723) - .2) * (4 + retreat * 9);
          const radius = (.55 + 1.02 * near) * (.54 + .46 * wrap(bubble * .635)) * (1 - retreat * .54);
          ink.moveTo(x + radius, y);
          ink.ellipse(x, y, radius, .34 + .33 * near, 0, 0, 2 * Math.PI);
        }
        ink.fill();
      }
      ink.restore();
    }

    return { resize, paint };
  }

  function createWetSurfaces(initialRain) {
    let shine = initialRain;
    let runoff = initialRain;
    let last = 0;
    function at(now, rain, daylight) {
      const dt = Math.max(0, now - last);
      last = now;
      const response = rain > shine ? 1.55 : 15 + (1 - daylight) * 21;
      const dripResponse = rain > runoff ? 1.1 : 3.1 + (1 - daylight) * 3.3;
      shine += (rain - shine) * (1 - Math.exp(-dt / response));
      runoff += (rain - runoff) * (1 - Math.exp(-dt / dripResponse));
      return { shine, runoff };
    }
    return { at };
  }

  window.MidnightCoast = Object.freeze({ createCoast, createWetSurfaces });
})();
