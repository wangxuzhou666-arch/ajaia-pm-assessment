// Cartoon avatars a family can pick. Used as the cover when there is no confirmed clip.

const AVATARS = ['fox', 'bear', 'owl', 'cat'];

const AVATAR_ART = {
  fox: { back: '#cfe3f1', head: `
    <path d="M56,54L50,12L86,34Z M144,54L150,12L114,34Z" fill="#e8772e"/>
    <path d="M59,42L57,24L73,34Z M141,42L143,24L127,34Z" fill="#7a3413"/>
    <path d="M50,60Q50,28 100,28Q150,28 150,60Q146,92 100,110Q54,92 50,60Z" fill="#e8772e"/>
    <path d="M54,74Q82,70 100,90Q118,70 146,74Q134,98 100,110Q66,98 54,74Z" fill="#fff"/>` },
  bear: { back: '#ffe490', head: `
    <circle cx="62" cy="34" r="17" fill="#8a5a36"/><circle cx="138" cy="34" r="17" fill="#8a5a36"/>
    <circle cx="62" cy="34" r="8" fill="#d9a87c"/><circle cx="138" cy="34" r="8" fill="#d9a87c"/>
    <ellipse cx="100" cy="66" rx="50" ry="44" fill="#8a5a36"/><ellipse cx="100" cy="86" rx="24" ry="17" fill="#e6bf98"/>` },
  owl: { back: '#dcd7f2', head: `
    <path d="M54,22L78,34H122L146,22Q154,60 146,84Q132,110 100,110Q68,110 54,84Q46,60 54,22Z" fill="#5b4b8a"/>
    <circle cx="80" cy="64" r="20" fill="#fff"/><circle cx="120" cy="64" r="20" fill="#fff"/>` },
  cat: { back: '#cfeadb', head: `
    <path d="M54,56L54,14L84,32Z M146,56L146,14L116,32Z" fill="#5a6577"/>
    <ellipse cx="100" cy="66" rx="50" ry="43" fill="#5a6577"/>
    <path d="M100,24V44M86,26L89,42M114,26L111,42" stroke="#3a4252" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="100" cy="86" rx="20" ry="14" fill="#e9edf2"/>` },
};

function avatarSVG(kind, tag) {
  const art = AVATAR_ART[kind];
  return `<svg class="avatar" viewBox="0 0 200 160" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${kind} avatar, ${tag}">
    <rect width="200" height="160" fill="${art.back}"/>
    <path d="M36,160Q40,116 78,108L100,118L122,108Q160,116 164,160Z" fill="#1f3fb8"/>
    ${art.head}
    <circle cx="80" cy="65" r="7" fill="#1b2136"/><circle cx="120" cy="65" r="7" fill="#1b2136"/>
    <circle cx="82.5" cy="62.5" r="2.4" fill="#fff"/><circle cx="122.5" cy="62.5" r="2.4" fill="#fff"/>
    ${kind === 'owl' ? '<path d="M100,74L92,84L100,94L108,84Z" fill="#f2a62b"/>' : '<ellipse cx="100" cy="80" rx="7" ry="5" fill="#1b2136"/><path d="M90,91Q100,100 110,91" fill="none" stroke="#1b2136" stroke-width="3.5" stroke-linecap="round"/>'}
    <text x="100" y="150" text-anchor="middle" font-family="Graduate, Rockwell, serif" font-size="${String(tag).length > 2 ? 20 : 30}" fill="#fff">${tag}</text>
  </svg>`;
}
