// SidelineReel prototype on a real photo: find the players, let the coach name them,
// send confirmed covers, and let a parent send a wrong one back.
// The detector runs in the browser. It finds people. It does not recognize faces,
// it does not know who anyone is, and no photo leaves the page.
import { ObjectDetector, FilesetResolver } from './vendor/vision_bundle.mjs';

const FAMILIES = ['Tom', 'Jamie', 'Alex'];
const COACH = 'Coach Dana';
const MAX_FOUND = 6;
const SAMPLE = 'match.jpg';
// What the detector returned for the sample photo. Used only if it cannot load, and the page says so.
const SAVED = [
  { x: 178, y: 273, w: 603, h: 797 },
  { x: 632, y: 205, w: 468, h: 848 },
  { x: 1134, y: 196, w: 544, h: 807 },
];

const $ = (sel) => document.querySelector(sel);
const main = $('main');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

const photo = new Image();
photo.alt = 'Three soccer players chasing the ball';
photo.src = SAMPLE;

let S;
let message = 'Loading the detector, 17 MB the first time.';

function fresh() {
  return {
    step: 1,
    found: [], // { x, y, w, h, pick, reportedBy } in photo pixels, left to right. pick: a name, 'out' or null
    sent: false,
    family: FAMILIES[0],
    avatar: { Tom: 'fox', Jamie: 'bear', Alex: 'owl' },
  };
}

/* ---------- Detector ---------- */

let detector = null;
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
  () => { if (!S.found.length) status('Ready. The model runs in this page, so no photo is uploaded.'); },
  () => status('The detector could not load in this browser. The sample photo still works.'),
);

function status(text) {
  message = text;
  const el = $('#status');
  if (el) el.textContent = text;
}

const isSample = () => photo.src.endsWith(SAMPLE);

async function findPlayers() {
  $('#find').disabled = true;
  status('Looking for players…');
  await photo.decode();
  let boxes;
  try {
    await loading;
    const start = performance.now();
    const result = detector.detect(photo);
    const ms = Math.round(performance.now() - start);
    boxes = result.detections.map(({ boundingBox: b }) => ({ x: b.originX, y: b.originY, w: b.width, h: b.height }));
    message = boxes.length ? `Found ${boxes.length} ${boxes.length === 1 ? 'person' : 'people'} in ${ms} ms.` : 'No players found. Try a photo where players are larger.';
  } catch {
    boxes = isSample() ? SAVED : [];
    message = isSample() ? 'The detector could not load, so these are its saved results for this photo.' : 'The detector could not load, so it cannot read your photo. Reload the page to try again.';
  }
  S = { ...fresh(), avatar: S.avatar };
  S.found = boxes
    .sort((a, b) => b.w * b.h - a.w * a.h)
    .slice(0, MAX_FOUND)
    .sort((a, b) => a.x - b.x)
    .map((box) => ({ ...box, pick: null, reportedBy: null }));
  render();
}

/* ---------- Cutting players out of the photo ---------- */

// Head and shirt: the top part of the person box. Never narrower than the box,
// so a player who leans to one side keeps their head in the picture.
function closeUp(p, ratio) {
  const w = Math.max(p.w * 1.05, p.h * 0.6 * ratio);
  return inPhoto({ x: p.x + p.w / 2 - w / 2, y: p.y - p.h * 0.05, w, h: w / ratio });
}

function wideShot(p, ratio) {
  const h = Math.min(photo.naturalHeight, photo.naturalWidth / ratio);
  return inPhoto({ x: p.x + p.w / 2 - (h * ratio) / 2, y: 0, w: h * ratio, h });
}

function inPhoto(r) {
  const k = Math.min(1, photo.naturalWidth / r.w, photo.naturalHeight / r.h);
  const w = r.w * k;
  const h = r.h * k;
  return {
    w, h,
    x: Math.min(Math.max(0, r.x + (r.w - w) / 2), photo.naturalWidth - w),
    y: Math.min(Math.max(0, r.y), photo.naturalHeight - h),
  };
}

function draw(canvas, r) {
  canvas.getContext('2d').drawImage(photo, r.x, r.y, r.w, r.h, 0, 0, canvas.width, canvas.height);
}

function fill(selector, ratio, width, playerFor) {
  document.querySelectorAll(selector).forEach((c) => {
    c.width = width;
    c.height = Math.round(width / ratio);
    draw(c, closeUp(playerFor(c), ratio));
  });
}

// The reel: a wide shot with a ring on the player, then a push in to the close-up.
let playId = 0;
function playReel(p) {
  const id = ++playId;
  const canvas = $('.screen canvas');
  const button = $('[data-act=watch]');
  const from = wideShot(p, 1);
  const to = closeUp(p, 1);
  const length = calm ? 1 : 3600;
  const start = performance.now();
  button.hidden = true;
  const frame = (now) => {
    if (id !== playId || !canvas.isConnected) return;
    const t = Math.min(1, (now - start) / length);
    const k = Math.min(1, Math.max(0, (t - 0.35) / 0.5));
    const ease = k * k * (3 - 2 * k);
    const r = Object.fromEntries(['x', 'y', 'w', 'h'].map((key) => [key, from[key] + (to[key] - from[key]) * ease]));
    draw(canvas, r);
    const ring = 1 - Math.min(1, Math.max(0, (t - 0.3) / 0.15));
    if (ring > 0) {
      const scale = canvas.width / r.w;
      const g = canvas.getContext('2d');
      g.save();
      g.globalAlpha = ring;
      g.strokeStyle = '#ffd126';
      g.lineWidth = 9;
      g.beginPath();
      g.ellipse((p.x + p.w / 2 - r.x) * scale, (p.y + p.h / 2 - r.y) * scale, p.w * 0.62 * scale, p.h * 0.56 * scale, 0, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
    if (t < 1) requestAnimationFrame(frame);
    else button.hidden = false;
  };
  requestAnimationFrame(frame);
}

/* ---------- State helpers ---------- */

const playerOf = (name) => S.found.find((p) => p.pick === name);
const unnamed = () => S.found.filter((p) => p.pick === null);
const reported = () => S.found.filter((p) => p.reportedBy);

function pick(i, choice) {
  const player = S.found[i];
  const next = player.pick === choice ? null : choice;
  if (next !== 'out') S.found.forEach((p) => { if (p.pick === next) p.pick = null; });
  player.pick = next;
  if (next) player.reportedBy = null;
}

/* ---------- Views ---------- */

function viewPlayers() {
  const { found } = S;
  const why = !found.length ? 'Three families are waiting for a reel. Find the players, then say who is who.'
    : isSample() ? 'Only one shirt number is readable here, so we ask you instead of guessing.'
      : `We found ${plural(found.length, 'player')}. Say who is on your team.`;
  main.innerHTML = `<section class="check">
    <div class="footage">
      <div class="photo"><div id="boxes">${found.map((p, i) => {
        const name = FAMILIES.includes(p.pick) ? p.pick : null;
        const at = (v, total) => `${(v / total) * 100}%`;
        return `<div class="box ${name ? 'named' : p.pick === 'out' ? 'left-out' : ''}" style="left:${at(p.x, photo.naturalWidth)};top:${at(p.y, photo.naturalHeight)};width:${at(p.w, photo.naturalWidth)};height:${at(p.h, photo.naturalHeight)}"><span>${name ?? i + 1}</span></div>`;
      }).join('')}</div></div>
      <div class="controls">
        <button class="go" id="find" data-act="find">Find the players</button>
        <label class="button">Use your own photo<input class="sr" id="own" type="file" accept="image/*"></label>
        <span id="status" role="status">${message}</span>
      </div>
      ${isSample() ? '<p class="credit">Adults stand in for kids. <a href="https://commons.wikimedia.org/wiki/File:US_Navy_051016-N-9860Y-539_U.S._Navy_Machinist%27s_Mate_2nd_Class_Samuel_Nah,_left,_chases_down_the_ball_during_an_all-star_game_that_wrapped_up_an_international_soccer_tournament.jpg">U.S. Navy photo, public domain</a>. Names are made up.</p>' : ''}
    </div>
    <div class="question">
      <h1>Who is who?</h1>
      <p class="why">${why}</p>
      <ul id="found">${found.length ? found.map((p, i) => `<li${p.reportedBy ? ' class="flag"' : ''}>
          <canvas data-i="${i}" role="img" aria-label="Player ${i + 1}"></canvas>
          <div><b>${p.reportedBy ? `${p.reportedBy}’s family says this is not ${p.reportedBy}` : `Player ${i + 1}`}</b>
            <div class="names">${FAMILIES.map((n) => `<button data-act="pick" data-i="${i}" data-pick="${n}" aria-pressed="${p.pick === n}">${n}</button>`).join('')}<button data-act="pick" data-i="${i}" data-pick="out" aria-pressed="${p.pick === 'out'}">Leave out</button></div></div></li>`).join('')
        : '<li class="hint">Players show up here once the detector has run.</li>'}</ul>
      ${found.length ? `<div class="next"><button class="primary" data-act="step" data-to="2">See the covers</button>
        <p class="note">Players you don’t name stay out of personal reels.</p></div>` : ''}
    </div>
  </section>`;
  main.querySelector('.photo').prepend(photo);
  fill('#found canvas', 0.85, 220, (c) => found[c.dataset.i]);
}

function viewCovers() {
  const confirmed = FAMILIES.filter(playerOf).length;
  const waiting = FAMILIES.length - confirmed;
  main.innerHTML = `<section class="covers">
    <div class="covers-head">
      <div><h1>${S.sent ? `Sent to ${FAMILIES.length} families` : `What ${FAMILIES.length} families will see`}</h1>
        <p>${confirmed ? `You confirmed ${confirmed} of ${FAMILIES.length}.` : 'Nobody is confirmed yet.'} ${waiting ? `${waiting === 1 ? 'One family gets' : `${waiting} families get`} an avatar, never a guess.` : 'Every cover is confirmed.'}</p></div>
      <div class="covers-actions">
        <button data-act="step" data-to="1">Change a name</button>
        ${S.sent ? '<button class="primary" data-act="step" data-to="3">Open as a parent</button>' : `<button class="primary" data-act="send">Send to ${FAMILIES.length} families</button>`}
      </div>
    </div>
    <ul class="wall three big">${FAMILIES.map((n) => `<li><div class="cover">${playerOf(n) ? `<canvas data-name="${n}" role="img" aria-label="${n}’s cover"></canvas>` : avatarSVG(S.avatar[n], n)}</div>
      <b>${n}</b><small>${playerOf(n) ? 'Confirmed by the coach' : 'Not confirmed, so an avatar'}</small></li>`).join('')}</ul>
  </section>`;
  fill('.cover canvas', 1.25, 760, (c) => playerOf(c.dataset.name));
}

function viewParent() {
  if (!S.sent) {
    main.innerHTML = `<section class="empty"><h1>Nothing sent yet</h1><p>Parents see reels after ${COACH} sends them.</p>
      <button class="primary" data-act="step" data-to="2">Go to covers</button></section>`;
    return;
  }
  const n = S.family;
  const player = playerOf(n);
  const removed = S.found.some((p) => p.reportedBy === n);
  main.innerHTML = `<section class="parent">
    <div class="phone">
      <h1>${n}’s reel</h1>
      <div class="screen">${player ? '<canvas role="img" aria-label="Reel"></canvas><button class="primary" data-act="watch">Play reel</button>' : avatarSVG(S.avatar[n], n)}</div>
      ${removed ? `<p class="removed">Removed. ${COACH} will check it again.</p>` : ''}
      ${player ? `<div class="ask"><span>Is this ${n}?</span><button data-act="report">Not my kid</button></div>`
        : `<div class="picker"><b>${n}’s avatar covers the reel until the coach confirms</b><div>${AVATARS.map((a) => `<button data-act="avatar" data-kind="${a}" aria-pressed="${a === S.avatar[n]}">${avatarSVG(a, n)}</button>`).join('')}</div></div>`}
    </div>
    <div class="families">
      <h2>See it as another family</h2>
      <div>${FAMILIES.map((k) => `<button data-act="family" data-name="${k}" aria-pressed="${k === n}">${avatarSVG(S.avatar[k], k)}<span>${k}</span></button>`).join('')}</div>
      ${reported().length ? `<button class="primary" data-act="step" data-to="1">Back to ${COACH}: ${plural(reported().length, 'player')} to check</button>` : ''}
    </div>
  </section>`;
  fill('.screen canvas', 1, 720, () => player);
}

function render() {
  playId += 1;
  [viewPlayers, viewCovers, viewParent][S.step - 1]();
  document.querySelectorAll('nav button').forEach((b) => {
    if (Number(b.dataset.to) === S.step) b.setAttribute('aria-current', 'step');
    else b.removeAttribute('aria-current');
  });
  const count = S.sent ? reported().length : unnamed().length;
  $('#badge').textContent = count || '';
  $('#badge').hidden = !count;
}

let toastTimer;
function say(text) {
  $('#toast span').textContent = text;
  $('#toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 5000);
}

/* ---------- Events ---------- */

const ACTIONS = {
  find: findPlayers,
  step: (d) => { S.step = Number(d.to); render(); scrollTo(0, 0); },
  pick: (d) => {
    pick(Number(d.i), d.pick);
    render();
    main.querySelector(`[data-i="${d.i}"][data-pick="${d.pick}"]`).focus();
  },
  send: () => { S.sent = true; render(); say(`Sent to ${FAMILIES.length} families.`); },
  family: (d) => { S.family = d.name; render(); },
  avatar: (d) => { S.avatar[S.family] = d.kind; render(); },
  watch: () => playReel(playerOf(S.family)),
  report: () => {
    const player = playerOf(S.family);
    player.pick = null;
    player.reportedBy = S.family;
    render();
    say(`Removed from ${S.family}’s reel.`);
  },
  reset: () => {
    if (!isSample()) photo.src = SAMPLE;
    S = fresh();
    message = detector ? 'Ready. The model runs in this page, so no photo is uploaded.' : message;
    render();
    scrollTo(0, 0);
  },
};

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (b) ACTIONS[b.dataset.act](b.dataset);
});

document.addEventListener('change', async (e) => {
  if (e.target.id !== 'own' || !e.target.files[0]) return;
  photo.src = URL.createObjectURL(e.target.files[0]);
  photo.alt = 'Your photo';
  try {
    await photo.decode();
  } catch {
    photo.src = SAMPLE;
    status('That file is not a photo this browser can open. Try a JPG or PNG.');
    return;
  }
  findPlayers();
});

S = fresh();
await photo.decode();
render();
