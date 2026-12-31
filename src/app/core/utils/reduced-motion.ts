import { DOCUMENT, inject, InjectionToken } from '@angular/core';

/** true when the visitor asked the operating system for less motion. */
export const PREFERS_REDUCED_MOTION = new InjectionToken<boolean>('PREFERS_REDUCED_MOTION', {
  providedIn: 'root',
  factory: () =>
    inject(DOCUMENT).defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
});
