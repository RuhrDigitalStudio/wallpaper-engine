# Midnight Station | Coastal Railway, Day & Night

An animated coastal railway station by RuhrDigitalStudio. Choose sunny days, starry nights or soft rain, and set the in-scene clock to analog or digital.

![Midnight Station transitioning from clear day to starry night and rain](media/midnight-station-demo.gif)

## Install

- **Wallpaper Engine**. [Download the repository ZIP](https://github.com/RuhrDigitalStudio/wallpaper-engine/archive/refs/heads/main.zip), extract it, then drag `midnight-station/index.html` into the Wallpaper Engine editor to import it as a web wallpaper.
- **Browser preview**. Open `midnight-station/index.html` in Chromium or Edge.
- **Steam**. [Open the Workshop listing](https://steamcommunity.com/sharedfiles/filedetails/?id=3851287871).

## Gallery

[Full HD transition clip with rain audio](media/scene-transitions.mp4) · [Portrait clock demo](media/portrait-clock.gif)

![32:9 coastal panorama in Clear Day](media/32x9-clear-day.jpg)

[32:9 Rainy Night](media/32x9-rainy-night.jpg) · [Portrait analog clock](media/portrait-analog-calendar.jpg) · [Portrait digital clock](media/portrait-digital-date.jpg) · [Digital clock with paper calendar](media/portrait-digital-paper-calendar.jpg)

## Scenes

- **Rainy Night** has depth-based rain, roof runoff, puddle ripples, surface splashes and a quiet stereo rain loop.
- **Clear Night** has a rotating star field, atmospheric twinkle and occasional meteors.
- **Clear Day** has dry surfaces, drifting high clouds and steady daylight.
- **Automatic** follows local time with gradual dawn and dusk. It selects the dry day and night scenes.

Manual scene changes start from the current blend. A twilight wash appears during the day-to-night transition. Switching between daylight and Rainy Night passes through Clear Night, so the rain stays at night. Rain audio uses a continuous Web Audio buffer with a blended loop boundary. The gain fades with the weather and the audio clock pauses with the wallpaper. In browsers with autoplay restrictions, open Settings once to start audio.

The roof keeps dripping briefly after the rain stops. Wet rails and pavement hold their sheen longer and dry gradually in daylight. Offshore swells travel toward the coast and shed foam that recedes behind each break.

## 52 artwork layers

| File in `art/` | Role |
|---|---|
| `coastal-backplate.webp` | Continuous painted coast below the layer stack |
| `sky.webp` | Base sky color |
| `clouds-high.webp`, `clouds-low.webp` | Separate cloud banks drifting independently |
| `pine-ridge.webp`, `distant-ridge.webp` | Forest and distant coastal silhouettes |
| `valley-mist.webp`, `shore-mist.webp` | Two drifting banks of fog |
| `mountain-vapor.webp` | Thin vapor over the distant tree line |
| `ridge-veil.webp`, `pine-wisps.webp`, `seaward-haze.webp`, `valley-stream.webp` | Four separate paths for moving mist |
| `sea.webp` | Water plate, with moving highlights above it |
| `surf-foam.webp` | Painted wave crests that move with the surf |
| `sea-wash.webp`, `breaker-foam.webp` | Shifting water and whitewater textures |
| `offshore-swell.webp`, `deep-current.webp`, `coastal-combers.webp`, `shoreline-lace.webp`, `receding-foam.webp`, `wave-spray.webp` | Incoming swells, shore breaks and receding water |
| `tracks.webp` | Rails, signal and ballast |
| `coastal-fence.webp` | Coastal fence and foreground beside the tracks |
| `storm-upper-rail.webp` | Upper railing painted separately for the standard storm plate |
| `station.webp` | Station building and platform |
| `track-reflection.webp`, `platform-reflection.webp` | Shifting light on the wet rails and pavement |
| `rail-shimmer.webp`, `platform-shimmer.webp` | Local moving highlights with steady intensity |
| `signal-halo.webp` | Glow around the distant red signal |
| `lamp-far.webp`, `lamp-middle.webp`, `lamp-near.webp` | Three separate pools of amber light |
| `canopy-leaves.webp` | Overhead leaves that sway in the wind |
| `canopy-drips.webp` | Runoff lit by the station canopy |
| `eave-runoff.webp`, `lamp-rain-mist.webp`, `platform-spray.webp`, `track-spray.webp` | Rain textures at different surfaces and heights |
| `ginkgo.webp`, `ginkgo-dry.webp` | Matched wet and dry foreground branch artwork |
| `clear-day.webp`, `clear-night.webp` | Dry scene variants using the same viewpoint |
| `day-clouds.webp` | A thin layer of cloud drifting through the daytime sky |
| `panorama-storm.webp`, `panorama-night.webp`, `panorama-day.webp` | Matching ocean and sky extensions for ultrawide displays |
| `panorama-bank-storm.webp`, `panorama-bank-night.webp`, `panorama-bank-day.webp` | Solid extensions of the railings and bank over the ocean |

The station and rail mattes share a small overlap behind the platform edge. Each image above is a separate file loaded by the scene. Canvas adds rain, water highlights, splashes, ripples and the animated night sky. The camera stays fixed while the weather layers animate. Lamps and reflected light hold constant intensity. The optional analog or digital clock includes a date display. In portrait it mounts on a railing post, while landscape places it on the platform. Digital time offers 12- and 24-hour formats.

Balanced and High automatically load three 5120 × 2882 station plates on larger displays. The plates use an [ESPCN](https://github.com/fannymonori/TF-ESPCN) super-resolution pass on the existing illustrations. On panoramic displays the extension matches the horizon, hill line and sky colors to the original station view. A water mask keeps the foreground railing and bank solid across the join. The camera remains fixed. Eco uses the standard station plates.

## Settings

Open **Settings** at the top right to use RuhrDigitalStudio’s shared glass panel. **Scene** controls the time of day. **Clock & Calendar** controls the time and date display. **Rain** holds rainfall, wind and splashes. **Sky & Sea** holds clouds, foam and star motion. **Audio** adjusts rain volume. **Display** offers automatic framing, fixed aspect ratios from portrait 9:16 to ultrawide 32:9, animation speed, render quality and optional OLED pixel shifting. **Language** follows the system by default and offers 17 languages. The weather pauses behind the open panel. Wallpaper Engine can also limit the frame rate and pause animation, and the wallpaper follows the system’s reduced-motion preference.

## Art direction

The built-in image generator produced the painted plates and foreground branch. The prompts preserved the station landmarks across three light passes and continued the left-hand coast with a matching horizon. The dry-branch edit retained the original ginkgo silhouette and removed droplets for the clear scenes. Layer masks, wave propagation, the clock and weather effects are added at runtime.

The gapless stereo mix combines synthesized distant ambience with the field recording [Rain falling on roof window by noiseloop](https://freesound.org/people/noiseloop/sounds/455103/) (CC0). The recording was filtered, level-matched and crossfaded for the loop.
