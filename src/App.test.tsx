import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { App } from './App';

function renderApp() {
  // jsdom has no canvas: the screens work without it.
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('App', () => {
  it('shows the start screen with the saved record', () => {
    localStorage.setItem('corre-caramelo:recorde', '12');
    renderApp();

    expect(screen.getByRole('button', { name: 'Jogar' })).toBeTruthy();
    expect(screen.getAllByText('Recorde: 12').length).toBeGreaterThan(0);
  });

  it('starts a run', () => {
    renderApp();
    fireEvent.click(screen.getByRole('button', { name: 'Jogar' }));

    expect(screen.queryByRole('button', { name: 'Jogar' })).toBeNull();
  });

  it('keeps the mute choice', () => {
    renderApp();
    fireEvent.click(screen.getByRole('button', { name: 'Desligar o som' }));

    expect(localStorage.getItem('corre-caramelo:mudo')).toBe('1');
    expect(screen.getByRole('button', { name: 'Ligar o som' })).toBeTruthy();
  });

  it('pauses when the tab is hidden', () => {
    renderApp();
    fireEvent.click(screen.getByRole('button', { name: 'Jogar' }));
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    fireEvent(document, new Event('visibilitychange'));

    expect(screen.getByRole('dialog', { name: 'Jogo pausado' })).toBeTruthy();
  });

  it('plays again from the game over screen', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'performance'] });
    vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    // A canvas that accepts any drawing call, so the game loop runs.
    const anything: unknown = new Proxy(() => anything, { get: () => anything, set: () => true });
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(anything as CanvasRenderingContext2D);
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Jogar' }));
    // Nobody jumps, so the first obstacle ends the run.
    for (let i = 0; i < 100; i++) act(() => vi.advanceTimersByTime(100));

    fireEvent.click(screen.getByRole('button', { name: 'Jogar de novo' }));

    expect(screen.queryByRole('dialog', { name: 'Fim de jogo' })).toBeNull();
  });
});
