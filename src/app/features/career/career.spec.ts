import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import careerData from '../../../../public/data/career.json';
import { Career } from './career';

const CAREER_URL = 'data/career.json';
const DEBOUNCE_MS = 250;
const TOTAL_ITEMS = careerData.jobs.length + careerData.projects.length;

describe('Career', () => {
  let fixture: ComponentFixture<Career>;
  let httpTesting: HttpTestingController;
  let element: HTMLElement;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    httpTesting = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Career);
    element = fixture.nativeElement;
    fixture.detectChanges();
  });

  afterEach(() => {
    httpTesting.verify();
    vi.useRealTimers();
  });

  function getStatus(): string | undefined {
    return element.querySelector('[role=status]')?.textContent?.replace(/\s+/g, ' ').trim();
  }

  function getHeadings(): (string | null)[] {
    return [...element.querySelectorAll('h3')].map(({ textContent }) => textContent);
  }

  function getButton(label: string): HTMLButtonElement {
    const buttons = [...element.querySelectorAll('button')];
    const button = buttons.find(({ textContent }) => textContent?.trim() === label);
    if (!button) throw new Error(`Button "${label}" not found`);
    return button;
  }

  function respondWithData(): void {
    httpTesting.expectOne(CAREER_URL).flush(careerData);
    fixture.detectChanges();
  }

  function advance(milliseconds: number): void {
    vi.advanceTimersByTime(milliseconds);
    fixture.detectChanges();
  }

  function type(text: string): void {
    const input = element.querySelector('input');
    if (!input) throw new Error('Search input not found');
    input.value = text;
    input.dispatchEvent(new Event('input'));
  }

  it('shows a loading message and then every project and job', () => {
    expect(getStatus()).toContain('Cargando');
    respondWithData();
    expect(getHeadings()).toHaveLength(TOTAL_ITEMS);
  });

  it('filters once the visitor stops typing', () => {
    respondWithData();
    type('react');
    advance(DEBOUNCE_MS - 1);
    expect(getHeadings()).toHaveLength(TOTAL_ITEMS);

    advance(1);
    expect(getHeadings()).toEqual(['Tornado Bus', 'Grupo EFE']);
    expect(getStatus()).toBe('2 años y 7 meses 1 empleo y 1 proyecto con «react»');
  });

  it('turns a technology on and off with its button', () => {
    respondWithData();
    getButton('RxJS').click();
    advance(DEBOUNCE_MS);
    expect(getButton('RxJS').getAttribute('aria-pressed')).toBe('true');
    expect(getHeadings()).toEqual(['Vivero', 'Praxis']);

    getButton('RxJS').click();
    advance(DEBOUNCE_MS);
    expect(getHeadings()).toHaveLength(TOTAL_ITEMS);
  });

  it('explains when there are no results and lets the visitor see everything again', () => {
    respondWithData();
    type('cobol');
    advance(DEBOUNCE_MS);
    expect(getStatus()).toBe('No tengo empleos ni proyectos con «cobol».');

    getButton('Ver todos').click();
    advance(DEBOUNCE_MS);
    expect(getHeadings()).toHaveLength(TOTAL_ITEMS);
  });

  it('lets the visitor retry after a connection error', () => {
    httpTesting.expectOne(CAREER_URL).error(new ProgressEvent('error'));
    fixture.detectChanges();
    expect(getStatus()).toContain('No se pudo cargar');

    getButton('Intentar de nuevo').click();
    fixture.detectChanges();
    respondWithData();
    expect(getHeadings()).toHaveLength(TOTAL_ITEMS);
  });
});
