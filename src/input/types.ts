import type { Seat } from '../core/types';

export type Action = 'up' | 'down' | 'left' | 'right' | 'confirm';

export interface PlayerInput {
  readonly seat: Seat;
  readonly action: Action;
}