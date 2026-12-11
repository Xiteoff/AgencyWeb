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

function WatercolorCursor() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { alpha: true, desynchronized: true });
    if (!canvas || !ctx || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    let width = 1;
    let height = 1;
    let dpr = 1;
    let raf = 0;
    let previousFrame = 0;
    let time = 0;
    let previousPointer = null;
    let previousPointerTime = 0;
    let strokeStartedAt = 0;
    let lastPointerMove = 0;
    let pointerTarget = null;
    let cursor = null;
    let pointerAngle = 0;
    let pointerSpeed = 0;
    let smoothedSlow = 0.5;
    let lastAccentAt = 0;

    const stains = [];
    const palette = [
      [54, 119, 239],
      [91, 94, 224],
      [133, 87, 218],
      [177, 91, 211],
      [220, 91, 185],
      [238, 116, 172],
      [68, 173, 211],
      [89, 143, 235],
      [115, 111, 226],
    ];

    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    const mix = (a, b, amount) => a + (b - a) * amount;
    const smoothstep = (a, b, value) => {
      const t = clamp((value - a) / (b - a), 0, 1);
      return t * t * (3 - 2 * t);
    };
    const rgba = (color, alpha) =>
      'rgba(' + color[0] + ',' + color[1] + ',' + color[2] + ',' + alpha + ')';
    const colorMix = (a, b, amount) => [
      Math.round(mix(a[0], b[0], amount)),
      Math.round(mix(a[1], b[1], amount)),
      Math.round(mix(a[2], b[2], amount)),
    ];

    const colorsForDirection = (angle) => {
      const position = ((angle + Math.PI) / (Math.PI * 2)) * palette.length;
      const base = Math.floor(position);
      const blend = position - base;
      const first = palette[(base % palette.length + palette.length) % palette.length];
      const second = palette[(base + 1) % palette.length];
      const third = palette[(base + 3) % palette.length];
      return {
        primary: colorMix(first, second, blend),
        secondary: colorMix(second, third, 0.38 + blend * 0.18),
      };
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.35);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const addStain = (x, y, angle, speed, strokeDuration) => {
      const speedAmount = smoothstep(0.12, 1.2, speed);
      const slowAmount = 1 - speedAmount;
      const sustained = smoothstep(220, 2200, strokeDuration);
      const colors = colorsForDirection(angle);
      const baseRadius = 57 + slowAmount * 42 + sustained * 31 + Math.random() * 18;
      const stretch = 1.08 + speedAmount * 0.72 + Math.random() * 0.18;
      const widthFactor = 0.72 + slowAmount * 0.24;

      stains.push({
        x,
        y,
        vx: -Math.cos(angle) * (1.3 + speedAmount * 4) + (Math.random() - 0.5) * 2.5,
        vy: -Math.sin(angle) * (1.3 + speedAmount * 4) + (Math.random() - 0.5) * 2.5,
        radius: baseRadius,
        stretch,
        widthFactor,
        angle: angle + (Math.random() - 0.5) * 0.24,
        primary: colors.primary,
        secondary: colors.secondary,
        age: 0,
        life: 4.8 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
        wobble: 0.7 + Math.random() * 0.7,
        strength: 0.09 + Math.random() * 0.035,
      });

      if (stains.length > 190) stains.splice(0, stains.length - 190);
    };

    const onPointerMove = (event) => {
      const coalesced = typeof event.getCoalescedEvents === 'function'
        ? event.getCoalescedEvents()
        : [];
      const samples = coalesced.length ? coalesced : [event];

      for (const sample of samples) {
        const x = sample.clientX;
        const y = sample.clientY;
        const stamp = sample.timeStamp || performance.now();

        pointerTarget = { x, y };
        lastPointerMove = stamp;

        if (!previousPointer) {
          previousPointer = { x, y };
          previousPointerTime = stamp;
          strokeStartedAt = stamp;
          cursor = { x, y, vx: 0, vy: 0 };
          addStain(x, y, pointerAngle, 0, 0);
          continue;
        }

        const dx = x - previousPointer.x;
        const dy = y - previousPointer.y;
        const distance = Math.hypot(dx, dy);
        const delta = Math.max(1, stamp - previousPointerTime);

        if (distance > 0.4) {
          if (stamp - previousPointerTime > 210) strokeStartedAt = stamp;

          const speed = distance / delta;
          const angle = Math.atan2(dy, dx);
          const duration = Math.max(0, stamp - strokeStartedAt);
          pointerAngle = angle;
          pointerSpeed = speed;

          // Place overlapping washes along the exact pointer path; no isolated dots or gaps.
          const steps = Math.min(180, Math.max(1, Math.ceil(distance / 13)));
          for (let i = 1; i <= steps; i++) {
            const t = i / steps;
            addStain(
              mix(previousPointer.x, x, t),
              mix(previousPointer.y, y, t),
              angle,
              speed,
              duration
            );
          }

          if (stamp - lastAccentAt > 72 && speed < 0.85) {
            addStain(x, y, angle + (Math.random() - 0.5) * 0.8, speed * 0.72, duration + 180);
            lastAccentAt = stamp;
          }

          previousPointer = { x, y };
          previousPointerTime = stamp;
        } else {
          previousPointerTime = stamp;
        }
      }
      if (!raf && !document.hidden) raf = window.requestAnimationFrame(render);
    };

    const traceBlot = (stain, scale, phaseShift) => {
      const radius = stain.radius * scale;
      const rx = radius * stain.stretch;
      const ry = radius * stain.widthFactor;
      const rotation = stain.angle + Math.sin(time * 0.34 + stain.phase) * 0.13;
      const cosR = Math.cos(rotation);
      const sinR = Math.sin(rotation);
      const points = [];
      const count = 11;

      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const irregularity =
          1 +
          Math.sin(angle * 2.7 + stain.phase + time * 0.52 + phaseShift) * 0.12 * stain.wobble +
          Math.cos(angle * 4.9 - stain.phase * 0.74 - time * 0.31) * 0.065 +
          Math.sin(angle * 6.1 + time * 0.19 + stain.phase) * 0.025;
        const localX = Math.cos(angle) * rx * irregularity;
        const localY = Math.sin(angle) * ry * irregularity;
        points.push({
          x: stain.x + localX * cosR - localY * sinR,
          y: stain.y + localX * sinR + localY * cosR,
        });
      }

      ctx.beginPath();
      const last = points[count - 1];
      const first = points[0];
      ctx.moveTo((last.x + first.x) * 0.5, (last.y + first.y) * 0.5);

      for (let i = 0; i < count; i++) {
        const current = points[i];
        const next = points[(i + 1) % count];
        ctx.quadraticCurveTo(
          current.x,
          current.y,
          (current.x + next.x) * 0.5,
          (current.y + next.y) * 0.5
        );
      }
      ctx.closePath();
    };

    const drawStain = (stain, alphaScale = 1) => {
      const progress = clamp(stain.age / stain.life, 0, 1);
      const fadeIn = Math.min(1, stain.age / 0.12 + 0.28);
      const fadeOut = Math.pow(1 - progress, 1.45);
      const breathe = 1 + Math.sin(time * 0.72 + stain.phase) * 0.035;
      const expansion = 0.82 + smoothstep(0, 1, progress) * 0.5;
      const baseOpacity = stain.strength * fadeIn * fadeOut * alphaScale;
      const radiusNow = stain.radius * expansion * breathe;

      const organic = {
        ...stain,
        radius: radiusNow,
      };

      ctx.save();
      ctx.globalCompositeOperation = 'source-over';

      // The first veil is a broad, feathered wash with an uneven watercolor contour.
      ctx.globalAlpha = baseOpacity * 0.6;
      ctx.filter = 'blur(' + Math.max(13, radiusNow * 0.24) + 'px)';
      traceBlot(organic, 1.28, 0.3);
      const outer = ctx.createRadialGradient(
        stain.x - Math.cos(stain.angle) * radiusNow * 0.15,
        stain.y - Math.sin(stain.angle) * radiusNow * 0.15,
        radiusNow * 0.08,
        stain.x,
        stain.y,
        radiusNow * 1.55
      );
      outer.addColorStop(0, rgba(stain.primary, 0.55));
      outer.addColorStop(0.38, rgba(stain.primary, 0.32));
      outer.addColorStop(0.7, rgba(stain.secondary, 0.16));
      outer.addColorStop(1, rgba(stain.secondary, 0));
      ctx.fillStyle = outer;
      ctx.fill();

      // A second, slightly sharper pigment layer creates depth without a hard outline.
      ctx.globalAlpha = baseOpacity * 0.54;
      ctx.filter = 'blur(' + Math.max(5, radiusNow * 0.09) + 'px)';
      traceBlot(organic, 0.84, 1.2);
      const pigment = ctx.createRadialGradient(
        stain.x + radiusNow * 0.12,
        stain.y - radiusNow * 0.08,
        radiusNow * 0.025,
        stain.x,
        stain.y,
        radiusNow * 1.08
      );
      pigment.addColorStop(0, rgba(stain.secondary, 0.31));
      pigment.addColorStop(0.43, rgba(stain.primary, 0.26));
      pigment.addColorStop(0.78, rgba(stain.primary, 0.1));
      pigment.addColorStop(1, rgba(stain.primary, 0));
      ctx.fillStyle = pigment;
      ctx.fill();

      // A small translucent pigment bloom follows the current flow direction.
      ctx.globalAlpha = baseOpacity * 0.26;
      ctx.filter = 'blur(3px)';
      const coreRadius = radiusNow * 0.58;
      const core = ctx.createRadialGradient(
        stain.x - radiusNow * 0.13,
        stain.y - radiusNow * 0.1,
        0,
        stain.x,
        stain.y,
        coreRadius
      );
      core.addColorStop(0, rgba(stain.primary, 0.34));
      core.addColorStop(0.66, rgba(stain.secondary, 0.12));
      core.addColorStop(1, rgba(stain.secondary, 0));
      traceBlot(organic, 0.58, 2.1);
      ctx.fillStyle = core;
      ctx.fill();
      ctx.restore();
    };

    const drawCursorCloud = (now) => {
      if (!cursor || !pointerTarget) return;
      const idle = Math.max(0, now - lastPointerMove);
      const fade = Math.pow(1 - clamp(idle / 3300, 0, 1), 1.15);
      if (fade <= 0.001) return;

      const sustained = smoothstep(180, 2300, now - strokeStartedAt);
      const radius = 72 + smoothedSlow * (35 + sustained * 42);
      const colors = colorsForDirection(pointerAngle);
      const cloud = {
        x: cursor.x,
        y: cursor.y,
        radius,
        stretch: 1.1 + Math.min(Math.hypot(cursor.vx, cursor.vy) / 180, 0.55),
        widthFactor: 0.8,
        angle: pointerAngle,
        primary: colors.primary,
        secondary: colors.secondary,
        phase: time * 0.5,
        wobble: 1,
        age: 0.18,
        life: 2.2,
        strength: 0.11,
      };
      drawStain(cloud, fade * 1.15);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (raf) window.cancelAnimationFrame(raf);
        raf = 0;
        previousFrame = 0;
      } else if (!raf) {
        raf = window.requestAnimationFrame(render);
      }
    };

    const render = (now) => {
      const dt = previousFrame ? Math.min((now - previousFrame) / 1000, 0.032) : 1 / 60;
      previousFrame = now;
      time += dt;

      if (pointerTarget && cursor) {
        // Soft spring lag: the pigment mass keeps moving after the pointer has stopped.
        const spring = 34;
        const damping = 10.2;
        const ax = (pointerTarget.x - cursor.x) * spring - cursor.vx * damping;
        const ay = (pointerTarget.y - cursor.y) * spring - cursor.vy * damping;
        cursor.vx += ax * dt;
        cursor.vy += ay * dt;
        cursor.x += cursor.vx * dt;
        cursor.y += cursor.vy * dt;
      }

      const idle = lastPointerMove ? now - lastPointerMove : 0;
      const speedSlow = 1 - smoothstep(0.1, 1.2, pointerSpeed);
      const slowTarget = idle > 130 ? 1 : speedSlow;
      smoothedSlow = mix(smoothedSlow, slowTarget, clamp(dt * 2.8, 0, 1));

      ctx.clearRect(0, 0, width, height);

      for (let i = stains.length - 1; i >= 0; i--) {
        const stain = stains[i];
        stain.age += dt;
        const ageRatio = clamp(stain.age / stain.life, 0, 1);
        stain.x += stain.vx * dt + Math.sin(time * 0.38 + stain.phase) * dt * 1.7;
        stain.y += stain.vy * dt + Math.cos(time * 0.32 + stain.phase * 1.3) * dt * 1.7;
        stain.vx *= Math.exp(-dt * 0.7);
        stain.vy *= Math.exp(-dt * 0.7);

        if (ageRatio >= 1) {
          stains.splice(i, 1);
          continue;
        }

        if (
          stain.x > -stain.radius * 3 && stain.x < width + stain.radius * 3 &&
          stain.y > -stain.radius * 3 && stain.y < height + stain.radius * 3
        ) {
          drawStain(stain);
        }
      }

      drawCursorCloud(now);

      const headIsVisible = cursor && pointerTarget && now - lastPointerMove < 3350;
      if (stains.length > 0 || headIsVisible) {
        raf = window.requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
        raf = 0;
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibilityChange);
    raf = window.requestAnimationFrame(render);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      stains.length = 0;
    };
  }, []);

  return <canvas ref={canvasRef} className="watercolor-cursor-layer" aria-hidden="true" />;
}
function Hero({ onContact }) {
  return (
    <section className="hero" id="top">
      <div className="hero-photo">
        <img src={images.hero} alt="" aria-hidden="true" fetchPriority="high" />
        <div className="hero-photo-overlay" />
        <div className="hero-tech-grid" aria-hidden="true" />
        <div className="hero-circuit-lines" aria-hidden="true">
          <span className="circuit-trace circuit-trace-one" />
          <span className="circuit-trace circuit-trace-two" />
          <span className="circuit-trace circuit-trace-three" />
        </div>
        <div className="hero-photo-note">Современные инструменты<br />для роста вашего бизнеса <span>↙</span></div>
      </div>
      <div className="growth-visual growth-logo-visual" aria-hidden="true">
        <div className="sun-aura" />
        <div className="sun-rays sun-rays-wide" />
        <div className="sun-rays sun-rays-fine" />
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
      <WatercolorCursor />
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
