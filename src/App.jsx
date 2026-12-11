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
    let lastFrame = 0;
    let elapsed = 0;
    let previous = null;
    let previousTime = 0;
    let strokeStartedAt = 0;
    let lastPointerMove = 0;
    let lastBlobAt = 0;
    let pointerTarget = null;
    let cursor = null;
    let pointerAngle = 0;
    let pointerSpeed = 0;
    let slowAmount = 0;

    const trail = [];
    const droplets = [];
    const palette = [
      [53, 142, 255],
      [91, 104, 239],
      [133, 87, 226],
      [194, 91, 208],
      [235, 113, 181],
      [74, 190, 218],
      [92, 161, 239],
      [157, 121, 232],
    ];

    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    const mix = (a, b, amount) => a + (b - a) * amount;
    const smoothstep = (a, b, value) => {
      const t = clamp((value - a) / (b - a), 0, 1);
      return t * t * (3 - 2 * t);
    };
    const rgba = (color, alpha) =>
      'rgba(' + color[0] + ',' + color[1] + ',' + color[2] + ',' + alpha + ')';
    const colorIndexForAngle = (angle) => {
      const turn = ((angle + Math.PI) / (Math.PI * 2) + 1) % 1;
      return Math.floor(turn * palette.length) % palette.length;
    };
    const colorBetween = (a, b, amount) => [
      Math.round(mix(a[0], b[0], amount)),
      Math.round(mix(a[1], b[1], amount)),
      Math.round(mix(a[2], b[2], amount)),
    ];

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 1.4);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const addDroplet = (x, y, angle, speed, radius, colorIndex) => {
      const behind = 0.55 + Math.random() * 0.7;
      const side = (Math.random() - 0.5) * 2;
      const tangentX = Math.cos(angle);
      const tangentY = Math.sin(angle);
      const normalX = -tangentY;
      const normalY = tangentX;
      droplets.push({
        x: x - tangentX * radius * behind + normalX * side * radius * 0.34,
        y: y - tangentY * radius * behind + normalY * side * radius * 0.34,
        vx: -tangentX * (5 + speed * 7) + normalX * side * 8,
        vy: -tangentY * (5 + speed * 7) + normalY * side * 8,
        radius: radius * (0.48 + Math.random() * 0.34),
        age: 0,
        life: 2.5 + Math.random() * 1.25,
        angle: angle + side * 0.7,
        phase: Math.random() * Math.PI * 2,
        colorIndex: colorIndex,
      });
      if (droplets.length > 42) droplets.shift();
    };

    const addTrailPoint = (x, y, speed, angle, strokeDuration) => {
      // A quick flick stays narrow; a slow, sustained movement opens into a broad wash.
      const slow = 1 - smoothstep(0.12, 1.18, speed);
      const sustained = smoothstep(180, 2100, strokeDuration);
      const radius = 23 + slow * (37 + sustained * 72) + Math.random() * 10;
      trail.push({
        x,
        y,
        radius,
        age: 0,
        life: 2.8 + Math.random() * 1.05,
        phase: Math.random() * Math.PI * 2,
        angle,
        colorIndex: colorIndexForAngle(angle),
      });
      if (trail.length > 380) trail.splice(0, trail.length - 380);
    };

    const onMove = (event) => {
      const coalesced = typeof event.getCoalescedEvents === 'function'
        ? event.getCoalescedEvents()
        : [];
      const samples = coalesced.length ? coalesced : [event];

      for (const sample of samples) {
        const x = sample.clientX;
        const y = sample.clientY;
        const moveTime = sample.timeStamp || performance.now();

        if (!previous) {
          previous = { x, y };
          previousTime = moveTime;
          strokeStartedAt = moveTime;
          lastPointerMove = moveTime;
          pointerTarget = { x, y };
          cursor = { x, y, vx: 0, vy: 0 };
          addTrailPoint(x, y, 0, pointerAngle, 0);
          continue;
        }

        const dx = x - previous.x;
        const dy = y - previous.y;
        const distance = Math.hypot(dx, dy);
        const deltaTime = Math.max(1, moveTime - previousTime);

        pointerTarget = { x, y };
        lastPointerMove = moveTime;

        if (distance > 0.35) {
          if (deltaTime > 230) strokeStartedAt = moveTime;

          const speed = distance / deltaTime;
          const angle = Math.atan2(dy, dx);
          pointerAngle = angle;
          pointerSpeed = speed;

          const strokeDuration = Math.max(0, moveTime - strokeStartedAt);
          // The ribbon is a continuous mesh, so even widely spaced pointer events cannot leave stamp-sized holes.
          const steps = Math.min(220, Math.max(1, Math.ceil(distance / 8)));
          for (let i = 1; i <= steps; i++) {
            const t = i / steps;
            const px = mix(previous.x, x, t);
            const py = mix(previous.y, y, t);
            addTrailPoint(px, py, speed, angle, strokeDuration);
          }

          const slow = 1 - smoothstep(0.12, 1.18, speed);
          const headRadius = 30 + slow * (38 + smoothstep(180, 2100, strokeDuration) * 58);
          const blobInterval = mix(44, 96, slow);
          if (moveTime - lastBlobAt >= blobInterval) {
            addDroplet(x, y, angle, speed, headRadius, colorIndexForAngle(angle));
            lastBlobAt = moveTime;
          }

          previous = { x, y };
          previousTime = moveTime;
        } else {
          previousTime = moveTime;
        }
      }
    };

    const catmullRom = (p0, p1, p2, p3, t, key) => {
      const t2 = t * t;
      const t3 = t2 * t;
      return 0.5 * (
        2 * p1[key] +
        (-p0[key] + p2[key]) * t +
        (2 * p0[key] - 5 * p1[key] + 4 * p2[key] - p3[key]) * t2 +
        (-p0[key] + 3 * p1[key] - 3 * p2[key] + p3[key]) * t3
      );
    };

    const getSmoothTrail = () => {
      if (trail.length < 2) return trail.slice();
      const points = [];
      for (let i = 0; i < trail.length - 1; i++) {
        const p0 = trail[Math.max(0, i - 1)];
        const p1 = trail[i];
        const p2 = trail[i + 1];
        const p3 = trail[Math.min(trail.length - 1, i + 2)];
        for (let step = 0; step < 2; step++) {
          const t = step / 2;
          points.push({
            x: catmullRom(p0, p1, p2, p3, t, 'x'),
            y: catmullRom(p0, p1, p2, p3, t, 'y'),
            radius: mix(p1.radius, p2.radius, t),
            age: mix(p1.age, p2.age, t),
            life: mix(p1.life, p2.life, t),
            phase: mix(p1.phase, p2.phase, t),
            colorIndex: t < 0.5 ? p1.colorIndex : p2.colorIndex,
          });
        }
      }
      points.push(trail[trail.length - 1]);
      return points;
    };

    const traceSmoothEdge = (points, reverse, startPath) => {
      const list = reverse ? points.slice().reverse() : points;
      if (!list.length) return;
      if (startPath) ctx.moveTo(list[0].x, list[0].y);
      else ctx.lineTo(list[0].x, list[0].y);
      for (let i = 1; i < list.length - 1; i++) {
        const current = list[i];
        const next = list[i + 1];
        ctx.quadraticCurveTo(
          current.x,
          current.y,
          (current.x + next.x) * 0.5,
          (current.y + next.y) * 0.5
        );
      }
      const lastPoint = list[list.length - 1];
      ctx.lineTo(lastPoint.x, lastPoint.y);
    };

    const drawRibbonLayer = (points, widthScale, opacity, blur, phaseShift) => {
      if (points.length < 2) return;

      const left = [];
      const right = [];
      for (let i = 0; i < points.length; i++) {
        const point = points[i];
        const before = points[Math.max(0, i - 1)];
        const after = points[Math.min(points.length - 1, i + 1)];
        const dx = after.x - before.x;
        const dy = after.y - before.y;
        const length = Math.max(0.001, Math.hypot(dx, dy));
        const tangentX = dx / length;
        const tangentY = dy / length;
        const normalX = -tangentY;
        const normalY = tangentX;
        const ageRatio = clamp(point.age / point.life, 0, 1);
        const wave = Math.sin(elapsed * 1.08 + i * 0.075 + point.phase + phaseShift) * 0.17 +
          Math.sin(elapsed * 0.57 - i * 0.037 + point.phase) * 0.12;
        const spread = 1 + ageRatio * 0.48;
        const halfWidth = Math.max(1.5, point.radius * widthScale * spread * (0.82 + wave));
        const sideFlow = Math.sin(elapsed * 0.82 + i * 0.061 + point.phase) * point.radius * 0.13;
        left.push({
          x: point.x + normalX * halfWidth + tangentX * sideFlow,
          y: point.y + normalY * halfWidth + tangentY * sideFlow,
        });
        right.push({
          x: point.x - normalX * halfWidth - tangentX * sideFlow,
          y: point.y - normalY * halfWidth - tangentY * sideFlow,
        });
      }

      const first = points[0];
      const last = points[points.length - 1];
      const oldColor = palette[first.colorIndex % palette.length];
      const headColor = palette[last.colorIndex % palette.length];
      const middleColor = colorBetween(oldColor, headColor, 0.52);
      const gradient = ctx.createLinearGradient(first.x, first.y, last.x, last.y);
      gradient.addColorStop(0, rgba(oldColor, 0));
      gradient.addColorStop(0.12, rgba(oldColor, opacity * 0.16));
      gradient.addColorStop(0.48, rgba(middleColor, opacity * 0.34));
      gradient.addColorStop(0.82, rgba(headColor, opacity * 0.6));
      gradient.addColorStop(1, rgba(headColor, opacity * 0.74));

      ctx.save();
      ctx.filter = 'blur(' + blur + 'px)';
      ctx.fillStyle = gradient;
      ctx.beginPath();
      traceSmoothEdge(left, false, true);
      traceSmoothEdge(right, true, false);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const traceOrganicBlob = (blob, radiusScale, phaseShift) => {
      const pulse = 1 + Math.sin(elapsed * 0.92 + blob.phase + phaseShift) * 0.055;
      const rx = blob.radius * radiusScale * 1.12 * pulse;
      const ry = blob.radius * radiusScale * (0.72 + Math.sin(elapsed * 0.65 + blob.phase) * 0.06) * pulse;
      const rotation = blob.angle + Math.sin(elapsed * 0.42 + blob.phase) * 0.16;
      const cosR = Math.cos(rotation);
      const sinR = Math.sin(rotation);
      const anchors = [];
      const count = 12;

      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const deformation = 1 +
          Math.sin(angle * 3 + blob.phase + elapsed * 0.74) * 0.13 +
          Math.cos(angle * 5 - blob.phase * 0.7 + elapsed * 0.46) * 0.055;
        const px = Math.cos(angle) * rx * deformation;
        const py = Math.sin(angle) * ry * deformation;
        anchors.push({
          x: blob.x + px * cosR - py * sinR,
          y: blob.y + px * sinR + py * cosR,
        });
      }

      ctx.beginPath();
      const first = anchors[0];
      const last = anchors[count - 1];
      ctx.moveTo((first.x + last.x) * 0.5, (first.y + last.y) * 0.5);
      for (let i = 0; i < count; i++) {
        const current = anchors[i];
        const next = anchors[(i + 1) % count];
        ctx.quadraticCurveTo(
          current.x,
          current.y,
          (current.x + next.x) * 0.5,
          (current.y + next.y) * 0.5
        );
      }
      ctx.closePath();
    };

    const drawBlob = (blob, opacityScale) => {
      const progress = clamp(blob.age / blob.life, 0, 1);
      const fade = Math.pow(1 - progress, 1.28) * Math.min(1, blob.age / 0.055 + 0.18);
      const radius = blob.radius * (1 + progress * 0.48);
      const primary = palette[blob.colorIndex % palette.length];
      const secondary = palette[(blob.colorIndex + 2) % palette.length];
      const tint = colorBetween(primary, secondary, 0.4);

      ctx.save();
      ctx.globalAlpha = fade * opacityScale;
      ctx.filter = 'blur(23px)';
      traceOrganicBlob({ ...blob, radius }, 1.18, 0);
      const glow = ctx.createRadialGradient(blob.x, blob.y, radius * 0.05, blob.x, blob.y, radius * 1.38);
      glow.addColorStop(0, rgba(primary, 0.42));
      glow.addColorStop(0.42, rgba(tint, 0.28));
      glow.addColorStop(0.8, rgba(secondary, 0.095));
      glow.addColorStop(1, rgba(secondary, 0));
      ctx.fillStyle = glow;
      ctx.fill();

      ctx.globalAlpha = fade * opacityScale * 0.72;
      ctx.filter = 'blur(9px)';
      traceOrganicBlob({ ...blob, radius: radius * 0.78, phase: blob.phase + 1.1 }, 0.92, 0.6);
      const body = ctx.createRadialGradient(
        blob.x - radius * 0.18,
        blob.y - radius * 0.2,
        radius * 0.03,
        blob.x,
        blob.y,
        radius * 0.94
      );
      body.addColorStop(0, rgba(secondary, 0.3));
      body.addColorStop(0.56, rgba(primary, 0.2));
      body.addColorStop(1, rgba(primary, 0));
      ctx.fillStyle = body;
      ctx.fill();
      ctx.restore();
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (raf) window.cancelAnimationFrame(raf);
        raf = 0;
        lastFrame = 0;
      } else if (!raf) {
        raf = window.requestAnimationFrame(render);
      }
    };

    const render = (now) => {
      const dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.032) : 1 / 60;
      lastFrame = now;
      elapsed += dt;

      if (pointerTarget && cursor) {
        // A damped spring makes the denser liquid mass follow just behind the physical pointer.
        const spring = 46;
        const damping = 11.5;
        const ax = (pointerTarget.x - cursor.x) * spring - cursor.vx * damping;
        const ay = (pointerTarget.y - cursor.y) * spring - cursor.vy * damping;
        cursor.vx += ax * dt;
        cursor.vy += ay * dt;
        cursor.x += cursor.vx * dt;
        cursor.y += cursor.vy * dt;
      }

      const idleFor = lastPointerMove ? Math.max(0, now - lastPointerMove) : 0;
      const targetSlow = idleFor > 120 ? 1 : 1 - smoothstep(0.12, 1.18, pointerSpeed);
      slowAmount = mix(slowAmount, targetSlow, clamp(dt * 3.2, 0, 1));

      for (let i = trail.length - 1; i >= 0; i--) {
        const point = trail[i];
        point.age += dt;
        const ageRatio = clamp(point.age / point.life, 0, 1);
        point.x += Math.sin(elapsed * 0.38 + point.phase) * dt * (0.5 + ageRatio * 1.15);
        point.y += Math.cos(elapsed * 0.34 + point.phase * 1.2) * dt * (0.5 + ageRatio * 1.15);
        if (point.age >= point.life) trail.splice(i, 1);
      }

      for (let i = droplets.length - 1; i >= 0; i--) {
        const blob = droplets[i];
        blob.age += dt;
        const swirl = elapsed * 0.72 + blob.phase;
        blob.vx += Math.cos(swirl) * dt * 2.4;
        blob.vy += Math.sin(swirl * 0.83) * dt * 2.4;
        blob.x += blob.vx * dt;
        blob.y += blob.vy * dt;
        const damping = Math.exp(-dt * 0.62);
        blob.vx *= damping;
        blob.vy *= damping;
        if (blob.age >= blob.life) droplets.splice(i, 1);
      }

      ctx.clearRect(0, 0, width, height);

      if (trail.length > 1) {
        const smoothTrail = getSmoothTrail();
        drawRibbonLayer(smoothTrail, 1.52, 0.8, 28, 0.1);
        drawRibbonLayer(smoothTrail, 0.98, 0.72, 13, 0.8);
        drawRibbonLayer(smoothTrail, 0.48, 0.48, 4, 1.7);
      }

      for (const blob of droplets) drawBlob(blob, 0.9);

      if (cursor && idleFor < 2150) {
        const sustained = smoothstep(180, 2100, now - strokeStartedAt);
        const headRadius = 31 + slowAmount * (38 + sustained * 56);
        const headAlpha = Math.pow(1 - clamp(idleFor / 2150, 0, 1), 0.8);
        drawBlob({
          x: cursor.x,
          y: cursor.y,
          vx: cursor.vx,
          vy: cursor.vy,
          radius: headRadius,
          age: idleFor / 1000 * 0.12,
          life: 1.8,
          angle: pointerAngle,
          phase: elapsed * 0.28,
          colorIndex: colorIndexForAngle(pointerAngle),
        }, headAlpha * 1.25);
      }

      raf = window.requestAnimationFrame(render);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    raf = window.requestAnimationFrame(render);

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVisibility);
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
