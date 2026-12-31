import { TestBed } from '@angular/core/testing';
import { Observable, of, throwError } from 'rxjs';
import career from '../../../../public/data/career.json';
import { Career } from '../../core/models/career.model';
import { CareerService } from '../../core/services/career.service';
import { PREFERS_REDUCED_MOTION } from '../../core/utils/reduced-motion';
import { buildPanels, ProjectCarousel } from './project-carousel';

describe('buildPanels', () => {
  it('goes around twice and uses the second image when it exists', () => {
    const panels = buildPanels(career.projects);
    expect(panels).toHaveLength(8);
    expect(panels[4].image).toBe('screens/vivero-detail.webp');
    expect(panels[5].image).toBe(panels[1].image);
  });
});

describe('ProjectCarousel', () => {
  function setup(career$: Observable<Career> = of(career)) {
    TestBed.configureTestingModule({
      providers: [
        { provide: CareerService, useValue: { career$ } },
        // Without animation, the result only depends on what the visitor does.
        { provide: PREFERS_REDUCED_MOTION, useValue: true },
      ],
    });
    const fixture = TestBed.createComponent(ProjectCarousel);
    const element = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();

    return {
      element,
      clickButton: (label: string) => {
        element.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)?.click();
        fixture.detectChanges();
      },
      firePointer: (target: EventTarget | null, type: string, clientX: number) => {
        target?.dispatchEvent(new MouseEvent(type, { clientX, bubbles: true }));
        fixture.detectChanges();
      },
      getFrontProject: () => element.querySelector('strong')?.textContent,
      getRotation: () =>
        parseFloat(
          element.querySelector<HTMLElement>('.ring')?.style.getPropertyValue('--rotation') ?? '',
        ),
    };
  }

  it('changes the front project with the buttons', () => {
    const { clickButton, getFrontProject } = setup();
    expect(getFrontProject()).toBe('Vivero');
    clickButton('Proyecto siguiente');
    expect(getFrontProject()).toBe('Tornado Bus');
    clickButton('Proyecto anterior');
    expect(getFrontProject()).toBe('Vivero');
  });

  it('rotates while dragging and stops when released', () => {
    const { element, firePointer, getRotation } = setup();
    firePointer(element.querySelector('.stage'), 'pointerdown', 100);
    firePointer(document, 'pointermove', 200);
    expect(getRotation()).toBeCloseTo(16);
    firePointer(document, 'pointerup', 200);
    firePointer(document, 'pointermove', 400);
    expect(getRotation()).toBeCloseTo(16);
  });

  it('hides the ring when the data fails to load', () => {
    const { element } = setup(throwError(() => new Error('offline')));
    expect(element.querySelector('.ring')).toBeNull();
  });
});
