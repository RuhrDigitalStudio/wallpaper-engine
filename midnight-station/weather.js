(() => {
  "use strict";

  function createWeather({ rain, ground, stars, random }) {
    const rainInk = rain.getContext("2d");
    const wet = ground.getContext("2d");
    const sky = stars.getContext("2d");
    const surfacesToScale = [[ground,wet,1672,941],[stars,sky,1970,575]];
    let detailRatio;
    let hasStreaks = false;
    let hasSplashes = false;
    let hasStars = false;
    function resizeDetail(ratio) {
      if (ratio === detailRatio) return;
      detailRatio = ratio;
      for (const [canvas, ink, width, height] of surfacesToScale) {
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        ink.setTransform(ratio, 0, 0, ratio, 0, 0);
      }
    }
    const wrap = value => value - Math.floor(value);
    const drops = Array.from({ length: 720 }, () => ({
      x: random(), y: random(), depth: random(), speed: .69 + random() * .8, opacity: .43 + random() * .57
    }));
    const surfaces = [
      { x: 630, y: 792, w: 17, h: 12, size: .67, warm: false },
      { x: 785, y: 904, w: 69, h: 12, size: 1, warm: false },
      { x: 878, y: 821, w: 32, h: 14, size: .78, warm: true },
      { x: 836, y: 751, w: 26, h: 5, size: .52, warm: false },
      { x: 1450, y: 706, w: 68, h: 23, size: .95, warm: true },
      { x: 1357, y: 653, w: 34, h: 9, size: .65, warm: true },
      { x: 1137, y: 613, w: 43, h: 7, size: .44, warm: true },
      { x: 986, y: 591, w: 23, h: 4, size: .32, warm: true }
    ];
    const impacts = Array.from({ length: 117 }, (_, i) => {
      const area = surfaces[i % surfaces.length];
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random());
      return {
        x: area.x + area.w * Math.cos(angle) * radius, y: area.y + area.h * Math.sin(angle) * radius,
        size: area.size * (.65 + random() * .72), warm: area.warm,
        phase: random(), period: .74 + random() * 1.53, spread: 5 + random() * 10
      };
    });
    const starsData = Array.from({ length: 1150 }, () => {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * 1080;
      return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius, size: .44 + random() ** 4 * 1.35,
        brightness: .25 + random() * .65, rate: .8 + random() * 2.7, phase: random() * 7,
        color: ["232,242,255", "195,220,249", "255,227,203"][Math.floor(random() * 3)] };
    });
    const skyClip = new Path2D("M-559 0 H1410 L1290 39 1110 96 982 116 856 163 757 185 640 213 518 251 390 298 252 361 106 422 0 458 -559 568 Z");

    function streaks(t, context) {
      const { viewWidth, viewHeight, offsetX, offsetY, scale, wind, amount, budget } = context;
      const visible = amount >= .001;
      if (hasStreaks || visible) rainInk.clearRect(0, 0, viewWidth, viewHeight);
      hasStreaks = visible;
      if (!visible) return;
      rainInk.lineCap = "round";
      const wide = Math.min(1.34, Math.max(.80, Math.sqrt(viewWidth / Math.max(1, viewHeight) / 1.77)));
      const limit = Math.min(drops.length, Math.floor(budget * wide * Math.sqrt(amount)));
      const slant = .10 + wind * .27;
      for (let i = 0; i < limit; i++) {
        const part = drops[i];
        const py = wrap(part.y + t * part.speed * (.53 + part.depth * .49)) * (viewHeight + 80) - 40;
        const px = wrap(part.x + t * slant * part.speed * .34) * (viewWidth + 80) - 40;
        const ax = (px - offsetX) / scale;
        const ay = (py - offsetY) / scale;
        const roofLine = 500 - (ax - 844) * .75;
        const platformLine = 574 + (ax - 832) * .30;
        const sheltered = ax > 848 && ay > roofLine && ay < platformLine;
        if (sheltered && part.depth < .80) continue;
        const nearLamp = Math.max(0,
          1 - Math.hypot((ax - 1448) / 170, (ay - 285) / 310),
          .82 - Math.hypot((ax - 1122) / 121, (ay - 427) / 195),
          .64 - Math.hypot((ax - 959) / 82, (ay - 475) / 128));
        const length = (.0035 + part.depth ** 1.6 * .042) * Math.min(viewHeight, 1180);
        const alpha = amount ** .45 * part.opacity * (.17 + part.depth * .28 + nearLamp * .23) *
          (sheltered ? .64 : 1);
        const tint = nearLamp > .18 ? "251,204,153" : "163,210,231";
        const trailingX = px - length * slant;
        const trailingY = py - length;
        const headX = px - length * slant * .39;
        const headY = py - length * .39;
        rainInk.strokeStyle = "rgba(" + tint + "," + alpha * .31 + ")";
        rainInk.lineWidth = .42 + part.depth ** 2 * 1.06;
        rainInk.beginPath();
        rainInk.moveTo(trailingX, trailingY);
        rainInk.lineTo(headX, headY);
        rainInk.stroke();
        rainInk.strokeStyle = "rgba(" + tint + "," + alpha + ")";
        rainInk.lineWidth = .53 + part.depth ** 2 * 1.16;
        rainInk.beginPath();
        rainInk.moveTo(headX, headY);
        rainInk.lineTo(px, py);
        rainInk.stroke();
      }
    }

    function splashes(t, amount, intensity, budget) {
      const length = Math.min(impacts.length, Math.round(budget * Math.sqrt(amount * intensity)));
      const visible = length > 0 && amount * intensity >= .002;
      if (hasSplashes || visible) wet.clearRect(0, 0, 1672, 941);
      hasSplashes = visible;
      if (!visible) return;
      for (let i = 0; i < length; i++) {
        const hit = impacts[i];
        const phase = wrap(t / hit.period + hit.phase);
        if (phase > .72) continue;
        const life = phase / .72;
        const color = hit.warm ? "248,192,132" : "158,212,223";
        const alpha = Math.sin(life * Math.PI) * amount * intensity * hit.size * .94;
        const radius = 1 + life * hit.spread * hit.size;
        wet.lineWidth = .5 + hit.size * .46;
        wet.strokeStyle = "rgba(" + color + "," + alpha + ")";
        wet.beginPath();
        wet.ellipse(hit.x, hit.y, radius, radius * .25, .02, .06, Math.PI * 1.87);
        wet.stroke();
        if (life > .32 || i % 3 === 0) continue;
        const bounce = life / .32;
        wet.fillStyle = "rgba(" + color + "," + .67 * (1 - bounce) * amount * hit.size + ")";
        for (let spray = -1; spray <= 1; spray++) {
          const spread = bounce * spray * hit.size * (6 + i % 4);
          const height = Math.sin(bounce * Math.PI) * hit.size * (spray ? 7 : 14);
          wet.beginPath();
          wet.ellipse(hit.x + spread, hit.y - height, .7 * hit.size, 1.24 * hit.size, -.2 * spray, 0, Math.PI * 2);
          wet.fill();
        }
      }
    }

    function nightSky(t, strength, speed, motion) {
      const visible = strength >= .002;
      if (hasStars || visible) sky.clearRect(0, 0, 1970, 575);
      hasStars = visible;
      if (!visible) return;
      sky.save();
      sky.translate(559,0);
      sky.clip(skyClip);
      // The pole stays fixed while the full field rotates around it.
      const pivotX = 428;
      const pivotY = 218;
      const arc = t * speed * .0073;
      const cos = Math.cos(arc);
      const sin = Math.sin(arc);
      for (const star of starsData) {
        const sx = pivotX + star.x * cos - star.y * sin;
        const sy = pivotY + star.x * sin + star.y * cos;
        if (sx < -559 || sx > skyClipWidth || sy < 0 || sy > 575) continue;
        const fade = 1 - Math.min(1, sy / 550) * .46;
        const sparkle = 1 - (motion ? .27 : 0) * (1 + Math.sin(t * star.rate + star.phase)) *
          (.45 + .40 * Math.sin(t * 1.23 + star.phase * 2));
        const alpha = strength * star.brightness * fade * sparkle;
        if (star.size > 1.25) {
          sky.fillStyle = "rgba(" + star.color + "," + alpha * .18 + ")";
          sky.beginPath();
          sky.arc(sx, sy, star.size * 2, 0, Math.PI * 2);
          sky.fill();
        }
        sky.fillStyle = "rgba(" + star.color + "," + alpha + ")";
        sky.beginPath();
        sky.arc(sx, sy, star.size, 0, Math.PI * 2);
        sky.fill();
      }
      const period = 49;
      if (motion) for (const [at, x, y, vx, vy] of [[13,390,65,112,64],[37,675,39,133,81]]) {
        const segment = t / period - Math.floor(t / period);
        const life = segment * period - at;
        if (life < 0 || life > 1.13) continue;
        const sx = x + vx * life;
        const sy = y + vy * life;
        const tail = Math.min(.38, life);
        const gleam = sky.createLinearGradient(sx - vx * tail, sy - vy * tail, sx, sy);
        gleam.addColorStop(0, "transparent");
        gleam.addColorStop(1, "rgba(224,241,255," + strength * Math.sin(life / 1.13 * Math.PI) * .90 + ")");
        sky.strokeStyle = gleam;
        sky.lineWidth = 1.3;
        sky.beginPath();
        sky.moveTo(sx - vx * tail, sy - vy * tail);
        sky.lineTo(sx, sy);
        sky.stroke();
      }
      sky.restore();
    }
    const skyClipWidth = 1410;

    return { rainInk, resizeDetail, streaks, splashes, nightSky };
  }

  window.MidnightWeather = Object.freeze({ createWeather });
})();
