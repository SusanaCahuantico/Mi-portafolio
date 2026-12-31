import {
  afterNextRender,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { animationFrames, EMPTY, fromEvent, map, Observable, startWith, switchMap } from 'rxjs';
import { PREFERS_REDUCED_MOTION } from '../../../core/utils/reduced-motion';
import { FRAGMENT_SHADER, VERTEX_SHADER } from './aurora-shader';

/** The lights are blurry, so drawing them at a third of the size saves work without being noticed. */
const RESOLUTION_DIVISOR = 3;

/** Moment of the animation used as a starting point and as the still image. */
const START_SECONDS = 20;

type DrawFrame = (seconds: number) => void;

/** Moving lights drawn with WebGL. Without WebGL, the CSS gradient remains. */
@Component({
  selector: 'app-aurora-background',
  template: '<canvas #canvas aria-hidden="true"></canvas>',
  styleUrl: './aurora-background.css',
})
export class AuroraBackground {
  private readonly canvasRef = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly destroyRef = inject(DestroyRef);
  private readonly prefersReducedMotion = inject(PREFERS_REDUCED_MOTION);

  private readonly seconds$: Observable<number> = this.prefersReducedMotion
    ? fromEvent(window, 'resize').pipe(
        startWith(null),
        map(() => START_SECONDS),
      )
    : animationFrames().pipe(map(({ timestamp }) => START_SECONDS + timestamp / 1000));

  constructor() {
    afterNextRender(() => this.startDrawing());
  }

  private startDrawing(): void {
    if (!('IntersectionObserver' in window)) return;
    const canvas = this.canvasRef().nativeElement;
    const drawFrame = createRenderer(canvas);
    if (!drawFrame) return;

    observeVisibility(canvas)
      .pipe(
        switchMap((isVisible) => (isVisible ? this.seconds$ : EMPTY)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(drawFrame);
  }
}

/** Prepares WebGL and returns the function that draws a frame, or null if it is not available. */
function createRenderer(canvas: HTMLCanvasElement): DrawFrame | null {
  const gl = canvas.getContext('webgl', { antialias: false });
  if (!gl) return null;

  const program = gl.createProgram();
  attachShader(gl, program, gl.VERTEX_SHADER, VERTEX_SHADER);
  attachShader(gl, program, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  // A single triangle that covers the whole canvas.
  const positionLocation = gl.getAttribLocation(program, 'position');
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(positionLocation);
  gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

  const timeLocation = gl.getUniformLocation(program, 'time');
  const resolutionLocation = gl.getUniformLocation(program, 'resolution');

  return (seconds) => {
    const width = Math.ceil(canvas.clientWidth / RESOLUTION_DIVISOR);
    const height = Math.ceil(canvas.clientHeight / RESOLUTION_DIVISOR);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    gl.uniform1f(timeLocation, seconds);
    gl.uniform2f(resolutionLocation, width, height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

function attachShader(
  gl: WebGLRenderingContext,
  program: WebGLProgram,
  type: GLenum,
  source: string,
): void {
  const shader = gl.createShader(type);
  if (!shader) return;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  gl.attachShader(program, shader);
}

/** Emits whether the element is on screen, so nothing is drawn while nobody sees it. */
function observeVisibility(element: Element): Observable<boolean> {
  return new Observable((subscriber) => {
    const observer = new IntersectionObserver(([entry]) => subscriber.next(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  });
}
