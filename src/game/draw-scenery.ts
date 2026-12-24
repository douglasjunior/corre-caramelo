import { WORLD_WIDTH } from './config';
import { box, ellipse, eye, INK, label, shape, stroke, type Ctx } from './draw-kit';

const HOUSES = [
  { width: 104, height: 112, wall: '#ff8a65', roof: '#b23a2f', sign: '' },
  { width: 92, height: 140, wall: '#4fc3c7', roof: '#2a7a86', sign: 'PADARIA' },
  { width: 116, height: 98, wall: '#ffd166', roof: '#c4572e', sign: '' },
  { width: 88, height: 126, wall: '#b39ddb', roof: '#6a4c9c', sign: 'BAR DO ZÉ' },
  { width: 100, height: 108, wall: '#8bd17c', roof: '#b23a2f', sign: 'AÇAÍ' },
];
const HOUSES_WIDTH = HOUSES.reduce((sum, house) => sum + house.width, 0);
/** Height of the sidewalk between the houses and the line where the dog runs. */
const SIDEWALK = 30;

const wrap = (value: number, size: number) => ((value % size) + size) % size;

/** Paints the whole backdrop. `ground` is the canvas y of the line where the dog runs. */
export function drawScenery(ctx: Ctx, height: number, ground: number, distance: number, time: number): void {
  const sky = ctx.createLinearGradient(0, 0, 0, ground);
  sky.addColorStop(0, '#41b6f5');
  sky.addColorStop(1, '#d4f4ff');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WORLD_WIDTH, height);

  drawSun(ctx, 318, Math.max(128, ground * 0.24), time);
  for (let i = 0; i < 4; i++) {
    const x = wrap(i * 150 - distance * 0.06 - time * 6, WORLD_WIDTH + 160) - 80;
    drawCloud(ctx, x, 100 + ((i * 83) % Math.max(100, ground - 300)));
  }

  const base = ground - SIDEWALK;
  // Far hills, with a little favela of colorful dots.
  for (let i = 0; i < 4; i++) {
    const x = wrap(i * 170 - distance * 0.1, 680) - 140;
    ellipse(ctx, x, base, 130, 150 + (i % 2) * 50, i % 2 ? '#8fd6a8' : '#7ac79a', 0);
    for (let j = 0; j < 6; j++) {
      ctx.fillStyle = ['#ffb4a2', '#ffe8a3', '#c9e4ff'][j % 3] ?? '#fff';
      ctx.fillRect(x - 55 + j * 20, base - 120 - ((j * 13) % 22), 13, 11);
    }
  }

  let x = -wrap(distance * 0.35, HOUSES_WIDTH);
  while (x < WORLD_WIDTH) {
    for (const house of HOUSES) {
      if (x + house.width > 0 && x < WORLD_WIDTH) drawHouse(ctx, x, base, house);
      x += house.width;
    }
  }

  drawWires(ctx, base, distance);

  // Sidewalk, curb and asphalt.
  ctx.fillStyle = '#e9d8c4';
  ctx.fillRect(0, base, WORLD_WIDTH, SIDEWALK - 12);
  for (let sx = -wrap(distance, 44); sx < WORLD_WIDTH; sx += 44) {
    stroke(ctx, [[sx, base + 1], [sx - 8, ground - 13]], '#c6b09a', 2);
  }
  stroke(ctx, [[-5, base], [WORLD_WIDTH + 5, base]], INK, 3);
  ctx.fillStyle = '#5b5f6b';
  ctx.fillRect(0, ground - 12, WORLD_WIDTH, height - ground + 12);
  stroke(ctx, [[-5, ground - 12], [WORLD_WIDTH + 5, ground - 12]], INK, 3.5);
  for (let sx = -wrap(distance, 110); sx < WORLD_WIDTH; sx += 110) {
    box(ctx, sx, ground + 34, 54, 9, 4, '#ffd23f', 0);
  }
  for (let i = 0; i < 24; i++) {
    const px = wrap(i * 97 - distance, WORLD_WIDTH + 20) - 10;
    const py = ground + 6 + ((i * 53) % Math.max(20, height - ground - 10));
    ellipse(ctx, px, py, 2.5, 1.5, '#767b88', 0);
  }
}

function drawSun(ctx: Ctx, x: number, y: number, time: number): void {
  for (let i = 0; i < 10; i++) {
    const angle = time * 0.4 + (i * Math.PI) / 5;
    stroke(
      ctx,
      [[x + Math.cos(angle) * 38, y + Math.sin(angle) * 38], [x + Math.cos(angle) * 48, y + Math.sin(angle) * 48]],
      '#ffd23f',
      6,
    );
  }
  ellipse(ctx, x, y, 31, 31, '#ffe14d');
  eye(ctx, x - 10, y - 6, 6.5, -2, 2);
  eye(ctx, x + 10, y - 6, 6.5, -2, 2);
  ctx.beginPath();
  ctx.arc(x, y + 5, 13, 0.2, Math.PI - 0.2);
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function drawCloud(ctx: Ctx, x: number, y: number): void {
  for (const [dx, dy, r] of [[-24, 4, 16], [0, -6, 23], [24, 3, 17]] as const) ellipse(ctx, x + dx, y + dy, r, r, '#fff', 0);
  box(ctx, x - 40, y + 3, 80, 17, 8, '#fff', 0);
}

function drawHouse(ctx: Ctx, x: number, base: number, house: (typeof HOUSES)[number]): void {
  const { width, height, wall, roof, sign } = house;
  const top = base - height;
  box(ctx, x + 2, top, width - 4, height, 3, wall, 3);
  shape(ctx, [[x - 2, top + 2], [x + 12, top - 22], [x + width - 12, top - 22], [x + width + 2, top + 2]], roof, 3);
  for (const wx of [x + 14, x + width - 40]) {
    box(ctx, wx, top + 20, 26, 26, 4, '#8fdcff', 3);
    stroke(ctx, [[wx + 13, top + 20], [wx + 13, top + 46]], INK, 2);
  }
  box(ctx, x + width / 2 - 14, base - 46, 28, 46, 6, '#8a5a2b', 3);
  ellipse(ctx, x + width / 2 + 7, base - 23, 2.5, 2.5, '#ffd23f', 0);
  if (sign) {
    box(ctx, x + 10, base - 68, width - 20, 17, 4, '#fff', 2.5);
    label(ctx, sign, x + width / 2, base - 59, 11, INK, 0);
  }
}

function drawWires(ctx: Ctx, base: number, distance: number): void {
  const spacing = 260;
  for (let x = -wrap(distance * 0.6, spacing) - spacing; x < WORLD_WIDTH + spacing; x += spacing) {
    for (const drop of [0, 12]) {
      ctx.beginPath();
      ctx.moveTo(x, base - 186 + drop);
      ctx.quadraticCurveTo(x + spacing / 2, base - 150 + drop, x + spacing, base - 186 + drop);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#3a3a46';
      ctx.stroke();
    }
    box(ctx, x - 4, base - 196, 8, 196, 3, '#a58a72', 2.5);
    box(ctx, x - 18, base - 190, 36, 6, 3, '#a58a72', 2);
  }
}
