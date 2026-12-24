import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';

import { loadMuted, loadRecord, saveMuted, saveRecord } from '@/lib/storage';

import { GameAudio } from './audio';
import { DOG_WIDTH, DOG_X, WORLD_WIDTH } from './config';
import { createGame, requestJump, step, type GameState } from './engine';
import { CRASH_LINES } from './messages';
import { POPUP_LIFE, render, type Popup } from './render';

export type Phase = 'start' | 'playing' | 'paused' | 'crashing' | 'over';

export interface Result {
  score: number;
  isRecord: boolean;
  line: string;
}

/** Seconds of crash animation before the game over screen. */
const CRASH_TIME = 1.3;
const STEP = 1 / 120;

interface Runtime {
  state: GameState;
  phase: Phase;
  time: number;
  crashAge: number;
  popups: Popup[];
  result: Result | null;
}

export function useGame(canvasRef: RefObject<HTMLCanvasElement | null>) {
  const [phase, setPhase] = useState<Phase>('start');
  const [score, setScore] = useState(0);
  const [record, setRecord] = useState(loadRecord);
  const [muted, setMuted] = useState(loadMuted);
  const [result, setResult] = useState<Result | null>(null);
  const runtime = useRef<Runtime>({ state: createGame(), phase: 'start', time: 0, crashAge: 0, popups: [], result: null });
  const audioRef = useRef<GameAudio | null>(null);
  audioRef.current ??= new GameAudio(muted);
  const audio = audioRef.current;

  const changePhase = useCallback((next: Phase) => {
    runtime.current.phase = next;
    setPhase(next);
  }, []);

  const start = useCallback(() => {
    const game = runtime.current;
    Object.assign(game, { state: createGame(), crashAge: 0, popups: [], result: null });
    setScore(0);
    setResult(null);
    audio.unlock();
    audio.bark();
    audio.startMusic();
    changePhase('playing');
  }, [audio, changePhase]);

  const resume = useCallback(() => {
    audio.unlock();
    changePhase('playing');
  }, [audio, changePhase]);

  const jump = useCallback(() => {
    if (runtime.current.phase !== 'playing') return;
    // iOS can interrupt the sound (a call, the lock screen); any tap brings it back.
    audio.unlock();
    requestJump(runtime.current.state);
  }, [audio]);

  const toggleMuted = useCallback(() => {
    // Waking the sound up while paused would bring the music back.
    if (runtime.current.phase !== 'paused') audio.unlock();
    const next = !muted;
    audio.setMuted(next);
    saveMuted(next);
    setMuted(next);
  }, [audio, muted]);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        if (runtime.current.phase === 'playing') changePhase('paused');
        audio.suspend();
      } else if (runtime.current.phase !== 'paused') {
        audio.unlock();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      audio.dispose();
    };
  }, [audio, changePhase]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let height = 0;
    const resize = () => {
      const { clientWidth, clientHeight } = canvas;
      if (!clientWidth || !clientHeight) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2.5);
      canvas.width = Math.round(clientWidth * ratio);
      canvas.height = Math.round(clientHeight * ratio);
      const scale = canvas.width / WORLD_WIDTH;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      height = canvas.height / scale;
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const update = (dt: number) => {
      const game = runtime.current;
      const { state } = game;
      for (const event of step(state, dt)) {
        if (event === 'jump') audio.jump();
        if (event === 'moto') audio.horn();
        if (event === 'chinelo') audio.whoosh();
        if (event === 'pickup') {
          audio.pickup();
          setScore(state.score);
          game.popups.push({ text: '+1', x: DOG_X + DOG_WIDTH, y: state.dogY + 70, age: 0 });
          if (state.score % 10 === 0) {
            audio.bark();
            game.popups.push({ text: 'Trem bão demais!', x: WORLD_WIDTH / 2, y: 190, age: 0 });
          }
        }
        if (event === 'crash' && state.crashedInto) {
          const best = loadRecord();
          const lines = CRASH_LINES[state.crashedInto];
          game.result = {
            score: state.score,
            isRecord: state.score > best,
            line: lines[Math.floor(Math.random() * lines.length)] ?? '',
          };
          // Saved right away, so closing the tab during the fall does not lose it.
          if (state.score > best) {
            saveRecord(state.score);
            setRecord(state.score);
            audio.fanfare();
          }
          audio.stopMusic();
          audio.crash();
          changePhase('crashing');
        }
      }
    };

    let frame = 0;
    let previous = performance.now();
    let pending = 0;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const game = runtime.current;
      // A long gap (tab in the background, a slow frame) must not teleport obstacles into the dog.
      const dt = Math.min(0.05, Math.max(0, (now - previous) / 1000));
      previous = now;
      if (game.phase === 'paused') return;
      game.time += dt;

      if (game.phase === 'playing') {
        pending += dt;
        while (pending >= STEP && runtime.current.phase === 'playing') {
          update(STEP);
          pending -= STEP;
        }
      } else {
        pending = 0;
      }
      if (game.state.crashedInto) {
        game.crashAge += dt;
        if (game.phase === 'crashing' && game.crashAge >= CRASH_TIME) {
          setResult(game.result);
          changePhase('over');
        }
      }
      for (const popup of game.popups) popup.age += dt;
      game.popups = game.popups.filter(popup => popup.age < POPUP_LIFE);

      const mood = game.state.crashedInto ? 'dead' : game.phase === 'start' ? 'idle' : game.state.dogY > 0 ? 'jump' : 'run';
      render(ctx, height, { ...game, mood }, !calm);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [audio, canvasRef, changePhase]);

  return { phase, score, record, muted, result, start, resume, jump, toggleMuted };
}
