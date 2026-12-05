(() => {
  "use strict";

  const clamp = value => Math.max(0, Math.min(1, value));
  const ease = value => {
    const x = clamp(value);
    return x * x * (3 - 2 * x);
  };
  const presets = {
    day: { day: 1, rain: 0 },
    night: { day: 0, rain: 0 },
    storm: { day: 0, rain: 1 }
  };

  function localDay(date) {
    const minutes = date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;
    const morning = ease((minutes - 345) / 80);
    const evening = 1 - ease((minutes - 1095) / 85);
    return { day: Math.min(morning, evening), rain: 0 };
  }

  function createBlend(initial, now = Date.now()) {
    let choice = initial;
    let keyframe = initial === "auto" ? localDay(new Date(now)) : presets[initial];
    let track = [];
    let pausedAt = null;

    function at(instant) {
      instant = pausedAt ?? instant;
      while (track.length && instant >= track[0].end) {
        keyframe = track.shift().value;
      }
      if (!track.length) return choice === "auto" ? localDay(new Date(instant)) : keyframe;
      const { start, end, value, followsClock } = track[0];
      const destination = followsClock ? localDay(new Date(end)) : value;
      const progress = ease((instant - start) / (end - start));
      return {
        day: keyframe.day + (destination.day - keyframe.day) * progress,
        rain: keyframe.rain + (destination.rain - keyframe.rain) * progress
      };
    }

    function choose(next, instant, duration) {
      const start = pausedAt ?? instant;
      const current = at(instant);
      const destination = next === "auto" ? localDay(new Date(instant + duration * 2)) : presets[next];
      const viaNight = (current.day > .001 && destination.rain > .001) ||
        (current.rain > .001 && (destination.day > .001 || next === "auto"));
      keyframe = current;
      choice = next;
      track = viaNight
        ? [{ start, end: start + duration, value: presets.night },
          { start: start + duration, end: start + duration * 2, value: destination, followsClock: next === "auto" }]
        : [{ start, end: start + duration, value: destination, followsClock: next === "auto" }];
    }

    function setPaused(paused, instant) {
      if (paused) {
        if (pausedAt !== null) return;
        at(instant);
        pausedAt = instant;
      } else if (pausedAt !== null) {
        const delay = Math.max(0, instant - pausedAt);
        for (const step of track) {
          step.start += delay;
          step.end += delay;
        }
        pausedAt = null;
      }
    }

    return { at, choose, setPaused };
  }

  window.MidnightScenes = Object.freeze({ createBlend });
})();
