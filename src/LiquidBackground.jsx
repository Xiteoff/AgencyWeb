import React, { useEffect, useRef } from 'react';
import './liquid-background.css';

/* ------------------------------------------------------------------ */
/*  EVOL — liquid neon background (raw WebGL)                          */
/*  Metaball-style holographic gel field:                              */
/*   • organic rounded blobs with soft 3D shading + specular sheen     */
/*   • springy "viscous" pointer following with inertia & overshoot    */
/*   • decaying velocity trail buffer -> the fluid keeps flowing and   */
/*     slowly settles after the cursor stops                           */
/*   • direction-dependent iridescent palette shifts                   */
/*   • idle autonomous drift, touch support, reduced-motion fallback   */
/* ------------------------------------------------------------------ */

const VERT = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;

#define TAU 6.28318530718
#define MAX_BLOBS 9
#define TRAIL_LEN 20

uniform vec2  uResolution;
uniform float uTime;
uniform vec2  uPointer;      // smoothed, aspect-corrected coords
uniform float uEnergy;       // 0..1 smoothed pointer speed energy
uniform float uAspect;
uniform float uDark;         // 1.0 dark theme, 0.0 light theme
uniform vec2  uBlobs[MAX_BLOBS];
uniform float uBlobSeed[MAX_BLOBS];
uniform float uBlobSize[MAX_BLOBS];
uniform vec2  uTrail[TRAIL_LEN];
uniform float uTrailW[TRAIL_LEN];

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

// NOTE: GLSL ES 1.0 forbids dynamic indexing of uniform arrays, so the
// caller passes the blob position explicitly instead of reading uBlobs[i].
vec2 blobCenter(vec2 base, float seed) {
  float t = uTime;
  float w1 = 0.13 + 0.05 * fract(seed * 7.31);
  float w2 = 0.09 + 0.06 * fract(seed * 3.71);
  vec2 flow = vec2(
    sin(t * w1 + seed * 6.283) * 0.13 + cos(t * w2 * 1.7 + seed * 4.1) * 0.06,
    cos(t * w1 * 1.3 + seed * 5.11) * 0.11 + sin(t * w2 + seed * 2.3) * 0.05
  );
  // viscous drag toward the pointer: near blobs get pulled further
  vec2 toP = uPointer - base;
  float d = length(toP);
  float pull = clamp(1.0 - d / 1.6, 0.0, 1.0);
  pull *= pull;
  return base + flow + toP * pull * (0.22 + 0.30 * uEnergy);
}

float blobRadius(int i, float seed) {
  float t = uTime;
  float r = uBlobSize[i] * (1.0 + 0.10 * sin(t * (0.21 + fract(seed) * 0.17) + seed * 6.283));
  // slight elongation along pointer velocity when moving fast
  return r;
}

// Scalar metaball field at uv (aspect-corrected space)
float fieldAt(vec2 uv, out int dominant, out float domWeight, out vec2 dominantPos, out float dominantSeed) {
  float f = 0.0;
  float best = -1.0;
  dominant = 0;
  domWeight = 0.0;
  dominantPos = uBlobs[0];
  dominantSeed = uBlobSeed[0];
  for (int i = 0; i < MAX_BLOBS; i++) {
    float seed = uBlobSeed[i];
    vec2 c = blobCenter(uBlobs[i], seed);
    vec2 dv = uv - c;
    float stretch = 1.0 + uEnergy * (0.30 + 0.25 * fract(seed * 5.17));
    float ang = atan(dv.y, dv.x);
    float wob = 1.0
      + 0.16 * sin(ang * 2.0 + uTime * 0.5 + seed * 6.283)
      + 0.10 * sin(ang * 3.0 - uTime * 0.33 + seed * 3.1)
      + 0.05 * sin(ang * 5.0 + uTime * 0.21);
    // directional deformation: bulge perpendicular to motion
    float dirAng = atan(uPointer.y * 0.0 + uEnergy * sin(uTime * 0.7), uEnergy * cos(uTime * 0.7) + 1e-4);
    float align = cos(ang - dirAng);
    float aniso = 1.0 + uEnergy * 0.22 * align;
    float dist = length(vec2(dv.x * mix(1.0, stretch, abs(cos(ang))), dv.y * mix(1.0, 1.0 / stretch, abs(cos(ang)))));
    dist /= max(wob * aniso, 0.4);
    float r = blobRadius(i, seed);
    float b = (r * r) / (dot(dv, dv) + 1e-4 + dist * dist * 0.12);
    float contrib = (r * r) / (dot(dv, dv) + 1e-4);
    f += b;
    if (contrib > best) {
      best = contrib;
      dominant = i;
      domWeight = contrib;
      dominantPos = c;
      dominantSeed = seed;
    }
  }
  // pointer trail: fading sticky wakes that melt into the field
  for (int j = 0; j < TRAIL_LEN; j++) {
    vec2 tp = uTrail[j];
    vec2 dv = uv - tp;
    float rr = 0.16 * uTrailW[j];
    f += (rr * rr) / (dot(dv, dv) + 1e-4);
  }
  // small core riding right behind the cursor (slightly lagging = viscosity)
  vec2 cv = uv - uPointer;
  float cr = 0.13 + 0.05 * uEnergy;
  f += (cr * cr) / (dot(cv, cv) + 1e-4);
  return f;
}

// Analytic-ish gradient via finite differences in field space
vec3 fieldNormal(vec2 uv, float eps) {
  int di; float dw; vec2 dp; float ds;
  float fc = fieldAt(uv, di, dw, dp, ds);
  float fx = fieldAt(uv + vec2(eps, 0.0), di, dw, dp, ds);
  float fy = fieldAt(uv + vec2(0.0, eps), di, dw, dp, ds);
  vec2 g = vec2(fx - fc, fy - fc) / eps;
  float h = clamp(fc * 0.10, 0.0, 1.0);
  return normalize(vec3(-g * 0.035, h + 0.28));
}

vec3 hue(float h) {
  h = fract(h);
  vec3 rgb = clamp(abs(mod(h * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
  return rgb * rgb * (3.0 - 2.0 * rgb);
}

vec3 paletteColor(float seed, vec2 uv, vec2 dominantPos) {
  float t = uTime;
  // violet -> electric blue -> lilac -> pink -> magenta -> cyan band
  float band = fract(0.62 + seed * 0.37 + 0.055 * sin(t * 0.11 + seed * 6.283));
  // direction-dependent iridescence: hue rotates with pointer heading & energy
  float heading = atan(uPointer.y - 0.5, (uPointer.x - 0.5) * uAspect);
  float shift = uEnergy * (0.16 * sin(heading * 2.0 + t * 0.4)) + uEnergy * 0.10;
  float pos = clamp(length(uv - dominantPos) * 1.6, 0.0, 1.0);
  float h = band + shift + pos * 0.14 + 0.05 * sin(uv.x * 2.2 + uv.y * 1.8 + t * 0.23);
  vec3 colA = hue(h);
  vec3 colB = hue(h + 0.16 + 0.06 * sin(t * 0.17));
  return mix(colA, colB, 0.45 + 0.35 * sin(uv.y * 3.1 - t * 0.2 + seed * 4.0));
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = frag / uResolution.xy;
  uv.x *= uAspect;

  int dominant;
  float domWeight;
  vec2 dominantPos;
  float seed;
  float f = fieldAt(uv, dominant, domWeight, dominantPos, seed);

  float threshold = 1.0;
  float edge = 0.16;
  float aa = 2.0 / min(uResolution.x, uResolution.y) * 6.0;

  // background veil -------------------------------------------------
  vec3 bgLight = vec3(0.945, 0.933, 0.976);
  vec3 bgDark  = vec3(0.043, 0.031, 0.078);
  vec3 bg = mix(bgLight, bgDark, uDark);

  // subtle ambient tint far from blobs (keeps page alive, never loud)
  float amb = smoothstep(0.55, 0.0, f) ;
  vec3 ambTint = mix(vec3(0.86, 0.84, 0.95), vec3(0.10, 0.07, 0.20), uDark);
  bg = mix(bg, bg * 0.996 + ambTint * 0.030, clamp(amb * 0.5, 0.0, 1.0));

  float inside = 1.0 - smoothstep(threshold - edge, threshold + edge + aa, f);
  float glowBand = exp(-pow(max(f - threshold, 0.0) / (edge * 3.2), 1.6));
  float deep = smoothstep(threshold, threshold + 1.6, f);

  vec3 col = bg;

  // outer glow halo -------------------------------------------------
  vec3 glowCol = paletteColor(seed, uv, dominantPos);
  col = mix(col, glowCol, glowBand * mix(0.30, 0.55, uDark) * (1.0 - inside));

  if (inside > 0.001) {
    // gel body with fake 3D ------------------------------------------
    float eps = 1.4 / min(uResolution.x, uResolution.y) * 8.0;
    vec3 n = fieldNormal(uv, eps);

    vec3 lightDir = normalize(vec3(-0.45, 0.62, 0.78));
    float diff = clamp(dot(n, lightDir), 0.0, 1.0);
    vec3 viewDir = vec3(0.0, 0.0, 1.0);
    float fres = pow(1.0 - clamp(dot(n, viewDir), 0.0, 1.0), 2.2);

    vec3 body = paletteColor(seed, uv, dominantPos);
    // internal color flow — molten surface
    float flow = 0.5 + 0.5 * sin(uv.x * 5.0 + uv.y * 3.6 + uTime * 0.5 + seed * 6.283 + f * 1.2);
    body = mix(body, paletteColor(fract(seed * 3.13 + 0.37), uv, dominantPos), flow * 0.42);

    float depth = clamp((f - threshold) / 1.8, 0.0, 1.0);
    vec3 shaded = body * (0.62 + 0.55 * diff);
    // rim light (holo edge)
    shaded += fres * mix(vec3(0.95, 0.90, 1.0), vec3(0.75, 0.65, 1.0), uDark) * (0.55 + 0.45 * flow);
    // glossy specular highlight
    vec3 halfV = normalize(lightDir + viewDir);
    float spec = pow(clamp(dot(n, halfV), 0.0, 1.0), 42.0);
    shaded += spec * mix(vec3(1.0, 1.0, 1.0), vec3(0.9, 0.85, 1.0), uDark) * 0.85;
    float spec2 = pow(clamp(dot(n, normalize(vec3(0.6, -0.35, 0.8))), 0.0, 1.0), 24.0);
    shaded += spec2 * hue(fract(seed + 0.55)) * 0.35;
    // inner brightness toward the core (volume scattering feel)
    shaded = mix(shaded, shaded * 1.18 + body * 0.12, depth);

    // desaturate slightly in light theme so text stays readable
    if (uDark < 0.5) {
      float lum = dot(shaded, vec3(0.299, 0.587, 0.114));
      shaded = mix(shaded, vec3(lum), 0.10);
      shaded = mix(shaded, bg, 0.10 * (1.0 - depth));
    }

    col = mix(col, shaded, inside);
  }

  // keep a clean bright stage in the center for hero copy ------------
  vec2 cc = uv - vec2(uAspect * 0.5, 0.5);
  float centerMask = exp(-dot(cc, cc) / 0.052);
  vec3 clean = mix(bg, vec3(0.985, 0.978, 0.996), 0.55);
  float cleanStrength = centerMask * mix(0.80, 0.30, uDark) * mix(1.0, 0.55, uEnergy);
  col = mix(col, clean, cleanStrength);

  // film grain — kills banding in soft gradients ---------------------
  float grain = hash21(frag + fract(uTime) * 137.0);
  col += (grain - 0.5) * 0.018;

  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn('LiquidBackground shader error:', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export default function LiquidBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      canvas.classList.add('is-static');
      return undefined;
    }

    const params = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' };
    let gl = canvas.getContext('webgl', params) || canvas.getContext('experimental-webgl', params);
    if (!gl) return undefined;

    const program = (() => {
      const vs = compile(gl, gl.VERTEX_SHADER, VERT);
      const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
      if (!vs || !fs) return null;
      const p = gl.createProgram();
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        console.warn('LiquidBackground link error:', gl.getProgramInfoLog(p));
        return null;
      }
      return p;
    })();
    if (!program) return undefined;

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const U = (name) => gl.getUniformLocation(program, name);
    const loc = {
      resolution: U('uResolution'),
      time: U('uTime'),
      pointer: U('uPointer'),
      energy: U('uEnergy'),
      aspect: U('uAspect'),
      dark: U('uDark'),
      blobs: U('uBlobs[0]'),
      blobSeed: U('uBlobSeed[0]'),
      blobSize: U('uBlobSize[0]'),
      trail: U('uTrail[0]'),
      trailW: U('uTrailW[0]'),
    };

    /* ---- blob configuration (normalized, aspect-corrected space) ---- */
    const BLOB_COUNT = 9;
    const TRAIL_LEN = 20;
    const blobs = [];
    const layout = [
      { x: 0.10, y: 0.78, size: 0.30 },
      { x: 0.88, y: 0.82, size: 0.27 },
      { x: 0.06, y: 0.22, size: 0.25 },
      { x: 0.92, y: 0.20, size: 0.29 },
      { x: 0.24, y: 0.46, size: 0.21 },
      { x: 0.74, y: 0.52, size: 0.22 },
      { x: 0.46, y: 0.94, size: 0.26 },
      { x: 0.55, y: 0.06, size: 0.24 },
      { x: 0.34, y: 0.20, size: 0.18 },
    ];
    for (let i = 0; i < BLOB_COUNT; i++) {
      blobs.push({
        homeX: layout[i].x,
        homeY: layout[i].y,
        size: layout[i].size,
        seed: (i * 0.6180339887) % 1,
        x: layout[i].x,
        y: layout[i].y,
        vx: 0,
        vy: 0,
      });
    }

    const trail = [];
    for (let i = 0; i < TRAIL_LEN; i++) trail.push({ x: 0.5, y: 0.5, w: 0 });

    /* ---- pointer state ---- */
    let aspect = 1;
    let width = 1;
    let height = 1;
    let renderScale = 1;

    let targetNX = 0.5;
    let targetNY = 0.5;
    let ptrX = 0.5;
    let ptrY = 0.5;
    let pvx = 0;
    let pvy = 0;
    let energy = 0;
    let lastMoveAt = performance.now();
    let hasPointer = false;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      aspect = width / Math.max(height, 1);
      renderScale = Math.min(window.devicePixelRatio || 1, 1.5);
      if (width * height > 1_600_000) renderScale = Math.min(renderScale, 1.1);
      canvas.width = Math.max(2, Math.round(width * renderScale));
      canvas.height = Math.max(2, Math.round(height * renderScale));
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(loc.resolution, canvas.width, canvas.height);
      gl.uniform1f(loc.aspect, aspect);
    };

    const setPointerFromClient = (cx, cy) => {
      targetNX = (cx / Math.max(width, 1)) * aspect;
      targetNY = 1 - cy / Math.max(height, 1);
      hasPointer = true;
      lastMoveAt = performance.now();
    };

    const onPointerMove = (event) => {
      const coalesced = typeof event.getCoalescedEvents === 'function' ? event.getCoalescedEvents() : [];
      const sample = coalesced.length ? coalesced[coalesced.length - 1] : event;
      setPointerFromClient(sample.clientX, sample.clientY);
    };
    const onTouchMove = (event) => {
      const touch = event.touches && event.touches[0];
      if (touch) setPointerFromClient(touch.clientX, touch.clientY);
    };
    const onTouchEnd = () => {
      // release control: autonomous flow takes over smoothly
      hasPointer = false;
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });

    const observer = typeof MutationObserver !== 'undefined'
      ? new MutationObserver(() => {
          gl.uniform1f(loc.dark, document.documentElement.dataset.theme === 'dark' ? 1 : 0);
        })
      : null;
    observer?.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    gl.uniform1f(loc.dark, document.documentElement.dataset.theme === 'dark' ? 1 : 0);

    const blobXY = new Float32Array(BLOB_COUNT * 2);
    const blobSeed = new Float32Array(BLOB_COUNT);
    const blobSize = new Float32Array(BLOB_COUNT);
    const trailXY = new Float32Array(TRAIL_LEN * 2);
    const trailW = new Float32Array(TRAIL_LEN);
    for (let i = 0; i < BLOB_COUNT; i++) {
      blobSeed[i] = blobs[i].seed;
      blobSize[i] = blobs[i].size;
    }

    let raf = 0;
    let previousFrame = 0;
    let time = 0;
    let running = true;

    const step = (now) => {
      if (!running) return;
      const dt = previousFrame ? Math.min((now - previousFrame) / 1000, 0.05) : 1 / 60;
      previousFrame = now;
      time += dt;

      /* --- viscous pointer: stiff spring + damping = lag & overshoot --- */
      let autoTX = targetNX;
      let autoTY = targetNY;
      if (!hasPointer || now - lastMoveAt > 2600) {
        // autonomous Lissajous wander when idle / on touch devices
        const t = now / 1000;
        autoTX = (0.5 + 0.34 * Math.sin(t * 0.11) + 0.10 * Math.cos(t * 0.071)) * aspect;
        autoTY = 0.5 + 0.30 * Math.cos(t * 0.093 + 1.7) + 0.08 * Math.sin(t * 0.052);
      }
      const springK = 26;
      const damp = 7.2;
      const ax = (autoTX - ptrX) * springK - pvx * damp;
      const ay = (autoTY - ptrY) * springK - pvy * damp;
      pvx += ax * dt;
      pvy += ay * dt;
      ptrX += pvx * dt;
      ptrY += pvy * dt;

      const speed = Math.hypot(pvx, pvy);
      const speedTarget = Math.min(speed / 1.4, 1);
      energy += (speedTarget - energy) * Math.min(dt * 3.2, 1);

      /* --- trail ring buffer: newest head, older entries fade out --- */
      trail.pop();
      trail.unshift({ x: ptrX, y: ptrY, w: 1 });
      for (let i = 0; i < TRAIL_LEN; i++) {
        const entry = trail[i];
        entry.w *= Math.exp(-dt * 1.15);
        if (i > 0) {
          // older segments relax toward the one ahead — gooey stretching
          const ahead = trail[i - 1];
          entry.x += (ahead.x - entry.x) * Math.min(dt * (10 - i * 0.4), 1) * 0.5;
          entry.y += (ahead.y - entry.y) * Math.min(dt * (10 - i * 0.4), 1) * 0.5;
        }
        trailXY[i * 2] = entry.x;
        trailXY[i * 2 + 1] = entry.y;
        trailW[i] = entry.w;
      }

      /* --- blobs: spring homes + repulsion/attraction from pointer --- */
      for (let i = 0; i < BLOB_COUNT; i++) {
        const b = blobs[i];
        const hx = b.homeX * aspect;
        const hy = b.homeY;
        let fx = (hx - b.x) * 3.4;
        let fy = (hy - b.y) * 3.4;
        const dx = ptrX - b.x;
        const dy = ptrY - b.y;
        const d = Math.hypot(dx, dy) + 1e-4;
        const influence = Math.exp(-d * d / 0.55) * (0.55 + energy * 1.6);
        fx += (dx / d) * influence * 2.6;
        fy += (dy / d) * influence * 2.6;
        b.vx = (b.vx + fx * dt) * Math.exp(-dt * 1.9);
        b.vy = (b.vy + fy * dt) * Math.exp(-dt * 1.9);
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        blobXY[i * 2] = b.x;
        blobXY[i * 2 + 1] = b.y;
      }

      gl.uniform1f(loc.time, time);
      gl.uniform2f(loc.pointer, ptrX, ptrY);
      gl.uniform1f(loc.energy, energy);
      gl.uniform2fv(loc.blobs, blobXY);
      gl.uniform1fv(loc.blobSeed, blobSeed);
      gl.uniform1fv(loc.blobSize, blobSize);
      gl.uniform2fv(loc.trail, trailXY);
      gl.uniform1fv(loc.trailW, trailW);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      raf = window.requestAnimationFrame(step);
    };

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        if (raf) window.cancelAnimationFrame(raf);
        raf = 0;
        previousFrame = 0;
      } else if (!running) {
        running = true;
        previousFrame = 0;
        raf = window.requestAnimationFrame(step);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    // initial frame so the static fallback / first paint looks right
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    raf = window.requestAnimationFrame(step);

    return () => {
      running = false;
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      document.removeEventListener('visibilitychange', onVisibility);
      observer?.disconnect();
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
    };
  }, []);

  return <canvas ref={canvasRef} className="liquid-bg" aria-hidden="true" />;
}
