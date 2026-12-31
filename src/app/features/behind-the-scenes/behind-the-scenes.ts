import { Component } from '@angular/core';

@Component({
  selector: 'app-behind-the-scenes',
  templateUrl: './behind-the-scenes.html',
  styleUrl: './behind-the-scenes.css',
})
export class BehindTheScenes {
  /** Summary of the real code in project-carousel.ts. */
  protected readonly codeSample = `drag$ = pointerDown$.pipe(
  switchMap((start) =>
    pointerMove$.pipe(
      startWith(start),
      pairwise(),
      map(toDegrees),
      takeUntil(pointerUp$),
    )),
);

state$ = merge(tick$, drag$, step$).pipe(
  scan(reduceCarousel, INITIAL_STATE),
);`;
}
