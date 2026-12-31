import { Component, computed, input } from '@angular/core';
import { Job } from '../../../core/models/career.model';
import { formatPeriod, getTimelinePosition } from '../../../core/utils/dates';

@Component({
  selector: 'app-job-list',
  templateUrl: './job-list.html',
  styleUrl: './job-list.css',
})
export class JobList {
  readonly jobs = input.required<Job[]>();
  /** Every job, filtered or not, so the timelines always share the same range. */
  readonly allJobs = input.required<Job[]>();
  readonly query = input('');

  protected readonly items = computed(() =>
    this.jobs().map((job) => ({
      job,
      period: formatPeriod(job),
      timeline: getTimelinePosition(job, this.allJobs()),
    })),
  );
}
