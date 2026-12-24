import type { Seat } from '../core/types';
import type { Action, PlayerInput } from './types';

/** The parts of Gamepad this module reads. */
export interface PadLike {
  readonly index: number;
  readonly connected: boolean;
  readonly buttons: readonly { readonly pressed: boolean }[];
  readonly axes: readonly number[];
}

const BUTTON_ACTIONS: readonly (readonly [number, Action])[] = [
  [0, 'confirm'],
  [12, 'up'],
  [13, 'down'],
  [14, 'left'],
  [15, 'right'],
];

interface PadState {
  readonly armedButtons: Map<number, boolean>;
  stickArmed: boolean;
}

function createPadState(): PadState {
  return {
    armedButtons: new Map(BUTTON_ACTIONS.map(([button]) => [button, false])),
    stickArmed: false,
  };
}

function disarm(state: PadState): void {
  for (const button of BUTTON_ACTIONS) state.armedButtons.set(button[0], false);
  state.stickArmed = false;
}

function axisValue(axes: readonly number[], index: number): number {
  const value = axes[index] ?? 0;
  return Number.isFinite(value) ? value : 0;
}

function stickAction(x: number, y: number): Action {
  if (Math.abs(x) > Math.abs(y)) return x < 0 ? 'left' : 'right';
  return y < 0 ? 'up' : 'down';
}

/** Call `read` once per frame with navigator.getGamepads(). It returns only new presses. */
export function createGamepadReader(): { read(pads: readonly (PadLike | null)[]): PlayerInput[] } {
  const states = new Map<number, PadState>();

  return {
    read(pads) {
      const activePads = pads
        .filter((pad): pad is PadLike => pad !== null && pad.connected)
        .sort((first, second) => first.index - second.index)
        .slice(0, 2);
      const activeIndices = new Set(activePads.map((pad) => pad.index));

      for (const [index, state] of states) {
        if (!activeIndices.has(index)) disarm(state);
      }

      const inputs: PlayerInput[] = [];
      activePads.forEach((pad, seatIndex) => {
        const seat = seatIndex as Seat;
        const state = states.get(pad.index) ?? createPadState();
        states.set(pad.index, state);

        for (const [buttonIndex, action] of BUTTON_ACTIONS) {
          const button = pad.buttons[buttonIndex];
          if (!button) continue;

          if (!button.pressed) {
            state.armedButtons.set(buttonIndex, true);
          } else if (state.armedButtons.get(buttonIndex)) {
            inputs.push({ seat, action });
            state.armedButtons.set(buttonIndex, false);
          }
        }

        const x = axisValue(pad.axes, 0);
        const y = axisValue(pad.axes, 1);
        const magnitude = Math.max(Math.abs(x), Math.abs(y));
        if (magnitude < 0.35) {
          state.stickArmed = true;
        } else if (state.stickArmed && magnitude > 0.6) {
          inputs.push({ seat, action: stickAction(x, y) });
          state.stickArmed = false;
        }
      });

      return inputs;
    },
  };
}