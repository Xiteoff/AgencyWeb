/* Рыбки плывут за курсором по вязкой жидкости. Подключается тегом script с src="liquid.js" в конце body. */
(() => {
  const N = 8;      // количество рыбок
  const CFG = {
    size: 0.03,    // толщина следа
    fishSize: 1,   // размер рыбок
    fade: 0.982,   // длина следа: ближе к 1 — дольше тает
    spring: 0.018, // насколько быстро формы догоняют курсор
    damping: 0.9,  // инерция: ближе к 1 — дольше колышутся
    zIndex: -1     // -1 — за контентом; 9999 — поверх сайта
  };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const cv = document.createElement('canvas');
  cv.className = 'evol-fish-liquid';
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = `position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:${CFG.zIndex}`;
  const gl = cv.getContext('webgl', { premultipliedAlpha: true });
  if (!gl) return;
  document.body.appendChild(cv);
  const fc = cv.cloneNode();
  fc.className = 'evol-fish-sprites';           // слой с рыбками
  const ctx = fc.getContext('2d');
  document.body.appendChild(fc);

  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs = `
  precision highp float;
  uniform sampler2D tex;
  uniform vec2 res;
  uniform float time, mode, fade, size;
  uniform vec4 blob[${N + 1}];   // xy — позиция, zw — скорость
  uniform vec3 col[${N + 1}];

  vec2 flow(vec2 p){
    return vec2(sin(p.y*7.+time*.9)+sin(p.y*13.-time*.6+p.x*5.),
                cos(p.x*8.-time*.7)+cos(p.x*11.+time*.5+p.y*6.));
  }
  void main(){
    vec2 uv = gl_FragCoord.xy / res;
    float m = min(res.x, res.y);
    vec2 p = gl_FragCoord.xy / m;

    float field = 0.;
    vec3 mixc = vec3(0.);
    for(int i=0;i<${N + 1};i++){
      vec2 d = p - blob[i].xy;
      vec2 v = blob[i].zw;
      float s = min(length(v)*55., 1.8);              // растяжение от скорости
      vec2 dir = length(v) > .00001 ? normalize(v) : vec2(1.,0.);
      vec2 q = vec2(dot(d,dir), dot(d,vec2(-dir.y,dir.x)));
      q.y += sin(q.x*16.+time*2.+float(i))*.018*s;    // изгиб
      q *= vec2(1./(1.+s), 1.+s*.35);
      float a = atan(q.y,q.x);
      float r = size*(1.-float(i)*.09);
      r *= 1. + .12*sin(a*3.+time*1.3+float(i)*2.) + .07*sin(a*5.-time*1.7);
      float f = r*r/(dot(q,q)+.0004);
      f *= f;
      field += f;
      mixc += col[i]*f;
    }
    mixc /= max(field,.0001);
    float shape = smoothstep(.55, 1.5, field);

    if(mode < .5){            // след: растекается, деформируется, тает
      vec2 px = 1./res;
      vec2 u = uv - flow(p)*px*1.1;
      vec4 c = texture2D(tex,u)*.4;
      c += (texture2D(tex,u+vec2(px.x*2.,0.)) + texture2D(tex,u-vec2(px.x*2.,0.))
          + texture2D(tex,u+vec2(0.,px.y*2.)) + texture2D(tex,u-vec2(0.,px.y*2.)))*.15;
      c = max(c*fade - .003, 0.);
      float k = shape*.22;
      gl_FragColor = c*(1.-k) + vec4(mixc,1.)*k;
    } else {                  // вывод на экран
      vec4 t = texture2D(tex, uv + flow(p*1.6)*.006);
      vec3 tc = t.rgb / max(t.a,.001);
      tc += .12*sin(vec3(0.,2.,4.) + t.a*7. + time*.6);   // переливы
      float ta = smoothstep(0.,.9,t.a)*.7;
      gl_FragColor = vec4(clamp(tc,0.,1.)*ta, ta);
    }
  }`;

  const prog = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
    gl.attachShader(prog, s);
  }
  gl.linkProgram(prog);
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(prog, n);
  const uRes = U('res'), uTime = U('time'), uMode = U('mode'), uBlob = U('blob'), uCol = U('col');
  gl.uniform1f(U('fade'), CFG.fade);
  gl.uniform1f(U('size'), CFG.size);

  let W, H, buf = [];
  function resize() {
    const d = Math.min(devicePixelRatio || 1, 2);
    fc.width = innerWidth * d; fc.height = innerHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const k = Math.min(1, 900 / Math.max(innerWidth, innerHeight)); // ради скорости
    W = cv.width = Math.round(innerWidth * k);
    H = cv.height = Math.round(innerHeight * k);
    buf.forEach(b => { gl.deleteTexture(b.t); gl.deleteFramebuffer(b.f); });
    buf = [0, 1].map(() => {
      const t = gl.createTexture(), f = gl.createFramebuffer();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      for (const [a, b] of [['MIN_FILTER','LINEAR'], ['MAG_FILTER','LINEAR'], ['WRAP_S','CLAMP_TO_EDGE'], ['WRAP_T','CLAMP_TO_EDGE']])
        gl.texParameteri(gl.TEXTURE_2D, gl['TEXTURE_' + a], gl[b]);
      gl.bindFramebuffer(gl.FRAMEBUFFER, f);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
      return { t, f };
    });
    gl.viewport(0, 0, W, H);
    gl.uniform2f(uRes, W, H);
  }
  addEventListener('resize', resize);
  resize();

  let mouse = null;
  addEventListener('pointermove', e => mouse = [e.clientX, e.clientY], { passive: true });
  addEventListener('pointerdown', e => mouse = [e.clientX, e.clientY], { passive: true });

  const SEG = 14;
  const fish = Array.from({ length: N }, (_, i) => {
    const x = Math.random() * innerWidth, y = Math.random() * innerHeight;
    return { x, y, z: 1 - i / N * .45,   // глубина: дальние меньше и бледнее
             a: Math.random() * 6.28, v: 1, ph: i * 1.7, o: i * 2.4, ta: 0, fear: 0,
             spine: Array.from({ length: SEG }, () => ({ x, y })) };
  });
  const data = new Float32Array((N + 1) * 4), colors = new Float32Array((N + 1) * 3);
  let hx = 1, hy = 0, hue = 0, t = 0, last = performance.now(), acc = 0, prev = null, energy = 0;
  let bubbles = [], rings = [];
  const rgb = h => [0, 1, 2].map(c => .58 + .42 * Math.cos(h - c * 2.094));
  const css = (c, a = 1) => `rgba(${c.map(v => v * 255 | 0)},${a})`;
  const turnTo = (from, to) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

  addEventListener('pointerdown', e => {      // клик: круги на воде, рыбки разбегаются
    rings.push({ x: e.clientX, y: e.clientY, r: 4, life: 1 });
    for (const f of fish)
      if (Math.hypot(f.x - e.clientX, f.y - e.clientY) < 320) Object.assign(f, { fear: 1, sx: e.clientX, sy: e.clientY });
  }, { passive: true });
  addEventListener('touchmove', e => mouse = [e.touches[0].clientX, e.touches[0].clientY], { passive: true });
  document.documentElement.addEventListener('mouseleave', () => { mouse = null; prev = null; });

  function step() {
    t += 1 / 60;
    const m = Math.min(innerWidth, innerHeight);
    const scale = Math.max(.65, Math.min(1.2, m / 800)) * CFG.fishSize;
    const cx = mouse ? mouse[0] : innerWidth * (.5 + .3 * Math.sin(t * .35));
    const cy = mouse ? mouse[1] : innerHeight * (.5 + .25 * Math.sin(t * .55));
    const dx = prev ? cx - prev[0] : 0, dy = prev ? cy - prev[1] : 0, sp = Math.hypot(dx, dy);
    prev = [cx, cy];
    energy = Math.max(energy * .985, Math.min(sp / 12, 1));
    if (sp > 1) { hx += (dx / sp - hx) * .08; hy += (dy / sp - hy) * .08; }
    hue = Math.atan2(hy, hx) + t * .12;
    // след самого курсора, пока он движется
    data.set(mouse && sp > 1 ? [cx / m, (innerHeight - cy) / m, dx / m, -dy / m] : [-9, -9, 0, 0], 0);
    colors.set(rgb(hue), 0);

    fish.forEach((f, i) => {
      f.len = 100 * f.z * scale;
      f.o += (.007 + .013 * energy) * (1 + i * .07);       // в покое кружат медленнее
      const R = (35 + i * 14) * scale;
      const gx = cx + Math.cos(f.o) * R, gy = cy + Math.sin(f.o) * R * .7;
      f.fear *= .97;
      const want = f.fear > .25 ? Math.atan2(f.y - f.sy, f.x - f.sx)
        : Math.atan2(gy - f.y, gx - f.x) + Math.sin(t * 2 + i) * .25;
      const lim = .075 + f.fear * .2;
      f.a += Math.max(-lim, Math.min(lim, turnTo(f.a, want)));
      const speed = 1 + Math.min(Math.hypot(gx - f.x, gy - f.y) / 55, 4.5) + energy * 1.8 + f.fear * 7;
      f.v += (speed * (.6 + .4 * f.z) - f.v) * (.04 + f.fear * .15);
      f.x += Math.cos(f.a) * f.v; f.y += Math.sin(f.a) * f.v;
      for (const g of fish) {
        const ex = f.x - g.x, ey = f.y - g.y, d = Math.hypot(ex, ey), min = (f.len + (g.len || 0)) * .25;
        if (g !== f && d && d < min) { f.x += ex / d * (min - d) * .03; f.y += ey / d * (min - d) * .03; }
      }
      const s = f.spine;
      s[0].x = f.x; s[0].y = f.y;
      for (let j = 1; j < SEG; j++) {
        const q = s[j - 1], p = s[j], b = Math.atan2(p.y - q.y, p.x - q.x);
        p.x = q.x + Math.cos(b) * f.len / SEG; p.y = q.y + Math.sin(b) * f.len / SEG;
      }
      const end = s[SEG - 1], pre = s[SEG - 2];
      f.ta += turnTo(f.ta, Math.atan2(pre.y - end.y, pre.x - end.x)) * .18;   // хвост запаздывает
      f.ph += .08 + f.v * .04;
      f.c = rgb(hue + i * .8); f.c2 = rgb(hue + i * .8 + 1.6);
      if (Math.random() < .002 + f.v * .001) bubbles.push({ x: f.x, y: f.y, r: 1.5 + Math.random() * 3, life: 1 });
      data.set([end.x / m, (innerHeight - end.y) / m, Math.cos(f.a) * f.v / m, -Math.sin(f.a) * f.v / m], (i + 1) * 4);
      colors.set(f.c, (i + 1) * 3);
    });
    for (const b of bubbles) { b.y -= .4 + b.r * .12; b.x += Math.sin(t * 3 + b.r * 9) * .3; b.life -= .008; }
    for (const r of rings) { r.r += 4; r.life -= .02; }
    bubbles = bubbles.filter(b => b.life > 0); rings = rings.filter(r => r.life > 0);
  }

  function smooth(p) {
    ctx.beginPath();
    const L = p.length;
    ctx.moveTo((p[L - 1][0] + p[0][0]) / 2, (p[L - 1][1] + p[0][1]) / 2);
    p.forEach((a, j) => {
      const b = p[(j + 1) % L];
      ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    });
    ctx.fill();
  }
  function circle(x, y, r, color, line) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283);
    if (line) { ctx.strokeStyle = color; ctx.lineWidth = line; ctx.stroke(); }
    else { ctx.fillStyle = color; ctx.fill(); }
  }

  function drawFish(f) {
    const s = f.spine, l = f.len;
    const pts = s.map((p, j) => {
      const q = s[Math.max(j - 1, 0)], r = s[Math.min(j + 1, SEG - 1)];
      const a = Math.atan2(q.y - r.y, q.x - r.x), k = j / (SEG - 1);
      const nx = -Math.sin(a), ny = Math.cos(a), w = Math.sin(f.ph - k * 5.5) * l * .1 * k * k;
      return { x: p.x + nx * w, y: p.y + ny * w, nx, ny, a, w: l * .17 * Math.sin(Math.PI * (k * .84 + .13)) };
    });
    const [head, eye] = pts, end = pts[SEG - 1], fin = pts[4];
    const along = k => p => [p.x + p.nx * p.w * k, p.y + p.ny * p.w * k];
    const nose = [head.x + Math.cos(head.a) * l * .1, head.y + Math.sin(head.a) * l * .1];
    const body = k => [nose, ...pts.map(along(k)), ...pts.map(along(-k)).reverse()];
    ctx.globalAlpha = .4 + .6 * f.z;

    ctx.save(); ctx.translate(end.x, end.y); ctx.rotate(f.ta + Math.sin(f.ph - 7) * .4);  // вуалевый хвост
    const flap = Math.sin(f.ph - 8.5) * l * .1;
    const veil = ctx.createLinearGradient(0, 0, -l * .55, 0);
    veil.addColorStop(0, css(f.c2, .95)); veil.addColorStop(1, css(f.c, .12));
    ctx.fillStyle = veil; ctx.beginPath(); ctx.moveTo(l * .06, 0);
    ctx.bezierCurveTo(-l * .15, -l * .06, -l * .3, -l * .34, -l * .56, -l * .27 + flap);
    ctx.quadraticCurveTo(-l * .28, flap * .5, -l * .56, l * .27 + flap);
    ctx.bezierCurveTo(-l * .3, l * .34, -l * .15, l * .06, l * .06, 0);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = .8;
    for (const k of [-.22, -.11, .11, .22]) {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-l * .2, k * l * .4, -l * .47, k * l + flap); ctx.stroke();
    }
    ctx.restore();

    ctx.save(); ctx.translate(fin.x, fin.y); ctx.rotate(fin.a);       // плавники
    ctx.fillStyle = css(f.c2, .6);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(-l * .07, side * l * .19, l * .15, l * .05, -side * (.6 + Math.sin(f.ph * .8) * .3), 0, 6.283);
      ctx.fill();
    }
    ctx.restore();

    const g = ctx.createLinearGradient(head.x, head.y, end.x, end.y);
    g.addColorStop(0, css(f.c)); g.addColorStop(1, css(f.c2));
    ctx.fillStyle = g; ctx.shadowColor = css(f.c, .8); ctx.shadowBlur = l * .25;   // свечение
    smooth(body(1)); ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,.2)'; smooth(body(.45));

    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = l * .012;           // чешуя
    for (let j = 3; j < 10; j++) for (const k of [-.45, .45]) {
      const p = pts[j];
      ctx.beginPath(); ctx.arc(p.x + p.nx * p.w * k, p.y + p.ny * p.w * k, p.w * .32, p.a + 2, p.a + 4.28); ctx.stroke();
    }
    ctx.strokeStyle = css(f.c2, .9); ctx.lineWidth = l * .04; ctx.lineCap = 'round';
    ctx.beginPath(); pts.slice(4, 10).forEach(p => ctx.lineTo(p.x, p.y)); ctx.stroke();

    for (const k of [-.66, .66]) {                                    // глаза следят за курсором
      const [x, y] = along(k)(eye), q = Math.atan2(prev[1] - y, prev[0] - x);
      circle(x, y, l * .046, '#fff');
      circle(x + Math.cos(q) * l * .015, y + Math.sin(q) * l * .015, l * .028, '#10102a');
      circle(x - l * .01, y - l * .012, l * .009, '#fff');
    }
  }

  function render() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.globalAlpha = 1;
    for (const r of rings) {
      circle(r.x, r.y, r.r, css(rgb(hue), r.life * .7), 2);
      circle(r.x, r.y, r.r * .6, css(rgb(hue + 2), r.life * .4), 1);
    }
    for (let i = N - 1; i >= 0; i--) drawFish(fish[i]);
    ctx.globalAlpha = 1;
    for (const b of bubbles) circle(b.x, b.y, b.r, `rgba(160,215,255,${b.life * .7})`, 1);
  }

  function draw(mode, target) {
    gl.uniform1f(uMode, mode);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.bindTexture(gl.TEXTURE_2D, buf[0].t);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function frame(now) {
    acc = Math.min(acc + now - last, 50); last = now;
    let moved = false;
    while (acc >= 16.6) {                              // одинаковая скорость на 60 и 144 Гц
      step(); acc -= 16.6; moved = true;
      gl.uniform4fv(uBlob, data); gl.uniform3fv(uCol, colors); gl.uniform1f(uTime, t);
      draw(0, buf[1].f); buf.reverse();
    }
    if (moved) { draw(1, null); render(); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();