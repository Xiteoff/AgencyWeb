/* EVOL WebGL liquid cursor background. Imported once from src/main.jsx. */
(() => {
const N = 6;
const CFG = {
size: 0.085,   // размер форм (доля меньшей стороны экрана)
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
float ta = smoothstep(0.,.9,t.a)*.75;
float sa = shape*.82;
vec3 sc = mixc + .18*smoothstep(1.,5.,field)*(1.-mixc);
float a = sa + ta*(1.-sa);
vec3 rgb = clamp(sc,0.,1.)*sa + clamp(tc,0.,1.)*ta*(1.-sa);
gl_FragColor = vec4(rgb, a);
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
if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
  console.error('EVOL liquid shader link failed:', gl.getProgramInfoLog(prog));
  cv.remove();
  return;
}
gl.useProgram(prog);
cv.dataset.liquidReady = 'true';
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
const blobs = Array.from({ length: N }, () => ({ x: .8, y: .5, vx: 0, vy: 0 }));
const data = new Float32Array(N * 4), colors = new Float32Array(N * 3);
let hx = 1, hy = 0, t = 0, last = performance.now(), acc = 0;
function step() {
t += 1 / 60;
const m = Math.min(innerWidth, innerHeight);
const tx = mouse ? mouse[0] / m : innerWidth / m * (.5 + .22 * Math.sin(t * .5));
const ty = mouse ? (innerHeight - mouse[1]) / m : innerHeight / m * (.5 + .18 * Math.sin(t * .8));
blobs.forEach((b, i) => {
const lead = i ? blobs[i - 1] : null;            // каждая форма тянется за предыдущей
const gx = (lead ? lead.x * .7 + tx * .3 : tx) + Math.sin(t * .9 + i * 2.1) * .022 * i;
const gy = (lead ? lead.y * .7 + ty * .3 : ty) + Math.cos(t * .7 + i * 1.7) * .022 * i;
const k = CFG.spring * (1 - i * .09);
b.vx = (b.vx + (gx - b.x) * k) * CFG.damping;
b.vy = (b.vy + (gy - b.y) * k) * CFG.damping;
b.x += b.vx; b.y += b.vy;
});
// цвет зависит от направления движения
const v = blobs[0], sp = Math.hypot(v.vx, v.vy);
if (sp > .001) { hx += (v.vx / sp - hx) * .05; hy += (v.vy / sp - hy) * .05; }
const hue = Math.atan2(hy, hx) + t * .12;
blobs.forEach((b, i) => {
data.set([b.x, b.y, b.vx, b.vy], i * 4);
for (let c = 0; c < 3; c++)
colors[i * 3 + c] = .58 + .42 * Math.cos(hue + i * .55 - c * 2.094);
});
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
if (moved) draw(1, null);
requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();