// SidelineReel prototype: right kid, right cover.
// All data is made up and every clip is drawn in SVG. No real footage or matching.

const ROSTER = {
  3: { name: 'Ella Kim', skin: '#e8b990', hair: '#6b4526', style: 'bun' },
  4: { name: 'Zoe Lin', skin: '#f0c9a4', hair: '#17130f', style: 'bob' },
  7: { name: 'Sofia Marsh', skin: '#f2cdb0', hair: '#c08a45', style: 'tail' },
  9: { name: 'Priya Nair', skin: '#b07a4f', hair: '#1d1411', style: 'braids' },
  12: { name: 'Ava Brooks', skin: '#8a5a3a', hair: '#1a1210', style: 'bun' },
  14: { name: 'Maya Torres', skin: '#c98f63', hair: '#5a3520', style: 'tail' },
  21: { name: 'Nia Patel', skin: '#a06c45', hair: '#21150f', style: 'tail' },
  33: { name: 'Ruby Hayes', skin: '#f3d3b8', hair: '#a5401f', style: 'braids' },
};
const NUMBERS = Object.keys(ROSTER).map(Number);
const COACH = 'Coach Dana';

// guess: the number the system read. shows: the kid actually in the footage.
const CLIPS = [
  { id: 'a1', kind: 'Goal', at: '12:04', guess: 14, shows: 14 },
  { id: 'a2', kind: 'Big play', at: '31:20', guess: 14, shows: 14 },
  { id: 'a3', kind: 'Big play', at: '08:41', guess: 4, shows: 4 },
  { id: 'a4', kind: 'Big play', at: '15:10', guess: 3, shows: 3 },
  { id: 'a5', kind: 'Goal', at: '27:33', guess: 12, shows: 12 },
  { id: 'a6', kind: 'Big play', at: '39:48', guess: 21, shows: 21 },
  { id: 'a7', kind: 'Goal', at: '51:15', guess: 7, shows: 7 },
  { id: 'a8', kind: 'Big play', at: '44:02', guess: 7, shows: 7 },
  { id: 'c1', kind: 'Goal', at: '23:41', guess: 14, shows: 4, held: 'fold', why: 'We read 14. Your roster also has a 4.' },
  { id: 'c2', kind: 'Big play', at: '36:12', guess: 12, shows: 12, held: 'blur', why: 'The number is blurred. We read 12, and your roster also has a 21.' },
  { id: 'c3', kind: 'Goal', at: '48:30', guess: 3, shows: 33, held: 'arm', why: 'We read 3. Your roster also has a 33.' },
  { id: 'c4', kind: 'Big play', at: '55:07', guess: 9, shows: 7, held: 'crowd', unreadable: true, why: 'The number is covered. Our best guess is 9.' },
];
const clipById = Object.fromEntries(CLIPS.map((c) => [c.id, c]));

// Look-alike: same digits in a different order, or one digit added or dropped.
function isLookAlike(a, b) {
  if (a === b) return false;
  const [s, l] = [String(a), String(b)].sort((x, y) => x.length - y.length);
  if (s.length === l.length) return [...s].sort().join('') === [...l].sort().join('');
  return l.length === s.length + 1 && [...l].some((_, i) => l.slice(0, i) + l.slice(i + 1) === s);
}

const first = (n) => ROSTER[n].name.split(' ')[0];
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/* ---------- Drawing ---------- */

const NUM_FONT = "Graduate, 'Rockwell', 'Arial Black', serif";
const SHIRT = 'M-38,-108 Q0,-96 38,-108 L65,-74 L48,-59 L38,-71 L36,-4 L-36,-4 L-38,-71 L-48,-59 L-65,-74Z';
const HOME = { kit: '#1f3fb8', shade: '#16308f', shorts: '#14224a', sock: '#1f3fb8' };
const AWAY = { kit: '#f4f6f8', shade: '#d3dae1', shorts: '#8c2233', sock: '#8c2233' };

function hairShape(style, fill) {
  if (style === 'tail') return `<g class="swing"><path d="M-6,-152 C14,-158 20,-130 13,-104 C10,-95 2,-97 0,-106 C-3,-122 -10,-140 -6,-152Z" fill="${fill}"/></g>`;
  if (style === 'bob') return `<path d="M-23,-140 C-23,-168 23,-168 23,-140 L25,-114 C12,-107 -12,-107 -25,-114Z" fill="${fill}"/>`;
  if (style === 'braids') return `<path d="M-17,-130 L-8,-126 L-11,-92 L-18,-92Z M17,-130 L8,-126 L11,-92 L18,-92Z" fill="${fill}"/>`;
  return `<circle cx="0" cy="-164" r="10" fill="${fill}"/>`;
}

function figure(team, look, cls, number = '') {
  const leg = (side, x) => `<g class="${side}"><rect x="${x}" y="18" width="15" height="40" rx="6" fill="${look.skin}"/><rect x="${x}" y="50" width="15" height="34" rx="5" fill="${team.sock}"/><rect x="${x - 2}" y="80" width="19" height="11" rx="4" fill="#1b2136"/></g>`;
  return `<g class="${cls}">
    ${leg('legL', -23)}${leg('legR', 8)}
    <path d="M-34,-10 L34,-10 L38,30 L5,30 L0,14 L-5,30 L-38,30Z" fill="${team.shorts}"/>
    <g class="armL"><path d="M-55,-70 L-68,-34" stroke="${look.skin}" stroke-width="13" stroke-linecap="round"/></g>
    <g class="armR"><path d="M55,-70 L68,-34" stroke="${look.skin}" stroke-width="13" stroke-linecap="round"/></g>
    <rect x="-8" y="-124" width="16" height="22" fill="${look.skin}"/>
    <path d="${SHIRT}" fill="${team.kit}"/>
    <path d="M22,-103 L38,-108 L65,-74 L48,-59 L38,-71 L36,-4 L24,-4Z" fill="${team.shade}" opacity=".55"/>
    ${number}
    <circle cx="-20" cy="-136" r="4" fill="${look.skin}"/><circle cx="20" cy="-136" r="4" fill="${look.skin}"/>
    <circle cx="0" cy="-138" r="20" fill="${look.hair}"/>
    ${hairShape(look.style, look.hair)}
  </g>`;
}

const RIVALS = [
  { skin: '#eac3a0', hair: '#3a2618', style: 'tail' },
  { skin: '#9a6a45', hair: '#17110d', style: 'bun' },
];

let uid = 0;
function scene(clip, { crop = false } = {}) {
  const id = `s${++uid}`;
  const number = `<g class="num" filter="url(#${id}b)"><text x="0" y="-37" text-anchor="middle" font-family="${NUM_FONT}" font-size="50" fill="#fff">${clip.unreadable ? '' : clip.shows}</text></g>
    ${clip.held === 'fold' ? '<path class="fold" d="M-29,-73 L-20,-76 L-17,-37 L-25,-37Z" fill="#fff"/>' : ''}`;
  const front = clip.held === 'arm' ? figure(AWAY, RIVALS[0], 'rivalA')
    : clip.held === 'crowd' ? figure(AWAY, RIVALS[0], 'rivalA') + figure(AWAY, RIVALS[1], 'rivalB') : '';
  const label = `${clip.kind} at ${clip.at}`;
  return `<svg class="scene" viewBox="${crop ? '172 20 300 240' : '0 0 640 360'}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${label}">
    <defs>
      <filter id="${id}b" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="0"/></filter>
      <pattern id="${id}n" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0,0H9M0,0V9" stroke="#fff" stroke-width="1" opacity=".55"/></pattern>
    </defs>
    <rect width="640" height="110" fill="#c6dae6"/>
    <path d="M0,104V66Q34,40 70,62Q104,34 150,60Q190,42 226,64Q270,36 312,62Q352,44 392,64Q440,34 486,60Q530,40 570,62Q606,46 640,64V104Z" fill="#4b7a66"/>
    <rect y="98" width="640" height="262" fill="#3a8c5a"/>
    <path d="M0,130H640V168H0Z M0,214H640V270H0Z M0,330H640V360H0Z" fill="#338251"/>
    <path d="M0,132H640 M360,132L300,214H640" fill="none" stroke="#fff" stroke-width="4" opacity=".85"/>
    <rect x="430" y="62" width="150" height="72" fill="url(#${id}n)"/>
    <path d="M430,134V62H580V134" fill="none" stroke="#fff" stroke-width="6"/>
    <g transform="translate(120,150) scale(.42)">${figure(AWAY, RIVALS[1], 'far')}</g>
    <g transform="translate(226,140) scale(.36)">${figure(HOME, ROSTER[21], 'far')}</g>
    <g class="ball"><circle r="12" fill="#fff" stroke="#1b2136" stroke-width="1.5"/><path d="M0,-5L5,-1L3,5H-3L-5,-1Z" fill="#1b2136"/></g>
    ${figure(HOME, ROSTER[clip.shows], 'main', number)}
    ${front}
  </svg>`;
}

const mix = (a, b, k) => a + (b - a) * Math.min(1, Math.max(0, k));

// Draw one moment of a clip. t runs 0 to 1. Held clips hide the number first and,
// except for the crowded one, show it clearly after the halfway point.
function pose(svg, clip, t) {
  const set = (sel, value, root = svg) => root.querySelector(sel)?.setAttribute('transform', value);
  const stride = Math.sin(t * Math.PI * 8);
  const x = mix(290, 330, t);
  const y = 236 - Math.abs(stride) * 5;
  const run = (sel) => {
    const g = svg.querySelector(sel);
    if (!g) return;
    const lift = (k) => { const s = 1 - 0.26 * Math.max(0, k); return `translate(0,${18 * (1 - s)}) scale(1,${s})`; };
    set('.legL', lift(stride), g);
    set('.legR', lift(-stride), g);
    set('.armL', `rotate(${stride * 14},-52,-72)`, g);
    set('.armR', `rotate(${stride * 14},52,-72)`, g);
    set('.swing', `rotate(${stride * 9},0,-150)`, g);
  };
  set('.main', `translate(${x},${y}) scale(1.15)`);
  run('.main');

  const clear = mix(0, 1, (t - 0.45) / 0.13);
  if (clip.held === 'fold') {
    svg.querySelector('.fold').setAttribute('opacity', 1 - clear);
    set('.num', `translate(${mix(11, 0, clear)},0)`);
  }
  if (clip.held === 'blur') {
    svg.querySelector('feGaussianBlur').setAttribute('stdDeviation', `${mix(7, 0, clear)} ${mix(2.5, 0, clear)}`);
  }
  if (clip.held === 'arm') {
    set('.rivalA', `translate(${x + mix(50, 235, (t - 0.45) / 0.3)},${y + 14}) scale(1.15)`);
    run('.rivalA');
  }
  if (clip.held === 'crowd') {
    set('.rivalA', `translate(${x - 34 + stride * 5},${y + 12}) scale(1.15)`);
    set('.rivalB', `translate(${x + 42 - stride * 5},${y + 18}) scale(1.15)`);
    run('.rivalA');
    run('.rivalB');
  }
  const shot = clip.kind === 'Goal' ? mix(0, 1, (t - 0.55) / 0.3) : 0;
  const scale = mix(1, 0.5, shot);
  set('.ball', `translate(${mix(x + 62, 505, shot)},${mix(322, 104, shot)}) scale(${scale}) rotate(${t * 900})`);
}

function shirt(number, size = 118) {
  return `<svg class="shirt" width="${size}" viewBox="-70 -114 140 116" aria-hidden="true"><path d="${SHIRT}" fill="${HOME.kit}"/><path d="M22,-103 L38,-108 L65,-74 L48,-59 L38,-71 L36,-4 L24,-4Z" fill="${HOME.shade}" opacity=".55"/><text x="0" y="-35" text-anchor="middle" font-family="${NUM_FONT}" font-size="52" fill="#fff">${number}</text></svg>`;
}

/* ---------- Playback ---------- */

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let players = [];
let lastFrame = 0;

function mount(el, clip, { t = 0.8, playing = false, onEnd, onDraw } = {}) {
  const svg = el.querySelector('svg.scene');
  const player = { t, playing, rate: 1, onEnd, draw() { pose(svg, clip, this.t); onDraw?.(this.t); } };
  player.draw();
  players.push(player);
  return player;
}

function tick(now) {
  const dt = Math.min(50, now - lastFrame);
  lastFrame = now;
  for (const p of [...players]) {
    if (!p.playing) continue;
    p.t += (dt / 4200) * p.rate;
    if (p.t >= 1) {
      if (p.onEnd) { p.playing = false; p.onEnd(); continue; }
      p.t %= 1;
    }
    p.draw();
  }
  requestAnimationFrame(tick);
}

/* ---------- State ---------- */

let S;
let undoTo = null;
let checkPlayer = null;

function fresh() {
  return {
    step: 1,
    match: Object.fromEntries(CLIPS.map((c) => [c.id, c.held ? null : c.guess])), // number, 'out', or null while held
    reportedBy: {},
    toCheck: CLIPS.filter((c) => c.held).map((c) => c.id),
    current: null,
    sent: false,
    family: 14,
    playingIndex: -1,
    avatar: Object.fromEntries(NUMBERS.map((n, i) => [n, AVATARS[i % AVATARS.length]])),
  };
}

const waiting = () => S.toCheck.filter((id) => S.match[id] === null);
const reelOf = (n) => CLIPS.filter((c) => S.match[c.id] === n);

// A cover needs a confirmed kid and a readable number. Otherwise there is no cover clip.
function coverOf(n) {
  const usable = reelOf(n).filter((c) => !c.unreadable);
  const score = (c) => (c.held ? 0 : 2) + (c.kind === 'Goal' ? 1 : 0);
  return usable.sort((a, b) => score(b) - score(a))[0] ?? null;
}

function remember() { undoTo = structuredClone(S); }

function decide(id, answer) {
  remember();
  const wasReported = S.reportedBy[id];
  S.match[id] = answer;
  delete S.reportedBy[id];
  S.current = null;
  const where = answer === 'out' ? 'Left out of every personal reel.' : `Added to ${first(answer)}’s reel.`;
  if (!waiting().length) S.step = 2;
  render();
  say(wasReported && S.sent ? `${where} Families see the fix, with no second notification.` : where);
}

function report(id) {
  remember();
  S.reportedBy[id] = S.family;
  S.match[id] = null;
  S.toCheck = [id, ...S.toCheck.filter((x) => x !== id)];
  S.current = id;
  S.playingIndex = -1;
  render();
  say(`Removed from ${first(S.family)}’s reel.`);
}

/* ---------- Views ---------- */

const main = document.querySelector('main');

function viewCheck() {
  const queue = waiting();
  const id = queue.includes(S.current) ? S.current : queue[0];
  const cards = S.toCheck.map((x) => {
    const m = S.match[x];
    const state = m === null ? 'wait' : m === 'out' ? 'gone' : 'done';
    const text = m === null ? 'waiting' : m === 'out' ? 'left out' : `matched to number ${m}`;
    return `<li class="card ${state}${x === id ? ' now' : ''}"><span class="sr">${clipById[x].kind} at ${clipById[x].at}, ${text}</span><span aria-hidden="true">${typeof m === 'number' ? m : ''}</span></li>`;
  }).join('');

  if (!id) {
    main.innerHTML = `<section class="empty"><ol class="cards">${cards}</ol><h1>Every clip is checked</h1>
      <p>If a parent says a clip is not their kid, it comes back here.</p>
      <button class="primary" data-act="step" data-to="2">See the covers</button></section>`;
    return;
  }

  const clip = clipById[id];
  const reporter = S.reportedBy[id];
  const options = [clip.guess, ...NUMBERS.filter((n) => isLookAlike(n, clip.guess))];
  const rest = NUMBERS.filter((n) => !options.includes(n));
  main.innerHTML = `<section class="check">
    <div class="footage">
      ${scene(clip)}
      <div class="controls">
        <button data-act="play" aria-pressed="${!calm}">${calm ? 'Play' : 'Pause'}</button>
        <button data-act="slow" aria-pressed="false">Slow motion</button>
        <input type="range" min="0" max="1000" value="100" aria-label="Move through the clip">
        <span>${clip.kind}, ${clip.at}</span>
      </div>
    </div>
    <div class="question">
      <ol class="cards">${cards}</ol>
      <h1>Who is this?</h1>
      <p class="why">${reporter ? `${first(reporter)}’s family says this is not ${first(reporter)}.` : clip.why}</p>
      <div class="shirts">
        ${options.map((n) => `<button class="pick" data-act="pick" data-n="${n}">${shirt(n)}<b>${ROSTER[n].name}</b><small>${n === reporter ? 'Family said no' : n === clip.guess && !reporter ? 'Our guess' : '&nbsp;'}</small></button>`).join('')}
      </div>
      <div class="other">
        <button data-act="more" aria-expanded="false">Someone else</button>
        <button data-act="out">Can’t tell, leave it out</button>
      </div>
      <div class="rest" hidden>${rest.map((n) => `<button data-act="pick" data-n="${n}">${n} ${first(n)}</button>`).join('')}</div>
      <p class="note">Clips you don’t check stay out of personal reels. The recap still goes out on time.</p>
      <button class="plain" data-act="step" data-to="2">Skip the rest and see covers</button>
    </div>
  </section>`;

  const slider = main.querySelector('input[type=range]');
  checkPlayer = mount(main.querySelector('.footage'), clip, {
    t: 0.1, playing: !calm, onDraw: (t) => { slider.value = Math.round(t * 1000); },
  });
  slider.addEventListener('input', () => {
    checkPlayer.playing = false;
    checkPlayer.t = slider.value / 1000;
    checkPlayer.draw();
    setPlayLabel();
  });
}

function setPlayLabel() {
  const b = main.querySelector('[data-act=play]');
  b.textContent = checkPlayer.playing ? 'Pause' : 'Play';
  b.setAttribute('aria-pressed', checkPlayer.playing);
}

// No confirmed clip means the family's avatar with the kid's number, never a guess.
const avatarCard = (n) => avatarSVG(S.avatar[n], n);

function viewCovers() {
  const left = waiting().length;
  const out = CLIPS.filter((c) => S.match[c.id] === 'out').length;
  const auto = CLIPS.filter((c) => !c.held).length;
  const facts = [`${plural(auto, 'clip')} matched with a clear number.`];
  const checked = S.toCheck.length - left;
  if (checked) facts.push(`You checked ${checked}${out ? ` and left ${out} out` : ''}.`);
  if (left) facts.push(`${plural(left, 'clip')} not checked, so ${left === 1 ? 'it stays' : 'they stay'} out of personal reels.`);
  main.innerHTML = `<section class="covers">
    <div class="covers-head">
      <div><h1>${S.sent ? `Sent to ${NUMBERS.length} families` : `What ${NUMBERS.length} families will see`}</h1><p>${facts.join(' ')}</p></div>
      <div class="covers-actions">
        ${left ? `<button data-act="step" data-to="1">Check ${plural(left, 'clip')}</button>` : ''}
        ${S.sent ? `<button class="primary" data-act="step" data-to="3">Open as a parent</button>` : `<button class="primary" data-act="send">Send to ${NUMBERS.length} families</button>`}
      </div>
    </div>
    <ul class="wall">
      ${NUMBERS.map((n) => {
        const c = coverOf(n);
        const count = reelOf(n).length;
        return `<li><div class="cover" data-n="${n}">${c ? scene(c, { crop: true }) : avatarCard(n)}</div>
          <b>${ROSTER[n].name}</b><small>${c ? plural(count, 'clip') : 'No clear clip, so an avatar'}</small></li>`;
      }).join('')}
    </ul>
  </section>`;
  for (const n of NUMBERS) {
    const c = coverOf(n);
    if (c) mount(main.querySelector(`.cover[data-n="${n}"]`), c);
  }
}

function viewParent() {
  if (!S.sent) {
    main.innerHTML = `<section class="empty"><h1>Nothing sent yet</h1><p>Parents see reels after ${COACH} sends them.</p>
      <button class="primary" data-act="step" data-to="2">Go to covers</button></section>`;
    return;
  }
  const n = S.family;
  const cover = coverOf(n);
  const reel = [...reelOf(n)].sort((a, b) => (b === cover) - (a === cover));
  const playing = reel[S.playingIndex];
  const removed = Object.keys(S.reportedBy).filter((id) => S.reportedBy[id] === n);
  main.innerHTML = `<section class="parent">
    <div class="phone">
      <h1>${first(n)}’s reel</h1>
      <div class="screen">
        ${playing ? scene(playing, { crop: true }) : cover ? scene(cover, { crop: true }) : avatarCard(n)}
        ${reel.length && !playing ? '<button class="primary" data-act="watch">Play reel</button>' : ''}
      </div>
      ${removed.length ? `<p class="removed">${plural(removed.length, 'clip')} removed. ${COACH} will check ${removed.length === 1 ? 'it' : 'them'} again.</p>` : ''}
      ${reel.length ? `<ul class="clips">${reel.map((c, i) => `<li${c === playing ? ' class="on"' : ''}>
          <div class="thumb" data-id="${c.id}">${scene(c, { crop: true })}</div>
          <span><b>${c.kind}</b><small>${c.at}</small></span>
          <button data-act="report" data-id="${c.id}" aria-label="${c.kind} at ${c.at} is not my kid">Not my kid</button></li>`).join('')}</ul>`
        : `<p class="none">No clear clip of ${first(n)} this week, so the cover is an avatar.</p>
          <div class="picker"><b>Pick ${first(n)}’s avatar</b><div>${AVATARS.map((a) => `<button data-act="avatar" data-kind="${a}" aria-pressed="${a === S.avatar[n]}">${avatarSVG(a, n)}</button>`).join('')}</div></div>`}
    </div>
    <div class="families">
      <h2>See it as another family</h2>
      <div>${NUMBERS.map((k) => `<button data-act="family" data-n="${k}" aria-pressed="${k === n}">${shirt(k, 54)}<span>${first(k)}</span></button>`).join('')}</div>
      ${waiting().length ? `<button class="primary" data-act="step" data-to="1">Back to ${COACH}: ${plural(waiting().length, 'clip')} to check</button>` : ''}
    </div>
  </section>`;
  const shown = playing ?? cover;
  if (shown) {
    mount(main.querySelector('.screen'), shown, playing ? {
      t: 0, playing: true, onEnd: () => { S.playingIndex = S.playingIndex + 1 < reel.length ? S.playingIndex + 1 : -1; render(); },
    } : {});
  }
  reel.forEach((c) => mount(main.querySelector(`.thumb[data-id="${c.id}"]`), c));
}

function render() {
  players = [];
  checkPlayer = null;
  [viewCheck, viewCovers, viewParent][S.step - 1]();
  document.querySelectorAll('nav button').forEach((b) => {
    if (Number(b.dataset.to) === S.step) b.setAttribute('aria-current', 'step');
    else b.removeAttribute('aria-current');
  });
  const badge = document.querySelector('#badge');
  badge.textContent = waiting().length || '';
  badge.hidden = !waiting().length;
}

/* ---------- Messages and events ---------- */

const toast = document.querySelector('#toast');
let toastTimer;
function say(text) {
  toast.querySelector('span').textContent = text;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 7000);
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const act = b.dataset.act;
  const clipNow = () => { const q = waiting(); return q.includes(S.current) ? S.current : q[0]; };
  if (act === 'step') { S.step = Number(b.dataset.to); S.playingIndex = -1; render(); scrollTo(0, 0); }
  if (act === 'pick') decide(clipNow(), Number(b.dataset.n));
  if (act === 'out') decide(clipNow(), 'out');
  if (act === 'more') {
    const rest = main.querySelector('.rest');
    rest.hidden = !rest.hidden;
    b.setAttribute('aria-expanded', !rest.hidden);
  }
  if (act === 'play') { checkPlayer.playing = !checkPlayer.playing; setPlayLabel(); }
  if (act === 'slow') {
    checkPlayer.rate = checkPlayer.rate === 1 ? 0.35 : 1;
    b.setAttribute('aria-pressed', checkPlayer.rate !== 1);
  }
  if (act === 'send') { S.sent = true; render(); say(`Sent to ${NUMBERS.length} families.`); undoTo = null; }
  if (act === 'family') { S.family = Number(b.dataset.n); S.playingIndex = -1; render(); }
  if (act === 'avatar') { S.avatar[S.family] = b.dataset.kind; render(); }
  if (act === 'watch') { S.playingIndex = 0; render(); }
  if (act === 'report') report(b.dataset.id);
  if (act === 'undo' && undoTo) { S = undoTo; undoTo = null; toast.classList.remove('show'); render(); }
  if (act === 'reset') { S = fresh(); undoTo = null; toast.classList.remove('show'); render(); scrollTo(0, 0); }
  toast.querySelector('button').hidden = !undoTo;
});

S = fresh();
render();
requestAnimationFrame(tick);
