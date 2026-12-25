/*
 * EVOL Fish Cursor
 * Разноцветные рыбки плавают вокруг курсора, плавно поворачиваются и оставляют мягкий жидкий след.
 * Подключение: импортируется как модуль из src/main.jsx.
 * Настройки анимации находятся в объекте CFG.
 */
(() => {
'use strict';
const INSTANCE_KEY = '__EVOL_FISH_CURSOR__';
const FISH_COUNT = 8;
const SEGMENTS = 14;
const FIXED_STEP = 1000 / 60;
const CFG = Object.freeze({
fishCount: FISH_COUNT,
fishScale: 1,
trailSize: 0.03,
trailFade: 0.982,
trailStrength: 0.26,
trailFlow: 1.1,
zIndex: 0,
maxDpr: 1.75,
maxRenderSize: 1000,
orbitRadius: 28,
orbitSpacing: 12,
maxCatchUpMs: 100,
respectReducedMotion: true
});
// Не допускаем появления нескольких экземпляров при повторном подключении файла.
if (window[INSTANCE_KEY] && typeof window[INSTANCE_KEY].destroy === 'function') {
window[INSTANCE_KEY].destroy();
}
const motionQuery = window.matchMedia
? window.matchMedia('(prefers-reduced-motion: reduce)')
: null;
if (CFG.respectReducedMotion && motionQuery && motionQuery.matches) return;
function boot() {
if (!document.body) {
document.addEventListener('DOMContentLoaded', boot, { once: true });
return;
}
// На случай, если DOMContentLoaded вызвал несколько экземпляров загрузчика.
if (window[INSTANCE_KEY] && typeof window[INSTANCE_KEY].destroy === 'function') {
window[INSTANCE_KEY].destroy();
}
let destroyed = false;
let rafId = 0;
let resizeRafId = 0;
let lastFrameTime = 0;
let accumulator = 0;
let simTime = 0;
let pointer = null;
let previousTarget = null;
let headingX = 1;
let headingY = 0;
let movementEnergy = 0;
const liquidCanvas = document.createElement('canvas');
liquidCanvas.className = 'evol-fish-liquid';
liquidCanvas.setAttribute('aria-hidden', 'true');
liquidCanvas.style.cssText = [
'position:fixed',
'inset:0',
'width:100%',
'height:100%',
'display:block',
'pointer-events:none',
`z-index:${CFG.zIndex}`
].join(';');
const fishCanvas = document.createElement('canvas');
fishCanvas.className = 'evol-fish-sprites';
fishCanvas.setAttribute('aria-hidden', 'true');
fishCanvas.style.cssText = [
'position:fixed',
'inset:0',
'width:100%',
'height:100%',
'display:block',
'pointer-events:none',
`z-index:${CFG.zIndex}`
].join(';');
const ctx = fishCanvas.getContext('2d', { alpha: true, desynchronized: true });
if (!ctx) {
console.warn('[EVOL Fish Cursor] Canvas 2D недоступен. Анимация не запущена.');
return;
}
document.body.append(liquidCanvas, fishCanvas);
let gl = null;
let glReady = false;
let glProgram = null;
let glBuffer = null;
let glTargets = [];
let glReadTarget = null;
let glWriteTarget = null;
let glWidth = 1;
let glHeight = 1;
let glUniforms = null;
const vertexShaderSource = `
attribute vec2 position;
void main() {
gl_Position = vec4(position, 0.0, 1.0);
}
`;
const fragmentShaderSource = `
precision mediump float;
uniform sampler2D trailTexture;
uniform vec2 resolution;
uniform float time;
uniform float renderMode;
uniform float fade;
uniform float trailSize;
uniform float trailStrength;
uniform vec4 fishBlobs[${FISH_COUNT}];
uniform vec3 fishColors[${FISH_COUNT}];
vec2 flowField(vec2 p) {
return vec2(
sin(p.y * 7.0 + time * 0.9) + sin(p.y * 13.0 - time * 0.6 + p.x * 5.0),
cos(p.x * 8.0 - time * 0.7) + cos(p.x * 11.0 + time * 0.5 + p.y * 6.0)
);
}
void main() {
vec2 uv = gl_FragCoord.xy / resolution;
float shortSide = min(resolution.x, resolution.y);
vec2 p = gl_FragCoord.xy / shortSide;
float field = 0.0;
vec3 blendedColor = vec3(0.0);
for (int i = 0; i < ${FISH_COUNT}; i++) {
vec2 delta = p - fishBlobs[i].xy;
vec2 velocity = fishBlobs[i].zw;
float speed = min(length(velocity) * 55.0, 1.8);
vec2 direction = length(velocity) > 0.00001
? normalize(velocity)
: vec2(1.0, 0.0);
vec2 local = vec2(
dot(delta, direction),
dot(delta, vec2(-direction.y, direction.x))
);
local.y += sin(local.x * 16.0 + time * 2.0 + float(i)) * 0.018 * speed;
local *= vec2(1.0 / (1.0 + speed), 1.0 + speed * 0.35);
float angle = atan(local.y, local.x);
float radius = trailSize * (1.0 - float(i) * 0.075);
radius *= 1.0
+ 0.12 * sin(angle * 3.0 + time * 1.3 + float(i) * 2.0)
+ 0.07 * sin(angle * 5.0 - time * 1.7);
float blob = radius * radius / (dot(local, local) + 0.0004);
blob *= blob;
field += blob;
blendedColor += fishColors[i] * blob;
}
blendedColor /= max(field, 0.0001);
float shape = smoothstep(0.55, 1.5, field);
if (renderMode < 0.5) {
vec2 pixel = 1.0 / resolution;
vec2 drift = flowField(p) * pixel * ${CFG.trailFlow.toFixed(2)};
vec2 sampleUv = clamp(uv - drift, vec2(0.001), vec2(0.999));
vec4 oldTrail = texture2D(trailTexture, sampleUv) * 0.40;
oldTrail += texture2D(trailTexture, clamp(sampleUv + vec2(pixel.x * 2.0, 0.0), vec2(0.001), vec2(0.999))) * 0.15;
oldTrail += texture2D(trailTexture, clamp(sampleUv - vec2(pixel.x * 2.0, 0.0), vec2(0.001), vec2(0.999))) * 0.15;
oldTrail += texture2D(trailTexture, clamp(sampleUv + vec2(0.0, pixel.y * 2.0), vec2(0.001), vec2(0.999))) * 0.15;
oldTrail += texture2D(trailTexture, clamp(sampleUv - vec2(0.0, pixel.y * 2.0), vec2(0.001), vec2(0.999))) * 0.15;
oldTrail *= fade;
oldTrail.a = max(oldTrail.a - 0.003, 0.0);
float inkAmount = shape * trailStrength;
vec4 freshInk = vec4(blendedColor * inkAmount, inkAmount);
gl_FragColor = oldTrail * (1.0 - inkAmount) + freshInk;
} else {
vec2 distortedUv = clamp(
uv + flowField(p * 1.6) * 0.006,
vec2(0.001),
vec2(0.999)
);
vec4 trail = texture2D(trailTexture, distortedUv);
vec3 color = trail.rgb / max(trail.a, 0.001);
color += 0.12 * sin(vec3(0.0, 2.0, 4.0) + trail.a * 7.0 + time * 0.6);
float alpha = smoothstep(0.0, 0.9, trail.a) * 0.7;
gl_FragColor = vec4(clamp(color, 0.0, 1.0) * alpha, alpha);
}
}
`;
function compileShader(type, source) {
const shader = gl.createShader(type);
if (!shader) throw new Error('Не удалось создать WebGL shader.');
gl.shaderSource(shader, source);
gl.compileShader(shader);
if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
const info = gl.getShaderInfoLog(shader) || 'Неизвестная ошибка компиляции.';
gl.deleteShader(shader);
throw new Error(info);
}
return shader;
}
function initWebGL() {
try {
gl = liquidCanvas.getContext('webgl', {
alpha: true,
premultipliedAlpha: true,
antialias: false,
depth: false,
stencil: false,
preserveDrawingBuffer: false,
powerPreference: 'low-power'
});
if (!gl) return false;
const vertexShader = compileShader(gl.VERTEX_SHADER, vertexShaderSource);
const fragmentShader = compileShader(gl.FRAGMENT_SHADER, fragmentShaderSource);
glProgram = gl.createProgram();
if (!glProgram) throw new Error('Не удалось создать WebGL program.');
gl.attachShader(glProgram, vertexShader);
gl.attachShader(glProgram, fragmentShader);
gl.linkProgram(glProgram);
if (!gl.getProgramParameter(glProgram, gl.LINK_STATUS)) {
throw new Error(gl.getProgramInfoLog(glProgram) || 'Не удалось скомпоновать WebGL program.');
}
gl.deleteShader(vertexShader);
gl.deleteShader(fragmentShader);
gl.useProgram(glProgram);
gl.disable(gl.DEPTH_TEST);
gl.disable(gl.BLEND);
glBuffer = gl.createBuffer();
if (!glBuffer) throw new Error('Не удалось создать WebGL buffer.');
gl.bindBuffer(gl.ARRAY_BUFFER, glBuffer);
gl.bufferData(
gl.ARRAY_BUFFER,
new Float32Array([-1, -1, 3, -1, -1, 3]),
gl.STATIC_DRAW
);
const positionLocation = gl.getAttribLocation(glProgram, 'position');
gl.enableVertexAttribArray(positionLocation);
gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);
glUniforms = {
resolution: gl.getUniformLocation(glProgram, 'resolution'),
time: gl.getUniformLocation(glProgram, 'time'),
mode: gl.getUniformLocation(glProgram, 'renderMode'),
fade: gl.getUniformLocation(glProgram, 'fade'),
size: gl.getUniformLocation(glProgram, 'trailSize'),
strength: gl.getUniformLocation(glProgram, 'trailStrength'),
blobs: gl.getUniformLocation(glProgram, 'fishBlobs[0]'),
colors: gl.getUniformLocation(glProgram, 'fishColors[0]'),
texture: gl.getUniformLocation(glProgram, 'trailTexture')
};
gl.uniform1i(glUniforms.texture, 0);
gl.uniform1f(glUniforms.fade, CFG.trailFade);
gl.uniform1f(glUniforms.size, CFG.trailSize);
gl.uniform1f(glUniforms.strength, CFG.trailStrength);
gl.activeTexture(gl.TEXTURE0);
glReady = true;
return true;
} catch (error) {
console.warn('[EVOL Fish Cursor] WebGL-след отключён:', error);
glReady = false;
return false;
}
}
function destroyTargets() {
if (!gl) return;
for (const target of glTargets) {
if (target.texture) gl.deleteTexture(target.texture);
if (target.framebuffer) gl.deleteFramebuffer(target.framebuffer);
}
glTargets = [];
glReadTarget = null;
glWriteTarget = null;
}
function createTargets(width, height) {
destroyTargets();
for (let i = 0; i < 2; i++) {
const texture = gl.createTexture();
const framebuffer = gl.createFramebuffer();
if (!texture || !framebuffer) throw new Error('Не удалось создать буферы следа.');
gl.bindTexture(gl.TEXTURE_2D, texture);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
gl.texImage2D(
gl.TEXTURE_2D,
0,
gl.RGBA,
width,
height,
0,
gl.RGBA,
gl.UNSIGNED_BYTE,
null
);
gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
gl.deleteTexture(texture);
gl.deleteFramebuffer(framebuffer);
throw new Error('WebGL framebuffer не прошёл проверку.');
}
// Важно: очищаем оба буфера, чтобы не читать неинициализированную видеопамять.
gl.clearColor(0, 0, 0, 0);
gl.clear(gl.COLOR_BUFFER_BIT);
glTargets.push({ texture, framebuffer });
}
glReadTarget = glTargets[0];
glWriteTarget = glTargets[1];
gl.bindFramebuffer(gl.FRAMEBUFFER, null);
gl.bindTexture(gl.TEXTURE_2D, null);
}
function disableWebGL(error) {
glReady = false;
liquidCanvas.style.display = 'none';
if (error) console.warn('[EVOL Fish Cursor] WebGL-эффект отключён:', error);
}
if (!initWebGL()) {
liquidCanvas.style.display = 'none';
}
const minDimension = () => Math.max(1, Math.min(window.innerWidth, window.innerHeight));
const viewportWidth = () => Math.max(1, window.innerWidth);
const viewportHeight = () => Math.max(1, window.innerHeight);
function resize() {
if (destroyed) return;
const width = viewportWidth();
const height = viewportHeight();
const dpr = Math.min(window.devicePixelRatio || 1, CFG.maxDpr);
fishCanvas.width = Math.max(1, Math.round(width * dpr));
fishCanvas.height = Math.max(1, Math.round(height * dpr));
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
ctx.imageSmoothingEnabled = true;
ctx.lineCap = 'round';
ctx.lineJoin = 'round';
if (glReady && gl && !gl.isContextLost()) {
const maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) || CFG.maxRenderSize;
const maxSide = Math.min(CFG.maxRenderSize, maxTextureSize);
const scale = Math.min(1, maxSide / Math.max(width, height));
glWidth = Math.max(1, Math.round(width * scale));
glHeight = Math.max(1, Math.round(height * scale));
liquidCanvas.width = glWidth;
liquidCanvas.height = glHeight;
try {
gl.viewport(0, 0, glWidth, glHeight);
gl.useProgram(glProgram);
gl.uniform2f(glUniforms.resolution, glWidth, glHeight);
createTargets(glWidth, glHeight);
} catch (error) {
disableWebGL(error);
}
}
}
const fish = Array.from({ length: CFG.fishCount }, (_, index) => {
const startX = viewportWidth() * (0.5 + (Math.random() - 0.5) * 0.22);
const startY = viewportHeight() * (0.5 + (Math.random() - 0.5) * 0.22);
return {
x: startX,
y: startY,
angle: Math.random() * Math.PI * 2,
speed: 1,
phase: index * 1.7,
length: (92 - index * 4.5) * CFG.fishScale,
colorA: '#ffffff',
colorB: '#ffffff',
spine: Array.from({ length: SEGMENTS }, () => ({ x: startX, y: startY }))
};
});
const blobData = new Float32Array(CFG.fishCount * 4);
const colorData = new Float32Array(CFG.fishCount * 3);
function clamp(value, min, max) {
return Math.max(min, Math.min(max, value));
}
function colorFromHue(hue) {
return [0, 1, 2].map(channel => 0.58 + 0.42 * Math.cos(hue - channel * 2.094));
}
function toCssColor(color) {
return `rgb(${color.map(value => Math.round(value * 255)).join(',')})`;
}
function updateFish() {
const width = viewportWidth();
const height = viewportHeight();
const shortSide = minDimension();
const targetX = pointer
? pointer.x
: width * (0.5 + 0.3 * Math.sin(simTime * 0.35));
const targetY = pointer
? pointer.y
: height * (0.5 + 0.25 * Math.sin(simTime * 0.55));
const deltaX = previousTarget ? targetX - previousTarget.x : 0;
const deltaY = previousTarget ? targetY - previousTarget.y : 0;
const targetSpeed = Math.hypot(deltaX, deltaY);
previousTarget = { x: targetX, y: targetY };
movementEnergy = Math.max(
movementEnergy * 0.985,
Math.min(targetSpeed / 12, 1)
);
if (targetSpeed > 1) {
headingX += (deltaX / targetSpeed - headingX) * 0.08;
headingY += (deltaY / targetSpeed - headingY) * 0.08;
}
const hue = Math.atan2(headingY, headingX) + simTime * 0.12;
for (let i = 0; i < fish.length; i++) {
const current = fish[i];
const orbitAngle = simTime * (0.6 + i * 0.06) + i * 2.4;
const orbitRadius = CFG.orbitRadius + i * CFG.orbitSpacing;
const goalX = clamp(targetX + Math.cos(orbitAngle) * orbitRadius, 12, width - 12);
const goalY = clamp(targetY + Math.sin(orbitAngle) * orbitRadius * 0.7, 12, height - 12);
const desiredAngle = Math.atan2(goalY - current.y, goalX - current.x)
+ Math.sin(simTime * 2 + i) * 0.25;
const turn = Math.atan2(
Math.sin(desiredAngle - current.angle),
Math.cos(desiredAngle - current.angle)
);
current.angle += clamp(turn, -0.085, 0.085);
const distanceToGoal = Math.hypot(goalX - current.x, goalY - current.y);
const desiredSpeed = 1.3
+ Math.min(distanceToGoal / 55, 4.5)
+ movementEnergy * 1.8;
current.speed += (desiredSpeed - current.speed) * 0.04;
current.x += Math.cos(current.angle) * current.speed;
current.y += Math.sin(current.angle) * current.speed;
current.phase += 0.08 + current.speed * 0.04;
const color = colorFromHue(hue + i * 0.8);
current.colorA = toCssColor(color);
current.colorB = toCssColor(colorFromHue(hue + i * 0.8 + 1.5));
colorData.set(color, i * 3);
}
// Мягкое симметричное отталкивание: рыбки не сбиваются в одну точку.
for (let i = 0; i < fish.length; i++) {
for (let j = i + 1; j < fish.length; j++) {
const a = fish[i];
const b = fish[j];
const dx = a.x - b.x;
const dy = a.y - b.y;
const distance = Math.hypot(dx, dy);
const minDistance = (a.length + b.length) * 0.25;
if (distance > 0.001 && distance < minDistance) {
const push = (minDistance - distance) * 0.015;
const nx = dx / distance;
const ny = dy / distance;
a.x += nx * push;
a.y += ny * push;
b.x -= nx * push;
b.y -= ny * push;
}
}
}
for (let i = 0; i < fish.length; i++) {
const current = fish[i];
current.spine[0].x = current.x;
current.spine[0].y = current.y;
const segmentLength = current.length / (SEGMENTS - 1);
for (let j = 1; j < SEGMENTS; j++) {
const previous = current.spine[j - 1];
const point = current.spine[j];
let dx = point.x - previous.x;
let dy = point.y - previous.y;
let distance = Math.hypot(dx, dy);
// На старте все точки совпадают — сразу выстраиваем хвост позади головы.
if (distance < 0.001) {
dx = Math.cos(current.angle + Math.PI);
dy = Math.sin(current.angle + Math.PI);
distance = 1;
}
point.x = previous.x + (dx / distance) * segmentLength;
point.y = previous.y + (dy / distance) * segmentLength;
}
const tail = current.spine[SEGMENTS - 1];
blobData.set([
tail.x / shortSide,
(height - tail.y) / shortSide,
Math.cos(current.angle) * current.speed / shortSide,
-Math.sin(current.angle) * current.speed / shortSide
], i * 4);
}
}
function updateLiquid() {
if (!glReady || !gl || gl.isContextLost()) return;
gl.useProgram(glProgram);
gl.viewport(0, 0, glWidth, glHeight);
gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_2D, glReadTarget.texture);
gl.bindFramebuffer(gl.FRAMEBUFFER, glWriteTarget.framebuffer);
gl.uniform1f(glUniforms.mode, 0);
gl.uniform1f(glUniforms.time, simTime);
gl.uniform4fv(glUniforms.blobs, blobData);
gl.uniform3fv(glUniforms.colors, colorData);
gl.drawArrays(gl.TRIANGLES, 0, 3);
const previousRead = glReadTarget;
glReadTarget = glWriteTarget;
glWriteTarget = previousRead;
}
function renderLiquid() {
if (!glReady || !gl || gl.isContextLost()) return;
gl.useProgram(glProgram);
gl.viewport(0, 0, glWidth, glHeight);
gl.bindFramebuffer(gl.FRAMEBUFFER, null);
gl.activeTexture(gl.TEXTURE0);
gl.bindTexture(gl.TEXTURE_2D, glReadTarget.texture);
gl.uniform1f(glUniforms.mode, 1);
gl.uniform1f(glUniforms.time, simTime);
gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function fillSmoothShape(points) {
const length = points.length;
if (length < 3) return;
ctx.beginPath();
ctx.moveTo(
(points[length - 1][0] + points[0][0]) * 0.5,
(points[length - 1][1] + points[0][1]) * 0.5
);
for (let i = 0; i < length; i++) {
const current = points[i];
const next = points[(i + 1) % length];
ctx.quadraticCurveTo(
current[0],
current[1],
(current[0] + next[0]) * 0.5,
(current[1] + next[1]) * 0.5
);
}
ctx.closePath();
ctx.fill();
}
function drawFish(current) {
const spine = current.spine;
const length = current.length;
const points = new Array(SEGMENTS);
for (let j = 0; j < SEGMENTS; j++) {
const point = spine[j];
const previous = spine[Math.max(j - 1, 0)];
const next = spine[Math.min(j + 1, SEGMENTS - 1)];
const angle = Math.atan2(previous.y - next.y, previous.x - next.x);
const progress = j / (SEGMENTS - 1);
const normalX = -Math.sin(angle);
const normalY = Math.cos(angle);
const wave = Math.sin(current.phase - j * 0.55) * length * 0.085 * progress * progress;
const halfWidth = length * 0.17 * Math.sin(Math.PI * (progress * 0.85 + 0.12));
points[j] = {
x: point.x + normalX * wave,
y: point.y + normalY * wave,
nx: normalX,
ny: normalY,
angle,
halfWidth
};
}
const head = points[0];
const tail = points[SEGMENTS - 1];
const finPoint = points[3];
const eyePoint = points[1];
const gradient = ctx.createLinearGradient(head.x, head.y, tail.x, tail.y);
gradient.addColorStop(0, current.colorA);
gradient.addColorStop(1, current.colorB);
ctx.save();
ctx.globalAlpha = 0.78;
ctx.fillStyle = gradient;
// Боковые плавники.
ctx.save();
ctx.translate(finPoint.x, finPoint.y);
ctx.rotate(finPoint.angle);
for (const side of [-1, 1]) {
ctx.beginPath();
ctx.ellipse(
-length * 0.06,
side * length * 0.18,
length * 0.14,
length * 0.05,
-side * (0.6 + Math.sin(current.phase) * 0.25),
0,
Math.PI * 2
);
ctx.fill();
}
ctx.restore();
// Хвостовой плавник.
ctx.save();
ctx.translate(tail.x, tail.y);
ctx.rotate(tail.angle + Math.sin(current.phase - 7) * 0.45);
ctx.beginPath();
ctx.moveTo(length * 0.05, 0);
ctx.quadraticCurveTo(-length * 0.1, -length * 0.05, -length * 0.34, -length * 0.23);
ctx.quadraticCurveTo(-length * 0.17, 0, -length * 0.34, length * 0.23);
ctx.quadraticCurveTo(-length * 0.1, length * 0.05, length * 0.05, 0);
ctx.closePath();
ctx.fill();
ctx.restore();
// Основное тело.
ctx.globalAlpha = 0.92;
const sidePoint = direction => point => [
point.x + point.nx * point.halfWidth * direction,
point.y + point.ny * point.halfWidth * direction
];
const nose = [
head.x + Math.cos(head.angle) * length * 0.1,
head.y + Math.sin(head.angle) * length * 0.1
];
fillSmoothShape([
nose,
...points.map(sidePoint(1)),
...points.map(sidePoint(-1)).reverse()
]);
// Тонкая линия вдоль корпуса добавляет объём, не перегружая рисунок.
ctx.strokeStyle = 'rgba(255,255,255,0.34)';
ctx.lineWidth = Math.max(1, length * 0.022);
ctx.beginPath();
for (let j = 2; j < SEGMENTS - 2; j++) {
const point = points[j];
if (j === 2) ctx.moveTo(point.x, point.y);
else ctx.lineTo(point.x, point.y);
}
ctx.stroke();
// Глаза: белая окантовка и тёмный зрачок с обеих сторон головы.
for (const side of [-0.62, 0.62]) {
ctx.fillStyle = 'rgba(255,255,255,0.96)';
ctx.beginPath();
ctx.arc(
eyePoint.x + eyePoint.nx * eyePoint.halfWidth * side,
eyePoint.y + eyePoint.ny * eyePoint.halfWidth * side,
length * 0.044,
0,
Math.PI * 2
);
ctx.fill();
ctx.fillStyle = '#10102a';
ctx.beginPath();
ctx.arc(
eyePoint.x + eyePoint.nx * eyePoint.halfWidth * side + Math.cos(current.angle) * length * 0.009,
eyePoint.y + eyePoint.ny * eyePoint.halfWidth * side + Math.sin(current.angle) * length * 0.009,
length * 0.024,
0,
Math.PI * 2
);
ctx.fill();
}
ctx.restore();
}
function renderFish() {
ctx.clearRect(0, 0, viewportWidth(), viewportHeight());
for (const current of fish) drawFish(current);
}
function frame(now) {
if (destroyed) return;
if (document.hidden) {
lastFrameTime = now;
accumulator = 0;
rafId = requestAnimationFrame(frame);
return;
}
if (!lastFrameTime) lastFrameTime = now;
const elapsed = Math.min(now - lastFrameTime, CFG.maxCatchUpMs);
lastFrameTime = now;
accumulator = Math.min(accumulator + elapsed, CFG.maxCatchUpMs);
let steps = 0;
while (accumulator >= FIXED_STEP && steps < 6) {
simTime += FIXED_STEP / 1000;
updateFish();
updateLiquid();
accumulator -= FIXED_STEP;
steps++;
}
if (steps > 0) {
renderLiquid();
renderFish();
}
rafId = requestAnimationFrame(frame);
}
function onPointerMove(event) {
pointer = { x: event.clientX, y: event.clientY };
}
function onResize() {
if (resizeRafId) cancelAnimationFrame(resizeRafId);
resizeRafId = requestAnimationFrame(() => {
resizeRafId = 0;
resize();
});
}
function onVisibilityChange() {
lastFrameTime = 0;
accumulator = 0;
}
function onWebGLContextLost() {
disableWebGL();
}
function onMotionPreferenceChange(event) {
if (CFG.respectReducedMotion && event.matches) destroy();
}
function destroy() {
if (destroyed) return;
destroyed = true;
if (rafId) cancelAnimationFrame(rafId);
if (resizeRafId) cancelAnimationFrame(resizeRafId);
window.removeEventListener('pointermove', onPointerMove);
window.removeEventListener('pointerdown', onPointerMove);
window.removeEventListener('resize', onResize);
document.removeEventListener('visibilitychange', onVisibilityChange);
liquidCanvas.removeEventListener('webglcontextlost', onWebGLContextLost);
if (window.visualViewport) {
window.visualViewport.removeEventListener('resize', onResize);
}
if (motionQuery) {
if (motionQuery.removeEventListener) motionQuery.removeEventListener('change', onMotionPreferenceChange);
else if (motionQuery.removeListener) motionQuery.removeListener(onMotionPreferenceChange);
}
if (gl && !gl.isContextLost()) {
destroyTargets();
if (glBuffer) gl.deleteBuffer(glBuffer);
if (glProgram) gl.deleteProgram(glProgram);
}
liquidCanvas.remove();
fishCanvas.remove();
if (window[INSTANCE_KEY] === api) delete window[INSTANCE_KEY];
}
const api = { destroy };
window[INSTANCE_KEY] = api;
liquidCanvas.addEventListener('webglcontextlost', onWebGLContextLost, false);
window.addEventListener('pointermove', onPointerMove, { passive: true });
window.addEventListener('pointerdown', onPointerMove, { passive: true });
window.addEventListener('resize', onResize, { passive: true });
document.addEventListener('visibilitychange', onVisibilityChange);
if (window.visualViewport) {
window.visualViewport.addEventListener('resize', onResize, { passive: true });
}
if (motionQuery) {
if (motionQuery.addEventListener) motionQuery.addEventListener('change', onMotionPreferenceChange);
else if (motionQuery.addListener) motionQuery.addListener(onMotionPreferenceChange);
}
resize();
rafId = requestAnimationFrame(frame);
}
boot();
})();