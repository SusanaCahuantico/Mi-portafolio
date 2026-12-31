import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import {
  catchError,
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  map,
  Observable,
  of,
  startWith,
  Subject,
  switchMap,
} from 'rxjs';
import { Career as CareerData, CareerSearchResult } from '../../core/models/career.model';
import { CareerService } from '../../core/services/career.service';
import { formatDuration } from '../../core/utils/dates';
import { filterCareer } from '../../core/utils/filter-career';
import { JobList } from './job-list/job-list';
import { ProjectList } from './project-list/project-list';

type CareerViewModel =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; career: CareerData; result: CareerSearchResult };

const SEARCH_DEBOUNCE_MS = 250;

/** Technology search, with the projects and jobs that match it. */
@Component({
  selector: 'app-career',
  imports: [AsyncPipe, JobList, ProjectList, ReactiveFormsModule],
  templateUrl: './career.html',
  styleUrl: './career.css',
})
export class Career {
  private readonly careerService = inject(CareerService);

  protected readonly searchControl = new FormControl('', { nonNullable: true });
  protected readonly retry$ = new Subject<void>();
  protected readonly formatDuration = formatDuration;

  /** Waits until the visitor stops typing before filtering. */
  private readonly query$ = this.searchControl.valueChanges.pipe(
    debounceTime(SEARCH_DEBOUNCE_MS),
    startWith(this.searchControl.value),
    distinctUntilChanged(),
  );

  protected readonly viewModel$: Observable<CareerViewModel> = this.retry$.pipe(
    startWith(undefined),
    switchMap(() => this.loadViewModel()),
  );

  protected toggleTechnology(technology: string): void {
    this.searchControl.setValue(this.searchControl.value === technology ? '' : technology);
  }

  protected clearSearch(): void {
    this.searchControl.setValue('');
  }

  protected pluralize(count: number, singular: string): string {
    return `${count} ${singular}${count === 1 ? '' : 's'}`;
  }

  private loadViewModel(): Observable<CareerViewModel> {
    return combineLatest([this.careerService.career$, this.query$]).pipe(
      map(([career, query]): CareerViewModel => ({
        status: 'ready',
        career,
        result: filterCareer(career, query),
      })),
      startWith<CareerViewModel>({ status: 'loading' }),
      catchError(() => of<CareerViewModel>({ status: 'error' })),
    );
  }
}
