/** Carousel state. Angles are in degrees and velocity in degrees per second. */
export interface CarouselState {
  angle: number;
  velocity: number;
  isDragging: boolean;
  /** Angle it is heading to after a button press, or null when it spins freely. */
  targetAngle: number | null;
}

export type Direction = 1 | -1;

export type CarouselAction =
  | { type: 'tick'; seconds: number }
  | { type: 'grab' }
  | { type: 'drag'; degrees: number }
  | { type: 'release' }
  | { type: 'step'; direction: Direction };

export const CRUISE_VELOCITY = -7;
export const MAX_RELEASE_VELOCITY = 160;

/** Turns the degrees dragged in one event into velocity. */
const DRAG_TO_VELOCITY = 45;
const EASING_SPEED = 5;
const CRUISE_RECOVERY = 0.35;
const SNAP_DISTANCE = 0.02;

export const INITIAL_CAROUSEL_STATE: CarouselState = {
  angle: 0,
  velocity: CRUISE_VELOCITY,
  isDragging: false,
  targetAngle: null,
};

/** Calculates the next state. It is pure: scan uses it and it can be tested without a screen. */
export function reduceCarousel(
  state: CarouselState,
  action: CarouselAction,
  panelAngle: number,
): CarouselState {
  switch (action.type) {
    case 'grab':
      return { ...state, isDragging: true, velocity: 0, targetAngle: null };
    case 'drag':
      return {
        ...state,
        angle: state.angle + action.degrees,
        velocity: clampVelocity(action.degrees * DRAG_TO_VELOCITY),
      };
    case 'release':
      return { ...state, isDragging: false };
    case 'step': {
      const fromAngle = state.targetAngle ?? state.angle;
      const targetPanel = Math.round(fromAngle / panelAngle - action.direction);
      return { ...state, targetAngle: targetPanel * panelAngle };
    }
    case 'tick':
      return advance(state, action.seconds);
  }
}

function advance(state: CarouselState, seconds: number): CarouselState {
  if (state.isDragging) return state;
  const easing = 1 - Math.exp(-seconds * EASING_SPEED);

  if (state.targetAngle !== null) {
    const remaining = state.targetAngle - state.angle;
    const hasArrived = Math.abs(remaining) < SNAP_DISTANCE;
    return {
      ...state,
      velocity: 0,
      angle: hasArrived ? state.targetAngle : state.angle + remaining * easing,
    };
  }

  const velocity = state.velocity + (CRUISE_VELOCITY - state.velocity) * easing * CRUISE_RECOVERY;
  return { ...state, velocity, angle: state.angle + velocity * seconds };
}

function clampVelocity(velocity: number): number {
  return Math.max(-MAX_RELEASE_VELOCITY, Math.min(MAX_RELEASE_VELOCITY, velocity));
}

/** Index of the panel facing the visitor. */
export function getFrontIndex(angle: number, panelCount: number): number {
  const index = Math.round(-angle / (360 / panelCount)) % panelCount;
  return (index + panelCount) % panelCount;
}

/** Light a panel receives: 1 at the front and 0 at the back. */
export function getPanelLight(angle: number, index: number, panelCount: number): number {
  const panelAngle = angle + (index * 360) / panelCount;
  return (Math.cos((panelAngle * Math.PI) / 180) + 1) / 2;
}
