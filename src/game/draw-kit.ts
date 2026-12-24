/** Small helpers for the thick-outline cartoon look. Canvas y grows downwards here. */
export type Ctx = CanvasRenderingContext2D;

export const INK = '#33190c';

export function paint(ctx: Ctx, fill: string, line = 3.5): void {
  ctx.fillStyle = fill;
  ctx.fill();
  if (line > 0) {
    ctx.lineWidth = line;
    ctx.strokeStyle = INK;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }
}

export function ellipse(ctx: Ctx, x: number, y: number, rx: number, ry: number, fill: string, line = 3.5, angle = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
  paint(ctx, fill, line);
}

export function box(ctx: Ctx, x: number, y: number, w: number, h: number, r: number, fill: string, line = 3.5) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  paint(ctx, fill, line);
}

export function shape(ctx: Ctx, points: [number, number][], fill: string, line = 3.5) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  paint(ctx, fill, line);
}

export function stroke(ctx: Ctx, points: [number, number][], color: string, width: number) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.stroke();
}

/** A stroke with an ink outline, for legs, tails and tubes. */
export function limb(ctx: Ctx, points: [number, number][], color: string, width: number) {
  stroke(ctx, points, INK, width + 6);
  stroke(ctx, points, color, width);
}

export function eye(ctx: Ctx, x: number, y: number, radius: number, lookX = 0, lookY = 0, pupil = 0.45) {
  ellipse(ctx, x, y, radius, radius * 1.1, '#fff', 2.5);
  ellipse(ctx, x + lookX, y + lookY, radius * pupil, radius * pupil, INK, 0);
  ellipse(ctx, x + lookX - radius * 0.15, y + lookY - radius * 0.2, radius * 0.14, radius * 0.14, '#fff', 0);
}

export function label(ctx: Ctx, text: string, x: number, y: number, size: number, fill = '#fff', outline = 4) {
  ctx.font = `900 ${size}px "Arial Rounded MT Bold", ui-rounded, system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  if (outline > 0) {
    ctx.lineWidth = outline;
    ctx.strokeStyle = INK;
    ctx.strokeText(text, x, y);
  }
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}
