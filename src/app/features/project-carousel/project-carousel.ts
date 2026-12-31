import { AsyncPipe } from '@angular/common';
import { Component, DOCUMENT, ElementRef, inject } from '@angular/core';
import {
  animationFrames,
  catchError,
  concat,
  distinctUntilChanged,
  EMPTY,
  filter,
  fromEvent,
  map,
  merge,
  Observable,
  of,
  pairwise,
  scan,
  shareReplay,
  startWith,
  Subject,
  switchMap,
  takeUntil,
} from 'rxjs';
import { Project } from '../../core/models/career.model';
import { CareerService } from '../../core/services/career.service';
import { PREFERS_REDUCED_MOTION } from '../../core/utils/reduced-motion';
import {
  CarouselAction,
  CarouselState,
  Direction,
  getFrontIndex,
  getPanelLight,
  INITIAL_CAROUSEL_STATE,
  reduceCarousel,
} from './carousel-motion';

export interface CarouselPanel {
  project: Project;
  image: string;
}

const DEGREES_PER_PIXEL = 0.16;

/** Avoids a jump when the browser pauses the page and then resumes it. */
const MAX_TICK_SECONDS = 0.05;

/** Goes around the projects twice: first the main image, then the second one if it exists. */
export function buildPanels(projects: Project[]): CarouselPanel[] {
  return [0, 1].flatMap((lap) =>
    projects.map((project) => ({ project, image: project.images[lap] ?? project.images[0] })),
  );
}

/** 3D ring of project screens. It spins on its own, can be dragged and has buttons. */
@Component({
  selector: 'app-project-carousel',
  imports: [AsyncPipe],
  templateUrl: './project-carousel.html',
  styleUrl: './project-carousel.css',
})
export class ProjectCarousel {
  private readonly document = inject(DOCUMENT);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly prefersReducedMotion = inject(PREFERS_REDUCED_MOTION);

  protected readonly getPanelLight = getPanelLight;
  protected readonly step$ = new Subject<Direction>();

  private readonly panels$ = inject(CareerService).career$.pipe(
    map(({ projects }) => buildPanels(projects)),
    // Without data the hero has no ring, and the search section offers to retry.
    catchError(() => EMPTY),
  );

  private readonly tick$: Observable<CarouselAction> = this.prefersReducedMotion
    ? EMPTY
    : animationFrames().pipe(
        map(({ elapsed }) => elapsed),
        pairwise(),
        map(([previous, current]) => ({
          type: 'tick',
          seconds: Math.min((current - previous) / 1000, MAX_TICK_SECONDS),
        })),
      );

  /** Once pressed, follows the pointer until it is released. */
  private readonly drag$: Observable<CarouselAction> = fromEvent<PointerEvent>(
    this.host,
    'pointerdown',
  ).pipe(
    filter(({ target }) => target instanceof Element && target.closest('.stage') !== null),
    switchMap((pointerDown) => {
      const pointerUp$ = merge(
        fromEvent(this.document, 'pointerup'),
        fromEvent(this.document, 'pointercancel'),
      );
      const pointerMove$ = fromEvent<PointerEvent>(this.document, 'pointermove').pipe(
        map(({ clientX }) => clientX),
        startWith(pointerDown.clientX),
        pairwise(),
        map(([previous, current]): CarouselAction => ({
          type: 'drag',
          degrees: (current - previous) * DEGREES_PER_PIXEL,
        })),
        takeUntil(pointerUp$),
      );
      return concat(
        of<CarouselAction>({ type: 'grab' }),
        pointerMove$,
        of<CarouselAction>({ type: 'release' }),
      );
    }),
  );

  private readonly action$ = merge(
    this.tick$,
    this.drag$,
    this.step$.pipe(map((direction): CarouselAction => ({ type: 'step', direction }))),
  );

  protected readonly viewModel$ = this.panels$.pipe(
    switchMap((panels) =>
      this.trackAngle(360 / panels.length).pipe(map((angle) => ({ panels, angle }))),
    ),
    // The ring and the caption subscribe separately, and both need the latest value.
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  protected readonly frontProject$ = this.viewModel$.pipe(
    map(({ panels, angle }) => panels[getFrontIndex(angle, panels.length)].project),
    distinctUntilChanged(),
  );

  private trackAngle(panelAngle: number): Observable<number> {
    return this.action$.pipe(
      scan(
        (state, action) => this.skipAnimation(reduceCarousel(state, action, panelAngle)),
        INITIAL_CAROUSEL_STATE,
      ),
      startWith(INITIAL_CAROUSEL_STATE),
      map(({ angle }) => angle),
    );
  }

  /** With reduced motion there are no ticks, so it jumps straight to the target. */
  private skipAnimation(state: CarouselState): CarouselState {
    return this.prefersReducedMotion && state.targetAngle !== null
      ? { ...state, angle: state.targetAngle }
      : state;
  }
}
