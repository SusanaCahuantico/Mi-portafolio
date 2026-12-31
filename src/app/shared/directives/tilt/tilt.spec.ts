import { calculateTilt } from './tilt';

describe('calculateTilt', () => {
  const bounds = { left: 100, top: 50, width: 200, height: 100 };

  it('stays flat when the pointer is in the center', () => {
    const { x, y } = calculateTilt({ clientX: 200, clientY: 100 }, bounds);
    expect(x).toBeCloseTo(0);
    expect(y).toBeCloseTo(0);
  });

  it('tilts toward the corner where the pointer is', () => {
    expect(calculateTilt({ clientX: 300, clientY: 50 }, bounds)).toEqual({ x: 5, y: 7 });
  });
});
