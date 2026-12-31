import { Directive, ElementRef, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { fromEvent, map, merge } from 'rxjs';

export interface TiltAngles {
  x: number;
  y: number;
}

type PointerPosition = Pick<PointerEvent, 'clientX' | 'clientY'>;
type Bounds = Pick<DOMRect, 'left' | 'top' | 'width' | 'height'>;

const FLAT: TiltAngles = { x: 0, y: 0 };
const VERTICAL_RANGE = -10;
const HORIZONTAL_RANGE = 14;

/** Tilt in degrees, depending on where the pointer is inside the element. */
export function calculateTilt(pointer: PointerPosition, bounds: Bounds): TiltAngles {
  return {
    x: ((pointer.clientY - bounds.top) / bounds.height - 0.5) * VERTICAL_RANGE,
    y: ((pointer.clientX - bounds.left) / bounds.width - 0.5) * HORIZONTAL_RANGE,
  };
}

/** Exposes the tilt toward the pointer as the CSS variables --tilt-x and --tilt-y. */
@Directive({
  selector: '[appTilt]',
  host: {
    '[style.--tilt-x.deg]': 'angles().x',
    '[style.--tilt-y.deg]': 'angles().y',
  },
})
export class Tilt {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly angles = toSignal(
    merge(
      fromEvent<PointerEvent>(this.host, 'pointermove').pipe(
        map((event) => calculateTilt(event, this.host.getBoundingClientRect())),
      ),
      fromEvent(this.host, 'pointerleave').pipe(map(() => FLAT)),
    ),
    { initialValue: FLAT },
  );
}
