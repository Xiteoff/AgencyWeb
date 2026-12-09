import React, { useEffect, useRef, useState } from 'react';
import { site, services, demoCases, processSteps, faqs } from './data/site.js';

const images = {
  hero: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1800&q=90',
  why: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1500&q=90',
  salon: 'https://images.unsplash.com/photo-1600948836101-f9ffda59d250?auto=format&fit=crop&w=900&q=88',
  coffee: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=88',
  fitness: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=88',
  school: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=900&q=88',
  offer: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=88',
  cta: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1800&q=88',
};

const navigation = [
  { label: 'Услуги', href: '#services' },
  { label: 'Кейсы', href: '#cases' },
  { label: 'О нас', href: '#about' },
  { label: 'Отзывы', href: '#reviews' },
  { label: 'FAQ', href: '#faq' },
];

const serviceSummaries = [
  'Сайты, которые ведут к действию.',
  'Боты и сценарии без рутины.',
  'Умные помощники для команды.',
  'Цельный образ вашего бренда.',
  'Тексты, которые объясняют ценность.',
];

function Arrow({ diagonal = false, left = false }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" className="arrow-icon">
      {diagonal ? <path d="M5 15 15 5M6 5h9v9" /> : left ? <path d="M16 10H4m5-5-5 5 5 5" /> : <path d="M4 10h12m-5-5 5 5-5 5" />}
    </svg>
  );
}

function ServiceIcon({ type }) {
  const paths = {
    website: <><path d="M3 5.5A1.5 1.5 0 0 1 4.5 4h15A1.5 1.5 0 0 1 21 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5v-13Z" /><path d="M3 8h18M7 6h.01M10 6h.01M8 12h8m-8 3h5" /></>,
    bot: <><rect x="4" y="7" width="16" height="13" rx="3" /><path d="M12 3v4m-3 6h.01M15 13h.01M9 17h6M2 12v4m20-4v4" /></>,
    ai: <><path d="m12 2 2.2 6.3L21 11l-6.8 2.7L12 20l-2.2-6.3L3 11l6.8-2.7L12 2Z" /><path d="m19 16 .8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z" /></>,
    visual: <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="m6 16 4-4 3 3 3-4 3 5M8 8h.01" /></>,
    text: <><path d="M6 3h8l5 5v13H6z" /><path d="M14 3v5h5M9 12h7m-7 4h7m-7 4h4" /></>,
    shield: <><path d="M12 3 20 6v5c0 5-3.4 8.3-8 10-4.6-1.7-8-5-8-10V6l8-3Z" /><path d="m8.5 12 2.2 2.2 4.8-5" /></>,
    heart: <><path d="M20.8 8.9c0 5.1-8.8 11-8.8 11s-8.8-5.9-8.8-11A4.8 4.8 0 0 1 12 6.1a4.8 4.8 0 0 1 8.8 2.8Z" /></>,
    star: <><path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" /></>,
    bolt: <><path d="m13 2-9 12h7l-1 8 10-13h-7l1-7Z" /></>,
  };
  return <svg className="line-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[type] || paths.website}</svg>;
}

function Logo({ footer = false }) {
  return (
    <a className={footer ? 'brand brand-footer' : 'brand'} href="#top" aria-label="EVOL — на главную">
      <span className="brand-word">{site.brandName}<span>↗</span></span>
      <span className="brand-tagline">Помогаем бизнесу<br />развиваться и расти</span>
    </a>
  );
}

function Header({ onContact, onFaq, themePreference, onThemeChange }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeHref, setActiveHref] = useState('#top');
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const updateHeader = () => {
      const nextCompact = window.scrollY > 150;
      setCompact((current) => current === nextCompact ? current : nextCompact);
      if (nextCompact) setMenuOpen(false);
    };
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });
    return () => window.removeEventListener('scroll', updateHeader);
  }, []);

  useEffect(() => {
    const targets = navigation
      .map((item) => document.querySelector(item.href))
      .filter(Boolean);
    if (!('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible?.target?.id) setActiveHref('#' + visible.target.id);
    }, { rootMargin: '-24% 0px -62% 0px', threshold: [0.05, 0.2, 0.45] });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header className={'site-header' + (compact ? ' is-compact' : '')}>
      <div className="container header-inner">
        <Logo />
        <button
          className="header-back-to-top"
          type="button"
          aria-label="Вернуться наверх"
          title="Наверх"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" /></svg>
        </button>
        <button className={'menu-toggle' + (menuOpen ? ' is-active' : '')} type="button" aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'} aria-expanded={menuOpen} onClick={() => setMenuOpen((value) => !value)}>
          <span /><span />
        </button>
        <nav className={'main-nav' + (menuOpen ? ' is-open' : '')} aria-label="Главная навигация">
          {navigation.map((item) => <a key={item.href} className={'nav-link' + (activeHref === item.href ? ' is-active' : '')} href={item.href} aria-current={activeHref === item.href ? 'location' : undefined} onClick={(event) => { setMenuOpen(false); if (item.label === 'FAQ') { event.preventDefault(); onFaq(); } }}>{item.label}</a>)}
          <label className="theme-picker" aria-label="Цветовая тема">
            <span aria-hidden="true">◐</span>
            <select value={themePreference} onChange={(event) => onThemeChange(event.target.value)} aria-label="Выбрать цветовую тему">
              <option value="system">Система</option>
              <option value="light">Светлая</option>
              <option value="dark">Тёмная</option>
            </select>
          </label>
          <button className="button button-dark nav-cta" type="button" onClick={() => { setMenuOpen(false); onContact(); }}>Оставить заявку <Arrow diagonal /></button>
        </nav>
      </div>
    </header>
  );
}

function SectionHeading({ number, title, text, action, actionLabel = 'Все услуги' }) {
  return (
    <div className="section-heading">
      <span className="section-number">{number}</span>
      <div className="section-heading-copy">
        <h2>{title}</h2>
        {text && <p>{text}</p>}
      </div>
      {action && <button className="section-action" type="button" onClick={action}>{actionLabel}<Arrow diagonal /></button>}
    </div>
  );
}

function Hero({ onContact }) {
  const flowCanvasRef = useRef(null);

  useEffect(() => {
    const canvas = flowCanvasRef.current;
    const host = canvas?.closest('.hero');
    if (!canvas || !host) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    let gl = null;
    let program = null;
    let buffer = null;
    let vertexShader = null;
    let fragmentShader = null;
    let uniforms = null;
    let failed = false;

    const pointer = {
      x: 0, y: 0, targetX: 0, targetY: 0,
      active: false, initialized: false,
    };
    const trail = [];
    const maxTrail = 72;
    let width = 1;
    let height = 1;
    let frame = 0;
    let lastFrame = 0;
    let elapsed = 0;
    let pointerHasMoved = false;

    const vertexSource = `
      attribute vec2 aPosition;
      void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }
    `;

    const fragmentSource = `
      precision highp float;
      #define TRAIL_CAPACITY 72
      uniform vec2 uResolution;
      uniform float uTime;
      uniform float uHasPointer;
      uniform int uTrailCount;
      uniform vec2 uMouse;
      uniform vec4 uTrail[TRAIL_CAPACITY];

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }
      float noise2(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }
      float fbm(vec2 p) {
        float value = 0.0;
        float amplitude = 0.5;
        mat2 rotation = mat2(1.6, -1.2, 1.2, 1.6);
        for (int i = 0; i < 3; i++) {
          value += noise2(p) * amplitude;
          p = rotation * p;
          amplitude *= 0.5;
        }
        return value;
      }
      vec3 palette(float value) {
        float t = fract(value) * 6.0;
        vec3 a = vec3(0.08, 0.78, 0.76);
        vec3 b = vec3(0.20, 0.43, 0.96);
        vec3 c = vec3(0.55, 0.30, 0.92);
        vec3 d = vec3(0.96, 0.29, 0.63);
        vec3 e = vec3(1.00, 0.48, 0.30);
        vec3 f = vec3(0.98, 0.78, 0.32);
        if (t < 1.0) return mix(a, b, smoothstep(0.0, 1.0, t));
        if (t < 2.0) return mix(b, c, smoothstep(1.0, 2.0, t));
        if (t < 3.0) return mix(c, d, smoothstep(2.0, 3.0, t));
        if (t < 4.0) return mix(d, e, smoothstep(3.0, 4.0, t));
        if (t < 5.0) return mix(e, f, smoothstep(4.0, 5.0, t));
        return mix(f, a, smoothstep(5.0, 6.0, t));
      }
      float segmentDistance(vec2 p, vec2 a, vec2 b, out float along) {
        vec2 ab = b - a;
        float lengthSquared = max(dot(ab, ab), 0.00001);
        along = clamp(dot(p - a, ab) / lengthSquared, 0.0, 1.0);
        return length(p - (a + ab * along));
      }
      void main() {
        vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / max(uResolution.y, 1.0);
        float time = uTime * 0.12;
        vec2 flow;
        flow.x = fbm(p * 2.4 + vec2(time * 0.46, -time * 0.23));
        flow.y = fbm(p * 2.4 + vec2(7.7 - time * 0.27, 3.1 + time * 0.37));
        vec2 warped = p + (flow - 0.5) * 0.075;
        warped += vec2(
          sin(p.y * 8.0 + time * 1.4),
          cos(p.x * 7.0 - time * 1.1)
        ) * 0.008;

        vec3 pigment = vec3(0.0);
        float density = 0.0;
        float ribbonNoise = fbm(warped * 8.0 + vec2(time * 0.7, -time * 0.55));

        // Each few brush samples leaves a wet bloom, like a drop hitting soaked paper.
        // Their expanding tide rings overlap and push differently coloured pigment together.
        for (int i = 0; i < TRAIL_CAPACITY; i++) {
          if (i < uTrailCount && mod(float(i), 4.0) < 0.5) {
            vec4 drop = uTrail[i];
            float dropAge = drop.z;
            float dropLife = 1.0 - smoothstep(0.35, 5.0, dropAge);
            float dropNoise = fbm(warped * 13.0 + vec2(float(i) * 2.17, time * 0.11));
            vec2 radial = warped - drop.xy;
            float angle = atan(radial.y, radial.x);
            float radius = length(radial);
            float spread = 0.055 + dropAge * 0.035;
            float edgeWarp = (fbm(vec2(cos(angle), sin(angle)) * 3.0 + drop.xy * 8.0) - 0.5) * 0.14;
            float irregularRadius = radius / max(spread, 0.001) + edgeWarp;
            float cloud = 1.0 - smoothstep(0.18, 1.8 + dropNoise * 0.5, irregularRadius);
            float darkRim = exp(-pow((irregularRadius - 0.92) * 7.0, 2.0));
            float wetEdge = exp(-pow((irregularRadius - 1.08) * 15.0, 2.0));
            float innerPool = exp(-irregularRadius * irregularRadius * 2.8);
            float satellite = 1.0 - smoothstep(0.0, 0.12, abs(irregularRadius - (1.22 + 0.12 * sin(angle * 5.0 + float(i)))));
            float dropStrength = dropLife * (cloud * 0.11 + darkRim * 0.18 + innerPool * 0.12 + satellite * 0.026 + wetEdge * 0.045);
            float hue = float(i) * 0.091 + dropNoise * 0.14 + dropAge * 0.018;
            pigment += palette(hue) * dropStrength;
            density += dropStrength;
          }
        }

        for (int i = 0; i < TRAIL_CAPACITY - 1; i++) {
          if (i < uTrailCount - 1) {
            vec4 current = uTrail[i];
            vec4 previous = uTrail[i + 1];
            float along = 0.0;
            float distanceToPath = segmentDistance(warped, current.xy, previous.xy, along);
            float age = mix(current.z, previous.z, along);
            float ageFade = 1.0 - smoothstep(0.8, 5.2, age);
            float width = 0.042 + ribbonNoise * 0.042;
            width *= 0.78 + 0.22 * sin(along * 5.4 + float(i) * 0.37);

            float body = 1.0 - smoothstep(width * 0.34, width * 1.28, distanceToPath);
            float bloom = 1.0 - smoothstep(width * 0.7, width * 3.8, distanceToPath);
            float feather = 1.0 - smoothstep(width * 1.8, width * 6.2, distanceToPath);
            float granulation = 0.58 + 0.42 * noise2(warped * 92.0 + vec2(float(i) * 7.1));
            float tide = exp(-pow((distanceToPath / max(width, 0.001) - 0.9) * 4.0, 2.0));
            float strength = ageFade * granulation * (body * 0.34 + bloom * 0.36 + feather * 0.19 + tide * 0.11);
            float tintPhase = fract(float(i) * 0.091 + along * 0.24 + age * 0.026 + ribbonNoise * 0.11);
            vec3 tint = palette(tintPhase);
            float vein = 0.88 + 0.12 * sin(along * 13.0 + ribbonNoise * 7.0 + uTime * 0.018);
            pigment += tint * strength * vein;
            density += strength;
          }
        }

        if (uHasPointer > 0.5 && uTrailCount > 0) {
          float headNoise = fbm(warped * 6.0 + vec2(time * 0.9, -time * 0.72));
          float headDistance = length(warped - uMouse + (flow - 0.5) * 0.08);
          float headRadius = 0.105 + headNoise * 0.035;
          float head = 1.0 - smoothstep(0.015, headRadius, headDistance);
          float outer = 1.0 - smoothstep(headRadius * 0.65, headRadius * 2.5, headDistance);
          float headStrength = head * 0.24 + outer * 0.13;
          vec3 headTint = palette(0.54 + headNoise * 0.21 + uTime * 0.006);
          pigment += headTint * headStrength;
          density += headStrength;
        }

        float colorVeil = ribbonNoise;
        float veilStrength = smoothstep(0.48, 0.76, colorVeil) * density * 0.12;
        pigment += palette(colorVeil * 0.92 + uTime * 0.004) * veilStrength;
        density += veilStrength;

        float alpha = clamp(1.0 - exp(-density * 1.75), 0.0, 0.52);
        vec3 color = pigment / max(density, 0.0001);
        gl_FragColor = vec4(color, alpha);
      }
    `;

    const resize = () => {
      const bounds = host.getBoundingClientRect();
      width = Math.max(1, bounds.width);
      height = Math.max(1, bounds.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 0.95);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      if (gl) gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const initializeFluid = () => {
      if (gl) return true;
      if (failed) return false;

      gl = canvas.getContext('webgl', {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        preserveDrawingBuffer: true,
        powerPreference: 'low-power',
      });
      if (!gl) {
        failed = true;
        return false;
      }

      const compileShader = (type, source) => {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          console.error('EVOL fluid shader:', gl.getShaderInfoLog(shader));
          gl.deleteShader(shader);
          return null;
        }
        return shader;
      };

      vertexShader = compileShader(gl.VERTEX_SHADER, vertexSource);
      fragmentShader = compileShader(gl.FRAGMENT_SHADER, fragmentSource);
      if (!vertexShader || !fragmentShader) {
        failed = true;
        return false;
      }

      program = gl.createProgram();
      if (!program) {
        failed = true;
        return false;
      }
      gl.attachShader(program, vertexShader);
      gl.attachShader(program, fragmentShader);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.error('EVOL fluid program:', gl.getProgramInfoLog(program));
        failed = true;
        return false;
      }

      buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([
        -1, -1, 1, -1, -1, 1, 1, 1,
      ]), gl.STATIC_DRAW);

      gl.useProgram(program);
      const positionLocation = gl.getAttribLocation(program, 'aPosition');
      gl.enableVertexAttribArray(positionLocation);
      gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

      uniforms = {
        resolution: gl.getUniformLocation(program, 'uResolution'),
        time: gl.getUniformLocation(program, 'uTime'),
        pointer: gl.getUniformLocation(program, 'uMouse'),
        active: gl.getUniformLocation(program, 'uHasPointer'),
        trailCount: gl.getUniformLocation(program, 'uTrailCount'),
        trail: gl.getUniformLocation(program, 'uTrail[0]'),
      };

      gl.viewport(0, 0, canvas.width, canvas.height);
      return true;
    };

    const addTrailPoint = (x, y) => {
      trail.unshift({
        x: (x - width * 0.5) / height,
        y: (height * 0.5 - y) / height,
        age: 0,
      });
      if (trail.length > maxTrail) trail.length = maxTrail;
    };

    const render = (timestamp) => {
      if (!gl || !program || !uniforms) {
        frame = 0;
        return;
      }

      const delta = lastFrame ? Math.min(timestamp - lastFrame, 32) : 16;
      lastFrame = timestamp;
      elapsed += delta * 0.001;

      let pointerMoving = false;
      if (pointer.active && pointer.initialized) {
        const easing = 1 - Math.exp(-delta / 78);
        const oldX = pointer.x;
        const oldY = pointer.y;
        pointer.x += (pointer.targetX - pointer.x) * easing;
        pointer.y += (pointer.targetY - pointer.y) * easing;

        const distance = Math.hypot(pointer.x - oldX, pointer.y - oldY);
        pointerMoving = distance > 0.35;
        if (distance > 0.22) {
          const steps = Math.min(8, Math.max(1, Math.ceil(distance / 5.0)));
          for (let i = 1; i <= steps; i++) {
            const t = i / steps;
            addTrailPoint(oldX + (pointer.x - oldX) * t, oldY + (pointer.y - oldY) * t);
          }
          pointerHasMoved = true;
        }
      }

      trail.forEach((point) => { point.age += delta * 0.001; });
      while (trail.length && trail[trail.length - 1].age > 5.2) trail.pop();

      const trailUniforms = new Float32Array(maxTrail * 4);
      trail.forEach((point, index) => {
        const offset = index * 4;
        trailUniforms[offset] = point.x;
        trailUniforms[offset + 1] = point.y;
        trailUniforms[offset + 2] = point.age;
        trailUniforms[offset + 3] = 1;
      });

      gl.useProgram(program);
      gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
      gl.uniform1f(uniforms.time, elapsed);
      gl.uniform2f(
        uniforms.pointer,
        (pointer.x - width * 0.5) / height,
        (height * 0.5 - pointer.y) / height
      );
      gl.uniform1f(uniforms.active, pointer.active && pointerHasMoved ? 1 : 0);
      gl.uniform1i(uniforms.trailCount, trail.length);
      gl.uniform4fv(uniforms.trail, trailUniforms);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      if (trail.length || pointerMoving) {
        frame = window.requestAnimationFrame(render);
      } else {
        frame = 0;
        lastFrame = 0;
      }
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(render);
    };

    const handlePointerMove = (event) => {
      const bounds = host.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      if (x < 0 || y < 0 || x > bounds.width || y > bounds.height) return;

      if (!pointer.initialized) {
        if (!initializeFluid()) return;
        pointer.x = x;
        pointer.y = y;
        pointer.targetX = x;
        pointer.targetY = y;
        pointer.initialized = true;
        addTrailPoint(x, y);
      }
      pointer.targetX = x;
      pointer.targetY = y;
      pointer.active = true;
      pointerHasMoved = true;
      schedule();
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      schedule();
    };

    resize();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    observer?.observe(host);
    window.addEventListener('resize', resize, { passive: true });
    host.addEventListener('pointermove', handlePointerMove, { passive: true });
    host.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', resize);
      host.removeEventListener('pointermove', handlePointerMove);
      host.removeEventListener('pointerleave', handlePointerLeave);
      if (frame) window.cancelAnimationFrame(frame);
      if (buffer && gl) gl.deleteBuffer(buffer);
      if (program && gl) gl.deleteProgram(program);
      if (vertexShader && gl) gl.deleteShader(vertexShader);
      if (fragmentShader && gl) gl.deleteShader(fragmentShader);
    };
  }, []);

  return (
    <section className="hero" id="top">
      <div className="hero-photo">
        <img src={images.hero} alt="Рабочее место с ноутбуком и цифровыми инструментами" fetchPriority="high" />
        <div className="hero-photo-overlay" />
        <canvas ref={flowCanvasRef} className="hero-cursor-flow" aria-hidden="true" />
        <div className="hero-tech-grid" aria-hidden="true" />
        <div className="hero-circuit-lines" aria-hidden="true">
          <span className="circuit-trace circuit-trace-one" />
          <span className="circuit-trace circuit-trace-two" />
          <span className="circuit-trace circuit-trace-three" />
        </div>
        <div className="growth-visual" aria-hidden="true">
          <div className="sun-aura" />
          <div className="sun-rays sun-rays-wide" />
          <div className="sun-rays sun-rays-fine" />
          <div className="tech-hud-ticks" />
          <div className="tech-hud-segments" />
          <span className="tech-hud-crosshair tech-hud-crosshair-one" />
          <span className="tech-hud-crosshair tech-hud-crosshair-two" />
          <div className="hud-satellite hud-satellite-one"><span /><i>01</i></div>
          <div className="hud-satellite hud-satellite-two"><span /><i>02</i></div>
          <div className="hud-data-panel hud-data-panel-top"><small>EVOL / SYSTEM 01</small><strong>STRATEGY</strong><i><b /></i></div>
          <div className="hud-data-panel hud-data-panel-bottom"><small>GROWTH ENGINE</small><strong>DIGITAL / FLOW</strong><i><b /></i></div>
          <div className="growth-orbit growth-orbit-outer">
            <span className="growth-node growth-node-one" />
            <span className="growth-node growth-node-two" />
            <span className="growth-node growth-node-three" />
          </div>
          <div className="growth-orbit growth-orbit-inner">
            <span className="growth-node growth-node-four" />
            <span className="growth-node growth-node-five" />
          </div>
          <div className="sun-core">
            <span className="core-glass-shine" />
            <span className="sun-core-symbol">↗</span>
            <strong>EVOL</strong>
            <small>GROWTH IN MOTION</small>
            <span className="core-bottom-index">DIGITAL STUDIO · 2026</span>
          </div>
          <div className="growth-label growth-label-top"><i /> СТРАТЕГИЯ</div>
          <div className="growth-label growth-label-bottom"><i /> DIGITAL-СИСТЕМЫ</div>
        </div>
        <div className="hero-photo-note">Современные инструменты<br />для роста вашего бизнеса <span>↙</span></div>
      </div>

      <div className="container hero-container">
        <div className="hero-copy">
          <div className="breadcrumb">СТРАТЕГИЯ <i /> DIGITAL <i /> РЕЗУЛЬТАТ</div>
          <h1>Двигаем бизнес<br /><em>вперёд.</em></h1>
          <p>Стратегия. Диджитал. Результат.</p>
          <div className="hero-actions">
            <button className="button button-dark" type="button" onClick={onContact}>Обсудить проект <Arrow /></button>
            <a className="button button-outline hero-secondary-link" href="#services">Узнать больше <span className="hero-circle-arrow"><Arrow diagonal /></span></a>
          </div>
          <div className="hero-stats">
            <div><strong>01</strong><small>Стратегия</small></div>
            <div><strong>02</strong><small>Digital</small></div>
            <div><strong>03</strong><small>Рост</small></div>
          </div>
        </div>
      </div>
    </section>
  );
}
function Services({ onContact }) {
  const serviceIcons = ['website', 'bot', 'ai', 'visual', 'text'];
  return (
    <section className="section services-section" id="services">
      <div className="container">
        <SectionHeading
          number="01"
          title={<>Инструменты для роста</>}
          text="Не набор услуг. Решения под вашу задачу."
          action={() => document.querySelector(".services-grid")?.scrollIntoView({ behavior: "smooth", block: "center" })}
        />
        <div className="services-grid">
          {services.map((service, index) => (
            <a className="service-card" href="#contact" key={service.number} onClick={(event) => { event.preventDefault(); onContact(); }}>
              <span className="service-icon"><ServiceIcon type={serviceIcons[index]} /></span>
              <h3>{service.title}</h3>
              <p className="service-summary">{serviceSummaries[index]}</p>
              <span className="service-arrow"><Arrow /></span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

function WhySection({ onContact }) {
  const benefits = [
    { icon: 'bolt', title: 'Вникаем в задачу' },
    { icon: 'shield', title: 'Работаем прозрачно' },
    { icon: 'heart', title: 'На связи после запуска' },
    { icon: 'star', title: 'Держим фокус на цели' },
  ];
  return (
    <section className="why-offer" id="about">
      <div className="why-panel">
        <img src={images.why} alt="Тёплое рабочее пространство с ноутбуком и чашкой кофе" loading="lazy" />
        <div className="why-panel-overlay" />
        <div className="why-panel-heading"><span>ПОДХОД EVOL</span><h2>Меньше хаоса.<br /><em>Больше роста.</em></h2></div>
        <div className="why-benefits">
          {benefits.map((benefit) => (
            <div className="why-benefit" key={benefit.title}>
              <span className="why-benefit-icon"><ServiceIcon type={benefit.icon} /></span>
              <strong>{benefit.title}</strong>
            </div>
          ))}
        </div>
        <div className="why-hand-note">Думать системно.<br />Действовать точнее. <span>↙</span></div>
      </div>
      <aside className="offer-panel">
        <div className="offer-copy">
          <span className="eyebrow">EVOL / ПАРТНЁР ПО РАЗВИТИЮ</span>
          <h2>Есть задача?<br />Давайте <em>обсудим.</em></h2>
          <p>Расскажите, что хотите изменить.</p>
          <button className="button button-dark" type="button" onClick={onContact}>Оставить заявку <Arrow /></button>
        </div>
        <img src={images.offer} alt="Деталь современного офисного интерьера" loading="lazy" />
      </aside>
    </section>
  );
}

function Cases({ onContact }) {
  const [active, setActive] = useState(0);
  const trackRef = useRef(null);
  const caseImages = [images.salon, images.coffee, images.fitness, images.school];
  const count = demoCases.length;

  const moveTo = (index) => {
    const next = (index + count) % count;
    setActive(next);
    const card = trackRef.current?.children[next];
    card?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      block: 'nearest',
      inline: 'start',
    });
  };

  const updateActive = () => {
    if (!trackRef.current) return;
    const start = trackRef.current.getBoundingClientRect().left;
    const cards = Array.from(trackRef.current.children);
    let closest = 0;
    let distance = Number.POSITIVE_INFINITY;
    cards.forEach((card, index) => {
      const current = Math.abs(card.getBoundingClientRect().left - start);
      if (current < distance) { distance = current; closest = index; }
    });
    setActive(closest);
  };

  return (
    <section className="section cases-section" id="cases">
      <div className="container cases-container">
        <SectionHeading
          number="03"
          title={<>Проекты и опыт</>}
          text="Реальные задачи. Продуманные решения. Честный результат."
          action={() => moveTo(0)}
          actionLabel="Все кейсы"
        />
        <div className="cases-track-wrap">
          <button className="case-nav case-nav-prev" type="button" aria-label="Предыдущий кейс" onClick={() => moveTo(active - 1)}><Arrow left /></button>
          <div className="cases-track" ref={trackRef} onScroll={updateActive}>
            {demoCases.map((item, index) => (
              <article className="case-card" key={item.number}>
                <div className="case-image">
                  <img src={caseImages[index]} alt={item.imageAlt} loading="lazy" decoding="async" />
                  <span className="case-demo-tag">МЕСТО ДЛЯ КЕЙСА</span>
                </div>
                <div className="case-content">
                  <span className="case-category">{item.category}</span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <button className="case-link" type="button" onClick={onContact}>Обсудить похожую задачу <Arrow diagonal /></button>
                </div>
              </article>
            ))}
          </div>
          <button className="case-nav case-nav-next" type="button" aria-label="Следующий кейс" onClick={() => moveTo(active + 1)}><Arrow /></button>
        </div>
        <div className="case-progress" aria-live="polite"><span>0{active + 1}</span><i><b style={{ width: ((active + 1) / count * 100) + '%' }} /></i><span>0{count}</span></div>
        <p className="case-disclaimer">Сейчас здесь заглушки. Реальные проекты добавим после согласования.</p>
      </div>
    </section>
  );
}

function ProcessAndReview() {
  return (
    <section className="process-review">
      <div className="process-panel">
        <div className="process-heading"><span className="section-number">04</span><div><h2>Понятно. По шагам.</h2><p>От первой идеи до запуска.</p></div></div>
        <div className="process-steps">
          {processSteps.map((step) => (
            <article className="process-step" key={step.number}>
              <span className="step-number">{Number(step.number)}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </article>
          ))}
        </div>
      </div>
      <aside className="review-panel" id="reviews">
        <img src={images.offer} alt="Светлый интерьер офиса" loading="lazy" />
        <div className="review-panel-shade" />
        <div className="review-card">
          <span className="review-label">МНЕНИЕ КЛИЕНТА</span>
          <div className="review-quote-mark">“</div>
          <p>Здесь появится настоящий отзыв клиента.</p>
          <div className="review-author"><span className="review-avatar">E</span><span><strong>EVOL</strong><small>Место для имени и компании</small></span></div>
          <div className="review-stars" aria-label="Место для оценки клиента">МЕСТО ДЛЯ РЕАЛЬНОГО ОТЗЫВА</div>
        </div>
        <span className="review-switch">01 / 01</span>
      </aside>
    </section>
  );
}

function CTA({ onContact }) {
  return (
    <section className="final-cta" id="contact">
      <img src={images.cta} alt="" aria-hidden="true" loading="lazy" />
      <div className="final-cta-overlay" />
      <div className="container final-cta-inner">
        <div><span className="eyebrow">EVOL — ПОМОГАЕМ БИЗНЕСУ РАСТИ</span><h2>Пора расти.<br /><em>Давайте начнём.</em></h2></div>
        <button className="button button-light" type="button" onClick={onContact}>Оставить заявку <Arrow /></button>
        <div className="final-cta-note">Развиваться.<br /><em>Действовать. Расти.</em><span>↙</span></div>
      </div>
    </section>
  );
}

function Footer({ onFaq }) {
  return (
    <footer className="site-footer" id="faq">
      <div className="container footer-inner">
        <Logo footer />
        <nav className="footer-nav" aria-label="Навигация в подвале">
          <a href="#services">Услуги</a><a href="#cases">Кейсы</a><a href="#about">О нас</a><a href="#reviews">Отзывы</a><button type="button" onClick={onFaq}>FAQ</button>
        </nav>
        <div className="footer-socials">
          {site.telegramUrl && <a href={site.telegramUrl} target="_blank" rel="noreferrer" aria-label="Telegram">TG</a>}
          {site.vkUrl && <a href={site.vkUrl} target="_blank" rel="noreferrer" aria-label="ВКонтакте">VK</a>}
          {site.email && <a href={'mailto:' + site.email} aria-label="Email">@</a>}
        </div>
        <span className="footer-copy">© {new Date().getFullYear()} EVOL. Все права защищены.</span>
      </div>
    </footer>
  );
}

function ContactDialog({ open, onClose }) {
  const [status, setStatus] = useState({ type: '', message: '' });
  const firstField = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    firstField.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    if (!site.formEndpoint || !site.privacyPolicyUrl) {
      setStatus({ type: 'notice', message: 'Форма пока работает в демонстрационном режиме. Для приёма заявок нужно подключить обработчик и политику обработки персональных данных.' });
      return;
    }
    const form = event.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries());
    try {
      const response = await fetch(site.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!response.ok) throw new Error('Request failed');
      form.reset();
      setStatus({ type: 'success', message: 'Спасибо! Заявка отправлена. Мы свяжемся с вами.' });
    } catch {
      setStatus({ type: 'error', message: 'Не удалось отправить заявку. Попробуйте ещё раз.' });
    }
  }

  return (
    <div className="contact-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="contact-dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <button className="dialog-close" type="button" aria-label="Закрыть форму" onClick={onClose}>×</button>
        <span className="eyebrow">EVOL / CONTACT</span>
        <h2 id="dialog-title">Расскажите<br /><em>о вашей задаче</em></h2>
        <p className="dialog-intro">Оставьте контакты, и мы обсудим подходящее решение.</p>
        <form className="dialog-form" onSubmit={handleSubmit}>
          <label>Ваше имя<input ref={firstField} name="name" autoComplete="name" placeholder="Как к вам обращаться?" required /></label>
          <label>Контакт для связи<input name="contact" autoComplete="email" placeholder="Telegram, телефон или email" required /></label>
          <label>Что вас интересует?
            <select name="service" defaultValue="" required>
              <option value="" disabled>Выберите направление</option>
              {services.map((service) => <option key={service.number}>{service.title}</option>)}
              <option>Комплексное решение</option>
            </select>
          </label>
          <label>Коротко о задаче<textarea name="message" rows="3" placeholder="Что хотите улучшить в бизнесе?" /></label>
          {site.privacyPolicyUrl && <label className="dialog-consent"><input type="checkbox" name="consent" value="yes" required /><span>Согласен(на) с <a href={site.privacyPolicyUrl} target="_blank" rel="noreferrer">политикой обработки персональных данных</a>.</span></label>}
          <button className="button button-dark dialog-submit" type="submit">Отправить заявку <Arrow /></button>
          {!site.formEndpoint || !site.privacyPolicyUrl ? <p className="dialog-note">Демонстрационная форма. Подключите обработчик заявок и политику конфиденциальности в src/data/site.js перед публикацией.</p> : <p className="dialog-note">Нажимая кнопку, вы соглашаетесь с обработкой персональных данных.</p>}
          {status.message && <p className={'dialog-status ' + status.type} role="status">{status.message}</p>}
        </form>
      </section>
    </div>
  );
}

function FAQDialog({ open, onClose }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="contact-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="contact-dialog faq-dialog" role="dialog" aria-modal="true" aria-labelledby="faq-dialog-title">
        <button className="dialog-close" type="button" aria-label="Закрыть вопросы" onClick={onClose}>×</button>
        <span className="eyebrow">EVOL / FAQ</span>
        <h2 id="faq-dialog-title">Частые<br /><em>вопросы</em></h2>
        <div className="faq-dialog-list">
          {faqs.map((item, index) => <details key={item.question} open={index === 0}><summary>{item.question}<b>+</b></summary><p>{item.answer}</p></details>)}
        </div>
      </section>
    </div>
  );
}

export default function App() {
  const [contactOpen, setContactOpen] = useState(false);
  const [faqOpen, setFaqOpen] = useState(false);
  const [themePreference, setThemePreference] = useState(() => {
    try {
      const saved = window.localStorage.getItem('evol-theme');
      return ['system', 'light', 'dark'].includes(saved) ? saved : 'system';
    } catch {
      return 'system';
    }
  });

  useEffect(() => {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const applyTheme = () => {
      const resolved = themePreference === 'system' ? (media.matches ? 'dark' : 'light') : themePreference;
      document.documentElement.dataset.theme = resolved;
      document.documentElement.dataset.themePreference = themePreference;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolved === 'dark' ? '#100d15' : '#eee8de');
    };
    const onSystemChange = () => { if (themePreference === 'system') applyTheme(); };
    applyTheme();
    media.addEventListener?.('change', onSystemChange);
    return () => media.removeEventListener?.('change', onSystemChange);
  }, [themePreference]);

  const changeTheme = (nextTheme) => {
    setThemePreference(nextTheme);
    try { window.localStorage.setItem('evol-theme', nextTheme); } catch { /* storage may be unavailable */ }
  };
  const openContact = () => setContactOpen(true);
  const closeContact = () => setContactOpen(false);
  const openFaq = () => setFaqOpen(true);
  const closeFaq = () => setFaqOpen(false);

  useEffect(() => {
    const revealItems = document.querySelectorAll('.section-heading, .service-card, .why-panel-heading, .why-benefit, .offer-panel, .case-card, .process-step, .review-card');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach((item) => item.classList.add('is-visible'));
      return undefined;
    }
    document.documentElement.classList.add('has-reveal');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -24px 0px' });
    revealItems.forEach((item) => observer.observe(item));
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove('has-reveal');
    };
  }, []);

  return (
    <>
      <Header onContact={openContact} onFaq={openFaq} themePreference={themePreference} onThemeChange={changeTheme} />
      <main>
        <Hero onContact={openContact} />
        <Services onContact={openContact} />
        <WhySection onContact={openContact} />
        <Cases onContact={openContact} />
        <ProcessAndReview />
        <CTA onContact={openContact} />
      </main>
      <Footer onFaq={openFaq} />
      <ContactDialog open={contactOpen} onClose={closeContact} />
      <FAQDialog open={faqOpen} onClose={closeFaq} />
    </>
  );
}
