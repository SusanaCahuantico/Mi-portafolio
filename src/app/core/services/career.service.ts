import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { Career } from '../models/career.model';

const CAREER_URL = 'data/career.json';

@Injectable({ providedIn: 'root' })
export class CareerService {
  private readonly http = inject(HttpClient);

  /** One request shared by every component. After an error, the next subscription retries. */
  readonly career$: Observable<Career> = this.http
    .get<Career>(CAREER_URL)
    .pipe(shareReplay({ bufferSize: 1, refCount: true }));
}
