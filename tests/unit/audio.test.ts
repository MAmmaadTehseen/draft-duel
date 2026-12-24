import { describe, expect, it } from 'vitest';
import { createSoundEffects } from '../../src/audio/sfx';

describe('sound effects', () => {
  it('persists the mute choice under the game preference key', () => {
    const values = new Map<string, string>();
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    };
    const sounds = createSoundEffects({ storage, createContext: () => null });

    expect(sounds.isMuted()).toBe(false);
    expect(sounds.toggleMuted()).toBe(true);
    expect(values.get('draft-duel.muted')).toBe('true');
    expect(createSoundEffects({ storage, createContext: () => null }).isMuted()).toBe(true);
  });

  it('keeps mute and input-safe sound calls available without audio support', () => {
    const sounds = createSoundEffects({ createContext: () => null });

    expect(() => {
      sounds.unlock();
      sounds.play('cursor');
      sounds.play('reason', 10);
    }).not.toThrow();
    expect(sounds.toggleMuted()).toBe(true);
  });
});