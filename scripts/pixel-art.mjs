// Original, reproducible pixel illustrations drawn in code. No game art or external image inputs.
const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
const rgb=c=>'#'+c.map(v=>Math.max(0,Math.min(255,v)).toString(16).padStart(2,'0')).join('');
const hash=(x,y)=>{const n=Math.sin(x*31.7+y*83.9)*48731.5;return n-Math.floor(n)};
class Pixels{
 constructor(){this.p=Array.from({length:64},()=>Array(64).fill(null))}
 put(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&x<64&&y>=0&&y<64)this.p[y][x]=c}
 rect(x,y,w,h,c){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)this.put(i,j,c)}
 poly(points,c){for(let y=0;y<64;y++)for(let x=0;x<64;x++){let inside=false;for(let i=0,j=points.length-1;i<points.length;j=i++){const[a,b]=points[i],[d,e]=points[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)inside=!inside}if(inside)this.put(x,y,typeof c==='function'?c(x,y):c)}}
 oval(cx,cy,rx,ry,light,dark){for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++){const dx=(x-cx)/rx,dy=(y-cy)/ry;if(dx*dx+dy*dy<=1){const f=Math.max(0,Math.min(1,.36+dx*.18+dy*.28+(hash(x,y)-.5)*.15));this.put(x,y,Array.isArray(light)?rgb(mix(light,dark,f)):light)}}}
 line(points,color,width=1){for(let i=1;i<points.length;i++){const[a,b]=points[i-1],[c,d]=points[i],steps=Math.ceil(Math.hypot(c-a,d-b)*2);for(let n=0;n<=steps;n++)this.rect(Math.round(a+(c-a)*n/steps),Math.round(b+(d-b)*n/steps),width,width,color)}}
 curve(a,b,c,d,col,width=1){const ps=[];for(let i=0;i<=60;i++){const t=i/60,q=1-t;ps.push([q*q*q*a[0]+3*q*q*t*b[0]+3*q*t*t*c[0]+t*t*t*d[0],q*q*q*a[1]+3*q*q*t*b[1]+3*q*t*t*c[1]+t*t*t*d[1]])}this.line(ps,col,width)}
 svg(){let body='';for(let y=0;y<64;y++)for(let x=0;x<64;){const c=this.p[y][x];let end=x+1;while(end<64&&this.p[y][end]===c)end++;if(c)body+=`<path fill="${c}" d="M${x} ${y}h${end-x}v1H${x}z"/>`;x=end}return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" shape-rendering="crispEdges">${body}</svg>`}
}

const OUTLINE = '#0a0c10';
const ACCENT = '#ff8a1f';
const VEST_DARK = '#3c4450', VEST_LIGHT = '#566070';

// A thick limb: a line drawn with an outline underneath.
function limb(p, points, color, width) {
  const half = Math.floor(width / 2);
  const shifted = points.map(([x, y]) => [x - half, y - half]);
  p.line(shifted.map(([x, y]) => [x - 1, y - 1]), OUTLINE, width + 2);
  p.line(shifted, color, width);
}
// An outlined block.
function block(p, x, y, w, h, color) {
  p.rect(x - 1, y - 1, w + 2, h + 2, OUTLINE);
  p.rect(x, y, w, h, color);
}
function face(p, x, y, mood) {
  if (mood === 'hurt') {
    for (const dx of [0, 5]) { p.line([[x - 1 + dx, y], [x + 1 + dx, y + 2]], OUTLINE); p.line([[x + 1 + dx, y], [x - 1 + dx, y + 2]], OUTLINE); }
  } else {
    p.rect(x, y + 1, 2, mood === 'smug' ? 1 : 2, OUTLINE);
    p.rect(x + 5, mood === 'smug' ? y : y + 1, 2, mood === 'smug' ? 1 : 2, OUTLINE);
  }
}

// ---------------------------------------------------------------- Oryx
// Swept-back black hair and full beard, torn grey sleeveless hoodie, bare arms, brown leather
// harness with red straps, brown trousers with a knee wrap, bare shins and grey boots.
const ORYX = {
  skin: '#b57d55', shade: '#94603f', hair: '#17120f', hoodie: '#8b8f93', hoodieDark: '#6c7074',
  leather: '#5a3a2a', leatherDark: '#432b1f', strap: '#c8352b', wrap: '#bfa98d', boot: '#7c7a66', bootDark: '#5d5b4b',
};
function oryxHead(p, x, y, mood) {
  const c = ORYX;
  block(p, x - 6, y - 4, 13, 12, c.skin);
  // hair swept back, longer at the nape
  p.poly([[x - 8, y - 4], [x - 4, y - 9], [x + 5, y - 9], [x + 8, y - 5], [x + 3, y - 4], [x - 3, y - 3], [x - 4, y + 2], [x - 10, y + 3]], c.hair);
  p.rect(x - 4, y - 2, 2, 5, c.hair);
  // full beard and moustache
  p.rect(x - 3, y + 4, 11, 5, c.hair);
  p.rect(x - 1, y + 9, 8, 2, c.hair);
  p.rect(x + 1, y + 4, 5, 1, mood === 'smug' ? '#e8e2d0' : c.shade);
  p.rect(x, y - 1, 3, 1, c.hair); p.rect(x + 5, y - 1, 3, 1, c.hair);
  face(p, x, y, mood);
}
function oryxTorso(p, x, y, lean) {
  const c = ORYX;
  p.poly([[x - 14 + lean, y - 3], [x + 13 + lean, y - 3], [x + 8, y + 21], [x - 8, y + 21]], OUTLINE);
  p.poly([[x - 12 + lean, y - 2], [x + 12 + lean, y - 2], [x + 7, y + 20], [x - 7, y + 20]], c.hoodie);
  p.poly([[x - 9 + lean, y - 4], [x + 5 + lean, y - 4], [x + 8 + lean, y], [x - 11 + lean, y + 1]], c.hoodieDark);
  // ragged hem
  for (let i = -7; i < 8; i += 3) p.rect(x + i, y + 20, 2, 2, c.hoodie);
  p.rect(x - 1 + lean, y - 2, 6, 2, c.strap);
  p.rect(x - 7 + lean, y + 2, 15, 10, c.leather);
  p.rect(x - 7 + lean, y + 5, 15, 1, c.leatherDark); p.rect(x - 7 + lean, y + 9, 15, 1, c.leatherDark);
  p.line([[x - 8 + lean, y - 2], [x - 4 + lean, y + 3]], c.strap, 2); p.line([[x + 8 + lean, y - 2], [x + 5 + lean, y + 3]], c.strap, 2);
  p.rect(x - 1 + lean, y + 4, 3, 3, '#a9adb3');
  block(p, x - 8, y + 16, 16, 4, c.leatherDark);
  p.rect(x - 1, y + 17, 3, 2, '#a9adb3');
}
const ORYX_LOOK = {
  head: oryxHead, torso: oryxTorso,
  upper: [ORYX.shade, ORYX.skin], fore: [ORYX.shade, ORYX.skin], hand: ORYX.leatherDark,
  legs: [ORYX.leatherDark, ORYX.leather], armWidth: 8,
  armExtra(p, m, near) {
    // armband and leather bracer
    if (near) p.rect((m[0][0] + m[1][0]) / 2 - 4, (m[0][1] + m[1][1]) / 2 - 1, 8, 2, ORYX.hair);
    limb(p, [[(m[1][0] + m[2][0]) / 2, (m[1][1] + m[2][1]) / 2], m[2]], ORYX.leather, 6);
  },
  legExtra(p, m, near) {
    const [knee, foot] = [m[1], m[2]];
    const at = t => [knee[0] + (foot[0] - knee[0]) * t, knee[1] + (foot[1] - knee[1]) * t];
    if (near) limb(p, [knee, at(0.25)], ORYX.wrap, 8);
    limb(p, [at(0.6), foot], near ? ORYX.skin : ORYX.shade, 6);
  },
  boot: [ORYX.bootDark, ORYX.boot],
};

// ---------------------------------------------------------------- Sledge
// Navy-black hood and combat kit, a big gas mask with a round filter, a Union Jack on the shoulder,
// a vest full of pouches and a heavy black breaching hammer.
const SLEDGE = { suit: '#39404d', shade: '#2a303b', vest: '#20242c', pouch: '#353b47', edge: '#59627a', hood: '#2b313c', mask: '#161a20', lens: '#7fb6c9' };
function sledgeHead(p, x, y, mood) {
  const c = SLEDGE;
  // hood
  p.oval(x - 1, y - 1, 10, 11, OUTLINE);
  p.oval(x - 1, y - 1, 9, 10, c.hood);
  p.line([[x - 7, y - 7], [x - 2, y - 10], [x + 4, y - 9]], c.edge, 1);
  // face piece
  p.poly([[x - 3, y - 5], [x + 7, y - 4], [x + 10, y + 3], [x + 7, y + 8], [x - 1, y + 8], [x - 4, y + 2]], c.mask);
  p.line([[x - 3, y - 5], [x + 6, y - 4]], c.edge, 1);
  // two round lenses
  const glow = mood === 'hurt' ? '#ffffff' : mood === 'smug' ? ACCENT : c.lens;
  for (const [dx, r] of [[0, 3], [7, 3]]) {
    p.oval(x + dx, y - 1, r, r, '#6a7488');
    p.oval(x + dx, y - 1, r - 1, r - 1, glow);
    p.put(x + dx - 1, y - 2, '#eaf6fb');
  }
  // filter canister
  p.oval(x + 8, y + 6, 5, 5, OUTLINE);
  p.oval(x + 8, y + 6, 4, 4, '#454d5c');
  p.oval(x + 8, y + 6, 2, 2, '#1b1f27');
}
// 11 x 7: mostly blue, with the white-edged diagonals and the red cross
function unionJack(p, x, y) {
  block(p, x, y, 11, 7, '#22357a');
  for (let i = 0; i < 11; i++) {
    const row = Math.round(i * 0.6);
    p.put(x + i, y + row, '#f2f4f8'); p.put(x + i, y + 6 - row, '#f2f4f8');
  }
  p.rect(x + 4, y, 3, 7, '#f2f4f8'); p.rect(x, y + 2, 11, 3, '#f2f4f8');
  p.rect(x + 5, y, 1, 7, '#d8312b'); p.rect(x, y + 3, 11, 1, '#d8312b');
}
function sledgeTorso(p, x, y, lean) {
  const c = SLEDGE;
  p.poly([[x - 14 + lean, y - 2], [x + 13 + lean, y - 2], [x + 8, y + 20], [x - 8, y + 20]], OUTLINE);
  p.poly([[x - 12 + lean, y - 1], [x + 12 + lean, y - 1], [x + 7, y + 19], [x - 7, y + 19]], c.suit);
  // high collar and plate carrier
  p.rect(x - 5 + lean, y - 3, 11, 3, c.shade);
  p.rect(x - 9 + lean, y + 1, 19, 15, c.vest);
  p.line([[x - 9 + lean, y + 1], [x - 5 + lean, y - 2]], c.vest, 3); p.line([[x + 9 + lean, y + 1], [x + 5 + lean, y - 2]], c.vest, 3);
  p.rect(x - 7 + lean, y + 3, 15, 1, c.edge);
  for (const dx of [-6, 0, 6]) {
    p.rect(x + dx - 3 + lean, y + 7, 6, 8, OUTLINE);
    p.rect(x + dx - 2 + lean, y + 8, 4, 6, c.pouch);
    p.rect(x + dx - 2 + lean, y + 8, 4, 2, c.edge);
  }
  block(p, x - 8, y + 17, 17, 2, c.vest);
}
const SLEDGE_LOOK = {
  head: sledgeHead, torso: sledgeTorso,
  upper: [SLEDGE.shade, SLEDGE.suit], fore: [SLEDGE.shade, SLEDGE.suit], hand: '#15181e',
  legs: [SLEDGE.shade, SLEDGE.suit], armWidth: 8, boot: ['#111318', '#1c2027'],
  armExtra(p, m, near) {
    if (!near) return;
    // shoulder patch and glove cuff
    unionJack(p, Math.round(m[0][0]) - 5, Math.round(m[0][1]) + 1);
    p.rect(m[2][0] - 4, m[2][1] - 5, 8, 2, SLEDGE.vest);
  },
  legExtra(p, m, near) {
    if (!near) return;
    block(p, m[1][0] - 3, m[1][1] - 3, 7, 7, SLEDGE.vest);
    p.rect(m[1][0] - 2, m[1][1] - 2, 5, 1, SLEDGE.edge);
  },
};
// from = end of the handle, to = centre of the hammer head
function hammer(p, from, to) {
  limb(p, [from, to], '#6e5846', 3);
  const dx = to[0] - from[0], dy = to[1] - from[1], length = Math.hypot(dx, dy) || 1;
  const ux = dx / length, uy = dy / length, nx = -uy * 8, ny = ux * 8;
  // a heavy black head with lit edges, so it reads against dark rooms
  limb(p, [[to[0] - nx, to[1] - ny], [to[0] + nx, to[1] + ny]], '#23262d', 9);
  p.line([[to[0] - nx - ux * 3, to[1] - ny - uy * 3], [to[0] + nx - ux * 3, to[1] + ny - uy * 3]], '#6b7385', 1);
  for (const side of [-1, 1]) p.rect(to[0] + nx * side - 2, to[1] + ny * side - 2, 3, 3, '#8b93a6');
}

// ---------------------------------------------------------------- Buck
// Grey beanie, brown beard, pale winter camouflage, dark vest, and a rifle with the Skeleton Key underneath.
const BUCK = {
  skin: '#d9a47c', beard: '#6b4326', beanie: '#7d838c', beanieDark: '#60666f',
  camo: '#cfd3d6', camoMid: '#a8afb5', camoDark: '#868e96', vest: '#3a4148', glove: '#2c3036',
};
function camo(p, x, y, w, h) {
  for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) {
    const n = (Math.sin((x + i) * 0.9) + Math.cos((y + j) * 0.7) + Math.sin((x + i + y + j) * 0.45));
    if (n > 1.2 && p.p[y + j]?.[x + i] === BUCK.camo) p.put(x + i, y + j, BUCK.camoDark);
  }
}
function buckHead(p, x, y, mood) {
  const c = BUCK;
  block(p, x - 6, y - 3, 13, 11, c.skin);
  p.poly([[x - 7, y - 3], [x - 5, y - 9], [x + 4, y - 10], [x + 8, y - 3]], c.beanie);
  p.rect(x - 7, y - 4, 15, 3, c.beanieDark);
  p.rect(x - 5, y - 1, 2, 5, c.beard);
  p.rect(x - 3, y + 4, 11, 5, c.beard);
  p.rect(x, y + 9, 6, 2, c.beard);
  p.rect(x + 1, y + 5, 5, 1, mood === 'smug' ? '#f2f6fb' : '#4d2f1a');
  face(p, x, y, mood);
}
function buckTorso(p, x, y, lean) {
  const c = BUCK;
  p.poly([[x - 13 + lean, y - 2], [x + 12 + lean, y - 2], [x + 8, y + 20], [x - 8, y + 20]], OUTLINE);
  p.poly([[x - 11 + lean, y - 1], [x + 11 + lean, y - 1], [x + 7, y + 19], [x - 7, y + 19]], c.camo);
  camo(p, x - 12, y - 1, 26, 21);
  p.rect(x - 7 + lean, y + 3, 15, 12, c.vest);
  for (const dx of [-4, 3]) { p.rect(x + dx - 2 + lean, y + 8, 6, 6, OUTLINE); p.rect(x + dx - 1 + lean, y + 9, 4, 4, '#4c545c'); }
  p.line([[x - 8 + lean, y - 1], [x - 5 + lean, y + 3]], c.vest, 2); p.line([[x + 8 + lean, y - 1], [x + 5 + lean, y + 3]], c.vest, 2);
  block(p, x - 8, y + 17, 16, 2, c.vest);
}
const BUCK_LOOK = {
  head: buckHead, torso: buckTorso,
  upper: [BUCK.camoDark, BUCK.camo], fore: [BUCK.camoDark, BUCK.camo], hand: BUCK.glove,
  legs: [BUCK.camoDark, BUCK.camoMid], armWidth: 7, boot: ['#3b2f26', '#54443a'],
  armExtra(p, m, near) {
    if (!near) return;
    // flag patch
    p.rect(m[0][0] + 1, m[0][1] + 3, 6, 4, '#f2f6fb'); p.rect(m[0][0] + 1, m[0][1] + 3, 2, 4, '#d8312b'); p.rect(m[0][0] + 5, m[0][1] + 3, 2, 4, '#d8312b');
  },
};
// from = stock, to = muzzle
function rifle(p, from, to) {
  const at = t => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
  limb(p, [from, to], '#2a2e35', 4);
  limb(p, [from, at(0.25)], '#3d424b', 6);
  limb(p, [[at(0.55)[0], at(0.55)[1] + 5], [at(0.82)[0], at(0.82)[1] + 5]], '#4a4f59', 4); // Skeleton Key
  limb(p, [at(0.45), [at(0.45)[0], at(0.45)[1] + 8]], '#1f2227', 3);
}

// ---------------------------------------------------------------- Aruni
// A sleek black bob, olive-grey tactical suit with a padded vest and rust-red straps,
// and the cybernetic arm she punches with.
const ARUNI = {
  skin: '#c9906a', shade: '#a87250', hair: '#17131a', shine: '#3d3548',
  suit: '#716d58', suitShade: '#565342', vest: '#514e3f', pad: '#86826a', strap: '#9c4636',
  trim: '#1fb7a6', metal: '#aeb7c2', metalDark: '#6c7480',
};
function aruniHead(p, x, y, mood) {
  const c = ARUNI;
  block(p, x - 4, y - 3, 11, 11, c.skin);
  p.rect(x + 3, y + 8, 3, 2, c.shade);
  // chin-length bob with a side-swept fringe
  p.poly([[x - 9, y + 9], [x - 10, y - 2], [x - 6, y - 8], [x + 2, y - 9], [x + 7, y - 6], [x + 8, y - 1], [x + 5, y - 3], [x - 1, y - 2], [x - 3, y + 1], [x - 3, y + 9], [x - 6, y + 10]], c.hair);
  p.poly([[x - 1, y - 6], [x + 7, y - 5], [x + 6, y - 2], [x + 1, y - 2]], c.hair);
  p.line([[x - 6, y - 5], [x - 1, y - 7], [x + 3, y - 7]], c.shine, 1);
  p.line([[x - 8, y], [x - 7, y + 6]], c.shine, 1);
  p.rect(x + 1, y + 5, 4, 1, mood === 'smug' ? '#f2f6fb' : '#8a4a40');
  face(p, x, y, mood);
}
function slimTorso(p, x, y, lean, color) {
  p.poly([[x - 11 + lean, y - 2], [x + 10 + lean, y - 2], [x + 6, y + 20], [x - 6, y + 20]], OUTLINE);
  p.poly([[x - 9 + lean, y - 1], [x + 9 + lean, y - 1], [x + 5, y + 19], [x - 5, y + 19]], color);
}
const ARUNI_LOOK = {
  head: aruniHead,
  torso(p, x, y, lean) {
    const c = ARUNI;
    slimTorso(p, x, y, lean, c.suit);
    p.rect(x - 4 + lean, y - 3, 9, 3, c.suitShade);
    // padded vest with a centre zip and shoulder straps
    p.poly([[x - 8 + lean, y + 1], [x + 8 + lean, y + 1], [x + 6 + lean, y + 14], [x - 6 + lean, y + 14]], c.vest);
    p.rect(x - 6 + lean, y + 3, 5, 5, c.pad); p.rect(x + 2 + lean, y + 3, 5, 5, c.pad);
    p.rect(x + lean, y + 1, 1, 13, OUTLINE);
    p.line([[x - 8 + lean, y - 1], [x - 3 + lean, y + 5]], c.strap, 2); p.line([[x + 8 + lean, y - 1], [x + 4 + lean, y + 5]], c.strap, 2);
    p.rect(x - 5 + lean, y + 10, 4, 3, c.suitShade); p.rect(x + 2 + lean, y + 10, 4, 3, c.suitShade);
    block(p, x - 6, y + 16, 12, 3, '#33312a');
    p.rect(x - 1, y + 16, 3, 3, c.strap);
  },
  upper: [ARUNI.suitShade, ARUNI.metalDark], fore: [ARUNI.suitShade, ARUNI.metal], hand: ARUNI.metalDark,
  legs: [ARUNI.suitShade, ARUNI.suit], armWidth: 7, boot: ['#231d18', '#37302a'],
  armExtra(p, m, near) {
    if (!near) { block(p, m[2][0] - 3, m[2][1] - 3, 6, 6, '#2b2a24'); return; }
    // olive shoulder plate, then the prosthetic with glowing joints
    block(p, m[0][0] - 4, m[0][1] - 4, 9, 7, ARUNI.pad);
    p.rect(m[0][0] - 4, m[0][1] + 1, 9, 1, ARUNI.strap);
    p.rect(m[1][0] - 2, m[1][1] - 2, 4, 4, OUTLINE); p.rect(m[1][0] - 1, m[1][1] - 1, 2, 2, ARUNI.trim);
  },
  handExtra(p, m, near) {
    if (!near) return;
    p.oval(m[2][0], m[2][1], 5, 5, OUTLINE);
    p.oval(m[2][0], m[2][1], 4, 4, ARUNI.metal);
    p.line([[m[2][0] - 3, m[2][1] - 2], [m[2][0] + 3, m[2][1] - 2]], ARUNI.metalDark, 1);
    p.rect(m[2][0] - 1, m[2][1], 3, 2, ARUNI.trim);
  },
  legExtra(p, m, near) {
    if (!near) return;
    block(p, m[1][0] - 3, m[1][1] - 3, 7, 6, ARUNI.vest);
    block(p, (m[0][0] + m[1][0]) / 2 - 2, (m[0][1] + m[1][1]) / 2 - 3, 6, 7, '#33312a');
  },
};

// ---------------------------------------------------------------- Ram
// Black bob, headset, heavy dark armour with yellow accents. Her BU-GI breacher is drawn in the scene.
const RAM = { skin: '#e0ac86', hair: '#16131a', armor: '#4a4f45', armorDark: '#353a32', accent: '#f2c14e' };
function ramHead(p, x, y, mood) {
  const c = RAM;
  block(p, x - 5, y - 3, 11, 11, c.skin);
  p.poly([[x - 8, y - 3], [x - 4, y - 8], [x + 5, y - 8], [x + 8, y - 2], [x - 2, y - 3], [x - 3, y + 8], [x - 9, y + 7]], c.hair);
  p.rect(x - 4, y - 1, 3, 6, '#2a2e36');
  p.rect(x - 3, y + 1, 2, 2, c.accent);
  p.rect(x + 1, y + 5, 4, 1, mood === 'smug' ? '#f2f6fb' : '#9a5a4a');
  face(p, x, y, mood);
}
const RAM_LOOK = {
  head: ramHead,
  torso(p, x, y, lean) {
    slimTorso(p, x, y, lean, RAM.armor);
    p.rect(x - 8 + lean, y + 1, 17, 12, RAM.armorDark);
    p.rect(x - 8 + lean, y + 1, 17, 2, RAM.accent);
    for (const dx of [-4, 3]) { p.rect(x + dx - 2 + lean, y + 6, 6, 6, OUTLINE); p.rect(x + dx - 1 + lean, y + 7, 4, 4, '#5d6355'); }
    block(p, x - 6, y + 16, 12, 3, RAM.armorDark);
  },
  upper: [RAM.armorDark, RAM.armor], fore: [RAM.armorDark, RAM.armor], hand: '#23262b',
  legs: ['#33372f', '#474c40'], armWidth: 7, boot: ['#1b1d1f', '#2a2d30'],
  armExtra(p, m, near) { if (near) block(p, m[0][0] - 4, m[0][1] - 3, 9, 6, RAM.armorDark); },
  legExtra(p, m, near) { if (near) block(p, m[1][0] - 3, m[1][1] - 3, 7, 6, RAM.accent); },
};

// ---------------------------------------------------------------- Blackbeard
// Tan helmet, full beard, multicam, plate carrier and the H.U.L.L. shield with its window.
const BEARD = { skin: '#d19a72', hair: '#5a3a20', helmet: '#a8946a', camo: '#8d8560', camoDark: '#6d6a48', vest: '#6b5d3f' };
function beardHead(p, x, y, mood) {
  const c = BEARD;
  block(p, x - 5, y - 2, 11, 10, c.skin);
  p.poly([[x - 8, y - 1], [x - 6, y - 8], [x + 1, y - 10], [x + 7, y - 7], [x + 8, y - 2], [x - 3, y - 2], [x - 4, y + 3]], c.helmet);
  p.rect(x - 6, y - 4, 14, 1, '#7a6a48');
  p.rect(x - 3, y + 4, 11, 6, c.hair);
  p.rect(x - 1, y + 10, 8, 3, c.hair);
  p.rect(x + 1, y + 5, 4, 1, mood === 'smug' ? '#f2f6fb' : '#3d2614');
  face(p, x, y, mood);
}
const BEARD_LOOK = {
  head: beardHead,
  torso(p, x, y, lean) {
    p.poly([[x - 13 + lean, y - 2], [x + 12 + lean, y - 2], [x + 8, y + 20], [x - 8, y + 20]], OUTLINE);
    p.poly([[x - 11 + lean, y - 1], [x + 11 + lean, y - 1], [x + 7, y + 19], [x - 7, y + 19]], BEARD.camo);
    for (const [dx, dy] of [[-8, 2], [5, 1], [-4, 14], [3, 16]]) p.rect(x + dx + lean, y + dy, 4, 3, BEARD.camoDark);
    p.rect(x - 7 + lean, y + 3, 15, 12, BEARD.vest);
    for (const dx of [-5, 1, 7]) { p.rect(x + dx - 2 + lean, y + 8, 5, 6, OUTLINE); p.rect(x + dx - 1 + lean, y + 9, 3, 4, '#857450'); }
    block(p, x - 8, y + 17, 16, 2, '#4a4030');
  },
  upper: [BEARD.camoDark, BEARD.camo], fore: [BEARD.camoDark, BEARD.camo], hand: '#3a3428',
  legs: [BEARD.camoDark, BEARD.camo], armWidth: 8, boot: ['#4a3b28', '#665236'],
};
// from = top-left corner, to = bottom-right corner
function hull(p, from, to) {
  const [x, y] = from, w = to[0] - from[0], h = to[1] - from[1];
  block(p, x, y, w, h, '#3d434d');
  p.rect(x + 1, y + 1, 2, h - 2, '#5a6270');
  p.rect(x + 3, y + 4, w - 6, 9, OUTLINE);
  p.rect(x + 4, y + 5, w - 8, 7, '#9fd0e8');
  p.rect(x + 3, y + h - 8, w - 6, 3, '#2a2e36');
}

// ---------------------------------------------------------------- Ash
// FBI cap, sunglasses, auburn ponytail, black coveralls, dark vest, and the breaching round launcher.
const ASH = { skin: '#dca37c', hair: '#8a3d22', black: '#262a31', vest: '#3a404b', cap: '#1c2030' };
function ashHead(p, x, y, mood) {
  const c = ASH;
  block(p, x - 5, y - 3, 11, 11, c.skin);
  p.poly([[x - 6, y - 3], [x - 2, y - 2], [x - 4, y + 6], [x - 7, y + 4]], c.hair);
  p.poly([[x - 6, y - 2], [x - 13, y + 1], [x - 11, y + 8], [x - 8, y + 3]], c.hair);
  p.poly([[x - 7, y - 3], [x - 4, y - 8], [x + 4, y - 8], [x + 6, y - 3]], c.cap);
  p.rect(x + 4, y - 4, 7, 2, c.cap);
  p.rect(x - 2, y - 6, 5, 2, '#f2c14e');
  if (mood === 'hurt') face(p, x, y, mood);
  else { p.rect(x - 1, y, 10, 1, OUTLINE); p.rect(x, y, 3, 3, OUTLINE); p.rect(x + 5, mood === 'smug' ? y - 1 : y, 3, 3, OUTLINE); }
  p.rect(x + 1, y + 5, 4, 1, mood === 'smug' ? '#f2f6fb' : '#b0564a');
}
const ASH_LOOK = {
  head: ashHead,
  torso(p, x, y, lean) {
    slimTorso(p, x, y, lean, ASH.black);
    p.rect(x - 7 + lean, y + 2, 15, 12, ASH.vest);
    for (const dx of [-4, 3]) { p.rect(x + dx - 2 + lean, y + 8, 6, 5, OUTLINE); p.rect(x + dx - 1 + lean, y + 9, 4, 3, '#4c5361'); }
    p.rect(x - 4 + lean, y + 4, 8, 2, '#f2c14e');
    block(p, x - 6, y + 16, 12, 3, '#15171c');
  },
  upper: ['#1d2026', ASH.black], fore: ['#1d2026', ASH.black], hand: '#4c5361',
  legs: ['#1d2026', ASH.black], armWidth: 7, boot: ['#101216', '#1b1e24'],
  armExtra(p, m, near) { if (near) { p.rect(m[0][0], m[0][1] + 3, 6, 4, '#f2f6fb'); p.rect(m[0][0], m[0][1] + 3, 3, 2, '#34539a'); p.rect(m[0][0] + 3, m[0][1] + 5, 3, 1, '#d8312b'); } },
  legExtra(p, m, near) { if (near) block(p, m[1][0] - 3, m[1][1] - 3, 7, 6, ASH.vest); },
};
// from = back of the tube, to = muzzle
function launcher(p, from, to) {
  const at = t => [from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t];
  limb(p, [from, to], '#4d5545', 7);
  limb(p, [from, at(0.12)], '#2a2e28', 9);
  limb(p, [at(0.88), to], '#2a2e28', 9);
  limb(p, [at(0.45), [at(0.45)[0], at(0.45)[1] + 8]], '#1f2227', 3);
  p.rect(to[0] - 1, to[1] - 2, 3, 4, ACCENT);
}

// ---------------------------------------------------------------- poses
// Each arm is [shoulder, elbow, hand]; each leg is [hip, knee, foot]. Everyone faces right.
const RUN_LEGS = [
  [[[30, 42], [42, 48], [46, 59]], [[28, 42], [20, 52], [9, 53]]],
  [[[30, 42], [34, 52], [33, 60]], [[28, 42], [30, 51], [21, 54]]],
  [[[28, 42], [40, 49], [45, 59]], [[30, 42], [22, 51], [10, 54]]],
  [[[28, 42], [33, 52], [32, 60]], [[30, 42], [31, 51], [22, 55]]],
];
const STANCE = [[[33, 42], [37, 51], [38, 59]], [[25, 42], [22, 51], [21, 59]]];
const BRACE = [[[32, 42], [43, 49], [44, 59]], [[26, 42], [19, 51], [14, 59]]];
const FALL = [[[32, 42], [42, 46], [50, 54]], [[26, 42], [18, 50], [12, 58]]];
const DOWN_ARMS = [[[20, 24], [14, 34], [16, 43]], [[40, 24], [46, 34], [43, 43]]];
const THROWN_ARMS = [[[20, 24], [10, 20], [7, 11]], [[40, 24], [50, 20], [55, 12]]];
const FLEX_ARMS = [[[20, 24], [10, 26], [12, 13]], [[40, 24], [50, 26], [48, 13]]];

// near = right-hand arm in the list order [far, near]
const run = (arms, extra) => RUN_LEGS.map((legs, i) => ({ legs, arms: arms[i % arms.length], bob: i % 2 ? -2 : 0, lean: 4, ...extra?.(i) }));
const swingArms = [
  [[[22, 24], [12, 30], [10, 39]], [[38, 24], [46, 32], [53, 27]]],
  [[[22, 24], [18, 33], [22, 41]], [[38, 24], [43, 34], [45, 40]]],
  [[[22, 24], [32, 33], [43, 28]], [[38, 24], [30, 31], [20, 38]]],
  [[[22, 24], [24, 34], [32, 39]], [[38, 24], [34, 35], [28, 40]]],
];
const carryHammer = [[[[22, 24], [18, 34], [24, 40]], [[38, 24], [44, 34], [36, 30]]]];
const carryRifle = [[[[22, 24], [24, 36], [36, 36]], [[38, 24], [44, 34], [46, 31]]]];

const RUNNERS = {
  oryx: {
    look: ORYX_LOOK,
    poses: {
      ...Object.fromEntries(run(swingArms).map((f, i) => [`run${i}`, f])),
      // Remah Dash: head down, shoulder first
      ready: { legs: BRACE, arms: [[[24, 26], [16, 32], [10, 26]], [[42, 26], [38, 38], [46, 34]]], bob: 2, lean: 7 },
      strike: { legs: BRACE, arms: [[[26, 27], [14, 30], [6, 24]], [[44, 27], [52, 38], [42, 40]]], bob: 3, lean: 11 },
      stand: { legs: STANCE, arms: DOWN_ARMS },
      flex: { legs: STANCE, arms: FLEX_ARMS },
      smug: { legs: STANCE, arms: [[[20, 24], [12, 33], [8, 27]], [[40, 24], [50, 30], [43, 17]]], mood: 'smug' },
      hurt: { legs: FALL, arms: THROWN_ARMS, mood: 'hurt' },
    },
  },
  sledge: {
    look: SLEDGE_LOOK, tool: hammer,
    poses: {
      ...Object.fromEntries(run(carryHammer, () => ({ tool: [[44, 38], [12, 12]] })).map((f, i) => [`run${i}`, f])),
      ready: { legs: BRACE, arms: [[[22, 24], [14, 16], [18, 9]], [[38, 24], [34, 12], [24, 9]]], lean: -4, tool: [[28, 10], [7, 9]] },
      strike: { legs: BRACE, arms: [[[22, 26], [30, 34], [40, 36]], [[40, 26], [46, 34], [46, 36]]], bob: 2, lean: 7, tool: [[36, 33], [54, 43]] },
      stand: { legs: STANCE, arms: [DOWN_ARMS[0], [[40, 24], [48, 32], [49, 38]]], tool: [[49, 35], [50, 56]] },
      flex: { legs: STANCE, arms: [[[20, 24], [11, 24], [13, 15]], [[40, 24], [50, 22], [49, 13]]], tool: [[12, 15], [50, 12]] },
      smug: { legs: STANCE, arms: [DOWN_ARMS[0], [[40, 24], [48, 32], [42, 28]]], mood: 'smug', tool: [[46, 33], [16, 14]] },
      hurt: { legs: FALL, arms: THROWN_ARMS, mood: 'hurt', tool: [[44, 40], [53, 52]] },
    },
  },
  buck: {
    look: BUCK_LOOK, tool: rifle,
    poses: {
      ...Object.fromEntries(run(carryRifle, () => ({ tool: [[24, 36], [58, 28]] })).map((f, i) => [`run${i}`, f])),
      ready: { legs: BRACE, arms: [[[24, 25], [32, 36], [46, 31]], [[36, 24], [26, 33], [34, 28]]], lean: 2, tool: [[28, 25], [61, 25]] },
      strike: { legs: BRACE, arms: [[[22, 25], [28, 36], [41, 30]], [[34, 24], [22, 32], [30, 27]]], lean: -4, tool: [[23, 25], [56, 22]] },
      stand: { legs: STANCE, arms: [[[20, 24], [24, 36], [36, 40]], [[40, 24], [46, 34], [46, 38]]], tool: [[24, 38], [58, 46]] },
      flex: { legs: STANCE, arms: [FLEX_ARMS[0], [[40, 24], [50, 24], [49, 14]]], tool: [[49, 30], [50, 3]] },
      smug: { legs: STANCE, arms: [DOWN_ARMS[0], [[40, 24], [48, 33], [42, 27]]], mood: 'smug', tool: [[46, 32], [18, 8]] },
      hurt: { legs: FALL, arms: THROWN_ARMS, mood: 'hurt', tool: [[40, 50], [55, 55]] },
    },
  },
  aruni: {
    look: ARUNI_LOOK,
    poses: {
      ...Object.fromEntries(run(swingArms).map((f, i) => [`run${i}`, f])),
      ready: { legs: BRACE, arms: [[[24, 25], [34, 30], [42, 24]], [[36, 24], [22, 26], [20, 34]]], lean: -3 },
      strike: { legs: BRACE, arms: [[[22, 26], [14, 32], [10, 28]], [[40, 26], [49, 27], [57, 27]]], bob: 1, lean: 8 },
      stand: { legs: STANCE, arms: DOWN_ARMS },
      flex: { legs: STANCE, arms: [DOWN_ARMS[0], [[40, 24], [50, 24], [49, 12]]] },
      smug: { legs: STANCE, arms: [DOWN_ARMS[0], [[40, 24], [50, 30], [44, 18]]], mood: 'smug' },
      hurt: { legs: FALL, arms: THROWN_ARMS, mood: 'hurt' },
    },
  },
  ram: {
    look: RAM_LOOK,
    poses: {
      ...Object.fromEntries(run(swingArms).map((f, i) => [`run${i}`, f])),
      // pointing the BU-GI on its way
      ready: { legs: BRACE, arms: [[[24, 25], [20, 34], [28, 38]], [[38, 24], [46, 20], [52, 12]]] },
      strike: { legs: BRACE, arms: [[[24, 25], [20, 34], [28, 38]], [[40, 25], [49, 27], [57, 30]]], lean: 4 },
      stand: { legs: STANCE, arms: [[[20, 24], [24, 36], [34, 38]], [[40, 24], [46, 34], [40, 38]]] },
      flex: { legs: STANCE, arms: FLEX_ARMS },
      smug: { legs: STANCE, arms: [DOWN_ARMS[0], [[40, 24], [50, 30], [44, 18]]], mood: 'smug' },
      hurt: { legs: FALL, arms: THROWN_ARMS, mood: 'hurt' },
    },
  },
  blackbeard: {
    look: BEARD_LOOK, tool: hull, toolInFront: true,
    poses: {
      ...Object.fromEntries(run([[[[22, 24], [18, 33], [24, 40]], [[38, 24], [44, 34], [46, 32]]]], () => ({ tool: [[41, 15], [58, 51]] })).map((f, i) => [`run${i}`, f])),
      ready: { legs: BRACE, arms: [[[22, 24], [16, 34], [24, 38]], [[36, 24], [34, 34], [40, 32]]], lean: -2, tool: [[36, 17], [53, 53]] },
      strike: { legs: BRACE, arms: [[[24, 26], [14, 32], [10, 28]], [[42, 26], [48, 32], [52, 30]]], bob: 1, lean: 8, tool: [[47, 14], [63, 52]] },
      stand: { legs: STANCE, arms: [DOWN_ARMS[0], [[40, 24], [46, 34], [46, 36]]], tool: [[41, 24], [58, 60]] },
      flex: { legs: STANCE, arms: [FLEX_ARMS[0], [[40, 24], [50, 24], [48, 16]]], tool: [[40, 1], [57, 33]] },
      smug: { legs: STANCE, arms: [[[20, 24], [12, 33], [10, 26]], [[40, 24], [46, 34], [46, 36]]], mood: 'smug', tool: [[42, 26], [59, 60]] },
      hurt: { legs: FALL, arms: THROWN_ARMS, mood: 'hurt', tool: [[44, 38], [61, 60]] },
    },
  },
  ash: {
    look: ASH_LOOK, tool: launcher,
    poses: {
      ...Object.fromEntries(run(carryRifle, () => ({ tool: [[22, 36], [56, 29]] })).map((f, i) => [`run${i}`, f])),
      ready: { legs: BRACE, arms: [[[24, 25], [32, 36], [44, 31]], [[36, 24], [26, 34], [32, 29]]], lean: 2, tool: [[20, 26], [59, 24]] },
      strike: { legs: BRACE, arms: [[[22, 25], [28, 36], [39, 31]], [[34, 24], [22, 33], [28, 28]]], lean: -4, tool: [[15, 27], [53, 22]] },
      stand: { legs: STANCE, arms: [[[20, 24], [24, 36], [34, 40]], [[40, 24], [46, 34], [44, 38]]], tool: [[20, 38], [56, 46]] },
      flex: { legs: STANCE, arms: [FLEX_ARMS[0], [[40, 24], [50, 24], [49, 14]]], tool: [[48, 33], [50, 5]] },
      smug: { legs: STANCE, arms: [DOWN_ARMS[0], [[40, 24], [48, 33], [42, 27]]], mood: 'smug', tool: [[50, 32], [14, 12]] },
      hurt: { legs: FALL, arms: THROWN_ARMS, mood: 'hurt', tool: [[34, 52], [56, 56]] },
    },
  },
};
export const RUNNER_NAMES = Object.keys(RUNNERS);
export const POSE_NAMES = Object.keys(RUNNERS.oryx.poses);

export function figure(runner, pose = 'stand') {
  const { look, tool, toolInFront, poses } = RUNNERS[runner];
  const f = poses[pose], p = new Pixels(), b = f.bob || 0, lean = f.lean || 0;
  const move = points => points.map(([x, y], i) => [x + (i === 0 ? Math.round(lean / 2) : 0), y + (i < 2 ? b : 0)]);
  const [farArm, nearArm] = f.arms, [nearLeg, farLeg] = f.legs;
  const arm = (points, near) => {
    const m = move(points), side = near ? 1 : 0;
    limb(p, [m[0], m[1]], look.upper[side], look.armWidth);
    limb(p, [m[1], m[2]], look.fore[side], look.armWidth - 1);
    look.armExtra?.(p, m, near);
    block(p, m[2][0] - 3, m[2][1] - 3, 6, 6, look.hand);
    look.handExtra?.(p, m, near);
  };
  const leg = (points, near) => {
    const m = move(points);
    limb(p, m, look.legs[near ? 1 : 0], 8);
    look.legExtra?.(p, m, near);
    block(p, m[2][0] - 4, m[2][1] - 2, 11, 5, look.boot[near ? 1 : 0]);
  };
  leg(farLeg, false);
  arm(farArm, false);
  leg(nearLeg, true);
  look.torso(p, 30, 22 + b, lean);
  look.head(p, 32 + lean, 12 + b, f.mood);
  if (tool && f.tool && !toolInFront) tool(p, ...f.tool);
  arm(nearArm, true);
  // a shield hides the arm that holds it
  if (tool && f.tool && toolInFront) tool(p, ...f.tool);
  return p.svg();
}

// Original rank badges: a plate with a different mark for each tier.
export function badge(tier, color) {
  const p = new Pixels();
  p.poly([[10, 8], [54, 8], [54, 36], [32, 59], [10, 36]], OUTLINE);
  p.poly([[13, 11], [51, 11], [51, 35], [32, 55], [13, 35]], color);
  p.poly([[18, 16], [46, 16], [46, 33], [32, 48], [18, 33]], '#171b22');
  const chevron = y => { p.line([[22, y + 6], [31, y - 1]], color, 3); p.line([[31, y - 1], [40, y + 6]], color, 3); };
  if (tier === 'copper') chevron(26);
  if (tier === 'bronze') { chevron(22); chevron(31); }
  if (tier === 'silver') { chevron(18); chevron(26); chevron(34); }
  if (tier === 'gold') { p.oval(32, 29, 10, 10, color); p.oval(32, 29, 5, 5, '#171b22'); }
  if (tier === 'platinum') { p.poly([[32, 18], [43, 24], [43, 36], [32, 43], [21, 36], [21, 24]], color); p.poly([[32, 25], [37, 28], [37, 33], [32, 36], [27, 33], [27, 28]], '#171b22'); }
  if (tier === 'emerald') p.poly([[32, 19], [42, 29], [32, 42], [22, 29]], color);
  if (tier === 'diamond') { p.poly([[25, 20], [39, 20], [45, 27], [32, 43], [19, 27]], color); p.line([[20, 27], [43, 27]], '#171b22'); p.line([[27, 21], [32, 41]], '#171b22'); p.line([[37, 21], [32, 41]], '#171b22'); }
  if (tier === 'champion') p.poly([[21, 38], [23, 22], [28, 30], [32, 19], [36, 30], [41, 22], [43, 38]], color);
  if (tier === 'legend') p.poly([[32, 17], [36, 27], [46, 27], [38, 33], [41, 43], [32, 37], [23, 43], [26, 33], [18, 27], [28, 27]], '#ffd166');
  if (tier === 'balright') {
    for (const x of [26, 39]) { p.oval(x, 28, 7, 7, color); p.oval(x, 28, 4, 4, '#e9f4ff'); p.rect(x, 28, 2, 2, OUTLINE); }
    p.line([[25, 40], [32, 42], [39, 38]], color, 2);
  }
  return p.svg();
}
// The recon drone that keeps you company: two roller wheels, a camera slung between them and a tail.
export function drone(color = ACCENT) {
  const p = new Pixels();
  // tail
  p.line([[33, 32], [38, 22], [44, 19]], OUTLINE, 3); p.rect(42, 17, 6, 5, OUTLINE); p.rect(43, 18, 4, 3, color);
  // axle and body
  p.rect(18, 33, 28, 14, OUTLINE); p.rect(19, 34, 26, 12, '#4a515d'); p.rect(19, 34, 26, 2, '#6b7482');
  // camera
  p.oval(32, 41, 9, 9, OUTLINE); p.oval(32, 41, 7, 7, '#20242c'); p.oval(32, 41, 4, 4, color); p.rect(30, 39, 2, 2, '#ffffff');
  p.rect(23, 36, 3, 2, color);
  // wheels with angled rollers
  for (const x of [3, 45]) {
    p.rect(x + 2, 24, 12, 34, OUTLINE); p.rect(x, 27, 16, 28, OUTLINE);
    p.rect(x + 3, 25, 10, 32, '#2b2f37'); p.rect(x + 1, 28, 14, 26, '#2b2f37');
    for (let y = 29; y < 54; y += 6) p.line([[x + 2, y + 3], [x + 12, y - 2]], '#596170', 2);
    p.rect(x + 6, 38, 4, 6, OUTLINE); p.rect(x + 7, 39, 2, 4, color);
  }
  return p.svg();
}
