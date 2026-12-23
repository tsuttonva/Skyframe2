// The faces of the game. dog('husky', { hat, glasses, bandana }) -> SVG markup.
// Every dog is drawn face-on in a 100 x 100 box from a few shared shapes.
const NOSE = '#1b1716';
export const bandanas = { red: '#d8351d', blue: '#2f62e0', green: '#27814a', yellow: '#f0b400' };

const flip = s => `<g transform="translate(100 0) scale(-1 1)">${s}</g>`;
const both = s => s + flip(s);
const p = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const e = (cx, cy, rx, ry, fill, more = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" ${more}/>`;

// Ears. up: pricked, bat: big and round-tipped, tall: narrow, drop: long and hanging, fold: folded forward, puff: poodle
const ears = {
  up: (c, inner) => both(p('M25 38Q19 16 24 3Q39 9 47 24Z', c) + p('M29 31Q25 18 27 10Q35 15 40 24Z', inner)),
  bat: (c, inner) => both(p('M24 40Q8 20 15 5Q21 -1 30 6Q41 14 45 25Z', c) + p('M26 33Q14 18 19 9Q24 6 30 13Q36 19 38 26Z', inner)),
  tall: (c, inner) => both(p('M30 32Q25 12 31 -1Q43 8 46 24Z', c) + p('M33 27Q30 14 33 7Q39 13 41 23Z', inner)),
  drop: c => both(p('M33 24Q15 22 12 42Q8 68 17 76Q28 78 30 58Q31 42 38 30Z', c)),
  long: c => both(p('M34 25Q14 24 11 48Q6 80 14 88Q27 92 30 66Q31 44 38 31Z', c)),
  fold: c => both(p('M41 20Q22 13 17 26Q14 38 20 47Q30 44 34 34Z', c)),
  tip: (c, inner) => both(p('M25 36Q18 20 21 9L45 22Z', c) + p('M21 9Q12 14 14 24Q24 26 33 16Z', inner)),
  puff: c => both(e(20, 46, 12, 19, c) + e(17, 58, 10, 13, c)),
};
const inFront = ['drop', 'long', 'fold', 'puff'];

const breeds = {
  shepherd: { name: 'German shepherd', ear: ['up', '#3a2b22', '#b98a63'], coat: '#c98f4e', muzzle: '#2b211d', eye: '#5a3312',
    mark: p('M27 38Q29 17 50 17T73 38Q63 31 58 40L55 50H45L42 40Q37 31 27 38Z', '#3a2b22') + p('M40 47H60L63 60H37Z', '#2b211d') },
  redbone: { name: 'redbone hound', ear: ['long', '#7f2f18'], coat: '#ab4526', muzzle: '#b9552f', eye: '#c98a2b', brow: '#8d371d' },
  husky: { name: 'Siberian husky', ear: ['up', '#4c5663', '#f1d9d2'], coat: '#f7f7f5', muzzle: '#fff', eye: '#2f9be8',
    mark: p('M25 46Q23 17 50 17T75 46Q71 33 61 35Q54 37 52 50H48Q46 37 39 35Q29 33 25 46Z', '#4c5663') },
  doberman: { name: 'Doberman', ear: ['tall', '#201c1d', '#8c5a43'], coat: '#262122', muzzle: '#a65a2a', eye: '#8a4b1c', narrow: true,
    mark: e(41, 35, 3.6, 2.4, '#a65a2a') + e(59, 35, 3.6, 2.4, '#a65a2a') + p('M43 44H57L55 53H45Z', '#262122') },
  poodle: { name: 'poodle', ear: ['puff', '#e4d8c6'], coat: '#f6efe3', muzzle: '#fbf7ef', eye: '#33231a', narrow: true,
    top: [[38, 21, 11], [62, 21, 11], [50, 14, 13], [50, 24, 12]].map(([x, y, r]) => e(x, y, r, r, '#efe5d5')).join('') + e(46, 12, 6, 5, '#fbf7ef') },
  basset: { name: 'basset hound', ear: ['long', '#7a4022'], coat: '#a9602f', muzzle: '#fff8ee', eye: '#4a2a17', sad: true, wide: true,
    mark: p('M46 17H54Q53 32 58 50H42Q47 32 46 17Z', '#fff8ee') },
  golden: { name: 'golden retriever', ear: ['drop', '#c98a35'], coat: '#e6b15c', muzzle: '#f4d196', eye: '#3f2614', tongue: true },
  dalmatian: { name: 'Dalmatian', ear: ['drop', '#1f1c1c'], coat: '#fbfbf9', muzzle: '#fff', eye: '#3a2418',
    mark: e(37, 27, 4, 3.4, '#1f1c1c') + e(58, 24, 3.4, 4, '#1f1c1c') + e(68, 36, 3, 3.6, '#1f1c1c') + e(48, 33, 2.4, 2.4, '#1f1c1c') + e(32, 53, 2.6, 3, '#1f1c1c') + e(67, 56, 3, 2.6, '#1f1c1c'), dots: true },
  boston: { name: 'Boston terrier', ear: ['tall', '#1f1b1d', '#d79f94'], coat: '#262124', muzzle: '#fff', eye: '#2a1a12', big: true, wide: true,
    mark: p('M46 17H54L57 50H43Z', '#fff') },
  corgi: { name: 'corgi', ear: ['bat', '#d6812f', '#f6cfb0'], coat: '#e2923d', muzzle: '#fff', eye: '#3a2316', tongue: true,
    mark: p('M46 17H54Q53 33 60 50H40Q47 33 46 17Z', '#fff') },
  boxer: { name: 'boxer', ear: ['fold', '#8f5428'], coat: '#c98445', muzzle: '#2c2220', eye: '#3a2214', wide: true, brow: '#a86a34',
    mark: p('M47 17H53L55 46H45Z', '#fff') + p('M38 48Q50 40 62 48V56H38Z', '#2c2220') },
  beagle: { name: 'beagle', ear: ['drop', '#8a4a22'], coat: '#bd7437', muzzle: '#fff', eye: '#3a2213',
    mark: p('M47 17H53Q52 34 59 50H41Q48 34 47 17Z', '#fff') },
  pug: { name: 'pug', ear: ['fold', '#2a2322'], coat: '#e3c093', muzzle: '#2f2725', eye: '#241712', big: true, wide: true,
    mark: p('M36 52Q42 43 50 43T64 52L62 60H38Z', '#2f2725') + '<path d="M42 27Q50 32 58 27M44 33Q50 37 56 33" stroke="#b18d62" stroke-width="2.2" fill="none" stroke-linecap="round"/>' },
  dachshund: { name: 'dachshund', ear: ['long', '#6b2d17'], coat: '#94431f', muzzle: '#a8552b', eye: '#2e1a10', narrow: true, brow: '#b8693a' },
  collie: { name: 'border collie', ear: ['tip', '#1d1b1f', '#34303a'], coat: '#242126', muzzle: '#fff', eye: '#6b3f1c', tongue: true,
    mark: p('M45 17H55Q54 33 60 50H40Q46 33 45 17Z', '#fff') },
};
export const breedName = b => breeds[b].name;
export const allBreeds = Object.keys(breeds);

const packs = [
  ['shepherd', 'redbone', 'husky'], ['doberman', 'poodle', 'basset'], ['corgi', 'golden', 'boston'],
  ['beagle', 'dalmatian', 'boxer'], ['pug', 'collie', 'dachshund'],
];
// Today's dogs, as many as asked for: the day's three, then a guest or two from tomorrow's.
export const pack = (day, n = 3) => [...packs[(day - 1) % packs.length], ...packs[day % packs.length]].slice(0, n);

export function dog(breed, { hat, glasses, bandana = 'red' } = {}) {
  const b = breeds[breed], [ear, ...earColors] = b.ear;
  const earArt = ears[ear](...earColors), front = inFront.includes(ear);
  const jaw = b.wide ? 27 : b.narrow ? 20 : 24, mw = b.wide ? 18 : b.narrow ? 12.5 : 15;
  const dark = ['#2b211d', '#2c2220', '#2f2725'].includes(b.muzzle), r = b.big ? 5.4 : 4.3;
  const eye = e(38.500, 42, r, b.sad ? r - .6 : r, b.eye) + e(38.500, 42, r * .55, r * .55, '#100c0b') + e(40, 40.400, 1.300, 1.300, '#fff');
  return `<svg class="face" viewBox="0 -4 100 104" aria-hidden="true">
    ${front ? '' : earArt}
    ${p('M22 102Q23 78 38 72H62Q77 78 78 102Z', b.coat)}${p('M60 72Q77 78 78 102H63Q68 86 60 72Z', '#000', 'opacity=".14"')}
    ${p(`M50 16Q74 16 75 40Q75 52 ${50 + jaw - 4} 60Q62 74 50 74T${50 - jaw + 4} 60Q25 52 25 40Q26 16 50 16Z`, b.coat)}
    ${b.mark || ''}
    ${b.brow ? both(e(39, 34, 4.5, 2, b.brow)) : ''}
    ${b.tongue ? p('M44 66H56V74Q56 81 50 81T44 74Z', '#ef7f8d') + p('M49.300 67H50.700V76H49.300Z', '#cf5a6b') : ''}
    ${e(50 - mw * .46, 61, mw * .62, 9.500, b.muzzle)}${e(50 + mw * .46, 61, mw * .62, 9.500, b.muzzle)}${e(50, 55, mw * .72, 8, b.muzzle)}
    ${b.dots ? both(e(42, 63, 1.100, 1.100, '#1f1c1c') + e(45, 66, 1, 1, '#1f1c1c')) : ''}
    <path d="M50 57V63M50 63Q46 69 40 65M50 63Q54 69 60 65" stroke="${dark ? '#6d5a52' : '#3a2b26'}" stroke-width="2" fill="none" stroke-linecap="round"/>
    ${p('M42.500 51Q50 46.500 57.500 51Q58 56 50 59Q42 56 42.500 51Z', NOSE)}${e(47, 51.300, 2.200, 1.100, '#fff', 'opacity=".45"')}
    ${b.coat === '#262122' || b.coat === '#262124' || b.coat === '#242126' ? both(e(38.500, 42, r + 1.500, r + 1.300, '#5b5055')) : b.big ? both(e(38.500, 42, r + 1.300, r + 1.300, '#fff')) : ''}
    ${both(eye)}
    ${b.sad ? both(p('M32 40Q38 34 46 39L45 41Q38 38 33 42Z', '#8a4b24') + `<path d="M34 46.500Q38.500 49.500 43 46.500" stroke="#d98b78" stroke-width="1.800" fill="none"/>`) : ''}
    ${b.top || ''}
    ${front ? earArt : ''}
    ${p('M28 80Q50 90 72 80L70 86Q61 90 57 91L50 102L43 91Q39 90 30 86Z', bandanas[bandana])}${p('M50 85.500Q62 85 72 80L70 86Q61 90 57 91L50 102Z', '#000', 'opacity=".16"')}
    ${glasses ? '<g fill="#fff" fill-opacity=".35" stroke="#1c1a17" stroke-width="3"><circle cx="38.500" cy="42" r="9"/><circle cx="61.500" cy="42" r="9"/><path d="M47.500 41H52.500"/></g>' : ''}
    ${hat ? '<path d="M33 20Q32 -2 50 -2T67 20Z" fill="#3a2a63"/><path d="M33 20L33.500 13H66.500L67 20Z" fill="#ffc629"/><rect x="22" y="19" width="56" height="6.500" rx="3.200" fill="#3a2a63"/>' : ''}
  </svg>`;
}
