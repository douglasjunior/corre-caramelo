import type { ObstacleKind } from './config';
import { box, ellipse, eye, INK, label, limb, paint, shape, stroke, type Ctx } from './draw-kit';

/**
 * Every obstacle is drawn with the origin at the bottom left corner of its hitbox, facing left (towards the dog). The
 * drawings are a bit larger than the hitboxes, so near misses count in favor of the player.
 */
export const DRAW_OBSTACLE: Record<ObstacleKind, (ctx: Ctx, time: number) => void> = {
  cadeira(ctx) {
    // White monobloc plastic chair, offended.
    const white = '#f7f9fc';
    const shade = '#cfd8e6';
    limb(ctx, [[14, -28], [10, -2]], shade, 6);
    limb(ctx, [[38, -28], [44, -2]], shade, 6);
    shape(ctx, [[13, -34], [17, -72], [42, -75], [46, -34]], white);
    for (const x of [23, 30, 37]) stroke(ctx, [[x, -68], [x, -58]], shade, 4);
    limb(ctx, [[6, -30], [-2, -1]], white, 7);
    limb(ctx, [[34, -30], [36, -1]], white, 7);
    box(ctx, -1, -36, 48, 11, 5, white);
    eye(ctx, 22, -49, 6, -2, 1);
    eye(ctx, 36, -50, 6, -2, 1);
    stroke(ctx, [[15, -60], [27, -54]], INK, 3.5);
    stroke(ctx, [[43, -61], [31, -55]], INK, 3.5);
    stroke(ctx, [[24, -39], [29, -42], [34, -39]], INK, 3);
  },

  buraco(ctx, time) {
    ellipse(ctx, 28, 3, 36, 11, '#6d7078', 3);
    ellipse(ctx, 28, 4, 29, 8, '#160b08', 0);
    // Whoever lives down there.
    const blink = time % 2.4 < 0.15 ? 0.15 : 1;
    ellipse(ctx, 20, 3, 4, 4 * blink, '#fff', 0);
    ellipse(ctx, 34, 3, 4, 4 * blink, '#fff', 0);
    ellipse(ctx, 19, 3, 1.8, 1.8 * blink, INK, 0);
    ellipse(ctx, 33, 3, 1.8, 1.8 * blink, INK, 0);
    // The traditional neighbor's warning: a stick with a plastic bag.
    stroke(ctx, [[55, 1], [64, -34]], '#8a5a2b', 5);
    const sway = Math.sin(time * 6) * 3;
    shape(ctx, [[64, -34], [80 + sway, -32], [74 + sway, -22], [62, -25]], '#ff5d73', 2.5);
  },

  ovo(ctx, time) {
    // The egg truck, with its loudspeaker.
    box(ctx, 24, -58, 56, 48, 7, '#ffd23f');
    box(ctx, -5, -44, 34, 34, 11, '#f7f9fc');
    box(ctx, 1, -40, 19, 15, 5, '#8fdcff', 2.5);
    eye(ctx, 7, -33, 4.5, -1.5, 0);
    eye(ctx, 16, -33, 4.5, -1.5, 0);
    stroke(ctx, [[-2, -18], [6, -14], [14, -18]], INK, 3);
    ellipse(ctx, -3, -22, 3.5, 4, '#ffe14d', 2);
    label(ctx, 'OVO', 52, -44, 16, '#e5383b', 4);
    label(ctx, '30 por 10', 52, -27, 9.5, INK, 0);
    shape(ctx, [[30, -66], [12, -76], [12, -54], [30, -62]], '#e5383b', 3);
    box(ctx, 29, -68, 9, 11, 3, '#8d96a8', 2.5);
    for (let i = 0; i < 2; i++) {
      const radius = 7 + ((time * 22 + i * 9) % 18);
      ctx.beginPath();
      ctx.arc(10, -65, radius, Math.PI * 0.75, Math.PI * 1.25);
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = INK;
      ctx.stroke();
    }
    for (const x of [13, 63]) {
      ellipse(ctx, x, -10, 11, 11, '#3a3a46');
      ellipse(ctx, x, -10, 4, 4, '#cfd8e6', 0);
    }
  },

  chinelo(ctx, time) {
    // A flying flip-flop, thrown by some mother with perfect aim.
    for (const y of [-20, -12, -4]) stroke(ctx, [[46, y], [68 + Math.sin(time * 30 + y) * 7, y]], '#fff', 3);
    ctx.save();
    ctx.translate(19, -12);
    ctx.rotate(Math.sin(time * 16) * 0.28);
    box(ctx, -25, -6, 50, 17, 8.5, '#f7f9fc', 3);
    box(ctx, -25, -12, 50, 13, 6.5, '#2f80ed', 3);
    stroke(ctx, [[-12, -12], [-6, -22], [6, -12]], INK, 7);
    stroke(ctx, [[-12, -12], [-6, -22], [6, -12]], '#ffd23f', 3.5);
    eye(ctx, -15, 0, 5, -1.5, 0);
    eye(ctx, -3, 0, 5, -1.5, 0);
    stroke(ctx, [[-21, -7], [-12, -4]], INK, 3);
    stroke(ctx, [[5, -7], [-5, -4]], INK, 3);
    ctx.restore();
  },

  moto(ctx, time) {
    // A delivery rider in a great hurry.
    box(ctx, 42, -76, 30, 34, 5, '#e5383b');
    label(ctx, 'JÁ', 57, -65, 11, '#fff', 3);
    label(ctx, 'VAI!', 57, -53, 11, '#fff', 3);
    limb(ctx, [[10, -18], [16, -42]], '#8d96a8', 5);
    shape(ctx, [[12, -30], [32, -36], [58, -38], [62, -18], [22, -16]], '#22b573');
    limb(ctx, [[42, -40], [27, -30], [26, -16]], '#3d4a7a', 8);
    limb(ctx, [[42, -42], [34, -57]], '#ff8c42', 13);
    limb(ctx, [[34, -55], [17, -44]], '#ff8c42', 6);
    ellipse(ctx, 29, -68, 14, 13, '#2f80ed');
    box(ctx, 15, -73, 15, 11, 5, '#8fdcff', 2.5);
    eye(ctx, 20, -68, 3.5, -1, 0);
    eye(ctx, 27, -68, 3.5, -1, 0);
    ellipse(ctx, 8, -37, 5, 5, '#ffe14d', 2.5);
    for (const x of [9, 56]) {
      ellipse(ctx, x, -13, 13, 13, '#3a3a46');
      ellipse(ctx, x, -13, 5, 5, '#cfd8e6', 0);
      const spin = -time * 20;
      stroke(ctx, [[x, -13], [x + Math.cos(spin) * 9, -13 + Math.sin(spin) * 9]], '#cfd8e6', 2);
    }
    const puff = (time * 60) % 24;
    ellipse(ctx, 72 + puff, -14 - puff * 0.4, 3 + puff * 0.25, 3 + puff * 0.25, '#e8e8ee', 2);
  },
};

/** A pão de queijo, centered at (0, 0). */
export function drawPickup(ctx: Ctx, time: number): void {
  const bounce = Math.sin(time * 6) * 1.5;
  ctx.save();
  ctx.translate(0, bounce);
  ellipse(ctx, 0, 0, 16, 16, 'rgba(255, 244, 170, 0.55)', 0);
  ctx.beginPath();
  ctx.moveTo(-12, 3);
  ctx.bezierCurveTo(-15, -9, -4, -13, 1, -11);
  ctx.bezierCurveTo(10, -14, 15, -4, 12, 3);
  ctx.bezierCurveTo(10, 13, -9, 13, -12, 3);
  paint(ctx, '#ffd364', 3);
  ellipse(ctx, -5, -5, 4, 2.5, '#fff0b8', 0, -0.5);
  for (const [x, y] of [[5, -5], [7, 4], [-6, 5]] as const) ellipse(ctx, x, y, 2.2, 1.7, '#d98a2b', 0);
  ctx.restore();
}
