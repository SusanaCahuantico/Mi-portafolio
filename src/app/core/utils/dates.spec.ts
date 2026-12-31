import { countMonths, formatDuration, formatPeriod, getTimelinePosition } from './dates';

describe('countMonths', () => {
  it('includes the first and the last month', () => {
    expect(countMonths({ startMonth: '2025-04', endMonth: '2025-07' })).toBe(4);
    expect(countMonths({ startMonth: '2019-11', endMonth: '2020-02' })).toBe(4);
  });
});

describe('formatDuration', () => {
  it.each([
    [0, '0 meses'],
    [1, '1 mes'],
    [12, '1 año'],
    [13, '1 año y 1 mes'],
    [41, '3 años y 5 meses'],
  ])('formats %i months as "%s"', (totalMonths, expected) => {
    expect(formatDuration(totalMonths)).toBe(expected);
  });
});

describe('formatPeriod', () => {
  it('shows the month and the year', () => {
    expect(formatPeriod({ startMonth: '2022-04', endMonth: '2024-10' })).toBe(
      'abr 2022 a oct 2024',
    );
  });
});

describe('getTimelinePosition', () => {
  it('places each period within the whole range', () => {
    const first = { startMonth: '2020-01', endMonth: '2020-12' };
    const second = { startMonth: '2021-01', endMonth: '2021-12' };
    expect(getTimelinePosition(first, [first, second])).toEqual({ left: 0, width: 50 });
    expect(getTimelinePosition(second, [first, second])).toEqual({ left: 50, width: 50 });
  });
});
