import { describe, expect, it } from 'vitest';
import { createGamepadReader, type PadLike } from '../../src/input/gamepad';
import { keyToInput } from '../../src/input/keyboard';

describe('keyboard', () => {
  it.each([
    ['KeyW', 0, 'up'], ['KeyA', 0, 'left'], ['KeyS', 0, 'down'], ['KeyD', 0, 'right'], ['Space', 0, 'confirm'],
    ['ArrowUp', 1, 'up'], ['ArrowLeft', 1, 'left'], ['ArrowDown', 1, 'down'], ['ArrowRight', 1, 'right'], ['Enter', 1, 'confirm'],
  ])('%s is seat %i %s', (code, seat, action) => {
    expect(keyToInput(code)).toEqual({ seat, action });
  });

  it('ignores every other key', () => {
    for (const code of ['KeyM', 'KeyF', 'Escape', 'Tab', '', 'toString', 'constructor']) expect(keyToInput(code)).toBeNull();
  });
});

function pad(index: number, pressed: number[] = [], axes: number[] = [0, 0], connected = true): PadLike {
  return { index, connected, axes, buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: pressed.includes(i) })) };
}

describe('gamepad', () => {
  it('maps the d-pad and the bottom button, once per press', () => {
    const reader = createGamepadReader();
    reader.read([pad(0)]);
    for (const [button, action] of [[0, 'confirm'], [12, 'up'], [13, 'down'], [14, 'left'], [15, 'right']] as const) {
      expect(reader.read([pad(0, [button])])).toEqual([{ seat: 0, action }]);
      expect(reader.read([pad(0, [button])])).toEqual([]);
      expect(reader.read([pad(0)])).toEqual([]);
    }
  });

  it('ignores buttons the game does not use', () => {
    const reader = createGamepadReader();
    reader.read([pad(0)]);
    expect(reader.read([pad(0, [1, 2, 3, 8, 9, 16])])).toEqual([]);
  });

  it('gives seats by pad order, whatever the index, and ignores a third pad', () => {
    const reader = createGamepadReader();
    reader.read([null, pad(1), null, pad(3), pad(4)]);
    const inputs = reader.read([null, pad(1, [0]), null, pad(3, [12]), pad(4, [0])]);
    expect(inputs).toHaveLength(2);
    expect(inputs).toContainEqual({ seat: 0, action: 'confirm' });
    expect(inputs).toContainEqual({ seat: 1, action: 'up' });
  });

  it('reads the stick once per push and does not repeat when it shakes', () => {
    const reader = createGamepadReader();
    reader.read([pad(0)]);
    expect(reader.read([pad(0, [], [0.5, 0])])).toEqual([]);
    expect(reader.read([pad(0, [], [0.9, 0.2])])).toEqual([{ seat: 0, action: 'right' }]);
    expect(reader.read([pad(0, [], [0.5, 0])])).toEqual([]);
    expect(reader.read([pad(0, [], [0.7, 0])])).toEqual([]);
    expect(reader.read([pad(0, [], [0.1, 0])])).toEqual([]);
    expect(reader.read([pad(0, [], [0.1, -0.8])])).toEqual([{ seat: 0, action: 'up' }]);
  });

  it('uses only the stronger axis', () => {
    const reader = createGamepadReader();
    reader.read([pad(0)]);
    expect(reader.read([pad(0, [], [-0.95, 0.7])])).toEqual([{ seat: 0, action: 'left' }]);
  });

  it('does not fire a button that was already held when the pad appeared or came back', () => {
    const reader = createGamepadReader();
    expect(reader.read([pad(0, [0])])).toEqual([]);
    reader.read([pad(0)]);
    expect(reader.read([pad(0, [0])])).toEqual([{ seat: 0, action: 'confirm' }]);
    expect(reader.read([null])).toEqual([]);
    expect(reader.read([pad(0, [0])])).toEqual([]);
    reader.read([pad(0)]);
    expect(reader.read([pad(0, [0])])).toEqual([{ seat: 0, action: 'confirm' }]);
  });

  it('copes with missing, disconnected and short pads', () => {
    const reader = createGamepadReader();
    expect(reader.read([])).toEqual([]);
    expect(reader.read([null, null])).toEqual([]);
    expect(reader.read([pad(0, [0], [0, 0], false)])).toEqual([]);
    expect(reader.read([{ index: 0, connected: true, buttons: [], axes: [] }])).toEqual([]);
  });
});
