import { afterEach, describe, expect, it, vi } from 'vitest';

import { loadMuted, loadRecord, saveMuted, saveRecord } from './storage';

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('storage', () => {
  it('keeps the record and the mute choice', () => {
    saveRecord(42);
    saveMuted(true);

    expect(loadRecord()).toBe(42);
    expect(loadMuted()).toBe(true);
  });

  it('starts from zero and with sound on a garbled value', () => {
    localStorage.setItem('corre-caramelo:recorde', 'abc');

    expect(loadRecord()).toBe(0);
    expect(loadMuted()).toBe(false);
  });

  it('does not break when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    expect(() => saveRecord(3)).not.toThrow();
    expect(loadRecord()).toBe(0);
  });
});
