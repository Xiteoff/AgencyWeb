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
    if (!canvas || !host || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const gl = canvas.getContext('webgl', {
      alpha: true, antialias: false, depth: false, stencil: false,
      premultipliedAlpha: false, powerPreference: 'high-performance',
    });
    if (!gl) return undefined;

    const vertexSource = `
      attribute vec2 aPosition;
      varying vec2 vUv;
      void main() {
        vUv = aPosition * 0.5 + 0.5;
        gl_Position = vec4(aPosition, 0.0, 1.0);
      }
    `;
    const fragmentSource = `
      precision highp float;
      varying vec2 vUv;
      uniform vec2 uResolution;
      uniform float uTime;
      uniform vec2 uPointer;
      uniform float uPointerActive;
      uniform vec4 uTrail[32];
      uniform vec2 uTrailMotion[32];

      float hash(vec2 p) {
        p = fract(p * vec2(123.34,456.21));
        p += dot(p,p+45.32);
        return fract(p.x*p.y);
      }
      float noise(vec2 p) {
        vec2 i=floor(p), f=fract(p);
        f=f*f*(3.0-2.0*f);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),
                   mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);
      }
      float fbm(vec2 p) {
        float v=0.0, a=0.5;
        for(int i=0;i<4;i++) {
          v+=noise(p)*a;
          p=mat2(1.6,-1.2,1.2,1.6)*p+0.17;
          a*=0.5;
        }
        return v;
      }
      vec3 palette(float h) {
        vec3 blue=vec3(0.025,0.20,1.0);
        vec3 cyan=vec3(0.02,0.78,1.0);
        vec3 violet=vec3(0.40,0.12,1.0);
        vec3 lilac=vec3(0.76,0.48,1.0);
        vec3 pink=vec3(1.0,0.13,0.62);
        vec3 magenta=vec3(0.88,0.025,0.72);
        h=fract(h);
        if(h<0.17) return mix(blue,cyan,smoothstep(0.0,0.17,h));
        if(h<0.34) return mix(cyan,violet,smoothstep(0.17,0.34,h));
        if(h<0.51) return mix(violet,lilac,smoothstep(0.34,0.51,h));
        if(h<0.68) return mix(lilac,pink,smoothstep(0.51,0.68,h));
        if(h<0.85) return mix(pink,magenta,smoothstep(0.68,0.85,h));
        return mix(magenta,blue,smoothstep(0.85,1.0,h));
      }
      void main() {
        vec2 uv=vUv;
        vec2 p=(uv-0.5)*vec2(uResolution.x/max(uResolution.y,1.0),1.0);
        vec2 pointer=(uPointer-0.5)*vec2(uResolution.x/max(uResolution.y,1.0),1.0);

        // The pointer only bends the pigment already left on the canvas.
        vec2 toCursor=pointer-p;
        float cursorInfluence=exp(-dot(toCursor,toCursor)*2.1)*uPointerActive;
        vec2 flow=vec2(
          fbm(p*3.4+vec2(uTime*0.12,-uTime*0.08)),
          fbm(p*3.4+vec2(5.2,uTime*0.10))
        )-0.5;
        vec2 q=p+flow*0.035;
        q+=normalize(toCursor+vec2(0.0001))*cursorInfluence*0.085;

        float total=0.0;
        vec3 pigment=vec3(0.0);
        float weightSum=0.0;

        // Large pigment bodies are created exclusively by pointer movement.
        // Overlapping fields blend together into soft, fluid color collisions.
        for(int i=0;i<32;i++) {
          vec4 sample=uTrail[i];
          if(sample.z>0.001) {
            vec2 motion=uTrailMotion[i];
            vec2 axis=normalize(motion+vec2(0.00001));
            vec2 delta=q-sample.xy;
            float age=sample.z;
            float stretch=clamp(length(motion)*4.2,0.0,0.42);
            float along=dot(delta,axis);
            float across=dot(delta,vec2(-axis.y,axis.x));
            float shapedDistance=length(vec2(along/(1.0+stretch),across*(1.0+stretch*0.7)));
            float radius=0.235+0.025*sin(float(i)*1.31+sample.w*7.0)+age*0.012;
            float warp=(fbm(delta*4.2+vec2(uTime*0.10+float(i)*0.31,-uTime*0.075))-0.5)*0.065;
            float ripple=sin(along*9.0-across*5.0+uTime*0.65+float(i))*0.008;
            float distanceToBlob=shapedDistance+warp+ripple;
            float body=1.0-smoothstep(radius*0.48,radius*1.48,distanceToBlob);
            float rim=exp(-pow((distanceToBlob-radius*0.78)/(radius*0.25),2.0));
            float fade=1.0-smoothstep(1.8,4.9,age);
            float strength=(body*0.94+rim*0.06)*fade;
            vec3 ink=palette(sample.w+age*0.018+length(motion)*0.42);
            vec2 normal=normalize(delta+vec2(0.00001));
            vec2 lightDir=normalize(vec2(-0.42,0.62));
            float highlight=pow(max(dot(normal,lightDir),0.0),8.0);
            float broadHighlight=pow(max(dot(normal,normalize(vec2(-0.72,0.95))),0.0),2.5);
            float glossy=(highlight*0.58+broadHighlight*0.16)*body*fade;
            pigment+=ink*strength;
            pigment+=ink*glossy*0.28;
            weightSum+=strength;
            total+=strength;
            total+=exp(-pow(distanceToBlob/(radius*1.85),2.0))*fade*0.10;
          }
        }

        vec3 color=pigment/max(weightSum,0.0001);
        float alpha=smoothstep(0.012,0.66,total)*0.97;
        float gelLight=pow(max(0.0,1.0-length(flow)*2.4),2.0);
        float softRim=exp(-pow((total-0.42)*2.4,2.0));
        float shimmer=0.5+0.5*sin(p.x*8.0-p.y*5.0+uTime*0.55);
        color=color*(0.68+0.22*gelLight+0.045*shimmer);
        color+=color*softRim*0.24;
        color+=vec3(0.55,0.66,1.0)*smoothstep(0.30,0.85,total)*0.10;
        gl_FragColor=vec4(color,alpha);
      }
    `;

    const compile = (type, source) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.error('EVOL liquid background shader:', gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };
    const vs = compile(gl.VERTEX_SHADER, vertexSource);
    const fs = compile(gl.FRAGMENT_SHADER, fragmentSource);
    if (!vs || !fs) return undefined;
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('EVOL liquid background program:', gl.getProgramInfoLog(program));
      gl.deleteProgram(program); gl.deleteShader(vs); gl.deleteShader(fs);
      return undefined;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
    gl.useProgram(program);
    const position = gl.getAttribLocation(program,'aPosition');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position,2,gl.FLOAT,false,0,0);
    const uniforms = {
      resolution: gl.getUniformLocation(program,'uResolution'),
      time: gl.getUniformLocation(program,'uTime'),
      pointer: gl.getUniformLocation(program,'uPointer'),
      active: gl.getUniformLocation(program,'uPointerActive'),
      trail: gl.getUniformLocation(program,'uTrail[0]'),
      trailMotion: gl.getUniformLocation(program,'uTrailMotion[0]'),
    };

    let width = 1, height = 1, raf = 0, last = 0, elapsed = 0;
    let pointer = { x: 0.72, y: 0.5, tx: 0.72, ty: 0.5, active: false };
    let lastInput = { x: 0.72, y: 0.5 };
    let hasInput = false;
    const trail = [];
    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1,rect.width); height = Math.max(1,rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1 : 1.35);
      canvas.width = Math.round(width*dpr); canvas.height = Math.round(height*dpr);
      gl.viewport(0,0,canvas.width,canvas.height);
    };
    const addPoint = (x, y, dx, dy, directionHue) => {
      trail.unshift({
        x:(x-0.5)*(width/height), y:y-0.5, age:0,
        hue:(directionHue + Math.random()*0.13 + 1.0)%1,
        vx:dx*(width/height)*1.8, vy:dy*1.8,
      });
      if (trail.length>32) trail.length=32;
    };
    const onMove = (event) => {
      const rect = host.getBoundingClientRect();
      const nextX = Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width));
      const nextY = 1-Math.max(0,Math.min(1,(event.clientY-rect.top)/rect.height));
      if (!hasInput) {
        lastInput.x = nextX;
        lastInput.y = nextY;
        hasInput = true;
      }
      const dx = nextX-lastInput.x;
      const dy = nextY-lastInput.y;
      const moved = Math.hypot(dx,dy);
      pointer.tx = nextX;
      pointer.ty = nextY;
      pointer.active = true;
      if (moved > 0.0002) {
        const angle = Math.atan2(dy,dx);
        const directionHue = ((angle/(Math.PI*2))+1)%1;
        const steps = Math.max(1,Math.min(8,Math.ceil(moved/0.012)));
        for(let step=0;step<steps;step++) {
          const t=(step+1)/steps;
          addPoint(lastInput.x+dx*t,lastInput.y+dy*t,dx/steps,dy/steps,directionHue);
        }
      }
      lastInput.x = nextX;
      lastInput.y = nextY;
    };
    const onLeave = () => { pointer.active = false; };
    const render = (now) => {
      const dt = last ? Math.min((now-last)/1000,0.04) : 0.016;
      last = now; elapsed += dt;
      // Follow the pointer target with a little lag, like a viscous medium.
      const follow = 1.0-Math.exp(-dt*5.2);
      pointer.x += (pointer.tx-pointer.x)*follow;
      pointer.y += (pointer.ty-pointer.y)*follow;
      // Pigment keeps drifting after the pointer stops, then gradually settles.
      trail.forEach((point)=>{
        point.age+=dt;
        const curlX=Math.sin(elapsed*1.15+point.y*8.0+point.hue*6.0)*0.012;
        const curlY=Math.cos(elapsed*0.92+point.x*7.0+point.hue*5.0)*0.012;
        point.x+=(point.vx+curlX)*dt;
        point.y+=(point.vy+curlY)*dt;
        const drag=Math.exp(-dt*(1.15+point.age*0.42));
        point.vx*=drag;
        point.vy*=drag;
      });
      while(trail.length && trail[trail.length-1].age>5.2) trail.pop();
      const data=new Float32Array(32*4);
      const motion=new Float32Array(32*2);
      trail.forEach((point,i)=>{
        const k=i*4, m=i*2;
        data[k]=point.x; data[k+1]=point.y; data[k+2]=point.age; data[k+3]=point.hue;
        motion[m]=point.vx; motion[m+1]=point.vy;
      });
      gl.useProgram(program);
      gl.uniform2f(uniforms.resolution,canvas.width,canvas.height);
      gl.uniform1f(uniforms.time,elapsed);
      gl.uniform2f(uniforms.pointer,pointer.x,pointer.y);
      gl.uniform1f(uniforms.active,pointer.active?1.0:0.0);
      gl.uniform4fv(uniforms.trail,data);
      gl.uniform2fv(uniforms.trailMotion,motion);
      gl.clearColor(0,0,0,0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      raf=window.requestAnimationFrame(render);
    };
    const onVisibility = () => {
      if (document.hidden) { if(raf) window.cancelAnimationFrame(raf); raf=0; last=0; }
      else if (!raf) raf=window.requestAnimationFrame(render);
    };
    resize();
    const observer = typeof ResizeObserver!=='undefined' ? new ResizeObserver(resize) : null;
    observer?.observe(host);
    window.addEventListener('resize',resize,{passive:true});
    host.addEventListener('pointermove',onMove,{passive:true});
    host.addEventListener('pointerleave',onLeave,{passive:true});
    document.addEventListener('visibilitychange',onVisibility);
    raf=window.requestAnimationFrame(render);
    return () => {
      if(raf) window.cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener('resize',resize);
      host.removeEventListener('pointermove',onMove);
      host.removeEventListener('pointerleave',onLeave);
      document.removeEventListener('visibilitychange',onVisibility);
      gl.deleteBuffer(buffer); gl.deleteProgram(program); gl.deleteShader(vs); gl.deleteShader(fs);
    };
  }, []);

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
      <canvas ref={flowCanvasRef} className="hero-cursor-flow" aria-hidden="true" />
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
