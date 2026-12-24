import {
  ACCELERATION,
  DOG_HEIGHT,
  DOG_WIDTH,
  DOG_X,
  GRAVITY,
  JUMP_BUFFER,
  JUMP_HEIGHT,
  JUMP_TIME,
  JUMP_VELOCITY,
  MAX_SPEED,
  OBSTACLES,
  START_SPEED,
  WORLD_WIDTH,
  type ObstacleKind,
} from './config';

export interface Obstacle {
  id: number;
  kind: ObstacleKind;
  /** Left edge of the hitbox. */
  x: number;
}

export interface Pickup {
  id: number;
  x: number;
  y: number;
}

export interface GameState {
  time: number;
  distance: number;
  speed: number;
  score: number;
  /** Height of the dog's paws above the street. */
  dogY: number;
  dogVelocity: number;
  jumpBuffer: number;
  obstacles: Obstacle[];
  pickups: Pickup[];
  /** Estimated time at which the last spawned obstacle reaches the dog. */
  lastArrival: number;
  nextInterval: number;
  /** Drawn once per obstacle: drawing it on every frame would favor the ones that show up earliest. */
  nextKind: ObstacleKind;
  nextId: number;
  crashedInto: ObstacleKind | null;
}

export type GameEvent = 'jump' | 'land' | 'pickup' | 'moto' | 'chinelo' | 'crash';

export type Random = () => number;

const FIRST_ARRIVAL = 2.4;
const UNLOCK_AT: Record<ObstacleKind, number> = { cadeira: 0, buraco: 0, ovo: 7, chinelo: 13, moto: 20 };
/** Extra distance beyond the right edge, so fast obstacles can be announced before they show up. */
const WARNING_DISTANCE = 130;
const PICKUP_RADIUS = 14;

export function createGame(): GameState {
  return {
    time: 0,
    distance: 0,
    speed: START_SPEED,
    score: 0,
    dogY: 0,
    dogVelocity: 0,
    jumpBuffer: 0,
    obstacles: [],
    pickups: [],
    lastArrival: 0,
    nextInterval: FIRST_ARRIVAL,
    nextKind: 'cadeira',
    nextId: 1,
    crashedInto: null,
  };
}

export function requestJump(state: GameState): void {
  if (!state.crashedInto) state.jumpBuffer = JUMP_BUFFER;
}

export function speedAt(time: number): number {
  return Math.min(MAX_SPEED, START_SPEED + ACCELERATION * time);
}

/** Advances the run by dt seconds and returns what happened. Mutates the state. */
export function step(state: GameState, dt: number, random: Random = Math.random): GameEvent[] {
  if (state.crashedInto) return [];
  const events: GameEvent[] = [];

  state.time += dt;
  state.speed = speedAt(state.time);
  state.distance += state.speed * dt;

  moveDog(state, dt, events);

  for (const obstacle of state.obstacles) {
    const before = obstacle.x;
    obstacle.x -= (state.speed + OBSTACLES[obstacle.kind].extraSpeed) * dt;
    const announced = obstacle.kind === 'moto' || obstacle.kind === 'chinelo';
    if (announced && before >= WORLD_WIDTH && obstacle.x < WORLD_WIDTH) events.push(obstacle.kind as 'moto' | 'chinelo');
  }
  for (const pickup of state.pickups) pickup.x -= state.speed * dt;

  state.obstacles = state.obstacles.filter(obstacle => obstacle.x > -140);
  state.pickups = state.pickups.filter(pickup => pickup.x > -40);

  spawn(state, random);
  collect(state, events);

  const hit = state.obstacles.find(obstacle => collides(state.dogY, obstacle));
  if (hit) {
    state.crashedInto = hit.kind;
    events.push('crash');
  }
  return events;
}

export function collides(dogY: number, obstacle: Obstacle): boolean {
  const { width, height, lift } = OBSTACLES[obstacle.kind];
  return (
    obstacle.x < DOG_X + DOG_WIDTH && obstacle.x + width > DOG_X && dogY < lift + height && dogY + DOG_HEIGHT > lift
  );
}

function moveDog(state: GameState, dt: number, events: GameEvent[]): void {
  if (state.jumpBuffer > 0 && state.dogY === 0) {
    state.dogVelocity = JUMP_VELOCITY;
    state.jumpBuffer = 0;
    events.push('jump');
  }
  state.jumpBuffer = Math.max(0, state.jumpBuffer - dt);

  if (state.dogY === 0 && state.dogVelocity === 0) return;
  state.dogY += state.dogVelocity * dt - (GRAVITY * dt * dt) / 2;
  state.dogVelocity -= GRAVITY * dt;
  if (state.dogY <= 0) {
    state.dogY = 0;
    state.dogVelocity = 0;
    events.push('land');
  }
}

function collect(state: GameState, events: GameEvent[]): void {
  state.pickups = state.pickups.filter(pickup => {
    const nearestX = Math.max(DOG_X, Math.min(pickup.x, DOG_X + DOG_WIDTH));
    const nearestY = Math.max(state.dogY, Math.min(pickup.y, state.dogY + DOG_HEIGHT));
    const touched = Math.hypot(pickup.x - nearestX, pickup.y - nearestY) <= PICKUP_RADIUS;
    if (touched) {
      state.score += 1;
      events.push('pickup');
    }
    return !touched;
  });
}

/**
 * Obstacles are spaced by the time between their arrivals at the dog, never by distance, so the dog always has time to
 * land and jump again, even when a fast obstacle is chasing a slow one.
 */
function spawn(state: GameState, random: Random): void {
  const kind = state.nextKind;
  const spec = OBSTACLES[kind];
  const x = WORLD_WIDTH + (spec.extraSpeed > 0 ? WARNING_DISTANCE : 20);
  const arrival = state.time + (x - DOG_X - DOG_WIDTH) / (state.speed + spec.extraSpeed);
  if (arrival < state.lastArrival + state.nextInterval) return;

  const gap = arrival - state.lastArrival;
  state.obstacles.push({ id: state.nextId++, kind, x });
  state.lastArrival = arrival;
  const unlocked = (Object.keys(OBSTACLES) as ObstacleKind[]).filter(other => state.time >= UNLOCK_AT[other]);
  state.nextKind = unlocked[Math.floor(random() * unlocked.length)] ?? 'cadeira';
  // Breathing room shrinks as the run gets faster, but never below a full jump plus reaction time.
  const hurry = (state.speed - START_SPEED) / (MAX_SPEED - START_SPEED);
  state.nextInterval = JUMP_TIME + 0.42 - 0.08 * hurry + random() * (0.9 - 0.4 * hurry);

  if (spec.extraSpeed === 0 && random() < 0.6) {
    // An arc that follows the jump over this obstacle.
    const center = x + spec.width / 2;
    for (const offset of [-1, 0, 1]) {
      const y = JUMP_HEIGHT - 28 - Math.abs(offset) * 24;
      state.pickups.push({ id: state.nextId++, x: center + offset * 40, y });
    }
  } else if (gap > 1.5 && random() < 0.7) {
    // A row on the ground, halfway through the free stretch before this obstacle.
    const start = x - (state.speed * gap) / 2;
    if (start > WORLD_WIDTH) {
      for (const offset of [0, 1, 2]) state.pickups.push({ id: state.nextId++, x: start + offset * 32, y: 22 });
    }
  }
}
