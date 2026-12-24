import { DOG_WIDTH, DOG_X, JUMP_HEIGHT, OBSTACLES, WORLD_WIDTH } from './config';
import { drawDog, type DogMood } from './draw-dog';
import { drawPickup, DRAW_OBSTACLE } from './draw-items';
import { ellipse, label, shape, type Ctx } from './draw-kit';
import { drawScenery } from './draw-scenery';
import type { GameState } from './engine';

export interface Popup {
  text: string;
  x: number;
  y: number;
  age: number;
}

export interface Scene {
  state: GameState;
  /** Seconds since the page opened, for animations that run even when the game does not. */
  time: number;
  mood: DogMood;
  popups: Popup[];
  /** Seconds since the crash, or 0. */
  crashAge: number;
}

export const POPUP_LIFE = 0.8;

/** Canvas y of the street line, for a world of the given height. */
export function groundY(height: number): number {
  // Leaves room for a full jump above, and keeps the dog clear of the bottom edge.
  return Math.max(JUMP_HEIGHT + 130, Math.round(height * 0.74));
}

export function render(ctx: Ctx, height: number, scene: Scene, shake: boolean): void {
  const { state, time, mood, popups, crashAge } = scene;
  const ground = groundY(height);

  ctx.save();
  if (shake && crashAge > 0 && crashAge < 0.35) {
    const strength = (0.35 - crashAge) * 24;
    ctx.translate(Math.sin(time * 90) * strength, Math.cos(time * 70) * strength);
  }
  drawScenery(ctx, height, ground, state.distance, time);

  for (const obstacle of state.obstacles) {
    ctx.save();
    ctx.translate(obstacle.x, ground - OBSTACLES[obstacle.kind].lift);
    DRAW_OBSTACLE[obstacle.kind](ctx, time);
    ctx.restore();
    if (obstacle.x >= WORLD_WIDTH && OBSTACLES[obstacle.kind].extraSpeed > 0) {
      drawWarning(ctx, ground - 72, obstacle.kind === 'moto' ? 'BI BI!' : 'VUUSH!', time);
    }
  }

  for (const pickup of state.pickups) {
    ctx.save();
    ctx.translate(pickup.x, ground - pickup.y);
    drawPickup(ctx, time + pickup.id);
    ctx.restore();
  }

  const dogCenter = DOG_X + DOG_WIDTH / 2;
  const shadow = 1 - Math.min(0.6, state.dogY / JUMP_HEIGHT);
  ellipse(ctx, dogCenter + 4, ground + 2, 34 * shadow, 6 * shadow, 'rgba(0, 0, 0, 0.25)', 0);
  ctx.save();
  if (mood === 'dead') {
    // Bounces back and lands dizzy.
    const t = Math.min(crashAge, 0.6) / 0.6;
    ctx.translate(dogCenter - 22 * t, ground - state.dogY * (1 - t) - Math.sin(t * Math.PI) * 55);
    ctx.translate(0, -35);
    ctx.rotate(-t * Math.PI * 2);
    ctx.translate(0, 35);
  } else {
    ctx.translate(dogCenter - 5, ground - state.dogY);
  }
  drawDog(ctx, mood, time);
  ctx.restore();

  for (const popup of popups) {
    ctx.globalAlpha = Math.max(0, 1 - popup.age / POPUP_LIFE);
    label(ctx, popup.text, popup.x, ground - popup.y - popup.age * 50, 18, '#ffe14d', 5);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawWarning(ctx: Ctx, y: number, text: string, time: number): void {
  const x = WORLD_WIDTH - 36 + Math.sin(time * 25) * 3;
  shape(ctx, [[x, y - 24], [x + 25, y + 19], [x - 25, y + 19]], '#ffe14d', 4);
  label(ctx, '!', x, y + 4, 26, '#e5383b', 0);
  label(ctx, text, x - 8, y - 38, 16, '#fff', 5);
}
