import { describe, expect, it } from 'vitest';

import { DOG_WIDTH, DOG_X, JUMP_HEIGHT, JUMP_TIME, MAX_SPEED, OBSTACLES, START_SPEED, type ObstacleKind } from './config';
import { collides, createGame, requestJump, speedAt, step, type GameState, type Obstacle } from './engine';

const DT = 1 / 120;
const KINDS = Object.keys(OBSTACLES) as ObstacleKind[];

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

/** Whether a jump pressed when the obstacle is `gap` units ahead of the dog gets over it. */
function clears(kind: ObstacleKind, speed: number, gap: number): boolean {
  const { extraSpeed, width } = OBSTACLES[kind];
  const obstacle: Obstacle = { id: 1, kind, x: DOG_X + DOG_WIDTH + gap };
  const state = createGame();
  requestJump(state);
  while (obstacle.x + width > DOG_X) {
    step(state, DT, () => 0);
    state.obstacles = [];
    obstacle.x -= (speed + extraSpeed) * DT;
    if (collides(state.dogY, obstacle)) return false;
  }
  return true;
}

/** Jumps so that the obstacle goes by in the middle of the time the dog spends in the air. */
function autoplay(state: GameState): void {
  const next = state.obstacles.find(o => o.x + OBSTACLES[o.kind].width > DOG_X);
  if (!next || state.dogY > 0) return;
  const { width, extraSpeed } = OBSTACLES[next.kind];
  const speed = state.speed + extraSpeed;
  const lead = (JUMP_TIME - (width + DOG_WIDTH) / speed) / 2;
  if ((next.x - DOG_X - DOG_WIDTH) / speed <= lead) requestJump(state);
}

describe('engine', () => {
  it('jumps up to the set height and lands', () => {
    const state = createGame();
    requestJump(state);
    let highest = 0;
    let airtime = 0;
    do {
      step(state, DT);
      highest = Math.max(highest, state.dogY);
      airtime += DT;
    } while (state.dogY > 0);

    expect(highest).toBeCloseTo(JUMP_HEIGHT, 0);
    expect(airtime).toBeCloseTo(JUMP_TIME, 1);
  });

  it('gets faster over time, up to a limit', () => {
    expect(speedAt(0)).toBe(START_SPEED);
    expect(speedAt(20)).toBeGreaterThan(speedAt(10));
    expect(speedAt(10_000)).toBe(MAX_SPEED);
  });

  it('scores a pão de queijo once', () => {
    const state = createGame();
    state.pickups = [{ id: 1, x: DOG_X + 10, y: 20 }];

    expect(step(state, DT)).toContain('pickup');
    expect(state.score).toBe(1);
    expect(state.pickups).toHaveLength(0);
  });

  it('ends the run on a hit', () => {
    const state = createGame();
    state.obstacles = [{ id: 1, kind: 'cadeira', x: DOG_X + 20 }];

    expect(step(state, DT)).toContain('crash');
    expect(state.crashedInto).toBe('cadeira');
    expect(step(state, DT)).toEqual([]);
  });

  it.each(KINDS.flatMap(kind => [START_SPEED, MAX_SPEED].map(speed => ({ kind, speed }))))(
    'leaves a comfortable window to jump over $kind at speed $speed',
    ({ kind, speed }) => {
      let frames = 0;
      let longest = 0;
      for (let gap = 0; gap < 400; gap += (speed + OBSTACLES[kind].extraSpeed) / 60) {
        frames = clears(kind, speed, gap) ? frames + 1 : 0;
        longest = Math.max(longest, frames);
      }
      // At least 9 consecutive frames at 60 fps (150 ms) in which tapping works.
      expect(longest).toBeGreaterThanOrEqual(9);
    },
  );

  it('never spawns an impossible sequence, up to top speed', () => {
    const met = new Set<ObstacleKind>();
    for (let seed = 1; seed <= 40; seed++) {
      const random = seeded(seed * 7919);
      const state = createGame();
      while (state.time < 180 && !state.crashedInto) {
        autoplay(state);
        step(state, DT, random);
        for (const obstacle of state.obstacles) met.add(obstacle.kind);
      }

      expect({ seed, crashedInto: state.crashedInto, time: Math.round(state.time) }).toEqual({
        seed,
        crashedInto: null,
        time: 180,
      });
      expect(state.score).toBeGreaterThan(0);
    }
    expect(met.size).toBe(KINDS.length);
  });

  it('keeps mixing every obstacle at top speed', () => {
    const random = seeded(2024);
    const state = createGame();
    const spawned = new Map<number, ObstacleKind>();
    while (state.time < 600) {
      autoplay(state);
      step(state, DT, random);
      if (state.time > 100) for (const obstacle of state.obstacles) spawned.set(obstacle.id, obstacle.kind);
    }

    for (const kind of KINDS) {
      const share = [...spawned.values()].filter(other => other === kind).length / spawned.size;
      expect(share).toBeGreaterThan(0.12);
    }
  });
});
