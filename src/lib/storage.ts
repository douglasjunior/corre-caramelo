const RECORD_KEY = 'corre-caramelo:recorde';
const MUTED_KEY = 'corre-caramelo:mudo';

/** Storage can be unavailable (private mode, blocked site data): the game then simply forgets. */
function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Nothing to do: the value lasts only for this visit.
  }
}

export function loadRecord(): number {
  const value = Number(read(RECORD_KEY));
  return Number.isInteger(value) && value > 0 ? value : 0;
}

export function saveRecord(record: number): void {
  write(RECORD_KEY, String(record));
}

export function loadMuted(): boolean {
  return read(MUTED_KEY) === '1';
}

export function saveMuted(muted: boolean): void {
  write(MUTED_KEY, muted ? '1' : '0');
}
