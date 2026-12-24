import type { PlayerInput } from './types';

/** `code` is KeyboardEvent.code, so it works on any keyboard layout. Null for keys the game does not use. */
export function keyToInput(code: string): PlayerInput | null {
  switch (code) {
    case 'KeyW': return { seat: 0, action: 'up' };
    case 'KeyA': return { seat: 0, action: 'left' };
    case 'KeyS': return { seat: 0, action: 'down' };
    case 'KeyD': return { seat: 0, action: 'right' };
    case 'Space': return { seat: 0, action: 'confirm' };
    case 'ArrowUp': return { seat: 1, action: 'up' };
    case 'ArrowDown': return { seat: 1, action: 'down' };
    case 'ArrowLeft': return { seat: 1, action: 'left' };
    case 'ArrowRight': return { seat: 1, action: 'right' };
    case 'Enter': return { seat: 1, action: 'confirm' };
    default: return null;
  }
}