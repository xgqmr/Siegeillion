// The breach scene: an operator breaking through soft walls, drawn on a low-resolution canvas and scaled up.
import { tierFor } from './rules.mjs';
import { MAPS, ROOMS, drawRoomArt } from './maps.mjs';
import { RUNNERS, POSES } from './runners.mjs';

export { RUNNERS };

const SPRITE = 64;
const FIRST_WALL = 100;
const WALL_GAP = 160;
// Where each map's rooms begin and how many it has.
const SPANS = MAPS.reduce((spans, map) => {
  const previous = spans.at(-1);
  return [...spans, { map, first: previous ? previous.first + previous.count : 0, count: map.rooms.length }];
}, []);
// One wall into each room, plus one past the last room so there is always another wall ahead.
const WALL_COUNT = ROOMS.length;
const WALL_W = 12;
const WALL_H = 100;
const CHUNK_COLORS = ['#c9bfa8', '#a89d86', '#e4dcc8', '#7a4d2e', '#8a5a36'];
const GRAVITY = 420;
// Fixed jagged edge, so a hole keeps its shape from frame to frame.
const JAG = [0, 5, 2, 8, 3, 6, 1, 7, 2, 4, 0, 6];

export class Breach {
  constructor(canvas) {
    this.canvas = canvas;
    this.g = canvas.getContext('2d');
    this.sprites = Object.fromEntries(Object.keys(RUNNERS).map(runner => [runner, Object.fromEntries(POSES.map(pose => {
      const image = new Image();
      image.src = new URL(`assets/${runner}-${pose}.svg`, import.meta.url).href;
      return [pose, image];
    }))]));
    this.runner = 'oryx';
    this.lead = 0.22;
    this.chunks = [];
    this.reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.lowPower = false;
    this.onWall = null;
    this.time = 0;
    this.resize();
    addEventListener('resize', () => this.resize());
    this.idle();
    let last = performance.now();
    const frame = now => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      this.update(dt);
      this.draw();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  resize() {
    const width = this.canvas.clientWidth || innerWidth;
    const height = this.canvas.clientHeight || innerHeight;
    const scale = Math.max(2, Math.min(4, Math.round(Math.min(width / 200, height / 220))));
    this.w = this.canvas.width = Math.ceil(width / scale);
    this.h = this.canvas.height = Math.ceil(height / scale);
    // Leave room under the floor for the map and room names above the buttons.
    // with the start-screen banner up, phones lift the floor so the buttons sit below it
    this.floor = Math.round(this.h * (width < 700 ? (this.hideNames ? 0.57 : 0.64) : 0.68));
    this.g.imageSmoothingEnabled = false;
  }

  // `start` is how many walls are already down from earlier rounds: you carry on from that room.
  reset(start) {
    this.start = Math.max(0, Math.min(start, ROOMS.length - 1));
    this.walls = Array.from({ length: WALL_COUNT }, (_, i) => ({ x: FIRST_WALL + i * WALL_GAP, broken: i < this.start, crack: 0 }));
    // Rubble from earlier rounds stays where it fell.
    const rubble = this.start ? this.chunks.slice(-250) : [];
    // Where a run stops is where the next one begins.
    const x = this.start ? this.walls[this.start].x - 46 : 24;
    Object.assign(this, { x, y: 0, vx: 0, vy: 0, angle: 0, next: this.start, pause: 0, shake: 0, clock: 0, hit: false, flash: 0, blast: 0, chunks: rubble, dust: [], sparks: [] });
  }

  // Standing in front of an intact wall while the player thinks.
  setRunner(name) {
    this.runner = RUNNERS[name] ? name : 'oryx';
  }

  idle(start = 0) {
    this.finishPromise();
    this.reset(start);
    this.mode = 'idle';
    this.tier = null;
  }

  play(tierKey, start = 0) {
    const walls = tierFor(tierKey).walls;
    this.finishPromise();
    this.reset(start);
    this.tier = tierKey || 'miss';
    this.target = walls;
    this.mode = 'run';
    const done = new Promise(resolve => { this.resolve = resolve; });
    if (this.reduced || this.lowPower || document.hidden) this.skip();
    // A background tab pauses animation frames, so never leave the game waiting on them.
    this.fallback = setTimeout(() => this.skip(), 12000);
    return done;
  }

  // Jump straight to the final picture.
  skip() {
    const sound = this.onWall;
    this.onWall = null;
    for (let i = 0; i < 900 && this.resolve; i++) this.update(1 / 60);
    this.onWall = sound;
    this.finishPromise();
  }

  finishPromise() {
    clearTimeout(this.fallback);
    this.resolve?.();
    this.resolve = null;
  }

  smash(wall) {
    wall.broken = true;
    // Every wall hits the same way, so nothing hints at which one is the last.
    this.pause = 0.075;
    this.shake = Math.min(9, 3 + (this.next - this.start) * 0.8);
    for (let i = 0; i < (this.lowPower ? 10 : 34); i++) {
      this.chunks.push({
        x: wall.x + Math.random() * WALL_W, y: this.floor - 8 - Math.random() * 56,
        vx: 30 + Math.random() * 190, vy: -150 + Math.random() * 190,
        size: 1 + Math.floor(Math.random() * 4), color: CHUNK_COLORS[i % CHUNK_COLORS.length],
      });
    }
    for (let i = 0; i < 9; i++) this.dust.push({ x: wall.x + Math.random() * 20, y: this.floor - Math.random() * 60, r: 3 + Math.random() * 6, life: 1 });
    this.next += 1;
    this.onWall?.(this.next - this.start);
  }

  // The move connects: the wall breaks, or on a miss it holds and throws the operator back.
  connect() {
    const wall = this.walls[this.next];
    if (this.runner === 'buck') this.flash = 0.12;
    // where an explosion or punch lands
    this.impact = wall.x;
    if (this.runner === 'ash') this.blast = 0.28;
    if (this.runner === 'aruni') this.blast = 0.14;
    if (this.target) { this.smash(wall); return; }
    this.mode = 'bonk';
    this.vx = -80;
    this.vy = -130;
    this.shake = 6;
    wall.crack = 0.4;
    this.onWall?.(0);
  }

  update(dt) {
    this.time += dt;
    // Hit-stop: everything freezes for a beat on impact.
    if (this.pause > 0) { this.pause -= dt; return; }
    this.clock += dt;
    // The camera glides between its standing and running positions.
    this.lead += ((this.mode === 'idle' ? 0.22 : 0.4) - this.lead) * Math.min(1, dt * 5);
    this.flash = Math.max(0, this.flash - dt);
    this.blast = Math.max(0, this.blast - dt);
    this.shake = Math.max(0, this.shake - dt * 26);

    if (this.mode === 'run') {
      // Speed depends only on how many walls are already down, never on the rank.
      this.x += Math.min(390, 250 + (this.next - this.start) * 16) * dt;
      const wall = this.walls[this.next];
      if (this.next < this.start + Math.max(1, this.target)) {
        const { reach } = RUNNERS[this.runner];
        const gap = wall.x - (this.x + 16) - reach;
        if (gap < 22 && this.target && !reach) wall.crack = 1 - Math.max(0, gap) / 22;
        if (gap <= 0) {
          this.mode = 'attack';
          this.clock = 0;
          this.hit = false;
        }
      }
      // Out of strength: he heads for the next wall like any other and only brakes right before it.
      const end = this.start + this.target;
      if (this.target && this.next >= end && this.x >= this.walls[end].x - 92) this.mode = 'skid';
    } else if (this.mode === 'attack') {
      const { windup, follow } = RUNNERS[this.runner];
      if (!this.hit && this.clock >= windup) {
        this.hit = true;
        this.connect();
      }
      if (this.mode === 'attack') {
        // Charges and bashes carry straight through; everyone else plants their feet.
        this.x += RUNNERS[this.runner].dash * dt;
        if (this.clock >= windup + follow) this.mode = 'run';
      }
    } else if (this.mode === 'skid') {
      const stop = this.walls[this.start + this.target].x - 46;
      this.x += Math.max(24, (stop - this.x) * 7) * dt;
      if (!this.lowPower && Math.random() < 0.4) this.dust.push({ x: this.x - 14, y: this.floor - 3, r: 3, life: 0.6 });
      if (this.x >= stop) {
        this.x = stop;
        this.mode = this.tier === 'balright' ? 'stumble' : 'pose';
        this.clock = 0;
      }
    } else if (this.mode === 'bonk') {
      this.vy += GRAVITY * dt;
      this.x += this.vx * dt;
      this.y = Math.min(0, this.y + this.vy * dt);
      this.angle = Math.max(-Math.PI / 2, this.angle - dt * 4);
      if (this.y === 0 && this.vy > 0) { this.mode = 'down'; this.clock = 0; this.angle = -Math.PI / 2; this.shake = 3; }
    } else if (this.mode === 'stumble') {
      this.angle = Math.sin(this.clock * 18) * 0.25 * Math.max(0, 1 - this.clock);
      if (this.clock > 0.9) { this.mode = 'smug'; this.clock = 0; this.angle = 0; }
    } else if (this.mode === 'pose' && this.tier === 'legend' && !this.lowPower && this.sparks.length < 90) {
      this.sparks.push({ x: this.x - 90 + Math.random() * 180, y: -10, vy: 40 + Math.random() * 80, size: 1 + Math.floor(Math.random() * 3) });
    }

    if (this.resolve && ['pose', 'smug', 'down'].includes(this.mode) && this.clock > 0.55) this.finishPromise();

    for (const c of this.chunks) {
      c.vy += GRAVITY * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      if (c.y >= this.floor - c.size) {
        c.y = this.floor - c.size;
        c.vy = c.vy > 30 ? -c.vy * 0.38 : 0;
        c.vx *= 0.7;
      }
    }
    for (const d of this.dust) { d.r += dt * 14; d.life -= dt * 1.1; d.y -= dt * 6; }
    this.dust = this.dust.filter(d => d.life > 0);
    for (const s of this.sparks) { s.y += s.vy * dt; if (s.y > this.floor) s.y = -10; }
  }

  rect(x, y, w, h, color) {
    this.g.fillStyle = color;
    this.g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  // The space between two walls is a room. Room n is the one you reach after breaking n walls.
  drawRooms(cam) {
    const { w, h, floor } = this;
    this.rect(0, 0, w, h, '#0d1014');
    const first = Math.floor((cam - FIRST_WALL) / WALL_GAP) + 1;
    for (let index = first; FIRST_WALL + (index - 1) * WALL_GAP - cam < w; index++) {
      const left = Math.round(FIRST_WALL + (index - 1) * WALL_GAP - cam);
      const room = ROOMS[Math.max(0, Math.min(ROOMS.length - 1, index))];
      const { map } = room;
      const box = (x, up, width, height, color) => this.rect(left + x, floor - up, width, height, color);
      const circle = (x, up, radius, color) => {
        for (let dy = -radius; dy <= radius; dy++) {
          const half = Math.round(Math.sqrt(radius * radius - dy * dy));
          box(x - half, up - dy, half * 2 + 1, 1, color);
        }
      };
      this.g.save();
      this.g.beginPath();
      this.g.rect(left, 0, WALL_GAP, h);
      this.g.clip();
      drawRoomArt(room, box, circle);
      box(0, 130, WALL_GAP, 12, '#0a0c10');
      box(WALL_GAP / 2 - 12, 118, 24, 4, '#ffd9a0');
      box(0, 0, WALL_GAP, h - floor, map.floor);
      box(0, 0, WALL_GAP, 2, '#14110e');
      for (let down = 10; down < h - floor; down += 10) box(0, -down, WALL_GAP, 1, map.line);
      for (let x = 20; x < WALL_GAP; x += 40) box(x, -2, 1, h - floor, map.line);
      this.g.restore();
    }
    if (!this.hideNames) this.drawMapNames(cam);
  }

  // One title per map, however many rooms it has. It slides along to stay in view while you are
  // inside that map. Orange means a ranked map.
  drawMapNames(cam) {
    const { g, w, floor } = this;
    g.font = '16px VT323, monospace';
    g.textAlign = 'center';
    for (const { map, first, count } of SPANS) {
      const left = first === 0 ? -Infinity : FIRST_WALL + (first - 1) * WALL_GAP - cam;
      const right = first + count === ROOMS.length ? Infinity : FIRST_WALL + (first + count - 1) * WALL_GAP - cam;
      if (right < 0 || left > w) continue;
      const sign = Math.ceil(g.measureText(map.name).width) + 10;
      const x = Math.round(Math.max(left + sign / 2 + 4, Math.min(w / 2, right - sign / 2 - 4)));
      this.rect(x - sign / 2, floor + 6, sign, 15, map.ranked ? '#ff8a1f' : '#0d1014');
      g.fillStyle = map.ranked ? '#14100a' : '#ecebe4';
      g.fillText(map.name, x, floor + 18);
    }
  }

  drawWall(wall, cam) {
    const x = wall.x - cam, top = this.floor - WALL_H;
    if (x > this.w || x + WALL_W < 0) return;
    const holeTop = this.floor - 66, holeBottom = this.floor - 5;
    this.rect(x - 1, top, WALL_W + 2, WALL_H, '#0a0c10');
    this.rect(x, top, WALL_W, WALL_H, '#c9bfa8');
    this.rect(x, top, 3, WALL_H, '#8a5a36');
    this.rect(x + WALL_W - 2, top, 2, WALL_H, '#a89d86');
    for (let y = top + 18; y < this.floor; y += 22) this.rect(x + 3, y, WALL_W - 3, 1, '#a89d86');
    if (wall.broken) {
      for (let i = 0; i < WALL_W + 2; i++) {
        const from = holeTop + JAG[i % JAG.length] - 4;
        const to = holeBottom - JAG[(i + 5) % JAG.length] + 3;
        this.rect(x - 1 + i, from, 1, to - from, i < 3 ? '#171b22' : '#1a2029');
      }
    } else if (wall.crack > 0) {
      const mid = this.floor - 36;
      for (let i = 0; i < wall.crack * 26; i++) {
        this.rect(x + (i % 5) + 2, mid - i, 1, 2, '#3a332a');
        this.rect(x + WALL_W - 3 - (i % 4), mid + i * 0.8, 1, 2, '#3a332a');
        if (i < wall.crack * 8) this.rect(x + i, mid + (i % 3), 2, 1, '#3a332a');
      }
    }
  }

  // Ram's BU-GI Auto Breacher rolls ahead of her and chews through the walls.
  drawBugi(screenX) {
    const x = screenX + 21, y = this.floor - 15;
    const working = this.mode === 'attack';
    const jitter = working ? Math.round(Math.sin(this.time * 90)) : 0;
    this.rect(x - 1, y + 7, 18, 9, '#0a0c10');
    this.rect(x, y + 8, 16, 7, '#2b2f37');
    for (let i = 0; i < 16; i += 4) this.rect(x + ((i + Math.floor(this.x / 3)) % 16), y + 13, 2, 2, '#596170');
    this.rect(x + 1, y + jitter, 12, 9, '#0a0c10');
    this.rect(x + 2, y + 1 + jitter, 10, 7, '#f2c14e');
    this.rect(x + 3, y + 2 + jitter, 3, 2, '#ff4d4d');
    for (let i = 0; i < 4; i++) {
      const spin = working || this.mode === 'run' ? Math.floor(this.time * 30 + i) % 2 : i % 2;
      this.rect(x + 13 + i, y + 1 + i + jitter, 2, 8 - i * 2, spin ? '#d9dde4' : '#7d8794');
    }
    if (working && Math.random() < 0.8) this.rect(x + 17 + Math.random() * 7, y - 2 + Math.random() * 12, 2, 1, '#ffd166');
  }

  pose() {
    if (this.mode === 'attack') return this.hit ? 'strike' : 'ready';
    if (this.mode === 'run') return `run${Math.floor(this.x / 11) % 4}`;
    if (this.mode === 'skid') return 'run0';
    if (this.mode === 'bonk' || this.mode === 'down' || this.mode === 'stumble') return 'hurt';
    if (this.mode === 'pose') return 'flex';
    if (this.mode === 'smug') return 'smug';
    return 'stand';
  }

  draw() {
    const g = this.g;
    const cam = Math.round(this.x - this.w * this.lead);
    const shakeX = this.shake ? (Math.random() - 0.5) * this.shake : 0;
    const shakeY = this.shake ? (Math.random() - 0.5) * this.shake * 0.6 : 0;
    g.save();
    g.translate(Math.round(shakeX), Math.round(shakeY));
    this.drawRooms(cam);

    if (this.mode === 'pose' && this.tier === 'legend') {
      const cx = this.x - cam, cy = this.floor - 32;
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6 + this.time * 0.7;
        g.fillStyle = 'rgba(255,209,102,0.16)';
        g.beginPath();
        g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 110, cy + Math.sin(a) * 110); g.lineTo(cx + Math.cos(a + 0.22) * 110, cy + Math.sin(a + 0.22) * 110);
        g.fill();
      }
    }

    for (const wall of this.walls) this.drawWall(wall, cam);

    const screenX = this.x - cam;
    if (this.mode === 'run' && !this.reduced) {
      for (let i = 0; i < 6; i++) {
        const length = 14 + ((i * 13 + Math.floor(this.time * 30) * 7) % 26);
        this.rect(screenX - 36 - length, this.floor - 54 + i * 9, length, 1, 'rgba(236,235,228,0.35)');
      }
    }

    // shadow, then Oryx
    this.rect(screenX - 18, this.floor - 1, 36, 3, 'rgba(0,0,0,0.4)');
    const image = this.sprites[this.runner][this.pose()];
    if (image.complete && image.naturalWidth) {
      const bob = this.mode === 'idle' || this.mode === 'smug' ? Math.round(Math.sin(this.time * 3)) : 0;
      g.save();
      g.translate(Math.round(screenX), Math.round(this.floor - SPRITE / 2 + 2 + this.y + bob + (this.mode === 'down' ? 18 : 0)));
      g.rotate(this.angle);
      g.drawImage(image, -SPRITE / 2, -SPRITE / 2, SPRITE, SPRITE);
      g.restore();
    }

    if (this.runner === 'ram') this.drawBugi(screenX);
    if (this.runner === 'ash' && this.mode === 'attack' && !this.hit && this.clock > 0.07) {
      // the round on its way to the wall
      const from = screenX + 28, to = this.walls[this.next].x - cam;
      const t = Math.min(1, (this.clock - 0.07) / (RUNNERS.ash.windup - 0.07));
      const x = from + (to - from) * t, y = this.floor - 36;
      this.rect(x - 14, y - 1, 10, 3, 'rgba(200,200,200,0.55)');
      this.rect(x - 5, y - 2, 8, 5, '#4d5545');
      this.rect(x + 3, y - 1, 2, 3, '#ff8a1f');
    }
    if (this.blast > 0) {
      const x = this.impact - cam, y = this.floor - 36;
      const size = this.runner === 'ash' ? 46 * (1 - this.blast / 0.28) + 10 : 26 * (1 - this.blast / 0.14) + 6;
      const colors = this.runner === 'ash' ? ['#e8641f', '#ffb23f', '#fff3c4'] : ['#1fb7a6', '#5fe3d2', '#e6fffb'];
      colors.forEach((color, i) => {
        const r = size * (1 - i * 0.3) / 2;
        this.rect(x - r, y - r * 0.6, r * 2, r * 1.2, color);
        this.rect(x - r * 0.6, y - r, r * 1.2, r * 2, color);
      });
    }
    if (this.flash > 0) {
      // Skeleton Key: muzzle flash and a spread of pellets.
      const muzzle = screenX + 26, y = this.floor - 36;
      this.rect(muzzle, y - 5, 8, 11, '#ffd166');
      this.rect(muzzle + 6, y - 2, 8, 5, '#fff3c4');
      for (let i = -3; i <= 3; i++) {
        const reach = 14 + ((i + 3) * 7) % 16;
        this.rect(muzzle + 8 + reach, y + i * 4, 6, 1, '#ffe08a');
      }
    }
    if (this.mode === 'down') {
      for (let i = 0; i < 3; i++) {
        const a = this.time * 5 + (i * Math.PI * 2) / 3;
        const sx = screenX - 18 + Math.cos(a) * 14, sy = this.floor - 38 + Math.sin(a) * 5;
        this.rect(sx - 2, sy, 5, 1, '#ffd166'); this.rect(sx, sy - 2, 1, 5, '#ffd166');
      }
    }
    for (const c of this.chunks) this.rect(c.x - cam, c.y, c.size, c.size, c.color);
    for (const d of this.dust) this.rect(d.x - cam - d.r / 2, d.y - d.r / 2, d.r, d.r, `rgba(214,205,186,${Math.max(0, d.life) * 0.35})`);
    for (const s of this.sparks) this.rect(s.x - cam, s.y, s.size, s.size, s.size > 1 ? '#ffd166' : '#fff3c4');
    g.restore();
  }
}
