/** All sizes are in world units: the world is always WORLD_WIDTH wide. Heights grow upwards from the street. */
export const WORLD_WIDTH = 400;
/** Horizontal position of the left edge of the dog hitbox. */
export const DOG_X = 62;
export const DOG_WIDTH = 40;
export const DOG_HEIGHT = 46;

export const JUMP_HEIGHT = 165;
export const JUMP_TIME = 0.78;
export const GRAVITY = (8 * JUMP_HEIGHT) / JUMP_TIME ** 2;
export const JUMP_VELOCITY = (GRAVITY * JUMP_TIME) / 2;
/** A tap this long before landing still makes the dog jump on touchdown. */
export const JUMP_BUFFER = 0.13;

export const START_SPEED = 240;
export const MAX_SPEED = 430;
/** World units per second gained every second. */
export const ACCELERATION = 3.2;

export type ObstacleKind = 'cadeira' | 'buraco' | 'ovo' | 'chinelo' | 'moto';

export interface ObstacleSpec {
  width: number;
  height: number;
  /** Height of the bottom of the hitbox above the street. */
  lift: number;
  /** Speed of its own, added to the street speed. */
  extraSpeed: number;
}

export const OBSTACLES: Record<ObstacleKind, ObstacleSpec> = {
  cadeira: { width: 40, height: 58, lift: 0, extraSpeed: 0 },
  buraco: { width: 56, height: 6, lift: 0, extraSpeed: 0 },
  ovo: { width: 70, height: 56, lift: 0, extraSpeed: 0 },
  chinelo: { width: 38, height: 24, lift: 24, extraSpeed: 70 },
  moto: { width: 62, height: 58, lift: 0, extraSpeed: 100 },
};
