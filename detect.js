// Runs a real person detector in the browser. It finds people. It does not recognize faces,
// it does not know who anyone is, and no image leaves the page.
import { ObjectDetector, FilesetResolver } from './vendor/vision_bundle.mjs';

const PLAYERS = [
  { name: 'Tom', avatar: 'fox' },
  { name: 'Jamie', avatar: 'bear' },
  { name: 'Alex', avatar: 'owl' },
];
const MAX_FOUND = 6;

const $ = (sel) => document.querySelector(sel);
const photo = $('#photo');
let detector = null;
let found = []; // { x, y, w, h, score, name } in photo pixels, left to right

const loading = (async () => {
  const files = await FilesetResolver.forVisionTasks('./vendor/wasm');
  detector = await ObjectDetector.createFromOptions(files, {
    baseOptions: { modelAssetPath: './vendor/efficientdet_lite0.tflite' },
    runningMode: 'IMAGE',
    categoryAllowlist: ['person'],
    scoreThreshold: 0.4,
    maxResults: 20,
  });
})();
loading.then(
  () => status('Ready. The model runs in this page, so no photo is uploaded.'),
  () => status('The detector did not load. Reload the page to try again.'),
);

function status(text) { $('#status').textContent = text; }

async function findPlayers() {
  $('#find').disabled = true;
  status('Looking for players…');
  try {
    await loading;
    await photo.decode();
    const start = performance.now();
    const result = detector.detect(photo);
    const ms = Math.round(performance.now() - start);
    found = result.detections
      .map((d) => ({ x: d.boundingBox.originX, y: d.boundingBox.originY, w: d.boundingBox.width, h: d.boundingBox.height, score: d.categories[0].score, name: null }))
      .sort((a, b) => b.w * b.h - a.w * a.h)
      .slice(0, MAX_FOUND)
      .sort((a, b) => a.x - b.x);
    status(found.length ? `Found ${found.length} ${found.length === 1 ? 'person' : 'people'} in ${ms} ms.` : 'No players found. Try a photo where players are larger.');
  } catch {
    status('The detector did not run. Reload the page to try again.');
  }
  $('#find').disabled = false;
  render();
}

// Cut out one region of the photo. Regions are kept inside the photo.
function cut(canvas, region, width) {
  const w = Math.min(region.w, photo.naturalWidth);
  const h = Math.min(region.h, photo.naturalHeight);
  const x = Math.min(Math.max(0, region.x), photo.naturalWidth - w);
  const y = Math.min(Math.max(0, region.y), photo.naturalHeight - h);
  canvas.width = width;
  canvas.height = Math.round((width * h) / w);
  canvas.getContext('2d').drawImage(photo, x, y, w, h, 0, 0, canvas.width, canvas.height);
}

// Head and shirt: the top part of the person box. Never narrower than the box,
// so a player who leans to one side keeps their head in the picture.
function headAndShirt(p, ratio) {
  const w = Math.max(p.w * 1.05, p.h * 0.6 * ratio);
  return { x: p.x + p.w / 2 - w / 2, y: p.y - p.h * 0.05, w, h: w / ratio };
}

function render() {
  $('#boxes').innerHTML = found.map((p, i) => `<div class="box${p.name ? ' named' : ''}" style="left:${(p.x / photo.naturalWidth) * 100}%;top:${(p.y / photo.naturalHeight) * 100}%;width:${(p.w / photo.naturalWidth) * 100}%;height:${(p.h / photo.naturalHeight) * 100}%"><span>${p.name ?? i + 1}</span></div>`).join('');

  $('#found').innerHTML = found.length
    ? found.map((p, i) => `<li><canvas data-i="${i}" role="img" aria-label="Player ${i + 1}"></canvas>
        <div><b>Player ${i + 1}</b><div class="names">${PLAYERS.map((k) => `<button data-name="${k.name}" data-i="${i}" aria-pressed="${p.name === k.name}">${k.name}</button>`).join('')}</div></div></li>`).join('')
    : '<li class="hint">Players show up here once the detector has run.</li>';
  document.querySelectorAll('#found canvas').forEach((c) => cut(c, headAndShirt(found[c.dataset.i], 0.85), 220));

  $('#covers').innerHTML = PLAYERS.map((k) => {
    const has = found.some((p) => p.name === k.name);
    return `<li><div class="cover">${has ? `<canvas data-name="${k.name}" role="img" aria-label="${k.name}’s cover"></canvas>` : avatarSVG(k.avatar, k.name)}</div>
      <b>${k.name}</b><small>${has ? 'Confirmed by the coach' : 'Avatar until the coach confirms'}</small></li>`;
  }).join('');
  document.querySelectorAll('#covers canvas').forEach((c) => cut(c, headAndShirt(found.find((p) => p.name === c.dataset.name), 1.25), 640));
}

$('#find').addEventListener('click', findPlayers);
$('#found').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const { name, i } = b.dataset;
  const again = found[i].name === name;
  found.forEach((p) => { if (p.name === name) p.name = null; });
  if (!again) found[i].name = name;
  render();
  $(`#found button[data-i="${i}"][data-name="${name}"]`).focus();
});
$('#own').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  found = [];
  photo.onload = () => { render(); findPlayers(); };
  photo.onerror = () => status('That file is not a photo this browser can open. Try a JPG or PNG.');
  photo.alt = 'Your photo';
  photo.src = URL.createObjectURL(file);
  $('#credit').hidden = true;
});
render();
