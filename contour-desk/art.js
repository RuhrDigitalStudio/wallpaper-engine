(function () {
  "use strict";

  const palettes = {
    fjord: {en:"Fjord",de:"Fjord",family:"cool",colors:["#071a24","#176167","#9dedce"]},
    deepwater: {en:"Deepwater",de:"Tiefwasser",family:"cool",colors:["#0b172a","#275580","#9cd9f1"]},
    spearmint: {en:"Spearmint",de:"Grüne Minze",family:"cool",colors:["#0b211d","#216b57","#c9f1a9"]},
    periwinkle: {en:"Periwinkle",de:"Immergrün",family:"cool",colors:["#171a31","#505a94","#ced5ff"]},
    rainline: {en:"Rainline",de:"Regenlinie",family:"cool",colors:["#0c2129","#2d637d","#a9e3ea"]},
    terracotta: {en:"Terracotta",de:"Terrakotta",family:"warm",colors:["#261811","#9a4735","#f3ad7d"]},
    cider: {en:"Cider",de:"Apfelmost",family:"warm",colors:["#21180d","#785521","#e4c480"]},
    clay: {en:"Clay",de:"Tonerde",family:"warm",colors:["#261815","#844e40","#e8bd9f"]},
    madder: {en:"Madder",de:"Färberkrapp",family:"warm",colors:["#28121c","#853c56","#ffc3ae"]},
    brass: {en:"Brass",de:"Messing",family:"warm",colors:["#202015","#6c6d34","#e5d597"]},
    slate: {en:"Slate",de:"Schiefer",family:"muted",colors:["#131920","#49545d","#bac6cf"]},
    lichen: {en:"Lichen",de:"Flechte",family:"muted",colors:["#182119","#526650","#bbcfa3"]},
    fog: {en:"Fogbank",de:"Nebelbank",family:"muted",colors:["#172024","#45575c","#c1cccc"]},
    shale: {en:"Shale",de:"Tonschiefer",family:"muted",colors:["#211e28","#62566f","#dbbfdc"]},
    dune: {en:"Dune",de:"Düne",family:"muted",colors:["#26221b","#706252","#dfd0ad"]},
    ultraviolet: {en:"Ultraviolet",de:"Ultraviolett",family:"contrast",colors:["#17102d","#6537a4","#efa7ff"]},
    lagoon: {en:"Electric Lagoon",de:"Elektrische Lagune",family:"contrast",colors:["#061c28","#146e83","#75f9e3"]},
    garnet: {en:"Garnet",de:"Granat",family:"contrast",colors:["#2a1019","#a2384f","#ffc18a"]},
    citrine: {en:"Citrine",de:"Citrin",family:"contrast",colors:["#1a2012","#587b2c","#f2f399"]},
    cobalt: {en:"Cobalt",de:"Kobalt",family:"contrast",colors:["#131836","#294dad","#9beeff"]},
    inkwell: {en:"Inkwell",de:"Tintenfass",family:"night",colors:["#070c16","#26385f","#a8ccff"]},
    moonstone: {en:"Moonstone",de:"Mondstein",family:"night",colors:["#0a1117","#3d5667","#d1e6f4"]},
    nightfern: {en:"Night Fern",de:"Nachtfarn",family:"night",colors:["#080f0d","#245440","#b3e8b3"]},
    afterhours: {en:"After Hours",de:"Nachtschicht",family:"night",colors:["#120a1a","#57306f","#ecb0f4"]},
    emberglow: {en:"Emberglow",de:"Glutlicht",family:"night",colors:["#160d0a","#713c28","#ffc391"]}
  };
  const layouts = {
    contour: {en:"Contour",de:"Höhenlinien"},
    tide: {en:"Tide",de:"Gezeiten"},
    prism: {en:"Prism",de:"Prisma"},
    atlas: {en:"Atlas",de:"Atlas"}
  };
  const budgets = {
    eco: [2560, 1920 * 1080],
    balanced: [5120, 5120 * 2160],
    detail: [6144, 5120 * 2880]
  };
  const ratios = {"16:9":16/9,"21:9":21/9,"32:9":32/9,"9:16":9/16};
  const TAU = Math.PI * 2;
  const own = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  const clamp = (n, min, max, fallback) => Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
  const rgb = color => {
    if (typeof color === "string" && /^#[0-9a-f]{6}$/i.test(color)) {
      return [1,3,5].map(i => parseInt(color.slice(i, i + 2), 16));
    }
    if (Array.isArray(color) && color.length === 3 && color.every(Number.isFinite)) {
      return color.map(n => clamp(Math.round(n), 0, 255, 0));
    }
    return null;
  };
  const ink = (color, opacity) => "rgba(" + color[0] + "," + color[1] + "," + color[2] + "," + opacity + ")";
  const mix = (a, b, t) => a.map((n, i) => Math.round(n + (b[i] - n) * t));

  function box(width, height, aspect) {
    const r = own(ratios, aspect) ? ratios[aspect] : width / height;
    const w = Math.min(width, height * r);
    const h = Math.min(height, width / r);
    return {x:(width - w)/2,y:(height - h)/2,w,h};
  }
  const contourSteps = 32, contourSamples = 112;
  let contourProfile;
  function getContourProfile() {
    if (contourProfile) return contourProfile;
    const angles = Array.from({length:contourSamples+1}, (_,i) => {
      const a = i / contourSamples * TAU;
      const cos = Math.cos(a);
      return {a,cos,vertical:.74*Math.sin(a)+.10*cos};
    });
    const base = Array.from({length:contourSteps}, (_,n) => {
      const t = n / (contourSteps-1);
      return angles.map(({a}) => 1 + .21*Math.sin(2*a+.9+t*1.1) +
        .11*Math.sin(3*a-.4+t*2.7) + .045*Math.cos(5*a+t*4.8));
    });
    contourProfile = {angles,base};
    return contourProfile;
  }

  function contourGeometry(frame, phase, motion, mark, independentLines) {
    const rings = [];
    const {x, y, w, h} = frame;
    const size = Math.min(w * .46, h * .82);
    const cx = x + w * .78 + size * .084 * Math.sin(phase) * motion;
    const cy = y + h * .62 + size * .052 * Math.sin(phase * 2) * motion;
    const portrait = h > w;
    const steps = contourSteps, samples = contourSamples;
    const {angles,base} = getContourProfile();
    const gap = size * 1.16 / (steps - 1);
    // Shared angle samples keep the nested paths from crossing as each radius changes.
    const previousRadius = new Float64Array(samples+1);
    for (let n = 0; n < steps; n++) {
      const t = n / (steps - 1);
      const radius = size * (.08 + t * 1.16);
      const path = new Path2D();
      const current = phase * 3 - t * TAU * 1.35;
      const strandPhase = phase * (2+n%4) + n*2.39996323;
      const lightingPhase = independentLines ? strandPhase : current;
      const crest = motion * (.5 + .5 * Math.cos(lightingPhase))**4;
      // Keep the independent travel within the space between neighbouring rings.
      const strandTravel = independentLines ? gap * motion : 0;
      const expansion = strandTravel * .29 * Math.sin(strandPhase);
      for (let i = 0; i <= samples; i++) {
        const {a,cos,vertical} = angles[i];
        const shift = motion ?
          motion * (.145 * Math.cos(a - phase*2 + t*1.7) + .047 * Math.sin(3*a + phase*3 - t*3.1)) : 0;
        const wobble = base[n][i] + shift;
        const bend = strandTravel ? strandTravel * .11 * Math.cos(2*a - strandPhase * (n%2 ? 1 : -1)) : 0;
        const r = Math.max(previousRadius[i]+gap*.26,(radius+expansion+bend)*wobble);
        previousRadius[i] = r;
        const px = cx + cos * r * (portrait ? .8 : 1.37);
        const py = cy + r * vertical;
        mark(px,py);
        if (i) path.lineTo(px,py);
        else path.moveTo(px,py);
      }
      path.closePath();
      const major = n % 5 === 0;
      const strokes = [];
      if (n % 4 === 0) strokes.push({path,fill:.32 + .26 * (1-t),opacity:.13});
      strokes.push({path,lineWidth:(major?1.45:.85)+crest*.55,tone:major?1:.65,opacity:((major?.64:.31)+crest*.3)*(1-t*.51)});
      rings.push(strokes);
    }
    const strokes = rings.reverse().flat();
    const dot = new Path2D(), ring = new Path2D();
    dot.arc(cx,cy,1.8,0,TAU);
    ring.arc(cx,cy,6,0,TAU);
    strokes.push({path:dot,tone:1,solid:true,opacity:.8},{path:ring,tone:1,lineWidth:.65,opacity:.33});
    return strokes;
  }
  function tideGeometry(frame, phase, motion, mark) {
    const strokes = [];
    const {x, y, w, h} = frame;
    const count = 33, samples = 120;
    const center = .72 + .125 * Math.sin(phase) * motion;
    const shore = Array.from({length:samples+1}, (_,i) => {
      const u = i / samples;
      return {
        u, px:x+w*(-.16+1.34*u),
        crest:Math.exp(-(((u-center)*6)**2))
      };
    });
    for (let n = count - 1; n >= 0; n--) {
      const t = n / (count - 1);
      const p = new Path2D();
      const current = motion * (.5 + .5*Math.sin(phase*3 - t*TAU*1.25))**4;
      for (let i = 0; i <= samples; i++) {
        const {u,px,crest} = shore[i];
        const fade = .24 + .76 * u;
        const rise = .19 * Math.sin(u*3.1 + t*.6) + crest * (.34 - t*.14);
        const swell = fade * (.043 * Math.sin(u*12.7 + t*2.1) +
          .021 * Math.sin(u*25 - t*3) + motion * (
            .13 * Math.sin(u*9 - phase*2 - t*2.7) + .047 * Math.sin(u*19 + phase*3 + t*2.3)
          ));
        const py = y + h * (.84 + t*.29 - rise + swell);
        mark(px,py);
        if (i) p.lineTo(px,py);
        else p.moveTo(px,py);
      }
      if (n % 7 === 0) {
        const band = new Path2D(p);
        band.lineTo(x + w * 1.18, y + h*1.35);
        band.lineTo(x - w * .16, y + h*1.35);
        mark(x + w * 1.18, y + h*1.35);
        band.closePath();
        strokes.push({path:band,fill:.39 + .25*(1-t),opacity:.17});
      }
      const major = n % 6 === 0;
      strokes.push({path:p,lineWidth:(major?1.5:.85)+current*.55,tone:major?1:.63,opacity:((major?.66:.32)+current*.30)*(1-t*.46)});
    }
    return strokes;
  }
  function prismGeometry(frame, phase, motion, mark) {
    const strokes = [];
    const {x, y, w, h} = frame;
    const unit = Math.min(w * .54, h * .77);
    const cx = x+w*.76+unit*.07*Math.sin(phase)*motion;
    const cy = y+h*.56+unit*.065*Math.cos(phase*2)*motion;
    const count = 24;
    for (let n = count - 1; n >= 0; n--) {
      const t = n / (count-1);
      const twist = t*.34 + motion*(.85*Math.sin(phase*2-t*3.8) + .20*Math.sin(phase-t*5.2));
      const current = motion * (.5 + .5*Math.sin(phase*3-t*TAU))**4;
      const r = unit*(.08+t*1.06)*(1 + motion*.11*Math.cos(phase*2-t*3.3));
      const p = new Path2D(), vertices = [];
      for (let j = 0; j < 6; j++) {
        const a = Math.PI / 3 * j + .17 + twist;
        const radius = r * (j % 2 ? .82 : 1) * (1 + motion*.13*Math.sin(a+phase*2));
        vertices.push([cx + Math.cos(a)*radius*1.09 - t*unit*.12,
          cy + Math.sin(a)*radius*.79 + t*unit*.12]);
      }
      vertices.forEach(([px,py],i) => {
        mark(px,py);
        if (i) p.lineTo(px,py);
        else p.moveTo(px,py);
      });
      p.closePath();
      if (n % 4 === 0) strokes.push({path:p,fill:.3+t*.21,opacity:.19});
      const major = n % 5 === 0;
      strokes.push({path:p,lineWidth:(major?1.5:.85)+current*.6,tone:major?1:.66,opacity:((major?.66:.34)+current*.32)*(1-t*.46)});
      if (n % 5 === 0) {
        const line = new Path2D();
        for (let i = 0; i < 6; i += 2) {
          line.moveTo(...vertices[i]);
          line.lineTo(...vertices[(i+2)%6]);
        }
        strokes.push({path:line,lineWidth:.52,tone:1,opacity:.16});
      }
    }
    return strokes;
  }
  function atlasGeometry(frame, phase, motion, mark, independentLines, includeFill = false) {
    const {x,y,w,h} = frame;
    const strokes = [];
    const count = 27;
    for (let n = count - 1; n >= 0; n--) {
      const t = n/(count-1);
      const lift = h*.04*motion*Math.sin(phase*2-t*TAU);
      const top = y + h*(.13 + t*.70);
      const path = new Path2D();
      path.moveTo(x-w*.08, top+h*.26);
      path.bezierCurveTo(x+w*.18,top-h*.23+lift,x+w*.30,top+h*.31,x+w*.51,top+h*.12);
      path.bezierCurveTo(x+w*.73,top-h*.12-lift,x+w*.79,top-h*.18+lift,x+w*1.08,top-h*.26);
      if (includeFill && n%6 === 0) {
        const band = new Path2D(path);
        band.lineTo(x+w*1.08,y+h*1.35);
        band.lineTo(x-w*.08,y+h*1.35);
        band.closePath();
        strokes.push({path:band,fill:.34+t*.12,opacity:.08});
      }
      mark(x-w*.08,top-h*.30);
      mark(x+w*1.08,top+h*.35);
      const major = n%5 === 0;
      const light = (.5+.5*Math.cos(phase*3-t*TAU*1.4))*motion;
      strokes.push({
        path,lineWidth:(major ? 1.55 : .92)+light*.45,tone:major ? 1 : .64,
        opacity:((major ? .64 : .30)+.24*light)*(1-t*.27)
      });
    }
    return strokes;
  }
  const buildLayout = {contour:contourGeometry,tide:tideGeometry,prism:prismGeometry,atlas:atlasGeometry};
  const layoutAnchor = {contour:[.78,.62],tide:[.62,.76],prism:[.76,.56],atlas:[.54,.56]};

  function scaleFrame(frame, style, amount) {
    const [anchorX,anchorY] = layoutAnchor[style];
    return {
      x:frame.x + frame.w*anchorX*(1-amount),
      y:frame.y + frame.h*anchorY*(1-amount),
      w:frame.w*amount,
      h:frame.h*amount
    };
  }

  function gridCoordinates(frame, spacing, shiftX, shiftY) {
    const step = Math.max(12, Math.min(42, spacing));
    const x = ((frame.x + shiftX) % step + step) % step;
    const y = ((frame.y + shiftY) % step + step) % step;
    return {step,x,y};
  }

  function wavePaths(width, height, grid, angle, radius) {
    const direction = angle * TAU / 360;
    const dx = Math.cos(direction), dy = Math.sin(direction);
    const minimum = Math.min(0,width*dx) + Math.min(0,height*dy);
    const length = Math.abs(width*dx) + Math.abs(height*dy);
    const count = 96;
    const paths = Array.from({length:count}, () => new Path2D());
    const resting = new Path2D();
    for (let x = grid.x; x < width; x += grid.step) {
      for (let y = grid.y; y < height; y += grid.step) {
        const progress = (x*dx+y*dy-minimum)/length;
        const bin = paths[Math.max(0,Math.min(count-1,Math.floor(progress*count)))];
        bin.moveTo(x+radius,y);
        bin.arc(x,y,radius,0,TAU);
        resting.moveTo(x+radius*.67,y);
        resting.arc(x,y,radius*.67,0,TAU);
      }
    }
    return {resting,paths};
  }

  function create(canvas) {
    const backdrop = document.createElement("canvas");
    backdrop.setAttribute("aria-hidden", "true");
    backdrop.style.cssText = "position:fixed;inset:0;width:100%;height:100%;display:block;pointer-events:none";
    canvas.before(backdrop);
    const still = backdrop.getContext("2d", {alpha:false});
    const out = canvas.getContext("2d");
    if (!out || !still) throw new Error("Contour Desk needs Canvas 2D.");

    let dirty = true, width = 0, height = 0, scale = 1, quality = "", dpr = 0;
    let logicalW = 0, logicalH = 0;
    let lastBackdrop = "", lastArt = "", drawnBounds = null, waveField = null, waveDrawn = false;
    let previousFrame = null;

    function clearTransition() {
      if (!previousFrame) return;
      previousFrame.animation?.cancel();
      previousFrame.canvas.remove();
      previousFrame = null;
    }

    function prepareTransition(duration) {
      if (!width || !height || !canvas.animate) return false;
      const snapshot = document.createElement("canvas");
      snapshot.className = "art-crossfade";
      snapshot.setAttribute("aria-hidden","true");
      const factor = Math.min(1,1920/width,1080/height);
      snapshot.width = Math.max(1,Math.round(width*factor));
      snapshot.height = Math.max(1,Math.round(height*factor));
      const context = snapshot.getContext("2d",{alpha:false});
      if (!context) return false;
      const composite = layer => context.drawImage(layer,0,0,snapshot.width,snapshot.height);
      composite(backdrop);
      composite(canvas);
      if (previousFrame) {
        context.globalAlpha = Number(getComputedStyle(previousFrame.canvas).opacity);
        composite(previousFrame.canvas);
      }
      clearTransition();
      canvas.after(snapshot);
      previousFrame = {canvas:snapshot,duration,animation:null};
      return true;
    }

    function revealTransition() {
      if (!previousFrame || previousFrame.animation) return;
      const fade = previousFrame;
      fade.animation = fade.canvas.animate([{opacity:1},{opacity:0}],{
        duration:fade.duration,easing:"ease-in-out",fill:"forwards"
      });
      fade.animation.onfinish = () => {
        if (previousFrame === fade) clearTransition();
      };
    }

    function resize() { dirty = true; }
    function dimensions() { return {width,height,scale}; }

    function resizeBackingStore(mode, density) {
      const rect = canvas.getBoundingClientRect();
      logicalW = Math.max(1,rect.width || window.innerWidth);
      logicalH = Math.max(1,rect.height || window.innerHeight);
      const [edge,pixels] = budgets[mode];
      scale = Math.min(density, edge / Math.max(logicalW,logicalH), Math.sqrt(pixels / (logicalW*logicalH)));
      const nextW = Math.max(1, Math.round(logicalW*scale));
      const nextH = Math.max(1, Math.round(logicalH*scale));
      if (width !== nextW || height !== nextH) {
        canvas.width = backdrop.width = width = nextW;
        canvas.height = backdrop.height = height = nextH;
      } else {
        out.resetTransform();
        out.clearRect(0,0,width,height);
      }
      out.setTransform(width/logicalW,0,0,height/logicalH,0,0);
      still.setTransform(width/logicalW,0,0,height/logicalH,0,0);
      lastArt = lastBackdrop = "";
      drawnBounds = null;
      waveDrawn = false;
      quality = mode;
      dpr = density;
      dirty = false;
    }

    function clearArt() {
      if (waveDrawn) {
        out.clearRect(0,0,logicalW,logicalH);
      } else if (drawnBounds) {
        const {left,right,top,bottom} = drawnBounds;
        out.clearRect(left,top,right-left,bottom-top);
      }
    }

    function drawBackdrop(frame, artFrame, c, solid, shiftX, shiftY, mesh, grid, style, shade) {
      const [base,mid,light] = c;
      if (solid) {
        still.fillStyle = ink(base,1);
      } else {
        const backdrop = still.createLinearGradient(0,0,logicalW,logicalH*.78);
        backdrop.addColorStop(0,ink(mix(base,[0,0,0],.26),1));
        backdrop.addColorStop(.50,ink(base,1));
        backdrop.addColorStop(1,ink(mix(base,mid,.28),1));
        still.fillStyle = backdrop;
      }
      still.fillRect(0,0,logicalW,logicalH);
      if (!solid) {
        const lx = frame.x+frame.w*.81+shiftX, ly = frame.y+frame.h*.60+shiftY;
        const glow = still.createRadialGradient(lx,ly,0,lx,ly,Math.max(frame.w*.51,frame.h*.76,1));
        glow.addColorStop(0,ink(mid,.53));
        glow.addColorStop(.47,ink(mid,.25));
        glow.addColorStop(1,ink(mid,0));
        still.fillStyle = glow;
        still.fillRect(0,0,logicalW,logicalH);
        // The soft depth tint can stay on the cached layer while the outlines move.
        const fills = shade ? buildLayout[style](artFrame,0,0,() => {},false,true).filter(stroke => stroke.fill !== undefined) : [];
        still.save();
        still.translate(shiftX,shiftY);
        for (const stroke of fills) {
          still.fillStyle = ink(mix(base,mid,stroke.fill),Math.min(1,stroke.opacity*shade));
          still.fill(stroke.path);
        }
        still.restore();
      }
      const {gridOpacity,marker,spacing,size,opacity,markerColor} = mesh;
      if (gridOpacity > 0) {
        const path = new Path2D();
        for (let gx = grid.x; gx < logicalW; gx += grid.step) {
          path.moveTo(gx,0); path.lineTo(gx,logicalH);
        }
        for (let gy = grid.y; gy < logicalH; gy += grid.step) {
          path.moveTo(0,gy); path.lineTo(logicalW,gy);
        }
        still.lineWidth = Math.max(.65,.7/scale);
        still.strokeStyle = ink(light, gridOpacity*.39);
        still.stroke(path);
      }
      if (marker !== "none" && opacity > 0) {
        const path = new Path2D(), step = Math.max(12,spacing), d = Math.max(.65,size/2);
        for (let gx = (frame.x+step*.5+shiftX) % step - step; gx < logicalW+d; gx += step) {
          for (let gy = (frame.y+step*.5+shiftY) % step - step; gy < logicalH+d; gy += step) {
            if (marker === "rings") {
              path.moveTo(gx+d,gy); path.arc(gx,gy,d,0,TAU);
            } else if (marker === "diagonal") {
              path.moveTo(gx-d,gy-d); path.lineTo(gx+d,gy+d);
              path.moveTo(gx-d,gy+d); path.lineTo(gx+d,gy-d);
            } else {
              path.moveTo(gx-d,gy); path.lineTo(gx+d,gy);
              path.moveTo(gx,gy-d); path.lineTo(gx,gy+d);
            }
          }
        }
        still.lineWidth = Math.max(.9,.65/scale);
        still.strokeStyle = ink(markerColor, opacity);
        still.stroke(path);
      }
    }

    function drawWave(paths, color, strength, phase, wrap, doubleWave) {
      const band = .16;
      // With overflow disabled, let the crest leave the grid before the next sweep.
      const centerAt = p => wrap ? p : -band + p * (1 + 2*band + .18);
      const center = centerAt(phase);
      const secondCenter = centerAt((phase+.5)%1);
      for (let i = 0; i < paths.length; i++) {
        const position = (i+.5)/paths.length;
        const distance = Math.abs(position-center);
        let gap = wrap ? Math.min(distance,1-distance) : distance;
        if (doubleWave) {
          const second = Math.abs(position-secondCenter);
          gap = Math.min(gap,wrap ? Math.min(second,1-second) : second);
        }
        if (gap >= band) continue;
        const crest = Math.cos(gap/band*Math.PI/2) ** 2;
        out.fillStyle = ink(color, .82*strength*crest);
        out.fill(paths[i]);
      }
    }

    function drawArt(frame, c, style, phase, drift, shiftX, shiftY, independentLines, outline) {
      const [,mid,light] = c;
      const highlight = outline.color || light;
      let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
      const strokes = buildLayout[style](frame, phase, drift, (x,y) => {
        left = Math.min(left,x);
        right = Math.max(right,x);
        top = Math.min(top,y);
        bottom = Math.max(bottom,y);
      }, independentLines);
      out.save();
      out.translate(shiftX,shiftY);
      out.lineJoin = "round";
      const lineScale = clamp(Math.min(frame.w,frame.h)/850,.9,1.35,1);
      for (const stroke of strokes) {
        if (stroke.fill !== undefined) continue;
        if (stroke.solid) {
          out.fillStyle = ink(highlight,stroke.opacity*outline.opacity);
          out.fill(stroke.path);
        } else {
          out.lineWidth = Math.max(.45/scale,stroke.lineWidth*lineScale*outline.weight,.7*outline.weight/scale);
          const color = outline.color || (stroke.tone === 1 ? light : mix(mid,light,stroke.tone));
          out.strokeStyle = ink(color,stroke.opacity*outline.opacity);
          out.stroke(stroke.path);
        }
      }
      out.restore();
      const margin = Math.max(4,3/scale,3*outline.weight);
      drawnBounds = {
        left:Math.floor(left+shiftX-margin), right:Math.ceil(right+shiftX+margin),
        top:Math.floor(top+shiftY-margin), bottom:Math.ceil(bottom+shiftY+margin)
      };
    }

    function render(settings, colors, elapsedSeconds) {
      const mode = own(budgets,settings.quality) ? settings.quality : "balanced";
      const density = window.devicePixelRatio || 1;
      if (dirty || quality !== mode || dpr !== density) resizeBackingStore(mode,density);
      const colorSet = Array.isArray(colors) && colors.length === 3 ? colors.map(rgb) : [];
      const c = colorSet.length === 3 && colorSet.every(Boolean) ? colorSet : palettes.fjord.colors.map(rgb);
      const style = own(buildLayout, settings.layout) ? settings.layout : "contour";
      const solid = settings.paintSolid === true;
      const aspect = own(ratios, settings.aspect) ? settings.aspect : "auto";
      const showArt = !solid || settings.solidContours === true;
      const drift = showArt ? clamp(settings.drift,0,1,.34) : 0;
      const frame = box(logicalW,logicalH,aspect);
      const artScale = showArt ? clamp(settings.artScale,.4,1.25,1) : 1;
      const artFrame = scaleFrame(frame,style,artScale);
      const time = Number.isFinite(elapsedSeconds) ? elapsedSeconds : 0;
      const cycle = (time%8)/8;
      const direction = settings.motionStyle === "reverse" ? -1 : 1;
      const phase = drift > 0 ? (settings.motionStyle === "breathe"
        ? (1-Math.cos(cycle*TAU))*Math.PI
        : cycle*TAU*direction) : 0;
      const shiftX = clamp(settings.oledX,-16,16,0), shiftY = clamp(settings.oledY,-16,16,0);
      const colorKey = c.join(":");
      const luminance = .2126*c[0][0]+.7152*c[0][1]+.0722*c[0][2];
      const solidInk = solid ? (luminance < 140 ? [240,245,251] : [21,29,39]) : null;
      const outline = {
        color: settings.lineColorMode === "custom" ? rgb(settings.lineColor) || solidInk : solidInk,
        opacity: clamp(settings.lineOpacity,0,1,1), weight: clamp(settings.lineWeight,.5,2.5,1)
      };
      const shade = solid ? 0 : clamp(settings.surfaceShade,0,2,1);
      const mesh = {
        gridOpacity:settings.grid !== false ? clamp(settings.gridOpacity,0,1,.22) : 0,
        marker:["plus","diagonal","rings"].includes(settings.marker) ? settings.marker : "none",
        spacing:clamp(settings.markerSpacing,18,240,64), size:clamp(settings.markerSize,1,16,3),
        opacity:clamp(settings.markerOpacity,0,1,.28), markerColor:rgb(settings.markerColor) || c[2]
      };
      const grid = gridCoordinates(frame,mesh.spacing,shiftX,shiftY);
      const waveEnabled = settings.grid !== false && settings.gridWave === true;
      const angle = clamp(settings.gridWaveAngle,0,359,35);
      const radius = clamp(settings.gridWaveSize,1,5,2) / 2;
      const waveKey = waveEnabled ? [logicalW,logicalH,grid.step,grid.x,grid.y,angle,radius].join("|") : "";
      if (!waveEnabled) waveField = null;
      else if (waveField?.key !== waveKey) waveField = { key:waveKey, ...wavePaths(logicalW,logicalH,grid,angle,radius) };
      const waveStrength = waveEnabled ? clamp(settings.gridWaveStrength,.1,1,.6) : 0;
      const waveColor = waveEnabled ? mix(c[2],[163,213,255],.37) : null;
      const wavePhase = waveEnabled && Number.isFinite(settings.gridWaveTime) ? Math.max(0,settings.gridWaveTime) / 5.2 % 1 : null;
      const wrap = settings.gridWaveWrap !== false;
      const doubleWave = settings.gridWavePattern === "double";
      const independentLines = style === "contour" && settings.independentLines !== false;
      const artKey = [style,aspect,artScale,solid,showArt,colorKey,phase,drift,shiftX,shiftY,independentLines,outline.color,outline.opacity,outline.weight,waveKey,wavePhase,waveStrength,wrap,doubleWave].join("|");
      if (artKey !== lastArt) {
        lastArt = artKey;
        clearArt();
        drawnBounds = null;
        waveDrawn = wavePhase !== null;
        if (waveDrawn) drawWave(waveField.paths,waveColor,waveStrength,wavePhase,wrap,doubleWave);
        if (showArt && outline.opacity) drawArt(artFrame,c,style,phase,drift,shiftX,shiftY,independentLines,outline);
      }
      const backdropKey = [style,aspect,artScale,solid,colorKey,shiftX,shiftY,...Object.values(mesh),waveKey,waveStrength,shade].join("|");
      if (backdropKey !== lastBackdrop) {
        lastBackdrop = backdropKey;
        drawBackdrop(frame,artFrame,c,solid,shiftX,shiftY,mesh,grid,style,shade);
        if (waveField) {
          still.fillStyle = ink(waveColor,.07+.14*waveStrength);
          still.fill(waveField.resting);
        }
      }
      revealTransition();
    }
    return {render,resize,dimensions,prepareTransition,clearTransition};
  }
  window.ContourArt = {palettes,layouts,create};
})();
