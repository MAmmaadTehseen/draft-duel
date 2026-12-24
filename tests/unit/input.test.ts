import { describe, expect, it } from 'vitest';
import { createGamepadReader, type PadLike } from '../../src/input/gamepad';
import { keyToInput } from '../../src/input/keyboard';

describe('keyboard input', () => {
  it.each([
    ['KeyW', { seat: 0, action: 'up' }],
    ['KeyA', { seat: 0, action: 'left' }],
    ['KeyS', { seat: 0, action: 'down' }],
    ['KeyD', { seat: 0, action: 'right' }],
    ['Space', { seat: 0, action: 'confirm' }],
    ['ArrowUp', { seat: 1, action: 'up' }],
    ['ArrowDown', { seat: 1, action: 'down' }],
    ['ArrowLeft', { seat: 1, action: 'left' }],
    ['ArrowRight', { seat: 1, action: 'right' }],
    ['Enter', { seat: 1, action: 'confirm' }],
  ] as const)('maps %s', (code, input) => {
    expect(keyToInput(code)).toEqual(input);
  });

  it('ignores codes outside the controls', () => {
    expect(keyToInput('Escape')).toBeNull();
    expect(keyToInput('toString')).toBeNull();
  });
});

function pad(index: number, pressed: number[] = [], axes = [0, 0]): PadLike {
  return {
    index,
    connected: true,
    buttons: Array.from({ length: 16 }, (_, button) => ({ pressed: pressed.includes(button) })),
    axes,
  };
}

describe('gamepad input', () => {
  it('assigns seats by index and ignores pads beyond the first two', () => {
    const reader = createGamepadReader();
    reader.read([pad(5), pad(2), pad(9)]);

    expect(reader.read([pad(5, [0]), pad(2, [12]), pad(9, [0])])).toEqual([
      { seat: 0, action: 'up' },
      { seat: 1, action: 'confirm' },
    ]);
  });

  it('fires a button once per press and waits for release after reconnecting', () => {
    const reader = createGamepadReader();
    expect(reader.read([pad(0, [0])])).toEqual([]);
    expect(reader.read([pad(0)])).toEqual([]);
    expect(reader.read([pad(0, [0])])).toEqual([{ seat: 0, action: 'confirm' }]);
    expect(reader.read([pad(0, [0])])).toEqual([]);
    expect(reader.read([null])).toEqual([]);
    expect(reader.read([pad(0, [0])])).toEqual([]);
    expect(reader.read([pad(0)])).toEqual([]);
    expect(reader.read([pad(0, [0])])).toEqual([{ seat: 0, action: 'confirm' }]);
  });

  it('uses the stronger stick axis and applies push/release hysteresis', () => {
    const reader = createGamepadReader();
    reader.read([pad(0)]);

    expect(reader.read([pad(0, [], [0.6, 0])])).toEqual([]);
    expect(reader.read([pad(0, [], [0.8, -0.7])])).toEqual([{ seat: 0, action: 'right' }]);
    expect(reader.read([pad(0, [], [0.5, 0])])).toEqual([]);
    expect(reader.read([pad(0, [], [0.8, 0])])).toEqual([]);
    expect(reader.read([pad(0, [], [0.34, 0])])).toEqual([]);
    expect(reader.read([pad(0, [], [-0.7, 0.9])])).toEqual([{ seat: 0, action: 'down' }]);
  });

  it('handles absent pads and incomplete pad data', () => {
    const reader = createGamepadReader();
    expect(reader.read([])).toEqual([]);
    expect(reader.read([null])).toEqual([]);
    expect(reader.read([{ index: 0, connected: true, buttons: [], axes: [] }])).toEqual([]);
  });
});