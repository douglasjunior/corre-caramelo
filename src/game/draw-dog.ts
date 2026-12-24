import { box, ellipse, eye, INK, limb, paint, shape, stroke, type Ctx } from './draw-kit';

export type DogMood = 'run' | 'jump' | 'idle' | 'dead';

const CARAMEL = '#e59a3c';
const CARAMEL_DARK = '#b86a22';
const CREAM = '#ffe4b3';

/** Draws the caramel mutt with its paws at (0, 0), centered horizontally, facing right. */
export function drawDog(ctx: Ctx, mood: DogMood, time: number): void {
  const running = mood === 'run';
  const cycle = time * 15;
  const bob = running ? Math.abs(Math.sin(cycle)) * 3 : mood === 'idle' ? Math.sin(time * 4) * 1.2 : 0;

  const leg = (hipX: number, phase: number, color: string) => {
    let footX = hipX + 2;
    let footY = -3;
    if (running) {
      // The paw swings forward in the air and pushes back on the ground.
      footX = hipX - Math.cos(cycle + phase) * 13;
      footY = -3 - Math.max(0, Math.sin(cycle + phase)) * 11;
    } else if (mood === 'jump') {
      footX = hipX + (hipX > 0 ? 14 : -14);
      footY = -11;
    }
    limb(ctx, [[hipX, -22 - bob], [footX, footY]], color, 7);
    ellipse(ctx, footX + 3, footY, 6, 4, CREAM, 2.5);
  };

  ctx.save();
  if (mood === 'jump') {
    ctx.translate(0, -24);
    ctx.rotate(-0.16);
    ctx.translate(0, 24);
  }

  leg(-13, Math.PI, CARAMEL_DARK);
  leg(13, Math.PI * 1.6, CARAMEL_DARK);

  const wag = Math.sin(time * (mood === 'dead' ? 0 : 18)) * 7;
  limb(ctx, [[-24, -32 - bob], [-34, -40 - bob], [-35 + wag, -54 - bob]], CARAMEL, 7);

  ellipse(ctx, -2, -29 - bob, 28, 17, CARAMEL);
  ellipse(ctx, 5, -22 - bob, 16, 8, CREAM, 0);

  leg(-17, 0, CARAMEL);
  leg(11, Math.PI * 0.6, CARAMEL);

  const headY = -52 - bob;
  // Far ear.
  shape(ctx, [[8, headY - 12], [6, headY - 34], [22, headY - 17]], CARAMEL_DARK);
  ellipse(ctx, 19, headY, 21, 19, CARAMEL);
  // Muzzle.
  ellipse(ctx, 32, headY + 7, 14, 10, CREAM);
  ellipse(ctx, 43, headY + 2, 5.5, 4.5, INK, 0);

  if (mood === 'dead') {
    for (const x of [16, 31]) {
      stroke(ctx, [[x - 5, headY - 11], [x + 4, headY - 2]], INK, 3.5);
      stroke(ctx, [[x + 4, headY - 11], [x - 5, headY - 2]], INK, 3.5);
    }
    box(ctx, 31, headY + 12, 9, 15, 4.5, '#ff7b93', 2.5);
  } else {
    const wide = mood === 'jump' ? 1.2 : 1;
    eye(ctx, 16, headY - 6, 7.5 * wide, 2, 0, mood === 'jump' ? 0.3 : 0.5);
    eye(ctx, 31, headY - 8, 6.5 * wide, 2, 0, mood === 'jump' ? 0.3 : 0.5);
    if (mood === 'jump') {
      ellipse(ctx, 33, headY + 13, 5, 6, '#7a1f2b', 2.5);
    } else {
      // Silly grin with the tongue flapping in the wind.
      const flap = running ? Math.sin(cycle) * 3 : 0;
      box(ctx, 27, headY + 12, 9, 12 + flap, 4.5, '#ff7b93', 2.5);
      ctx.beginPath();
      ctx.arc(31, headY + 6, 9, 0.25, Math.PI - 0.5);
      ctx.lineWidth = 3;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
  }

  // Near ear, floppy, bouncing with the run.
  const flop = running ? Math.sin(cycle) * 4 : mood === 'jump' ? -10 : 0;
  ctx.beginPath();
  ctx.moveTo(8, headY - 15);
  ctx.quadraticCurveTo(-16, headY - 16 + flop, -9, headY + 8 + flop);
  ctx.quadraticCurveTo(4, headY + 6 + flop, 12, headY - 7);
  ctx.closePath();
  paint(ctx, CARAMEL_DARK);

  // Red collar with a gold tag.
  limb(ctx, [[5, headY + 14], [20, headY + 19]], '#e5383b', 4);
  ellipse(ctx, 14, headY + 23, 4, 4, '#ffd23f', 2);
  ctx.restore();

  if (mood === 'dead') {
    for (let i = 0; i < 3; i++) {
      const angle = time * 5 + (i * Math.PI * 2) / 3;
      star(ctx, 19 + Math.cos(angle) * 27, -82 + Math.sin(angle) * 8, 7);
    }
  }
}

function star(ctx: Ctx, x: number, y: number, radius: number): void {
  const points: [number, number][] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? radius * 0.45 : radius;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    points.push([x + Math.cos(angle) * r, y + Math.sin(angle) * r]);
  }
  shape(ctx, points, '#ffe14d', 2);
}
