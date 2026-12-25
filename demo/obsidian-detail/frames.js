{
const canvas = document.getElementById('gl');
const ctx = canvas.getContext('2d');
const stage = canvas.parentElement;
const loadEl = document.getElementById('load');
const N = 121;
const frames = new Array(N);
let loaded = 0, shown = -1, cur = 0;

function src(i) { return `f/${String(i + 1).padStart(3, '0')}.webp`; }

function size() {
  const d = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(stage.clientWidth * d);
  canvas.height = Math.round(stage.clientHeight * d);
  shown = -1;
}

function draw(i) {
  // use the nearest frame that has loaded
  let j = i;
  while (j > 0 && !frames[j]?.complete) j--;
  const img = frames[j];
  if (!img || !img.complete || !img.naturalWidth || j === shown) return;
  const cw = canvas.width, ch = canvas.height, iw = img.naturalWidth, ih = img.naturalHeight;
  const s = Math.max(cw / iw, ch / ih);
  const w = iw * s, h = ih * s;
  // on tall screens keep the car centred, slightly left of centre
  const x = (cw - w) / 2 + (cw < ch ? w * 0.04 : 0);
  ctx.drawImage(img, x, (ch - h) / 2, w, h);
  shown = j;
}

function load(i) {
  return new Promise(res => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = img.onerror = () => {
      loaded++;
      loadEl.textContent = `Loading ${Math.round(loaded / N * 100)}%`;
      if (loaded === N) loadEl.style.opacity = 0;
      res();
    };
    img.src = src(i);
    frames[i] = img;
  });
}

// first frame, then every 8th, then the rest, so scrubbing works early
async function loadAll() {
  await load(0);
  stage.classList.add('ready');
  draw(0);
  const order = [];
  for (let step of [8, 4, 2, 1])
    for (let i = 0; i < N; i += step) if (!frames[i] && !order.includes(i)) order.push(i);
  for (let k = 0; k < order.length; k += 6) await Promise.all(order.slice(k, k + 6).map(load));
}

new ResizeObserver(size).observe(stage);
size();
loadAll();

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function tick() {
  const target = (window.__prog || 0) * (N - 1);
  cur += (target - cur) * (reduce ? 1 : 0.18);
  draw(Math.round(cur));
  requestAnimationFrame(tick);
}
tick();
}
