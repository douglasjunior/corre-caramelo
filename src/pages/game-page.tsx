import { useEffect, useRef, useState, type PointerEvent } from 'react';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useGame } from '@/game/use-game';
import { cn } from '@/lib/utils';

const JUMP_KEYS = ['Space', 'ArrowUp'];

const bigButton =
  'h-16 w-full rounded-2xl border-4 border-ink bg-sun text-2xl font-black text-ink uppercase shadow-[0_6px_0_var(--color-ink)] hover:bg-sun active:translate-y-1 active:shadow-[0_2px_0_var(--color-ink)]';
const panel = 'w-full max-w-xs gap-0 rounded-3xl border-4 border-ink bg-cream py-5 text-center text-ink shadow-[0_8px_0_var(--color-ink)]';

export function GamePage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { phase, score, record, muted, result, start, resume, jump, toggleMuted } = useGame(canvasRef);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!JUMP_KEYS.includes(event.code) || phase !== 'playing') return;
      // Also keeps a focused button (the mute one) from being pressed by the space bar.
      event.preventDefault();
      if (!event.repeat) jump();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, jump]);

  const onPointerDown = (event: PointerEvent) => {
    if ((event.target as HTMLElement).closest('button')) return;
    event.preventDefault();
    jump();
  };

  return (
    <div
      className="relative mx-auto h-full w-full max-w-[56dvh] touch-none overflow-hidden select-none [-webkit-tap-highlight-color:transparent] [-webkit-touch-callout:none]"
      onPointerDown={onPointerDown}
      onContextMenu={event => event.preventDefault()}
    >
      <canvas ref={canvasRef} className="absolute inset-0 size-full" role="img" aria-label="O cachorro caramelo correndo pela rua" />

      {/* Above the start, pause and game over layers, so the sound button always gets the tap. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-start justify-between p-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div className={cn('outlined text-white', phase === 'start' && 'invisible')}>
          <p className="text-3xl leading-none font-black tabular-nums" aria-label={`${score} pães de queijo`}>
            <span aria-hidden="true" className="flex items-center gap-2">
              <span className="pao size-7" />
              {score}
            </span>
          </p>
          <p className="mt-1 text-sm font-black">Recorde: {Math.max(record, score)}</p>
        </div>
        <Button
          variant="outline"
          size="icon"
          className="pointer-events-auto size-12 rounded-full border-4 border-ink bg-cream text-2xl shadow-[0_4px_0_var(--color-ink)]"
          onClick={toggleMuted}
          aria-label={muted ? 'Ligar o som' : 'Desligar o som'}
          aria-pressed={muted}
        >
          <span aria-hidden="true">{muted ? '🔇' : '🔊'}</span>
        </Button>
      </div>

      {phase === 'start' && (
        <div className="absolute inset-0 flex flex-col items-center px-6 pt-[max(4.5rem,11dvh)] pb-[max(1.25rem,env(safe-area-inset-bottom))]">
          <h1 className="title-wobble outlined-thick text-center text-[length:min(3.75rem,13.5vw,7.5dvh)] leading-[0.95] font-black text-sun uppercase">
            Corre,
            <br />
            Caramelo!
          </h1>
          <p className="outlined mt-4 max-w-xs text-center text-base font-black text-balance text-white">
            Toque para pular. Pegue pão de queijo e fuja das encrencas!
          </p>
          <div className="mt-auto flex w-full max-w-xs flex-col items-center gap-3">
            <Button className={bigButton} onClick={start} autoFocus>
              Jogar
            </Button>
            <p className="outlined text-base font-black text-white">Recorde: {record}</p>
          </div>
        </div>
      )}

      {phase === 'paused' && (
        <div className="absolute inset-0 flex items-center justify-center bg-ink/50 p-6">
          <Card className={panel} role="dialog" aria-label="Jogo pausado">
            <CardContent className="flex flex-col gap-4">
              <h2 className="text-3xl font-black uppercase">Pausado</h2>
              <p className="font-bold">O Caramelo foi cheirar um poste.</p>
              <Button className={bigButton} onClick={resume} autoFocus>
                Continuar
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {phase === 'over' && result && (
        <div className="absolute inset-0 flex items-start justify-center bg-ink/30 px-6 pt-[max(4.5rem,11dvh)]">
          <Card className={cn(panel, 'pop-in')} role="dialog" aria-label="Fim de jogo">
            <CardContent className="flex flex-col gap-3">
              <h2 className="text-4xl font-black uppercase">Deu ruim!</h2>
              <p className="text-base leading-snug font-bold text-balance">{result.line}</p>
              {result.isRecord && (
                <p className="mx-auto -rotate-3 rounded-full border-4 border-ink bg-berry px-4 py-1 font-black text-white uppercase">
                  Novo recorde!
                </p>
              )}
              <dl className="grid grid-cols-2 gap-2">
                {[
                  ['Pães de queijo', result.score],
                  ['Recorde', record],
                ].map(([name, value]) => (
                  <div key={name} className="flex flex-col-reverse rounded-2xl border-4 border-ink bg-white py-2">
                    <dt className="text-xs font-bold uppercase">{name}</dt>
                    <dd className="text-4xl font-black tabular-nums">{value}</dd>
                  </div>
                ))}
              </dl>
              <PlayAgain onClick={start} />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

/** Enabled only after a moment, so the frantic tapping of the run does not skip the game over screen. */
function PlayAgain({ onClick }: { onClick: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (ready) ref.current?.focus();
  }, [ready]);

  return (
    <Button ref={ref} className={cn(bigButton, 'mt-1')} onClick={onClick} disabled={!ready}>
      Jogar de novo
    </Button>
  );
}
