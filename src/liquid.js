/* EVOL WebGL liquid trail with animated fish. Imported once from src/main.jsx. */
(() => {
const N = 8;      // количество рыбок
const CFG = {
size: 0.03,    // толщина следа
fishSize: 1,   // размер рыбок
fade: 0.982,   // длина следа: ближе к 1 — дольше тает
spring: 0.018, // насколько быстро формы догоняют курсор
damping: 0.9,  // инерция: ближе к 1 — дольше колышутся
zIndex: 0     // -1 — за контентом; 9999 — поверх сайта
};
if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
const cv = document.createElement('canvas');
  cv.className = 'watercolor-cursor-layer';
  cv.dataset.liquidReady = 'false';
  cv.setAttribute('aria-hidden', 'true');
cv.style.cssText = `position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:${CFG.zIndex}`;
const gl = cv.getContext('webgl', { premultipliedAlpha: true });
if (!gl) return;
document.body.appendChild(cv);
  const fc = cv.cloneNode();
  fc.className = 'watercolor-fish-layer';
  fc.dataset.fishReady = 'false';
  const ctx = fc.getContext('2d', { alpha: true, desynchronized: true });
  if (!ctx) {
    cv.remove();
    return;
  }
  document.body.appendChild(fc);
const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const fs = `
precision highp float;
uniform sampler2D tex;
uniform vec2 res;
uniform float time, mode, fade, size;
uniform vec4 blob[${N}];   // xy — позиция, zw — скорость
uniform vec3 col[${N}];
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
for(int i=0;i<${N};i++){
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
if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.error('EVOL liquid shader compile failed:', gl.getShaderInfoLog(s));
      cv.remove();
      fc.remove();
      return;
    }
gl.attachShader(prog, s);
}
gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.error('EVOL liquid shader link failed:', gl.getProgramInfoLog(prog));
    cv.remove();
    fc.remove();
    return;
  }
  gl.useProgram(prog);
  cv.dataset.liquidReady = 'true';
  fc.dataset.fishReady = 'true';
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
const SEG = 12;
const fish = Array.from({ length: N }, (_, i) => {
const x = Math.random() * innerWidth, y = Math.random() * innerHeight;
return { x, y, a: Math.random() * 6.28, v: 1, ph: i * 1.7, len: (92 - i * 5) * CFG.fishSize,
spine: Array.from({ length: SEG }, () => ({ x, y })) };
});
const data = new Float32Array(N * 4), colors = new Float32Array(N * 3);
let hx = 1, hy = 0, t = 0, last = performance.now(), acc = 0, prev, energy = 0;
const rgb = h => [0, 1, 2].map(c => .58 + .42 * Math.cos(h - c * 2.094));
const css = c => `rgb(${c.map(v => v * 255 | 0)})`;
function step() {
t += 1 / 60;
const m = Math.min(innerWidth, innerHeight);
const cx = mouse ? mouse[0] : innerWidth * (.5 + .3 * Math.sin(t * .35));
const cy = mouse ? mouse[1] : innerHeight * (.5 + .25 * Math.sin(t * .55));
const dx = prev ? cx - prev[0] : 0, dy = prev ? cy - prev[1] : 0, sp = Math.hypot(dx, dy);
prev = [cx, cy];
energy = Math.max(energy * .985, Math.min(sp / 12, 1)); // рыбки постепенно успокаиваются
if (sp > 1) { hx += (dx / sp - hx) * .08; hy += (dy / sp - hy) * .08; }
const hue = Math.atan2(hy, hx) + t * .12;               // цвет зависит от направления
fish.forEach((f, i) => {
// у каждой свой круг возле курсора
const o = t * (.6 + i * .06) + i * 2.4, R = 30 + i * 13;
const gx = cx + Math.cos(o) * R, gy = cy + Math.sin(o) * R * .7;
const want = Math.atan2(gy - f.y, gx - f.x) + Math.sin(t * 2 + i) * .25;
const turn = Math.atan2(Math.sin(want - f.a), Math.cos(want - f.a));
f.a += Math.max(-.085, Math.min(.085, turn));         // плавный поворот
const speed = 1.3 + Math.min(Math.hypot(gx - f.x, gy - f.y) / 55, 4.5) + energy * 1.8;
f.v += (speed - f.v) * .04;                           // инерция
f.x += Math.cos(f.a) * f.v; f.y += Math.sin(f.a) * f.v;
for (const g of fish) {                               // не слипаются
const ex = f.x - g.x, ey = f.y - g.y, d = Math.hypot(ex, ey), min = (f.len + g.len) * .25;
if (g !== f && d && d < min) { f.x += ex / d * (min - d) * .03; f.y += ey / d * (min - d) * .03; }
}
f.spine[0].x = f.x; f.spine[0].y = f.y;
for (let j = 1; j < SEG; j++) {
const q = f.spine[j - 1], p = f.spine[j], b = Math.atan2(p.y - q.y, p.x - q.x);
p.x = q.x + Math.cos(b) * f.len / SEG; p.y = q.y + Math.sin(b) * f.len / SEG;
}
f.ph += .08 + f.v * .04;                              // быстрее плывёт — чаще машет
const c = rgb(hue + i * .8);
f.c1 = css(c); f.c2 = css(rgb(hue + i * .8 + 1.5));
const tail = f.spine[SEG - 1];
data.set([tail.x / m, (innerHeight - tail.y) / m, Math.cos(f.a) * f.v / m, -Math.sin(f.a) * f.v / m], i * 4);
colors.set(c, i * 3);
});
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
function drawFish(f) {
const s = f.spine, l = f.len;
const pts = s.map((p, j) => {                           // волна по телу
const q = s[Math.max(j - 1, 0)], r = s[Math.min(j + 1, SEG - 1)];
const a = Math.atan2(q.y - r.y, q.x - r.x), k = j / (SEG - 1);
const nx = -Math.sin(a), ny = Math.cos(a), w = Math.sin(f.ph - j * .55) * l * .1 * k * k;
return { x: p.x + nx * w, y: p.y + ny * w, nx, ny, a, w: l * .17 * Math.sin(Math.PI * (k * .85 + .12)) };
});
const head = pts[0], end = pts[SEG - 1], fin = pts[3];
const g = ctx.createLinearGradient(head.x, head.y, end.x, end.y);
g.addColorStop(0, f.c1); g.addColorStop(1, f.c2);
ctx.fillStyle = g;
ctx.globalAlpha = .65;
ctx.save(); ctx.translate(fin.x, fin.y); ctx.rotate(fin.a);   // плавники
for (const side of [-1, 1]) {
ctx.beginPath();
ctx.ellipse(-l * .06, side * l * .18, l * .14, l * .05, -side * (.6 + Math.sin(f.ph) * .25), 0, 6.283);
ctx.fill();
}
ctx.restore();
ctx.save(); ctx.translate(end.x, end.y); ctx.rotate(end.a + Math.sin(f.ph - 7) * .45); // хвост
ctx.beginPath();
ctx.moveTo(l * .05, 0);
ctx.quadraticCurveTo(-l * .1, -l * .05, -l * .34, -l * .23);
ctx.quadraticCurveTo(-l * .17, 0, -l * .34, l * .23);
ctx.quadraticCurveTo(-l * .1, l * .05, l * .05, 0);
ctx.fill(); ctx.restore();
ctx.globalAlpha = 1;                                    // тело
const side = k => p => [p.x + p.nx * p.w * k, p.y + p.ny * p.w * k];
const nose = [head.x + Math.cos(head.a) * l * .1, head.y + Math.sin(head.a) * l * .1];
smooth([nose, ...pts.map(side(1)), ...pts.map(side(-1)).reverse()]);
ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = l * .025; ctx.lineCap = 'round';
ctx.beginPath();
pts.slice(2, 9).forEach(p => ctx.lineTo(p.x, p.y));
ctx.stroke();
const e = pts[1];                                       // глаза
for (const k of [-.62, .62]) {
for (const [color, r] of [['#fff', .042], ['#10102a', .024]]) {
ctx.fillStyle = color; ctx.beginPath();
ctx.arc(e.x + e.nx * e.w * k, e.y + e.ny * e.w * k, l * r, 0, 6.283);
ctx.fill();
}
}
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
if (moved) {
draw(1, null);
ctx.clearRect(0, 0, innerWidth, innerHeight);
fish.forEach(drawFish);
}
requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();