// The recurring cast. face('Uma', { hat, glasses, coat }) -> SVG markup.
const cast = {
  Uma:  { skin: '#8d5538', hair: '#241512', style: 'bun' },
  Max:  { skin: '#f3c49c', hair: '#d9772b', style: 'spike' },
  Bea:  { skin: '#e9b48a', hair: '#5b3420', style: 'long' },
  Gus:  { skin: '#f6cfb2', hair: '#8f8f8f', style: 'beard' },
  Ivy:  { skin: '#d79a6b', hair: '#17181c', style: 'bob' },
  Theo: { skin: '#5e3824', hair: '#17100d', style: 'short' },
};
export const people = Object.keys(cast);
export const coats = { red: '#d8351d', blue: '#2f62e0', green: '#27814a', yellow: '#f0b400' };

const back = {
  long: h => `<path d="M22 46Q20 14 50 14T78 46V80H22Z" fill="${h}"/>`,
  bob: h => `<path d="M23 44Q22 15 50 15T77 44V64H23Z" fill="${h}"/>`,
  bun: h => `<circle cx="50" cy="13" r="10" fill="${h}"/>`,
};
const front = {
  long: h => `<path d="M28 42Q30 20 50 20T72 42Q58 36 52 26Q44 38 28 42Z" fill="${h}"/>`,
  bob: h => `<path d="M27 42Q28 18 50 18T73 42V36H27Z" fill="${h}"/>`,
  bun: h => `<path d="M27 42Q28 19 50 19T73 42Q64 29 50 29T27 42Z" fill="${h}"/>`,
  spike: h => `<path d="M27 40L25 24L35 27L39 13L49 23L58 11L63 25L75 21L73 40Q62 31 50 31T27 40Z" fill="${h}"/>`,
  short: h => `<path d="M27 42Q26 18 50 18T73 42Q70 30 50 30T27 42Z" fill="${h}"/>`,
  beard: h => `<path d="M27 48Q28 76 50 78T73 48Q70 58 60 57Q50 53 40 57Q30 58 27 48Z" fill="${h}"/><path d="M27 40Q29 27 36 24L32 42ZM73 40Q71 27 64 24L68 42Z" fill="${h}"/>`,
};
export function face(who, { hat, glasses, coat = 'yellow' } = {}) {
  const p = cast[who], c = coats[coat];
  return `<svg class="face" viewBox="0 0 100 100" aria-hidden="true">
    ${(back[p.style] || (() => ''))(p.hair)}
    <path d="M10 102Q12 78 38 76H62Q88 78 90 102Z" fill="${c}"/><path d="M62 76Q88 78 90 102H70Q72 86 62 76Z" fill="#000" opacity=".16"/>
    <path d="M42 66H58V78Q50 86 42 78Z" fill="${p.skin}"/><path d="M42 70Q50 78 58 70V74Q50 82 42 74Z" fill="#000" opacity=".18"/>
    <ellipse cx="50" cy="46" rx="23" ry="26" fill="${p.skin}"/>
    ${front[p.style](p.hair)}
    <circle cx="41" cy="46" r="3" fill="#1c1a17"/><circle cx="59" cy="46" r="3" fill="#1c1a17"/>
    <path d="M43 60Q50 66 57 60" stroke="#1c1a17" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    ${glasses ? '<g fill="#fff" fill-opacity=".45" stroke="#1c1a17" stroke-width="3"><circle cx="40" cy="46" r="8.5"/><circle cx="60" cy="46" r="8.5"/><path d="M48.500 45H51.500M31 44L27 42M69 44L73 42"/></g>' : ''}
    ${hat ? '<path d="M30 28Q29 5 50 5T70 28Z" fill="#3a2a63"/><path d="M30 28L30.500 21H69.500L70 28Z" fill="#ffc629"/><rect x="17" y="27" width="66" height="7" rx="3.500" fill="#3a2a63"/>' : ''}
  </svg>`;
}
