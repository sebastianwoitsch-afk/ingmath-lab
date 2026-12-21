import { describe, expect, it } from 'vitest';
import { swipeDirection } from './swipe';

describe('Wischgesten', () => {
  const W = 400;
  it('nach links = weiter, nach rechts = zurück', () => {
    expect(swipeDirection({ x: 300, y: 200 }, { x: 150, y: 210 }, W)).toBe('next');
    expect(swipeDirection({ x: 100, y: 200 }, { x: 260, y: 190 }, W)).toBe('prev');
  });
  it('kurze, schräge und Rand-Gesten werden ignoriert', () => {
    expect(swipeDirection({ x: 300, y: 200 }, { x: 260, y: 200 }, W)).toBeUndefined();
    expect(swipeDirection({ x: 300, y: 200 }, { x: 150, y: 300 }, W)).toBeUndefined();
    expect(swipeDirection({ x: 10, y: 200 }, { x: 200, y: 200 }, W)).toBeUndefined();
    expect(swipeDirection({ x: 395, y: 200 }, { x: 200, y: 200 }, W)).toBeUndefined();
  });
});
