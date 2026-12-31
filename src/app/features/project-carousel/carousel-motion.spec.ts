import {
  CarouselState,
  CRUISE_VELOCITY,
  getFrontIndex,
  getPanelLight,
  INITIAL_CAROUSEL_STATE,
  MAX_RELEASE_VELOCITY,
  reduceCarousel,
} from './carousel-motion';

const PANEL_ANGLE = 45;
const TICK_SECONDS = 0.02;

function runFor(seconds: number, state: CarouselState): CarouselState {
  for (let elapsed = 0; elapsed < Math.round(seconds / TICK_SECONDS); elapsed++) {
    state = reduceCarousel(state, { type: 'tick', seconds: TICK_SECONDS }, PANEL_ANGLE);
  }
  return state;
}

describe('reduceCarousel', () => {
  it('spins on its own at a constant velocity', () => {
    expect(runFor(1, INITIAL_CAROUSEL_STATE).angle).toBeCloseTo(CRUISE_VELOCITY);
  });

  it('stays still while held and follows the pointer', () => {
    const grabbed = reduceCarousel(INITIAL_CAROUSEL_STATE, { type: 'grab' }, PANEL_ANGLE);
    expect(runFor(1, grabbed).angle).toBe(0);
    const dragged = reduceCarousel(grabbed, { type: 'drag', degrees: 12 }, PANEL_ANGLE);
    expect(dragged.angle).toBe(12);
  });

  it('keeps its momentum when released and goes back to cruising', () => {
    let state = reduceCarousel(INITIAL_CAROUSEL_STATE, { type: 'grab' }, PANEL_ANGLE);
    state = reduceCarousel(state, { type: 'drag', degrees: 4 }, PANEL_ANGLE);
    state = reduceCarousel(state, { type: 'release' }, PANEL_ANGLE);
    expect(runFor(0.1, state).angle).toBeGreaterThan(4);
    expect(runFor(8, state).velocity).toBeCloseTo(CRUISE_VELOCITY, 0);
  });

  it('limits the momentum of a very fast drag', () => {
    const state = reduceCarousel(
      INITIAL_CAROUSEL_STATE,
      { type: 'drag', degrees: 90 },
      PANEL_ANGLE,
    );
    expect(state.velocity).toBe(MAX_RELEASE_VELOCITY);
  });

  it('moves to the next panel with the buttons and stops there', () => {
    const oneStep = reduceCarousel(
      INITIAL_CAROUSEL_STATE,
      { type: 'step', direction: 1 },
      PANEL_ANGLE,
    );
    expect(runFor(4, oneStep).angle).toBe(-45);
    const twoSteps = reduceCarousel(oneStep, { type: 'step', direction: 1 }, PANEL_ANGLE);
    expect(runFor(4, twoSteps).angle).toBe(-90);
  });
});

describe('getFrontIndex', () => {
  it.each([
    [0, 0],
    [-45, 1],
    [45, 7],
    [-360, 0],
    [-765, 1],
  ])('at %i degrees shows panel %i', (angle, expectedIndex) => {
    expect(getFrontIndex(angle, 8)).toBe(expectedIndex);
  });
});

describe('getPanelLight', () => {
  it('lights the front and darkens the back', () => {
    expect(getPanelLight(0, 0, 8)).toBe(1);
    expect(getPanelLight(0, 4, 8)).toBeCloseTo(0);
  });
});
