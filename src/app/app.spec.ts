import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import career from '../../public/data/career.json';
import { App } from './app';

describe('App', () => {
  it('has a section for every link in the menu', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    // expectOne also proves that the carousel and the search share a single request.
    TestBed.inject(HttpTestingController).expectOne('data/career.json').flush(career);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const links = [...element.querySelectorAll('nav a')];
    expect(links).toHaveLength(3);
    for (const link of links) {
      expect(element.querySelector(link.getAttribute('href') ?? '')).not.toBeNull();
    }
  });
});
